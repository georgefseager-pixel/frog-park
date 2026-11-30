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
  const fresh = () => ({ level: 1, exp: 0, maxHp: 100, palPower: 0, parry: 0, defeated: [], best: null, muted: false, wins: 0, losses: 0, loot: [], bound: {}, hp: 100, pos: null, flags: {} });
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
    scene.bg.theme = 'meadow'; scene.setEnemy(null); scene.hero.play('idle');
    const o = overlay();
    o.appendChild(el(`<div class="logo"><h1>SPELLHOWL</h1><div class="sub">WORDS · CRITTERS · FRIENDS</div><div class="wip">working title</div></div>`));
    const box = el(`<div class="opts"></div>`);
    if (Save.exists && (Save.data.pos || Save.data.level > 1 || Save.data.defeated.length)) {
      box.appendChild(button('opt gold', `CONTINUE <small>Lv ${Save.data.level}</small>`, continueGame));
      box.appendChild(button('opt', `NEW ADVENTURE`, newGame));
    } else {
      box.appendChild(button('opt gold', `BEGIN`, newGame));
    }
    box.appendChild(button('opt', `HOW TO PLAY`, showHowTo));
    o.appendChild(box);
  }

  function showHowTo() {
    const back = Game.mode;
    overlay().innerHTML = '';
    const p = el(`<div class="win panel"><h2>HOW TO PLAY</h2><ul class="howto">
      <li><b>WEAK POINTS</b> are word rules. Type a word that obeys <i>all</i> of them and CAST.</li>
      <li>Each hit stacks a new rule (up to 3 for the critters around Petalbrook) and raises your multiplier. A word that obeys a full stack is an <b>OVERLOAD</b>: ×2.5 damage, a little healing, and the stack resets.</li>
      <li>Every word you land pushes the foe's <b>BITE</b> bar back. Longer, rarer words and deeper stacks push it further.</li>
      <li>Words of 8+ letters <b>STUN</b> the foe: its bite charge freezes for a moment.</li>
      <li>The foe charges (<b>BITE</b> bar), then winds up and shows the word it will <b>gobble</b>. That word is gone for good.</li>
      <li>Cast during the windup to <b>PARRY</b>: ×1.5 damage and the bite is cancelled.</li>
      <li>Long words, rare words and J Q X Z hit harder. Every word works once per battle.</li>
      <li>The <b>BIND</b> bar fills as you hit: every word helps, and overloads (a word that obeys a full stack of rules), parries, 8+ letter words and rare words help most. Longer words hit harder, but when the rules keep words short (LENGTH 5, VOWELS 1) a word as long as they allow counts as LONG, so short-word rules never cost you damage or binding. If it is full when the foe falls, you get one word that obeys a full stack of rules to <b>BIND</b> it. The word you first bind a kind of foe with becomes its name.</li>
      <li><b>FRIENDS</b>: when a critter you have named has a name that fits every rule on screen, it appears in the bottom-left button. Tap it and it bounds in to help with a big hit, once per fight. The more rules its name fits, the harder it hits, so it can pay to wait.</li>
      <li>Fights give EXP. Each new level adds 10 max HP and brings a perk: your friends hit harder, or you get a little longer to <b>PARRY</b>.</li>
      <li><b>SWAP</b> changes the newest rule but rouses the foe.</li>
    </ul></div>`);
    p.appendChild(button('opt gold', 'BACK', () => (back === 'world' ? showMenu() : showTitle())));
    overlay().appendChild(p);
  }

  /* ------------------------------ overworld ------------------------------ */
  const World = SH.world;
  const WorldState = {
    gateOpen: () => Save.data.defeated.includes('moss'),
    flag: (f) => !!Save.data.flags[f],
    boundCount: () => Object.keys(Save.data.bound).length,
    boundNames: () => Object.values(Save.data.bound).map((b) => b.name),
    elderLines: () => {
      const d = Save.data;
      if (d.flags.kingDown) return ['You did it! Honey Hill is quiet, and the bees are back to work.', 'Listen: the children are making up words again. Silly ones.', 'That is how you know the words are safe. Well done, Wren.'];
      if (d.defeated.includes('moss')) return ['Bea says she has opened the hill path for you.', 'At the top waits the big one: a queen bee who has been gobbling up our words instead of honey. She is ever so hungry.', 'Have a cup of tea with your gran first. And remember: a word that obeys three rules can bind even it.'];
      if (d.defeated.includes('jelly')) return ['You calmed a jelly! Splendid.', 'East of the village is the Mossy Glade. The grumpy mushroom folk there are friends with the big one on Honey Hill.', 'Calm one of them down, and Bea will let you up the hill.'];
      return ['Ah, Wren! Good morning! Mind the books, they bite. Well, nibble.', 'Something on Honey Hill has been eating our words. Every day the village forgets a few more.', 'Its little critters hide in the long grass. Beat them with words that obey their weak points.', 'Play well (three-rule words, parries, long words, rare words) and the BIND bar fills. Beat a critter with it full and you can bind it with one perfect word. It takes that word as its name!', 'Start with the jellies in Clover Meadow, south of the village. If you get bumped about, go home to your gran.'];
    },
  };

  function setWorldMode() {
    Game.mode = 'world'; document.body.dataset.mode = 'world'; scene.mode = 'world';
    overlay().innerHTML = ''; UI.bubble(null); toast(null);
    requestAnimationFrame(() => World.resize($('scene'), $('stage')));
  }
  function playAreaMusic(m) { audio.unlock(); audio.enraged = false; audio.play(m.music === 'battle' ? 'wild' : 'camp'); }

  function newGame() {
    Save.reset();
    enterWorld('town', 3, 7, 'down');
    setTimeout(() => say(['What a lovely morning in Petalbrook!', 'The flowers are out, the bees are busy... and someone has nibbled the end off the word "breakfast".', 'Prof. Fennel will know what is going on. The Word Lab is the house with the sky-blue roof, across the green.'], { name: 'WREN' }), 500);
  }
  function continueGame() {
    const p = Save.data.pos || { map: 'town', x: 3, y: 7, dir: 'down' };
    enterWorld(p.map, p.x, p.y, p.dir);
  }
  function enterWorld(map, x, y, dir) {
    setWorldMode();
    World.enter(map, x, y, dir);
    savePos();
  }
  function savePos() { if (World.map) { Save.data.pos = { map: World.map.id, x: World.x, y: World.y, dir: World.dir }; Save.write(); } }

  /* dialogue: typewriter text in a window over the scene; A / tap advances */
  const Dlg = { lines: null, i: 0, shown: 0, opts: null };
  function say(lines, opts = {}) {
    Dlg.lines = lines; Dlg.i = 0; Dlg.opts = opts; Dlg.shown = 0;
    $('dlg-name').textContent = opts.name || ''; $('dlg-name').hidden = !opts.name;
    $('dialog').hidden = false; $('dlg-choices').innerHTML = '';
    renderDlg();
  }
  function renderDlg() {
    const full = Dlg.lines[Dlg.i];
    $('dlg-text').textContent = full.slice(0, Math.floor(Dlg.shown));
    const last = Dlg.i === Dlg.lines.length - 1, done = Dlg.shown >= full.length;
    $('dialog').classList.toggle('more', done && !(last && Dlg.opts.choices));
    if (done && last && Dlg.opts.choices && !$('dlg-choices').children.length) {
      for (const c of Dlg.opts.choices) $('dlg-choices').appendChild(button('opt', c.label, () => { closeDlg(); c.fn(); }));
    }
  }
  function advanceDlg() {
    if (!Dlg.lines) return;
    const full = Dlg.lines[Dlg.i];
    if (Dlg.shown < full.length) { Dlg.shown = full.length; renderDlg(); return; }
    if (Dlg.i === Dlg.lines.length - 1 && Dlg.opts.choices) return;
    audio.sfx('select');
    if (Dlg.i < Dlg.lines.length - 1) { Dlg.i++; Dlg.shown = 0; renderDlg(); return; }
    const then = Dlg.opts.then; closeDlg(); if (then) then();
  }
  function closeDlg() { Dlg.lines = null; $('dialog').hidden = true; $('dlg-choices').innerHTML = ''; }
  const talking = () => !!Dlg.lines || Game.menuOpen;

  function innRest(npc) {
    const d = Save.data;
    say(['Hello, sweet pea!', d.hp < d.maxHp ? 'You look all bumped about. A cup of tea and a little nap?' : 'A cup of tea and a little nap? I will write down your adventure in my diary.'], {
      name: npc.name,
      choices: [
        { label: 'NAP <small>restores HP · saves</small>', fn: () => {
          d.hp = d.maxHp; savePos();
          World.fade = { t: 0, dur: 0.5, out: true, done: () => { audio.sfx('heal'); World.fade = { t: 0, dur: 0.6, out: false, done: null };
            say([`You nap in the sunshine. HP fully restored (${d.maxHp}).`, 'Gran writes your adventure in her diary.'], { name: npc.name }); } };
        } },
        { label: 'NOT NOW', fn: () => say(['Off you go then! The kettle is always on.'], { name: npc.name }) },
      ],
    });
  }

  function worldBattle(enemyId, info) {
    const def = SH.enemyById(enemyId);
    Game.fromWorld = info; savePos();
    audio.sfx('notice');
    setTimeout(() => startBattle(def, info.theme), 250);
  }

  function backToWorld(won) {
    const info = Game.fromWorld || {};
    Game.fromWorld = null;
    const d = Save.data;
    if (!won) {
      d.hp = d.maxHp;
      enterWorld('home', 5, 4, 'down');
      World.busy = false; World.cooldown = 1;
      playAreaMusic(World.map);
      setTimeout(() => say(['...the smell of toast. The kettle, singing.', 'Gran found you having a lie-down in the long grass and brought you home.', 'Your words are still yours, sweet pea. Try again when you are ready.'], { name: 'GRAN' }), 400);
      return;
    }
    if (info.boss) d.flags[info.boss] = true;
    const p = d.pos || { map: 'town', x: 3, y: 7, dir: 'down' };
    setWorldMode();
    if (!World.map || World.map.id !== p.map) World.enter(p.map, p.x, p.y, p.dir);
    World.resolveEncounter(info.roamer, true);
    if (info.boss && World.boss) World.boss.gone = true;
    playAreaMusic(World.map);
    savePos();
    if (info.boss) setTimeout(() => say(['The queen bee hiccups out every word she ever swallowed.', 'They flutter back down the hill like butterflies.', 'Petalbrook will want to hear about this!'], { name: 'WREN' }), 600);
  }

  /* the menu: HP, the creatures you have named, help, sound */
  function showMenu() {
    Game.menuOpen = true;
    const d = Save.data, need = expToNext(d.level);
    overlay().innerHTML = '';
    const p = el(`<div class="win panel"></div>`);
    p.innerHTML = `<h2>WREN · Lv ${d.level}</h2>
      <div class="row"><span class="k">HP</span><span class="v">${d.hp} / ${d.maxHp}</span></div>
      <div class="row"><span class="k">EXP to next level</span><span class="v">${d.exp} / ${need}</span></div>
      <div class="bar expbar"><i style="transform:scaleX(${Math.min(1, d.exp / need)})"></i></div>
      <p class="dim" style="margin-top:8px">Named critters: ${SH.ENEMIES.map((e) => d.bound[e.id] ? '<b style="color:var(--gold)">' + d.bound[e.id].name + '</b>' : '???').join(' · ')}</p>
      ${d.loot.length ? `<p class="dim">Pack: ${d.loot.join(' · ')}</p>` : ''}`;
    const opts = el(`<div class="opts"></div>`);
    opts.appendChild(button('opt gold', 'BACK TO ADVENTURE', closeMenu));
    opts.appendChild(button('opt', 'HOW TO PLAY', () => { showHowTo(); }));
    opts.appendChild(button('opt', d.muted ? 'SOUND: OFF' : 'SOUND: ON', () => { d.muted = !d.muted; audio.setMuted(d.muted); UI.setMuted(d.muted); Save.write(); showMenu(); }));
    opts.appendChild(button('opt', 'SAVE & QUIT TO TITLE', () => { closeMenu(); savePos(); showTitle(); }));
    p.appendChild(opts);
    overlay().appendChild(p);
  }
  function closeMenu() { Game.menuOpen = false; overlay().innerHTML = ''; }

  /* ------------------------------ battle ------------------------------ */
  function mulberry(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function startBattle(def, theme) {
    Game.def = def;
    Game.menuOpen = false; closeDlg();
    setMode('battle');
    audio.unlock(); audio.enraged = false; audio.stop(); audio.sfx('transition');
    scene.setEnemy(def.sprite, theme || def.theme);
    scene.hero.play('idle');
    const d = Save.data;
    const seed = q.has('seed') ? +q.get('seed') : ((Date.now() ^ 0x5bd1e995) >>> 0);
    Game.typed = ''; Game.pendingHits = 0; Game.endT = 0;
    Game.battle = SH.battle.create(def, { maxHp: d.maxHp, hp: Math.max(1, Math.min(d.maxHp, d.hp || d.maxHp)), palPower: d.palPower || 0, parryBonus: d.parry }, { rng: mulberry(seed), on: onEvent });
    const b = Game.battle;
    UI.setFoe(nameOf(def), 1, 'Lv ' + def.level, false);
    UI.setBind(0);
    Game.binding = null; Game.bindOutcome = null;
    UI.setHero(b.hp, b.maxHp); UI.setCharge(b.charge, false);
    refreshPal();
    document.querySelector('.rules-head .hdr').textContent = 'WEAK POINTS';
    UI.setRules(b.stack.rules, b.stack.mult(), 0, b.stack.max);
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

  /* the FRIEND slot: the named critter (longest name first) whose name fits every rule right now */
  function palFor(b) {
    const d = Save.data;
    const named = SH.ENEMIES.filter((e) => d.bound[e.id]).map((e) => ({ id: e.id, name: d.bound[e.id].name, word: d.bound[e.id].word }));
    if (!named.length) return { state: 'none' };
    if (b.palUsed) return Object.assign({}, b.palUsedBy || named[0], { state: 'used' });
    const fit = named.filter((n) => b.palFits(n.word)).sort((x, y) => y.word.length - x.word.length)[0];
    return Object.assign({}, fit || named[0], { state: fit ? 'ready' : 'idle' });
  }
  function refreshPal() {
    const b = Game.battle; if (!b) return;
    const p = palFor(b);
    const before = Game.palState;
    Game.palState = p.state;
    UI.setPal(p.id, p.name, p.state);
    if (p.state === 'ready' && before !== 'ready' && Game.mode === 'battle') audio.sfx('notice');
    Game.pal = p;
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

  const INVALID = { unknown: 'NOT A WORD I KNOW', used: 'ALREADY SPOKEN', burned: 'THAT WORD WAS GOBBLED', rules: 'MISSES A WEAK POINT', short: 'TOO SHORT' };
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
        scene.burst(hx + 4, hy, ['white', 'blush', 'pink', 'rose'], 10, 60);
        UI.setHero(b.hp, b.maxHp);
        if (data.word && Game.typed === data.word) toast('GOBBLED!', '', 900);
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
          else if (data.long && !data.overload && !data.parry) scene.text(cx - 18, cy + 4, 'LONG!', 'heal', { vy: -10, g: 0, life: 0.7 });
          if (data.push >= 0.08) UI.pushCharge();
          if (data.stun && b.state === 'stunned') showStun(b.stunDur - b.stateT);
          else if (!data.parry && e.anim === 'idle') e.play('recoil', { fps: 8, hold: 0.15 });
          UI.setFoe(nameOf(Game.def), b.foeHp / b.foeMax, b.enraged ? 'GRUMPY' : 'Lv ' + Game.def.level, b.enraged);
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
        if (Game.battle === b) { UI.setRules(b.stack.rules, b.stack.mult(), data.newIdx, b.stack.max); refreshWord(); refreshPal(); }
        break;
      }
      case 'bindfill':
        UI.setBind(b.bind);
        if (data.full) {
          audio.sfx('bindfull');
          toast('BINDING INK FULL · FINISH IT TO BIND', 'good', 1600);
        }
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
      case 'assist': {
        // the friend bounds in: its name in lights, a leap, and a big bump
        const pal = Game.pal || {};
        b.palUsedBy = pal;
        refreshPal();
        audio.sfx('notice');
        const [hx, hy] = h.center();
        scene.text(hx + 14, hy - 28, (pal.name || data.word.toUpperCase()) + '!', 'combo', { vy: -16, g: 0, life: 1.1 });
        if (data.parry) { e.jitter = 0; e.play('stagger'); UI.bubble(null); scene.showBanner('PARRY!', 'parry'); audio.sfx('parry'); }
        Game.pendingHits++;
        scene.assist(pal.id, () => {
          Game.pendingHits--;
          const [cx, cy] = e.center();
          scene.stop(5); scene.shake(data.depth >= 3 ? 5 : 3, 0.3);
          e.flashT = 0.2;
          audio.sfx('impact', 6); if (data.depth >= 2) audio.sfx('overload');
          scene.burst(cx, cy, ['white', 'pink', 'blush', 'rose'], 20, 85);
          scene.text(cx, cy - 18, String(data.dmg), 'crit', { size: 16 });
          scene.text(cx - 22, cy + 4, `FRIEND ×${(Math.round(data.mult * 10) / 10)}`, 'heal', { vy: -10, g: 0, life: 0.9 });
          if (!data.parry && e.anim === 'idle') e.play('recoil', { fps: 8, hold: 0.15 });
          UI.setFoe(nameOf(Game.def), b.foeHp / b.foeMax, b.enraged ? 'GRUMPY' : 'Lv ' + Game.def.level, b.enraged);
          if (b.state === 'won' && Game.pendingHits === 0) victory();
        });
        break;
      }
        break;
      case 'enrage':
        audio.sfx('enrage'); audio.enraged = true;
        scene.enrage = 1; scene.shake(3, 0.5);
        scene.showBanner('GRUMPY!', 'burn', 1.0);
        UI.setFoe(nameOf(Game.def), b.foeHp / b.foeMax, 'GRUMPY', true);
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
    scene.text(hx - 6, hy - 30, 'DIZZY!', 'parry', { vy: -8, g: 0, life: 1.1 });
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
   * must obey a fresh full stack of rules (three for the early foes). Typos and spent words do not use up the chance; a real word that
   * misses a rule does. */
  function startBinding() {
    const b = Game.battle, def = Game.def, e = scene.enemy;
    Game.endT = 0.01;
    UI.bubble(null);
    const profile = Object.assign({}, def, { menus: [['easy'], ['easy'], ['easy', 'medium'], ['medium']], semChance: [0.25, 0.2, 0.2, 0.2], reserve: 10 });
    const st = SH.rules.createStack(profile, b.rng);
    for (const w of b.stats.words) { const i = SH.lexicon.idx(w); if (i >= 0) st.used.add(i); }
    st.growTo(st.max);
    Game.binding = { stack: st, done: false };
    Game.typed = '';
    Game.mode = 'bind'; document.body.dataset.mode = 'bind';
    e.jitter = 0; e.play('stagger');
    scene.binding = 1; scene.enrage = 0;
    audio.stop(); audio.sfx('bindstart');
    scene.showBanner('BIND IT!', 'over', 1.4);
    UI.setRules(st.rules, st.mult(), -1, st.max);
    document.querySelector('.rules-head .hdr').textContent = 'BINDING · ONE WORD';
    UI.setCharge(1, false, true); $('charge-label').textContent = 'ONE TRY';
    refreshWord();
    setTimeout(() => toast(`ONE WORD THAT OBEYS ALL ${['', '', 'TWO', 'THREE', 'FOUR'][st.max]} RULES`, 'info', 2200), 900);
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
        audio.sfx('bindfull'); scene.flashScreen('pale', 0.25, 0.5); scene.stop(6); scene.shake(3, 0.3);
        scene.binding = 2;
        scene.showBanner('BOUND!', 'over', 1.2);
        UI.setFoe(nameOf(def), 0, 'BOUND', false);
        scene.hero.play('victory', { loop: true });
        // the naming ceremony: its own scene, then the results
        setTimeout(() => {
          const name = d.bound[def.id].name;
          SH.ceremony.naming({
            actor: e, name, word: w, reunion: !first,
            species: def.name.replace(/\b\w+/g, (x) => x[0] + x.slice(1).toLowerCase()),
            lines: first ? SH.ceremony.namingLines(def, w) : [`${name} remembers you, and wiggles happily.`, `It keeps its name, but it liked "${w.toUpperCase()}" too.`],
            book: SH.ENEMIES.map((x) => ({ name: d.bound[x.id] && d.bound[x.id].name, isNew: first && x.id === def.id })),
          }).then(() => { scene.binding = 0; e.dissolve = 0; showResults(true); });
        }, 1300);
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
    const lv0 = d.level, hp0 = d.maxHp, perks = [];
    // each level makes Wren a little sturdier (+10 max HP, and that HP now) and brings a perk
    while (d.exp >= expToNext(d.level)) { d.exp -= expToNext(d.level); d.level++; d.maxHp += 10; ups++; perks.push(...SH.ceremony.applyLevel(d, d.level)); }
    Game.levelUp = ups ? { from: lv0, to: d.level, maxHpFrom: hp0, maxHpTo: d.maxHp, heal: won ? 10 * ups : 0, perks, quote: SH.ceremony.quoteFor(d.level) } : null;
    const firstWin = won && !d.defeated.includes(def.id);
    if (won) { if (firstWin) { d.defeated.push(def.id); d.loot.push(def.loot); } d.wins++; } else d.losses++;
    if (s.best && (!d.best || s.best.dmg > d.best.dmg)) d.best = s.best;
    Save.write();
    setMode('results');
    const mins = Math.floor(s.time / 60), secs = Math.round(s.time % 60);
    const p = el(`<div class="win panel"></div>`);
    const bo = Game.bindOutcome;
    p.innerHTML = `<h2 class="${won ? '' : 'bad'}">${won ? (bo && bo.bound ? 'BOUND · ' : 'VICTORY · ') + nameOf(def) : 'DEFEAT · ' + nameOf(def)}</h2>
      <div class="row"><span class="k">Damage dealt</span><span class="v">${s.damage}</span></div>
      <div class="row"><span class="k">Best word</span><span class="v gold">${s.best ? s.best.word.toUpperCase() + ' · ' + s.best.dmg : '—'}</span></div>
      <div class="row"><span class="k">Longest word</span><span class="v">${s.longest ? s.longest.toUpperCase() : '—'}</span></div>
      <div class="row"><span class="k">Max stack depth</span><span class="v">${s.maxDepth}</span></div>
      <div class="row"><span class="k">Parries · Overloads</span><span class="v">${s.parries} · ${s.overloads}</span></div>
      <div class="row"><span class="k">Words spoken · gobbled</span><span class="v">${s.casts} · ${s.burned.length}</span></div>
      <div class="row"><span class="k">Time</span><span class="v">${mins}:${String(secs).padStart(2, '0')}</span></div>
      <div class="row"><span class="k">EXP</span><span class="v gold">+${exp}${ups ? ' · LEVEL UP!' : ''}</span></div>
      ${firstWin ? `<div class="row"><span class="k">Loot</span><span class="v gold">★ ${def.loot.toUpperCase()}</span></div>` : ''}
      <div class="row"><span class="k">Binding</span><span class="v ${bo && bo.bound ? 'gold' : ''}">${!bo ? (won ? 'bar not full' : '—') : bo.bound ? (bo.named ? 'BOUND · named ' + bo.name : 'BOUND with ' + bo.word.toUpperCase()) : 'slipped away'}</span></div>`;
    const opts = el(`<div class="opts"></div>`);
    d.hp = won ? Math.min(d.maxHp, Math.max(1, b.hp) + 10 * ups) : d.maxHp;
    Save.write();
    // a level up gets its own scene before Wren heads back out
    opts.appendChild(button('opt gold', won ? 'CONTINUE' : 'WAKE UP', () => {
      const lu = Game.levelUp; Game.levelUp = null;
      if (!lu) return backToWorld(won);
      overlay().innerHTML = '';
      SH.ceremony.levelUp(Object.assign({ actor: scene.hero }, lu)).then(() => backToWorld(won));
    }));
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
    else if (k === '?') { const p = Game.pal; if (!p || p.state !== 'ready' || !b.assist(p.word)) { audio.sfx('invalid'); toast(p && p.state === 'used' ? 'YOUR FRIEND HAS ALREADY HELPED' : p && p.state === 'none' ? 'BIND A CRITTER TO MAKE A FRIEND' : 'NO FRIEND FITS THESE RULES', '', 1200); } return; }
    else if (k === '~') { b.swap(); return; }
    else if (/^[a-z]$/.test(k) && Game.typed.length < 15) { Game.typed += k; audio.sfx('key', k.charCodeAt(0)); }
    refreshWord();
  }

  let lastArea = null;
  function toastArea(m) { if (m.id !== lastArea && !m.interior) toast(m.name, 'info', 1400); lastArea = m.id; }

  function initPad() {
    const held = new Set();
    const order = [];
    const setDir = () => { World.input.dir = order.length ? order[order.length - 1] : null; };
    const press = (d) => { if (!held.has(d)) { held.add(d); order.push(d); } setDir(); };
    const release = (d) => { held.delete(d); const i = order.indexOf(d); if (i >= 0) order.splice(i, 1); setDir(); };
    const A = () => { audio.unlock(); if (Game.mode !== 'world') return; if (Dlg.lines) advanceDlg(); else if (!Game.menuOpen) World.input.a = true; };
    const B = () => { audio.unlock(); if (Game.mode !== 'world' || Dlg.lines) return; if (Game.menuOpen) closeMenu(); else { savePos(); showMenu(); } };
    document.querySelectorAll('.dpad [data-d]').forEach((btn) => {
      const d = btn.dataset.d;
      btn.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.unlock(); btn.setPointerCapture(e.pointerId); press(d); btn.classList.add('held'); });
      const up = () => { release(d); btn.classList.remove('held'); };
      btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up); btn.addEventListener('lostpointercapture', up);
    });
    $('btn-a').addEventListener('pointerdown', (e) => { e.preventDefault(); A(); });
    $('btn-b').addEventListener('pointerdown', (e) => { e.preventDefault(); B(); });
    $('dialog').addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { e.preventDefault(); advanceDlg(); } });
    const KEYDIR = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
    window.addEventListener('keydown', (e) => {
      if (Game.mode !== 'world') return;
      if (KEYDIR[e.key]) { e.preventDefault(); press(KEYDIR[e.key]); }
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'z' || e.key === 'Z') { e.preventDefault(); if (!e.repeat) A(); }
      else if (e.key === 'Escape' || e.key === 'x' || e.key === 'X' || e.key === 'm' || e.key === 'M') { e.preventDefault(); if (!e.repeat) B(); }
    });
    window.addEventListener('keyup', (e) => { if (KEYDIR[e.key]) release(KEYDIR[e.key]); });
    window.addEventListener('blur', () => { held.clear(); order.length = 0; setDir(); });
  }

  /* ------------------------------ boot + loop ------------------------------ */
  async function boot() {
    try { await Promise.all([document.fonts.load('8px "Press Start 2P"'), document.fonts.load('20px VT323')]); } catch (e) { /* fonts optional */ }
    await SH.lexicon.load(SH.LEXICON_B64);
    await SH.art.load(SH.ART_B64);   // generated critter art replaces the procedural sprites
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
    World.init($('scene'), $('stage'), {
      state: WorldState, say, talking, inn: innRest, battle: worldBattle,
      sfx: (n) => audio.sfx(n), entered: (m) => { playAreaMusic(m); toastArea(m); },
    });
    const resize = () => (Game.mode === 'world' ? World.resize($('scene'), $('stage')) : scene.resize());
    new ResizeObserver(resize).observe($('stage'));
    scene.resize();
    initPad();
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
      if (Game.mode === 'world') {
        if (Dlg.lines) { const full = Dlg.lines[Dlg.i]; if (Dlg.shown < full.length) { Dlg.shown = Math.min(full.length, Dlg.shown + dt * 48); renderDlg(); } }
        World.update(dt); World.draw();
      } else { scene.update(dt); scene.draw(); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    SH.game = { Game, Save, scene, UI, World, onKey, refreshPal, startBattle, showMenu, showTitle, showResults, newGame, continueGame, enterWorld, say, advanceDlg, ready: true };
  }
  boot().catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#fff;position:fixed;inset:0;z-index:99">${e.stack || e}</pre>`); });
})(typeof window !== 'undefined' ? window : globalThis);
