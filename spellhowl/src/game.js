/* Game flow: title -> camp -> battle -> results -> camp. Wires the pure battle module (battle.js)
 * to the scene (scene.js), HUD (ui.js) and audio (audio.js), and keeps progress in localStorage. */
(function (G) {
  'use strict';
  const SH = G.SH;
  const scene = SH.scene, UI = SH.ui, audio = SH.audio;
  const q = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const overlay = () => $('overlay');

  /* ------------------------------ save ------------------------------ */
  const SAVE_KEY = 'spellhowl.save.v1';
  const fresh = () => ({ level: 1, exp: 0, points: 0, maxHp: 100, hints: 3, parry: 0, defeated: [], best: null, muted: false, wins: 0, losses: 0, loot: [], bound: {} });
  const Save = {
    data: fresh(),
    exists: false,
    load() {
      try { const raw = localStorage.getItem(SAVE_KEY); if (raw) { Save.data = Object.assign(fresh(), JSON.parse(raw)); Save.exists = true; } } catch (e) { /* storage unavailable */ }
    },
    write() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(Save.data)); Save.exists = true; } catch (e) { /* private mode etc. */ } },
    reset() { const m = Save.data.muted; Save.data = fresh(); Save.data.muted = m; Save.write(); },
  };
  const expToNext = (lv) => 40 + 20 * (lv - 1);
  /* a species is ??? until first bound; the word that bound it becomes its name */
  const nameOf = (def) => (Save.data.bound && Save.data.bound[def.id] ? Save.data.bound[def.id].name : '???');

  /* ------------------------------ state ------------------------------ */
  const Game = { mode: 'title', battle: null, def: null, typed: '', paused: false, pendingHits: 0, endT: 0, lastResult: null, speed: 1 };

  function setMode(m) {
    Game.mode = m;
    document.body.dataset.mode = m;
    scene.mode = m;
    overlay().innerHTML = '';
    UI.bubble(null); toast(null);
    requestAnimationFrame(() => scene.resize());
  }

  let toastTimer = 0;
  function toast(msg, kind = '', ms = 1200) {
    const t = $('toast');
    clearTimeout(toastTimer);
    if (!msg) { t.hidden = true; return; }
    t.textContent = msg; t.className = 'toast ' + kind; t.hidden = false;
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    toastTimer = setTimeout(() => { t.hidden = true; }, ms);
  }

  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function button(cls, html, fn) {
    const b = document.createElement('button'); b.className = cls; b.innerHTML = html;
    b.addEventListener('click', () => { audio.unlock(); audio.sfx('select'); fn(); });
    return b;
  }

  /* ------------------------------ title ------------------------------ */
  function showTitle() {
    setMode('title');
    scene.bg.theme = 'hushwood'; scene.setEnemy(null); scene.hero.play('idle');
    const o = overlay();
    o.appendChild(el(`<div class="logo"><h1>SPELLHOWL</h1><div class="sub">A LEXICON OF FROST</div><div class="wip">working title</div></div>`));
    const box = el(`<div class="opts"></div>`);
    if (Save.exists && (Save.data.level > 1 || Save.data.defeated.length)) {
      box.appendChild(button('opt gold', `CONTINUE <small>Lv ${Save.data.level}</small>`, showCamp));
      box.appendChild(button('opt', `NEW JOURNEY`, () => { Save.reset(); showCamp(); }));
    } else {
      box.appendChild(button('opt gold', `BEGIN`, () => { Save.write(); showCamp(); }));
    }
    box.appendChild(button('opt', `HOW TO PLAY`, showHowTo));
    o.appendChild(box);
  }

  function showHowTo() {
    const back = Game.mode;
    overlay().innerHTML = '';
    const p = el(`<div class="win panel"><h2>HOW TO PLAY</h2><ul class="howto">
      <li><b>WEAK POINTS</b> are word rules. Type a word that obeys <i>all</i> of them and CAST.</li>
      <li>Each hit stacks a new rule (up to 4) and raises your multiplier. A word that obeys all 4 is an <b>OVERLOAD</b>: ×2.5 damage, a little healing, and the stack resets.</li>
      <li>Every word you land pushes the foe's <b>BITE</b> bar back. Longer, rarer words and deeper stacks push it further.</li>
      <li>Words of 8+ letters <b>STUN</b> the foe: its bite charge freezes for a moment.</li>
      <li>If you are bitten three times while the rules stay the same, the newest rule <b>CRUMBLES</b> away. The chip cracks a little more with each bite.</li>
      <li>The foe charges (<b>BITE</b> bar), then winds up and shows the word it will <b>devour</b>. That word is gone for good.</li>
      <li>Cast during the windup to <b>PARRY</b>: ×1.5 damage and the bite is cancelled.</li>
      <li>Long words, rare words and J Q X Z hit harder. Every word works once per battle.</li>
      <li>Play well to fill the <b>BIND</b> bar (overloads, parries, stuns, rare words). If it is full when the foe falls, you get one word that obeys four rules to <b>BIND</b> it. The word you first bind a kind of foe with becomes its name.</li>
      <li><b>SWAP</b> changes the newest rule but rouses the foe. <b>HINT</b> shows the first two letters of a good word.</li>
    </ul></div>`);
    p.appendChild(button('opt gold', 'BACK', () => (back === 'camp' ? showCamp() : showTitle())));
    overlay().appendChild(p);
  }

  /* ------------------------------ camp ------------------------------ */
  function showCamp() {
    setMode('camp');
    audio.unlock(); audio.enraged = false; audio.play('camp');
    scene.bg.theme = 'hushwood'; scene.setEnemy(null); scene.hero.play('idle');
    const d = Save.data;
    const need = expToNext(d.level);
    const p = el(`<div class="win panel"></div>`);
    p.innerHTML = `<h2>CAMP · THE HUSHWOOD</h2>
      <div class="row"><span class="k">WREN · Lv ${d.level}</span><span class="v">EXP ${d.exp} / ${need}</span></div>
      <div class="bar expbar"><i style="transform:scaleX(${Math.min(1, d.exp / need)})"></i></div>
      <div class="stats3"><span>HP <b>${d.maxHp}</b></span><span>HINTS <b>${d.hints}</b></span><span>WARD <b>+${d.parry.toFixed(2)}s</b></span></div>
      ${d.loot.length ? `<p class="dim">Pack: ${d.loot.join(' · ')}${d.best ? ` — best word ${d.best.word.toUpperCase()} (${d.best.dmg})` : ''}</p>` : ''}`;
    if (d.points > 0) {
      p.appendChild(el(`<p style="color:var(--teal3);margin-top:10px">Level up! Choose a gift${d.points > 1 ? ` (${d.points} left)` : ''}:</p>`));
      const gifts = el(`<div class="gifts"></div>`);
      const give = (fn) => () => { fn(); d.points--; Save.write(); audio.sfx('levelup'); showCamp(); };
      gifts.appendChild(button('gift', `+15 HP<small>max health</small>`, give(() => { d.maxHp += 15; })));
      gifts.appendChild(button('gift', `+1 HINT<small>per battle</small>`, give(() => { d.hints += 1; })));
      gifts.appendChild(button('gift', `+WARD<small>longer parry</small>`, give(() => { d.parry = +(d.parry + 0.12).toFixed(2); })));
      p.appendChild(gifts);
    }
    const opts = el(`<div class="opts"></div>`);
    SH.ENEMIES.forEach((e, i) => {
      const beaten = d.defeated.includes(e.id);
      const open = i === 0 || d.defeated.includes(SH.ENEMIES[i - 1].id);
      const next = open && !beaten;
      const b = button('opt' + (next ? ' gold' : ''), `${nameOf(e)} <small>${d.bound[e.id] ? '<span class="done">BOUND</span> · ' : ''}${beaten ? '<span class="done">CLEARED</span>' : open ? 'Lv ' + e.level : 'sealed'}</small>`, () => startBattle(e));
      if (!open) b.disabled = true;
      opts.appendChild(b);
    });
    opts.appendChild(button('opt', 'HOW TO PLAY', showHowTo));
    p.appendChild(opts);
    if (d.defeated.length === SH.ENEMIES.length) p.insertBefore(el(`<p class="dim">The Hushwood is quiet. Every word is yours again. (Fight any foe for EXP.)</p>`), opts);
    overlay().appendChild(p);
  }

  /* ------------------------------ battle ------------------------------ */
  function mulberry(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function startBattle(def) {
    Game.def = def;
    setMode('battle');
    audio.unlock(); audio.enraged = false; audio.stop(); audio.sfx('transition');
    scene.setEnemy(def.sprite, def.theme);
    scene.hero.play('idle');
    const d = Save.data;
    const seed = q.has('seed') ? +q.get('seed') : ((Date.now() ^ 0x5bd1e995) >>> 0);
    Game.typed = ''; Game.pendingHits = 0; Game.endT = 0;
    Game.battle = SH.battle.create(def, { maxHp: d.maxHp, hints: d.hints, parryBonus: d.parry }, { rng: mulberry(seed), on: onEvent });
    const b = Game.battle;
    UI.setFoe(nameOf(def), 1, 'Lv ' + def.level, false);
    UI.setBind(0);
    Game.binding = null; Game.bindOutcome = null;
    UI.setHero(b.hp, b.maxHp); UI.setHints(b.hints); UI.setCharge(b.charge, false);
    document.querySelector('.rules-head .hdr').textContent = 'WEAK POINTS';
    UI.setRules(b.stack.rules, b.stack.mult(), 0);
    refreshWord();
    Game.paused = true;
    scene.transition(false, 0.7);
    const fast = q.has('fast');
    setTimeout(() => toast(nameOf(def) + ' APPEARS!', 'info', 1300), fast ? 0 : 350);
    setTimeout(() => {
      if (Game.battle !== b) return;
      scene.showBanner('FIGHT!', 'combo', 0.8); audio.play('battle'); Game.paused = false;
    }, fast ? 50 : 1500);
  }

  function refreshWord() {
    const b = Game.battle; if (!b) return;
    const stack = Game.binding ? Game.binding.stack : b.stack;
    const w = Game.typed;
    const c = w ? stack.check(w) : null;
    UI.setWord(w, c && c.ok ? 'ok' : '');
    UI.liveChips(stack.rules.map((r, i) => (w ? !c.fails[i] : null)));
  }

  function bubblePos() {
    const [mx, my] = scene.enemy.anchor('mouth');
    return scene.toCss(mx + 4, my - 14);
  }

  const INVALID = { unknown: 'NOT A WORD I KNOW', used: 'ALREADY SPOKEN', burned: 'THAT WORD WAS DEVOURED', rules: 'MISSES A WEAK POINT', short: 'TOO SHORT' };
  let bubbleWord = '';

  function onEvent(type, data) {
    const b = Game.battle, e = scene.enemy, h = scene.hero;
    if (!b) return;
    switch (type) {
      case 'windup':
        e.play('windup', { fps: 8 }); e.jitter = 1;
        audio.sfx('windup');
        bubbleWord = data.word || 'GRRRH…';
        UI.bubble(bubbleWord, ...bubblePos());
        break;
      case 'lunge': {
        e.jitter = 0;
        UI.bubble(bubbleWord, ...bubblePos(), 'eat');
        e.play('lunge', { fps: 14, loop: false, hold: 0.3 });
        const [mx] = e.anchor('mouth');
        const hx = h.x + h.box.x1;
        scene.tween(e, 'dx', hx - (mx - e.dx) + 6, 0.14, (k) => k * k);
        break;
      }
      case 'bite': {
        audio.sfx('bite');
        scene.stop(4); scene.shake(4, 0.3); scene.flashScreen('crim1', 0.1, 0.16);
        h.flashT = 0.2;
        if (b.hp <= 0) h.play('down', { loop: true }); else h.play('hurt', { fps: 6, hold: 0.25 });
        const [hx, hy] = h.center();
        scene.text(hx, hy - 16, String(data.dmg), 'hurt');
        scene.burst(hx + 4, hy, ['white', 'snow1', 'crim1', 'crim0'], 10, 60);
        UI.setHero(b.hp, b.maxHp);
        if (data.word && Game.typed === data.word) toast('DEVOURED!', '', 900);
        setTimeout(() => UI.bubble(null), 200);
        scene.tween(e, 'dx', 0, 0.4, (k) => 1 - (1 - k) * (1 - k), () => { if (b.state !== 'won') e.play('idle'); });
        refreshWord();
        break;
      }
      case 'hit': {
        Game.typed = ''; refreshWord();
        audio.sfx('cast');
        h.play('cast', { fps: 12, hold: 0.18 });
        if (data.parry) {
          e.jitter = 0; e.play('stagger');
          UI.bubble(bubbleWord, ...bubblePos(), 'parried');
          setTimeout(() => UI.bubble(null), 420);
          audio.sfx('parry');
          scene.showBanner('PARRY!', 'parry');
          scene.flashScreen('ice1', 0.12, 0.35);
        }
        Game.pendingHits++;
        scene.castLetters(data.word, () => {
          Game.pendingHits--;
          const [cx, cy] = e.center();
          const big = data.parry || data.overload || data.dmg >= 70;
          scene.stop(data.overload ? 5 : 3); scene.shake(data.overload ? 5 : data.parry ? 3 : 2, 0.22);
          e.flashT = 0.16;
          audio.sfx('impact', data.combo);
          scene.burst(cx, cy, data.overload ? ['white', 'vio3', 'vio2', 'vio1'] : ['white', 'pale', 'gold', 'amber'], data.overload ? 22 : 14, data.overload ? 95 : 70);
          scene.text(cx, cy - 18, String(data.dmg), data.overload ? 'over' : data.parry ? 'crit' : 'dmg', { size: big ? 16 : 8 });
          if (data.combo > 1) scene.text(cx + 20, cy - 36, `${data.combo} COMBO`, 'combo', { vy: -14, g: 0, life: 0.9 });
          if (data.rare) scene.text(cx - 18, cy + 4, 'RARE!', 'heal', { vy: -10, g: 0, life: 0.7 });
          if (data.push >= 0.08) UI.pushCharge();
          if (data.stun && b.state === 'stunned') showStun(b.stunDur - b.stateT);
          else if (!data.parry && e.anim === 'idle') e.play('recoil', { fps: 8, hold: 0.15 });
          UI.setFoe(nameOf(Game.def), b.foeHp / b.foeMax, b.enraged ? 'ENRAGED' : 'Lv ' + Game.def.level, b.enraged);
          if (data.overload) {
            scene.showBanner('OVERLOAD!', 'over', 1.0);
            scene.flashScreen('vio3', 0.18, 0.35);
            audio.sfx('overload');
            if (data.heal) { const [hx, hy] = h.center(); scene.text(hx, hy - 20, '+' + data.heal, 'heal'); audio.sfx('heal'); }
            UI.setHero(b.hp, b.maxHp);
          }
          if (b.state === 'won' && Game.pendingHits === 0) victory();
        });
        break;
      }
      case 'rules': {
        const render = () => { if (Game.battle !== b) return; UI.setRules(b.stack.rules, b.stack.mult(), data.newIdx); UI.setCracks(b.cracks); refreshWord(); };
        if (data.crumble) setTimeout(render, 480); else render();   // let the crumbling chip fall first
        break;
      }
      case 'bindfill':
        UI.setBind(b.bind);
        if (data.full) {
          audio.sfx('bindfull');
          toast('BINDING INK FULL · FINISH IT TO BIND', 'good', 1600);
        }
        break;
      case 'crack':
        audio.sfx('crack');
        UI.setCracks(b.cracks);
        toast(data.count >= 2 ? 'ONE MORE BITE AND IT BREAKS' : 'THE NEWEST RULE IS CRACKING', 'info', 1100);
        break;
      case 'crumble':
        audio.sfx('crumble');
        UI.crumbleTop();
        toast(data.reroll ? 'THE RULE SHATTERS · A NEW ONE FORMS' : 'A RULE CRUMBLES AWAY', 'good', 1300);
        break;
      case 'stun':
        if (!data.fromCast) showStun(data.dur);   // cast stuns show when the letters land
        break;
      case 'unstun':
        scene.dizzy = 0;
        if (e.anim === 'stagger') e.play('idle');
        break;
      case 'invalid':
        audio.sfx('invalid');
        UI.shakeWord(); scene.shake(1, 0.12);
        UI.liveChips(b.stack.rules.map((r, i) => !data.fails[i]), true);
        toast(INVALID[data.reason] || 'NO EFFECT', '', 1100);
        break;
      case 'swap':
        audio.sfx('swap');
        scene.showBanner('SWAP', 'over', 0.6);
        toast('THE FOE GROWS RESTLESS', 'info', 1000);
        break;
      case 'hint':
        audio.sfx('hint');
        Game.typed = data.prefix; refreshWord(); UI.setHints(data.left);
        toast(`HINT: ${data.prefix.toUpperCase()}…`, 'good', 1400);
        break;
      case 'enrage':
        audio.sfx('enrage'); audio.enraged = true;
        scene.enrage = 1; scene.shake(3, 0.5);
        scene.showBanner('ENRAGED!', 'burn', 1.0);
        UI.setFoe(nameOf(Game.def), b.foeHp / b.foeMax, 'ENRAGED', true);
        break;
      case 'lost':
        Game.endT = 0.01;
        e.play('idle');
        setTimeout(() => { audio.jingle('defeat'); scene.showBanner('WREN FALLS', 'hurt', 2.0); }, 400);
        setTimeout(() => showResults(false), 2600);
        break;
    }
  }

  /* a long word dazes the foe: dizzy stars, stagger loop, frozen bite bar */
  function showStun(dur) {
    const e = scene.enemy;
    if (!e || !Game.battle || Game.battle.state !== 'stunned') return;
    e.jitter = 0; e.play('stagger');
    scene.dizzy = Math.max(0.2, dur);
    const [hx, hy] = e.anchor('head');
    scene.text(hx - 6, hy - 30, 'STUNNED!', 'parry', { vy: -8, g: 0, life: 1.1 });
    audio.sfx('stun');
  }

  function victory() {
    if (Game.endT) return;
    if (Game.battle && Game.battle.bind >= 1) { startBinding(); return; }
    Game.endT = 0.01;
    const e = scene.enemy;
    UI.bubble(null);
    setTimeout(() => { e.dissolve = 0; audio.sfx('dissolve'); }, 250);
    setTimeout(() => { audio.jingle('victory'); scene.hero.play('victory', { loop: true }); scene.showBanner('VICTORY!', 'combo', 1.8); }, 700);
    setTimeout(() => showResults(true), 3000);
  }

  /* ------------------------------ binding ------------------------------ */
  /* The ink was full when the foe fell: it is held in a rune circle and Wren gets ONE word that
   * must obey four fresh rules. Typos and spent words do not use up the chance; a real word that
   * misses a rule does. */
  function startBinding() {
    const b = Game.battle, def = Game.def, e = scene.enemy;
    Game.endT = 0.01;
    UI.bubble(null);
    const profile = Object.assign({}, def, { menus: [['easy'], ['easy'], ['easy', 'medium'], ['medium']], semChance: [0.25, 0.2, 0.2, 0.2], reserve: 10 });
    const st = SH.rules.createStack(profile, b.rng);
    for (const w of b.stats.words) { const i = SH.lexicon.idx(w); if (i >= 0) st.used.add(i); }
    st.growTo(4);
    Game.binding = { stack: st, done: false };
    Game.typed = '';
    Game.mode = 'bind'; document.body.dataset.mode = 'bind';
    e.jitter = 0; e.play('stagger');
    scene.binding = 1; scene.enrage = 0;
    audio.stop(); audio.sfx('bindstart');
    scene.showBanner('BIND IT!', 'over', 1.4);
    UI.setRules(st.rules, st.mult(), -1);
    document.querySelector('.rules-head .hdr').textContent = 'BINDING · ONE WORD';
    UI.setCharge(1, false, true); $('charge-label').textContent = 'ONE TRY';
    refreshWord();
    setTimeout(() => toast('ONE WORD THAT OBEYS ALL FOUR RULES', 'info', 2200), 900);
  }

  function bindCast() {
    const B = Game.binding;
    if (!B || B.done || !Game.typed) return;
    const w = Game.typed;
    const c = B.stack.check(w);
    if (!c.ok && c.reason !== 'rules') {   // typo, too short or spent: shake, the chance is kept
      audio.sfx('invalid'); UI.shakeWord();
      toast(INVALID[c.reason] + ' · TRY AGAIN', '', 1300);
      return;
    }
    B.done = true;
    const def = Game.def, d = Save.data, e = scene.enemy;
    Game.typed = ''; refreshWord();
    if (c.ok) {
      const first = !d.bound[def.id];
      if (first) d.bound[def.id] = { name: w.toUpperCase(), word: w };
      Game.bindOutcome = { bound: true, word: w, name: d.bound[def.id].name, named: first };
      Save.write();
      audio.sfx('cast'); scene.hero.play('cast', { fps: 12, hold: 0.25 });
      scene.castLetters(w, () => {
        audio.sfx('overload'); scene.flashScreen('pale', 0.25, 0.5); scene.stop(6); scene.shake(3, 0.3);
        e.dissolve = 0; scene.binding = 2;
        scene.showBanner('BOUND!', 'over', 1.4);
        if (first) setTimeout(() => { scene.showBanner(w.toUpperCase(), 'combo', 1.8); UI.setFoe(nameOf(def), 0, 'BOUND', false); toast(`ITS NAME IS ${w.toUpperCase()}`, 'good', 2200); }, 1100);
        setTimeout(() => { audio.jingle('victory'); scene.hero.play('victory', { loop: true }); }, 900);
        setTimeout(() => { scene.binding = 0; showResults(true); }, first ? 4000 : 3000);
      });
    } else {
      Game.bindOutcome = { bound: false, word: w };
      audio.sfx('crumble');
      UI.liveChips(B.stack.rules.map((r, i) => !c.fails[i]), true);
      toast('THE BINDING FAILS · IT SLIPS AWAY', '', 1800);
      setTimeout(() => { scene.binding = 0; e.dissolve = 0; audio.sfx('dissolve'); }, 700);
      setTimeout(() => { audio.jingle('victory'); scene.hero.play('victory', { loop: true }); scene.showBanner('VICTORY', 'combo', 1.4); }, 1300);
      setTimeout(() => showResults(true), 3400);
    }
  }

  /* ------------------------------ results ------------------------------ */
  function showResults(won) {
    const b = Game.battle, def = Game.def, s = b.stats, d = Save.data;
    Game.battle = null; Game.binding = null;
    const exp = won ? def.exp + 5 * s.parries + 5 * s.overloads : Math.round(def.exp * 0.25);
    d.exp += exp;
    let ups = 0;
    while (d.exp >= expToNext(d.level)) { d.exp -= expToNext(d.level); d.level++; d.points++; ups++; }
    const firstWin = won && !d.defeated.includes(def.id);
    if (won) { if (firstWin) { d.defeated.push(def.id); d.loot.push(def.loot); } d.wins++; } else d.losses++;
    if (s.best && (!d.best || s.best.dmg > d.best.dmg)) d.best = s.best;
    Save.write();
    setMode('results');
    if (ups) setTimeout(() => audio.sfx('levelup'), 300);
    const mins = Math.floor(s.time / 60), secs = Math.round(s.time % 60);
    const p = el(`<div class="win panel"></div>`);
    const bo = Game.bindOutcome;
    p.innerHTML = `<h2 class="${won ? '' : 'bad'}">${won ? (bo && bo.bound ? 'BOUND · ' : 'VICTORY · ') + nameOf(def) : 'DEFEAT · ' + nameOf(def)}</h2>
      <div class="row"><span class="k">Damage dealt</span><span class="v">${s.damage}</span></div>
      <div class="row"><span class="k">Best word</span><span class="v gold">${s.best ? s.best.word.toUpperCase() + ' · ' + s.best.dmg : '—'}</span></div>
      <div class="row"><span class="k">Longest word</span><span class="v">${s.longest ? s.longest.toUpperCase() : '—'}</span></div>
      <div class="row"><span class="k">Max stack depth</span><span class="v">${s.maxDepth}</span></div>
      <div class="row"><span class="k">Parries · Overloads</span><span class="v">${s.parries} · ${s.overloads}</span></div>
      <div class="row"><span class="k">Words spoken · devoured</span><span class="v">${s.casts} · ${s.burned.length}</span></div>
      <div class="row"><span class="k">Time</span><span class="v">${mins}:${String(secs).padStart(2, '0')}</span></div>
      <div class="row"><span class="k">EXP</span><span class="v gold">+${exp}${ups ? ' · LEVEL UP!' : ''}</span></div>
      ${firstWin ? `<div class="row"><span class="k">Loot</span><span class="v gold">★ ${def.loot.toUpperCase()}</span></div>` : ''}
      <div class="row"><span class="k">Binding</span><span class="v ${bo && bo.bound ? 'gold' : ''}">${!bo ? (won ? 'ink not full' : '—') : bo.bound ? (bo.named ? 'BOUND · named ' + bo.name : 'BOUND with ' + bo.word.toUpperCase()) : 'slipped away'}</span></div>`;
    const opts = el(`<div class="opts"></div>`);
    if (!won) opts.appendChild(button('opt gold', 'TRY AGAIN', () => startBattle(def)));
    opts.appendChild(button('opt' + (won ? ' gold' : ''), ups ? 'TO CAMP <small>choose a gift</small>' : 'TO CAMP', showCamp));
    p.appendChild(opts);
    overlay().appendChild(p);
    Game.lastResult = { won, stats: s, exp };
  }

  /* ------------------------------ input ------------------------------ */
  function onKey(k) {
    audio.unlock();
    const b = Game.battle;
    if (Game.mode === 'bind' && Game.binding && !Game.binding.done) {
      if (k === '<') { Game.typed = Game.typed.slice(0, -1); audio.sfx('del'); }
      else if (k === '!') return bindCast();
      else if (k === '?' || k === '~') return;
      else if (/^[a-z]$/.test(k) && Game.typed.length < 15) { Game.typed += k; audio.sfx('key', k.charCodeAt(0)); }
      refreshWord();
      return;
    }
    if (Game.mode !== 'battle' || !b || Game.paused || b.state === 'won' || b.state === 'lost') return;
    if (k === '<') { Game.typed = Game.typed.slice(0, -1); audio.sfx('del'); }
    else if (k === '!') { if (Game.typed) b.cast(Game.typed); return; }
    else if (k === '?') { if (!b.hint()) { audio.sfx('invalid'); toast(b.hints <= 0 ? 'NO HINTS LEFT' : 'NO HINT', '', 900); } return; }
    else if (k === '~') { b.swap(); return; }
    else if (/^[a-z]$/.test(k) && Game.typed.length < 15) { Game.typed += k; audio.sfx('key', k.charCodeAt(0)); }
    refreshWord();
  }

  /* ------------------------------ boot + loop ------------------------------ */
  async function boot() {
    try { await Promise.all([document.fonts.load('8px "Press Start 2P"'), document.fonts.load('20px VT323')]); } catch (e) { /* fonts optional */ }
    await SH.lexicon.load(SH.LEXICON_B64);
    Save.load();
    audio.setMuted(!!Save.data.muted);
    scene.init($('scene'), $('stage'));
    UI.init({
      key: onKey,
      mute: () => { audio.unlock(); Save.data.muted = !Save.data.muted; audio.setMuted(Save.data.muted); UI.setMuted(Save.data.muted); Save.write(); },
    });
    UI.setMuted(!!Save.data.muted);
    window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
    window.addEventListener('keydown', () => audio.unlock(), { once: true });
    document.addEventListener('visibilitychange', () => { Game.hiddenPause = document.hidden; });
    new ResizeObserver(() => scene.resize()).observe($('stage'));
    scene.resize();
    const start = q.get('enemy') && SH.enemyById(q.get('enemy'));
    if (start) startBattle(start); else showTitle();
    let last = performance.now();
    function frame(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      const b = Game.battle;
      if (b && Game.mode === 'battle' && !Game.paused && !Game.hiddenPause) {
        b.update(dt * Game.speed);
        UI.setCharge(b.charge, b.state === 'windup' || b.state === 'lunge', b.state === 'stunned');
        if ((b.state === 'windup' || b.state === 'lunge') && bubbleWord) UI.bubble(bubbleWord, ...bubblePos(), b.state === 'lunge' ? 'eat' : '');
      }
      scene.update(dt);
      scene.draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    SH.game = { Game, Save, scene, UI, onKey, startBattle, showCamp, showTitle, showResults, ready: true };
  }
  boot().catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#fff;position:fixed;inset:0;z-index:99">${e.stack || e}</pre>`); });
})(typeof window !== 'undefined' ? window : globalThis);
