/* Boot + main loop. During the battle-scene stage this hosts a DEMO driver (fixed sample rules,
 * a simple attack timer) so the scene and HUD can be judged in motion; the real rule engine and
 * combat module replace `Demo` in the next stage. */
(function (G) {
  'use strict';
  const SH = G.SH;
  const scene = SH.scene, UI = SH.ui;
  const q = new URLSearchParams(location.search);

  const ENEMIES = {
    wolf:  { name: 'RIMEFANG', theme: 'hushwood', hp: 340, tag: 'Lv 3' },
    wight: { name: 'GLOAMWIGHT', theme: 'barrow', hp: 380, tag: 'Lv 7' },
    wyrm:  { name: 'HOARTONGUE', theme: 'spire', hp: 460, tag: 'Lv 12' },
  };

  /* ------------------------------ DEMO driver ------------------------------ */
  const Demo = {
    typed: '', hp: 100, foeHp: 340, foeMax: 340, charge: 0, interval: 6, state: 'idle', stateT: 0,
    used: new Set(), burn: null, combo: 0, hints: 3,
    rules: [
      { text: 'STARTS WITH S', icon: 'start', test: (w) => w[0] === 's' },
      { text: '4+ LETTERS', icon: 'len', test: (w) => w.length >= 4 },
      { text: 'CREATURE', sub: 'a living beast', icon: 'field', sem: true, test: (w) => SH.lexicon.inField(SH.lexicon.idx(w), 'creature') > 0 },
    ],
    valid(w) { return SH.lexicon.has(w) && !this.used.has(w) && this.rules.every((r) => r.test(w)); },
    pickBurn() {
      const L = SH.lexicon;
      const pool = L.fields.creature.core.map((i) => L.words[i]).filter((w) => this.valid(w));
      return pool[(Math.floor(scene.t * 1000) * 7919) % Math.max(1, pool.length)] || null;
    },
    mult() { return 1 + 0.3 * (this.rules.length - 1); },
  };

  function refreshWord() {
    const w = Demo.typed;
    UI.setWord(w, w && Demo.valid(w) ? 'ok' : '');
    UI.liveChips(Demo.rules.map((r) => (w ? r.test(w) : null)));
  }

  function cast() {
    const w = Demo.typed;
    if (!w) return;
    if (!Demo.valid(w)) {
      UI.shakeWord(); scene.shake(1, 0.12);
      UI.liveChips(Demo.rules.map((r) => r.test(w)), true);
      return;
    }
    Demo.used.add(w);
    Demo.typed = ''; refreshWord();
    const parry = Demo.state === 'windup';
    if (parry) { Demo.state = 'parrying'; scene.enemy.jitter = 0; }   // the attack is cancelled the moment the word is spoken
    Demo.combo++;
    const base = 5 + 3.5 * w.length;
    const dmg = Math.round(base * Demo.mult() * (1 + 0.15 * Math.min(Demo.combo, 6)) * (parry ? 1.5 : 1) * (w.length >= 8 ? 1.25 : 1));
    scene.hero.play('cast', { fps: 12, hold: 0.18 });
    scene.castLetters(w, () => {
      const e = scene.enemy;
      const [cx, cy] = e.center();
      Demo.foeHp = Math.max(0, Demo.foeHp - dmg);
      scene.stop(3); scene.shake(parry ? 3 : 2, 0.22);
      e.flashT = 0.16;
      scene.burst(cx, cy, ['white', 'pale', 'gold', 'amber'], 14, 70);
      scene.text(cx, cy - 18, String(dmg), parry ? 'crit' : 'dmg', { size: parry ? 16 : 8 });
      if (Demo.combo > 1) scene.text(cx + 22, cy - 34, Demo.combo + ' COMBO', 'combo', { vy: -16, g: 0, life: 0.9 });
      if (parry) {
        scene.showBanner('PARRY!', 'parry');
        scene.flashScreen('ice1', 0.12, 0.35);
        Demo.state = 'stagger'; Demo.stateT = 0; Demo.charge = 0.3;
        UI.bubble(Demo.burn, ...bubblePos(), 'parried');
        setTimeout(() => UI.bubble(null), 380);
        e.play('stagger');
        setTimeout(() => { if (Demo.state === 'stagger') { Demo.state = 'idle'; e.play('idle'); } }, 700);
      } else if (Demo.state === 'idle') e.play('recoil', { fps: 8, hold: 0.15 });
      UI.setFoe(ENEMIES[scene.enemy.key].name, Demo.foeHp / Demo.foeMax, ENEMIES[scene.enemy.key].tag, scene.enrage > 0);
      if (Demo.foeHp <= 0) {
        Demo.state = 'dead';
        e.dissolve = 0; scene.showBanner('VICTORY', 'combo', 1.6);
        scene.hero.play('victory', { loop: true });
      }
    });
  }

  function bubblePos() {
    const [mx, my] = scene.enemy.anchor('mouth');
    return scene.toCss(mx + 4, my - 14);
  }

  function updateDemo(dt) {
    const e = scene.enemy;
    if (!e || Demo.state === 'dead' || Demo.state === 'frozen') return;
    Demo.stateT += dt;
    const enraged = Demo.foeHp / Demo.foeMax < 0.35;
    scene.enrage = enraged ? 1 : 0;
    const interval = enraged ? 4.4 : Demo.interval;
    if (Demo.state === 'idle') {
      Demo.charge += dt / (interval - 0.9);
      if (Demo.charge >= 1) {
        Demo.charge = 1; Demo.state = 'windup'; Demo.stateT = 0;
        Demo.burn = Demo.pickBurn();
        e.play('windup', { fps: 8 }); e.jitter = 1;
        UI.bubble(Demo.burn, ...bubblePos());
      }
    } else if (Demo.state === 'windup') {
      UI.bubble(Demo.burn, ...bubblePos());
      if (Demo.stateT >= 0.9) {
        Demo.state = 'lunge'; Demo.stateT = 0; e.jitter = 0;
        UI.bubble(Demo.burn, ...bubblePos(), 'eat');
        e.play('lunge', { fps: 14, loop: false, hold: 0.2 });
        const [mx] = e.anchor('mouth');
        const hx = scene.hero.x + scene.hero.box.x1;
        scene.tween(e, 'dx', hx - (mx - e.dx) + 6, 0.14, (k) => k * k, () => {
          // bite lands
          const bite = 12 + Math.floor(scene.t * 10) % 5;
          Demo.hp = Math.max(0, Demo.hp - bite); Demo.combo = 0;
          if (Demo.burn) Demo.used.add(Demo.burn);
          scene.stop(4); scene.shake(4, 0.3); scene.flashScreen('crim1', 0.1, 0.16);
          scene.hero.flashT = 0.2; scene.hero.play('hurt', { fps: 6, hold: 0.25 });
          const [hx2, hy2] = scene.hero.center();
          scene.text(hx2, hy2 - 16, String(bite), 'hurt');
          scene.burst(hx2 + 4, hy2, ['white', 'snow1', 'crim1', 'crim0'], 10, 60);
          UI.setHero(Demo.hp, 100); UI.bubble(null);
          scene.tween(e, 'dx', 0, 0.35, (k) => 1 - (1 - k) * (1 - k), () => { e.play('idle'); Demo.state = 'idle'; Demo.charge = 0; });
          refreshWord();
        });
      }
    }
    UI.setCharge(Demo.charge, Demo.state === 'windup' || Demo.state === 'lunge');
  }

  function onKey(k) {
    if (Demo.state === 'dead') return;
    if (k === '<') Demo.typed = Demo.typed.slice(0, -1);
    else if (k === '!') return cast();
    else if (k === '?') {
      if (Demo.hints <= 0) return;
      const w = Demo.pickBurn();
      if (w) { Demo.hints--; UI.setHints(Demo.hints); Demo.typed = w.slice(0, 2); }
    } else if (k === '~') { scene.showBanner('SWAP', 'over', 0.6); return; }
    else if (/^[a-z]$/.test(k) && Demo.typed.length < 15) Demo.typed += k;
    refreshWord();
  }

  /* ------------------------------ boot + loop ------------------------------ */
  async function boot() {
    try { await Promise.all([document.fonts.load('8px "Press Start 2P"'), document.fonts.load('20px VT323')]); } catch (e) { /* fonts optional */ }
    await SH.lexicon.load(SH.LEXICON_B64);
    const key = ENEMIES[q.get('enemy')] ? q.get('enemy') : 'wolf';
    scene.init(document.getElementById('scene'), document.getElementById('stage'));
    scene.setEnemy(key, ENEMIES[key].theme);
    UI.init({ key: onKey, mute: () => UI.setMuted(!document.getElementById('mute').classList.contains('off')) });
    Demo.foeMax = Demo.foeHp = ENEMIES[key].hp;
    UI.setFoe(ENEMIES[key].name, 1, ENEMIES[key].tag);
    UI.setHero(Demo.hp, 100); UI.setHints(Demo.hints);
    UI.setRules(Demo.rules, Demo.mult(), Demo.rules.length - 1);
    refreshWord();
    const resize = () => scene.resize();
    resize();
    new ResizeObserver(resize).observe(document.getElementById('stage'));
    let last = performance.now();
    function frame(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      updateDemo(dt);
      scene.update(dt);
      scene.draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    SH.game = { Demo, scene, UI, onKey, cast, refreshWord, ready: true };
  }
  boot().catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#fff">${e.stack || e}</pre>`); });
})(typeof window !== 'undefined' ? window : globalThis);
