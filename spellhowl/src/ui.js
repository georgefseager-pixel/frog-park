/* DOM HUD: JRPG windows, rule chips, letter tiles, bars, keyboard, speech bubble, input.
 * The game talks to it through a small API; input comes back through handlers.key(k) where k is
 * a letter 'a'..'z', '<' (delete), '!' (cast), '~' (swap) or '?' (friend). */
(function (G) {
  'use strict';
  const SH = G.SH;
  const P = SH.pal;
  const $ = (id) => document.getElementById(id);

  /* ---------- window frames: 12x12 9-slice, generated at device-pixel resolution ---------- */
  function makeFrame(cols) {
    const corner = ['..oo', '.oww', 'owwg', 'owgf'];
    const grid = [];
    for (let y = 0; y < 12; y++) {
      const row = [];
      for (let x = 0; x < 12; x++) {
        const cx = x < 4 ? x : x > 7 ? 11 - x : -1;
        const cy = y < 4 ? y : y > 7 ? 11 - y : -1;
        let c;
        if (cx >= 0 && cy >= 0) c = corner[cy][cx];
        else if (cy >= 0) c = 'owwg'[cy];
        else if (cx >= 0) c = 'owwg'[cx];
        else c = 'f';
        // bottom/right inner bevel reads as shadow
        if (c === 'g' && (x > 7 || y > 7)) c = 's';
        row.push(c);
      }
      grid.push(row);
    }
    const k = Math.max(1, Math.round(window.devicePixelRatio || 1));
    const cv = document.createElement('canvas'); cv.width = 12 * k; cv.height = 12 * k;
    const ctx = cv.getContext('2d');
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
      const c = grid[y][x];
      if (c === '.') continue;
      ctx.fillStyle = P.HEX[P.IDX[cols[c]]];
      ctx.fillRect(x * k, y * k, k, k);
    }
    return { url: `url(${cv.toDataURL()})`, k };
  }

  /* ---------- 7x7 pixel icons for rule families ---------- */
  const ICONS = {
    start: ['ww.....', 'w.w....', 'ww..g..', 'w.w.gg.', 'ww..ggg', '....gg.', '....g..'],
    end:   ['.....ww', '..g.w.w', '.gg.ww.', 'ggg.w..', '.gg.w..', '..g....', '.......'],
    len:   ['.......', 'wwwwwww', 'w.w.w.w', 'w.w.w.w', 'wwwwwww', '.......', '.......'],
    vowel: ['..ggg..', '.g...g.', '.g...g.', '.ggggg.', '.g...g.', '.g...g.', '.......'],
    dbl:   ['.......', 'ww..ww.', 'w.w.w.w', 'w.w.w.w', 'ww..ww.', '.......', 'ggggggg'],
    pair:  ['.......', 'gg.....', 'g.g.ww.', 'ggg.w..', 'g.g.ww.', '.......', '.......'],
    noe:   ['r.....r', '.rwww r', '..wr...', '..ww...', '..rw...', '.rwww..', 'r.....r'],
    same:  ['..www..', '.w...w.', 'w.....w', 'w..g..w', 'w.....w', '.w...g.', '..www..'],
    rare:  ['...g...', '...g...', 'ggggggg', '.ggggg.', '..ggg..', '.gg.gg.', 'g.....g'],
    field: ['.wwwww.', 'w.....w', 'w.ggg.w', 'w.g.g.w', 'w.ggg.w', 'w.....w', '.wwwww.'],
  };
  const ICOL = { w: 'lilac', g: 'orange', r: 'rose' };
  function iconCanvas(name) {
    const rows = ICONS[name] || ICONS.field;
    const cv = document.createElement('canvas'); cv.width = 7; cv.height = 7; cv.className = 'ic';
    const ctx = cv.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((c, x) => { if (ICOL[c]) { ctx.fillStyle = P.HEX[P.IDX[ICOL[c]]]; ctx.fillRect(x, y, 1, 1); } }));
    return cv;
  }

  const UI = { handlers: null };

  UI.init = function (handlers) {
    UI.handlers = handlers;
    const f = makeFrame({ o: 'ink', w: 'white', g: 'blush', s: 'pink', f: 'white' });
    document.documentElement.style.setProperty('--frame', f.url);
    document.documentElement.style.setProperty('--frame-slice', String(4 * f.k));
    // keyboard
    document.querySelectorAll('.kb-row[data-row]').forEach((row) => {
      for (const ch of row.dataset.row) {
        const b = document.createElement('button');
        b.className = 'key' + (ch === '<' ? ' k-del' : '');
        b.dataset.k = ch === '<' ? '<' : ch.toLowerCase();
        b.textContent = ch === '<' ? 'DEL' : ch;
        b.setAttribute('aria-label', ch === '<' ? 'delete' : ch);
        row.appendChild(b);
      }
    });
    const kb = $('kb');
    const press = (el) => {
      if (!el || el.disabled) return;
      el.classList.add('down');
      setTimeout(() => el.classList.remove('down'), 90);
      handlers.key(el.dataset.k);
    };
    // pointerdown for instant response on touch; ignore the synthetic click
    kb.addEventListener('pointerdown', (ev) => { const el = ev.target.closest('.key'); if (el) { ev.preventDefault(); press(el); } });
    kb.addEventListener('click', (ev) => ev.preventDefault());
    window.addEventListener('keydown', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      let k = null;
      if (/^[a-zA-Z]$/.test(ev.key)) k = ev.key.toLowerCase();
      else if (ev.key === 'Backspace') k = '<';
      else if (ev.key === 'Enter') k = '!';
      else if (ev.key === 'Tab') k = '~';
      else if (ev.key === '?' || ev.key === '/') k = '?';
      if (!k) return;
      ev.preventDefault();
      const el = kb.querySelector(`.key[data-k="${k === '?' ? '\\?' : k}"]`);
      if (el) { el.classList.add('down'); setTimeout(() => el.classList.remove('down'), 90); }
      handlers.key(k);
    });
    $('mute').addEventListener('click', () => handlers.mute && handlers.mute());
    UI.fit();
    window.addEventListener('resize', UI.fit);
  };

  /* key height scales with the viewport so the scene keeps a fair share of short screens */
  UI.fit = function () {
    const vh = window.innerHeight;
    const kh = Math.max(38, Math.min(58, Math.round(vh * 0.062)));
    document.documentElement.style.setProperty('--kb-h', kh + 'px');
  };

  UI.setFoe = function (name, frac, tag, enraged) {
    $('foe-name').textContent = name;
    const t = $('foe-tag'); t.textContent = tag || ''; t.classList.toggle('enraged', !!enraged);
    $('foe-hp-fill').style.transform = `scaleX(${Math.max(0, frac)})`;
    $('foe-hp-lag').style.transform = `scaleX(${Math.max(0, frac)})`;
  };
  UI.setHero = function (hp, max) {
    $('hero-hp-fill').style.transform = `scaleX(${Math.max(0, hp / max)})`;
    $('hero-hp-num').textContent = Math.max(0, Math.ceil(hp));
    document.querySelector('.hero-hp').classList.toggle('low', hp / max < 0.3);
  };
  UI.setCharge = function (frac, hot, frozen) {
    $('charge-fill').style.transform = `scaleX(${Math.max(0, Math.min(1, frac))})`;
    const bar = document.querySelector('.charge-bar');
    bar.classList.toggle('hot', !!hot);
    bar.classList.toggle('frozen', !!frozen);
    $('charge-label').textContent = frozen ? 'DAZED' : 'BITE';
  };
  /* the bite bar was knocked back by a good word: a short bright flash */
  UI.pushCharge = function () {
    const bar = document.querySelector('.charge-bar');
    bar.classList.remove('pushed'); void bar.offsetWidth; bar.classList.add('pushed');
  };
  UI.setBind = function (frac) {
    $('bind-fill').style.transform = `scaleX(${Math.max(0, Math.min(1, frac))})`;
    document.querySelector('.bind-row').classList.toggle('full', frac >= 1);
  };
  /* the FRIEND slot (bottom left): a named critter whose name fits the rules right now.
   * state: 'none' (nobody named yet), 'idle' (nobody fits), 'ready', 'used' */
  let palKey = '';
  // a spellkin's little map sprite as a canvas
  function kinIcon(id, cls) {
    const c = document.createElement('canvas'); c.className = cls || 'kin-ico';
    const art = SH.mapArt && SH.mapArt['critter_' + id];
    if (art) { c.width = art.w; c.height = art.h; const x = c.getContext('2d'), img = x.createImageData(art.w, art.h); img.data.set(SH.rig.toRGBA(art)); x.putImageData(img, 0, 0); }
    return c;
  }
  UI.kinIcon = kinIcon;
  // a sprite with its level in a round badge on the corner
  // the sprite on its own: nothing drawn over it (the level sits beside the name instead)
  function kinPic(id) {
    const w = document.createElement('span'); w.className = 'kin-pic';
    w.appendChild(kinIcon(id));
    return w;
  }
  // a name with its level badge in front: the badge never shrinks, only the name is shortened
  const lvName = (name, lv) => `<b class="kn">${lv ? `<em class="lv-badge">${lv}</em>` : ''}<span>${name}</span></b>`;
  UI.lvName = lvName;
  // the theme line with the level badge in front of it (in narrow cards the name gets the full width)
  const lvTheme = (theme, lv) => `<i class="kt">${lv ? `<em class="lv-badge">${lv}</em>` : ''}<span>★${theme}</span></i>`;
  UI.lvTheme = lvTheme;
  // name; theme; then the level badge beside the HP bar (every line gets the card's full width)
  const kinLines = (k) => `<b>${k.name}</b><i>★${k.theme}</i><span class="kbar">${k.lv ? `<em class="lv-badge">${k.lv}</em>` : ''}<u><s style="transform:scaleX(${Math.max(0, k.hp / k.max)})"></s></u></span>`;
  UI.kinLines = kinLines;
  /* the fighter's theme, next to its name: words in it power it up */
  UI.setTheme = function (label, mult, lv) {
    const t = $('hero-theme'), l = $('hero-lv');
    t.hidden = !label;
    t.textContent = label ? `★${label}` : '';
    t.title = label ? `${label} words hit ×${mult}` : '';
    l.hidden = !lv; l.textContent = lv ? String(lv) : ''; l.title = lv ? 'Level ' + lv : '';
  };
  /* while typing: this word fits the theme */
  UI.wordTheme = function (label) {
    const t = $('word-theme');
    t.hidden = !label; t.textContent = label ? `★ ${label}` : '';
    $('word').classList.toggle('themed', !!label);
  };
  /* the swap key: who could be tagged in */
  let kinKey = '';
  UI.setKin = function (list, hasParty) {
    const btn = document.querySelector('.k-kin'), box = $('kin-icos');
    btn.dataset.state = list.length ? 'ready' : hasParty ? 'empty' : 'none';
    btn.setAttribute('aria-label', list.length ? 'swap in ' + list.map((k) => k.name.toLowerCase()).join(' or ') : 'no one to swap in');
    const key = list.map((k) => k.id).join(',');
    if (key === kinKey) return;
    kinKey = key; box.innerHTML = '';
    for (const k of list) box.appendChild(kinIcon(k.id));
    if (!list.length) UI.swapMenu(null);
  };
  /* pick who to tag in, when there are two */
  UI.swapMenu = function (list, pick) {
    const m = $('swapmenu');
    if (!list) { m.hidden = true; m.innerHTML = ''; return; }
    m.innerHTML = '<div class="sm-head">TAG IN WHO? <small>the foe grows restless</small></div>';
    for (const k of list) {
      const b = document.createElement('button'); b.className = 'sm-opt';
      b.appendChild(kinPic(k.id, k.lv));
      const t = document.createElement('span'); t.className = 'sm-txt';
      t.innerHTML = kinLines(k);
      b.appendChild(t);
      b.addEventListener('click', (ev) => { ev.stopPropagation(); UI.swapMenu(null); pick(k.id); });
      m.appendChild(b);
    }
    const x = document.createElement('button'); x.className = 'sm-x'; x.textContent = '✕';
    x.addEventListener('click', (ev) => { ev.stopPropagation(); UI.swapMenu(null); });
    m.appendChild(x);
    m.hidden = false;
  };
  /* the overworld party bar: three slots (the first follows you); reserves show while one is picked */
  UI.kinPic = kinPic;
  UI.party = function (slots, pick, reserves, onSlot, onReserve, note, boxBtn) {
    const bar = $('partybar');
    bar.innerHTML = '';
    const row = document.createElement('div'); row.className = 'pb-row';
    slots.forEach((k, i) => {
      const b = document.createElement('button');
      b.className = 'pb-slot' + (k ? '' : ' empty') + (pick === i ? ' picked' : '') + (k && k.hp <= 0 ? ' fainted' : '');
      if (k) {
        b.appendChild(kinPic(k.id, k.lv));
        const t = document.createElement('span'); t.className = 'pb-txt';
        t.innerHTML = kinLines(k);
        b.appendChild(t);
        if (i === 0) { const f = document.createElement('em'); f.className = 'pb-lead'; f.textContent = 'LEAD'; b.appendChild(f); }
        b.setAttribute('aria-label', `${k.name}, level ${k.lv}, ${k.theme}, ${k.hp} of ${k.max} HP` + (i === 0 ? ', leads' : ''));
      } else { b.textContent = '—'; b.setAttribute('aria-label', 'empty slot'); }
      b.addEventListener('click', () => onSlot(i));
      row.appendChild(b);
    });
    bar.appendChild(row);
    if (note || reserves.length || boxBtn) {
      const r = document.createElement('div'); r.className = 'pb-res';
      if (note) { const n = document.createElement('span'); n.textContent = note; r.appendChild(n); }
      if (boxBtn && !note) { const bb = document.createElement('button'); bb.className = 'pb-box'; bb.textContent = boxBtn.label; bb.addEventListener('click', boxBtn.fn); r.appendChild(bb); }
      for (const k of reserves) {
        const b = document.createElement('button'); b.className = 'pb-reserve';
        b.appendChild(kinPic(k.id, k.lv));
        b.setAttribute('aria-label', `swap in ${k.name}, level ${k.lv}, from storage`);
        b.addEventListener('click', () => onReserve(k.id));
        r.appendChild(b);
      }
      bar.appendChild(r);
    }
    bar.hidden = !slots.some(Boolean);
  };

  const ROMAN = ['I', 'II', 'III', 'IV'];
  /* rules: [{ text, sub, icon, sem }] bottom (oldest) first; newIdx marks the chip to animate */
  UI.setRules = function (rules, mult, newIdx, max = 4) {
    const box = $('chips');
    box.innerHTML = '';
    rules.forEach((r, i) => {
      const c = document.createElement('div');
      c.className = 'chip' + (r.sem ? ' sem' : '') + (i === newIdx ? ' new' : '');
      const n = document.createElement('span'); n.className = 'n'; n.textContent = ROMAN[i];
      const tx = document.createElement('span'); tx.className = 'tx'; tx.textContent = r.text;
      if (r.hl) { const h = document.createElement('b'); h.className = 'hl'; h.textContent = r.hl; tx.appendChild(h); }
      if (r.sub) { const s = document.createElement('small'); s.textContent = r.sub; tx.appendChild(s); }
      c.title = r.long || r.text;
      c.append(n, iconCanvas(r.icon), tx);
      box.appendChild(c);
    });
    const pips = $('pips');
    [...pips.children].forEach((p, i) => { p.classList.toggle('on', i < rules.length); p.hidden = i >= max; });
    pips.classList.toggle('full', rules.length >= max);
    $('mult').textContent = '×' + mult.toFixed(1);
  };
  /* per-chip live check against the typed word: true / false / null (no word) */
  /* while typing only satisfied rules light up; failed rules turn red only on a rejected cast */
  UI.liveChips = function (states, strict) {
    [...$('chips').children].forEach((c, i) => {
      c.classList.toggle('ok', states[i] === true);
      c.classList.toggle('bad', !!strict && states[i] === false);
    });
  };

  UI.setWord = function (w, state) {
    const box = $('word');
    box.classList.toggle('ok', state === 'ok');
    const want = w.length;
    const tiles = box.querySelectorAll('.tile');
    // keep existing tiles (so only the new letter pops)
    if (tiles.length > want) for (let i = want; i < tiles.length; i++) tiles[i].remove();
    for (let i = box.querySelectorAll('.tile').length; i < want; i++) {
      const t = document.createElement('span'); t.className = 'tile';
      box.insertBefore(t, box.querySelector('.caret'));
    }
    box.querySelectorAll('.tile').forEach((t, i) => { t.textContent = w[i].toUpperCase(); });
    const ph = box.querySelector('.ph');
    if (!want && !ph) { const p = document.createElement('span'); p.className = 'ph'; p.textContent = 'type a word…'; box.insertBefore(p, box.firstChild); }
    if (want && ph) ph.remove();
    const avail = box.clientWidth - 30;
    box.style.setProperty('--tile-w', Math.max(16, Math.min(30, Math.floor(avail / Math.max(1, want)) - 3)) + 'px');
  };
  UI.shakeWord = function () {
    const box = $('word');
    box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
    setTimeout(() => box.classList.remove('shake'), 340);
  };

  UI.bubble = function (word, x, y, mode) {
    const b = $('bubble');
    if (!word) { b.hidden = true; return; }
    $('bubble-word').textContent = word.toUpperCase();
    b.className = 'bubble' + (mode ? ' ' + mode : '');
    b.style.left = Math.round(x) + 'px'; b.style.top = Math.round(y) + 'px';
    b.hidden = false;
    // keep it on screen: slide the bubble in from the edge, and the tail back to the speaker
    const pw = b.parentElement ? b.parentElement.clientWidth : 0, w = b.offsetWidth;
    if (pw && w) {
      const cx = Math.min(Math.max(x, w / 2 + 6), pw - w / 2 - 6);
      b.style.left = Math.round(cx) + 'px';
      b.style.setProperty('--tail', Math.round(Math.min(Math.max(x - cx, -0.6 * w + 10), 0.4 * w - 14)) + 'px');
    }
  };
  UI.setMuted = (m) => $('mute').classList.toggle('off', m);

  SH.ui = UI;
})(typeof window !== 'undefined' ? window : globalThis);
