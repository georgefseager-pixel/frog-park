/* Reusable battle module: pure game logic, no DOM, no rendering (so bots can run it headless).
 *
 *   const b = SH.battle.create(enemyDef, player, { rng, on(type, data) })
 *   b.update(dt)          advance real time
 *   b.cast(word)          -> { ok, reason, ... } (emits 'hit' / 'invalid')
 *   b.swap(), b.hint()
 *
 * Monster states: idle (charging) -> windup (telegraph, shows the word it will devour) -> lunge
 * -> recover -> idle; a valid cast during windup parries -> stagger. Defeat ends in 'won'.
 * Events: start, windup, bite, parry, hit, invalid, rules, swap, hint, enrage, won, lost.
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  const RARE_CH = /[jqxz]/g;
  const LUNGE = 0.16, RECOVER = 0.45, STAGGER = 0.8;

  function damageFor(word, tier, depth, combo, parry) {
    const rareCount = (word.match(RARE_CH) || []).length;
    let base = 5 + 3.5 * word.length + (tier >= 4 ? 10 : 0) + 4 * rareCount;
    const stackMult = 1 + 0.3 * (depth - 1);
    const comboMult = 1 + 0.15 * Math.min(combo, 6);
    const over = depth >= 4 ? 1.6 : 1;
    const long = word.length >= 8 ? 1.25 : 1;
    const par = parry ? 1.5 : 1;
    return { dmg: Math.round(base * stackMult * comboMult * over * long * par), rare: tier >= 4, overload: depth >= 4, long: word.length >= 8 };
  }

  function create(def, player, opts = {}) {
    const rng = opts.rng || Math.random;
    const emit = opts.on || (() => {});
    const L = SH.lexicon;
    const b = {
      def, player, rng,
      state: 'idle', t: 0, stateT: 0,
      hp: player.maxHp, maxHp: player.maxHp, hints: player.hints,
      foeHp: def.hp, foeMax: def.hp,
      charge: 0.15, combo: 0, enraged: false, pendingBurn: null,
      stack: SH.rules.createStack(def, rng),
      stats: { damage: 0, longest: '', maxDepth: 1, parries: 0, overloads: 0, best: null, casts: 0, misses: 0, bites: 0, burned: [], words: [], time: 0, swaps: 0, hintsUsed: 0 },
    };
    const windupTime = () => def.windup + (player.parryBonus || 0);
    const interval = () => (b.enraged ? def.enrageInterval : def.interval);
    const set = (s) => { b.state = s; b.stateT = 0; };

    b.update = function (dt) {
      if (b.state === 'won' || b.state === 'lost') return;
      b.t += dt; b.stateT += dt; b.stats.time = b.t;
      switch (b.state) {
        case 'idle':
          b.charge += dt / Math.max(0.5, interval() - windupTime());
          if (b.charge >= 1) {
            b.charge = 1;
            const w = b.stack.pickBurn(def.burn);
            b.pendingBurn = w;
            set('windup');
            emit('windup', { word: w, dur: windupTime() });
          }
          break;
        case 'windup':
          if (b.stateT >= windupTime()) { set('lunge'); emit('lunge', { word: b.pendingBurn }); }
          break;
        case 'lunge':
          if (b.stateT >= LUNGE) {
            const [lo, hi] = def.bite;
            const dmg = lo + Math.floor(rng() * (hi - lo + 1));
            b.hp = Math.max(0, b.hp - dmg);
            b.combo = 0;
            b.stats.bites++;
            if (b.pendingBurn) b.stats.burned.push(b.pendingBurn);
            emit('bite', { dmg, word: b.pendingBurn, hp: b.hp });
            b.pendingBurn = null;
            if (b.hp <= 0) { set('lost'); emit('lost', {}); return; }
            set('recover');
          }
          break;
        case 'recover':
          if (b.stateT >= RECOVER) { b.charge = 0; set('idle'); }
          break;
        case 'stagger':
          if (b.stateT >= STAGGER) set('idle');
          break;
      }
    };

    b.cast = function (raw) {
      const word = String(raw || '').toLowerCase();
      if (b.state === 'won' || b.state === 'lost') return { ok: false, reason: 'over' };
      const c = b.stack.check(word);
      if (!c.ok) { b.stats.misses++; emit('invalid', { word, reason: c.reason, fails: c.fails }); return c; }
      const parry = b.state === 'windup';
      const depth = b.stack.rules.length;
      const d = damageFor(word, L.tier(c.idx), depth, b.combo, parry);
      b.combo++;
      b.foeHp = Math.max(0, b.foeHp - d.dmg);
      const st = b.stats;
      st.damage += d.dmg; st.casts++; st.words.push(word);
      if (word.length > st.longest.length) st.longest = word;
      if (!st.best || d.dmg > st.best.dmg) st.best = { word, dmg: d.dmg };
      st.maxDepth = Math.max(st.maxDepth, depth);
      let heal = 0;
      if (parry) {
        st.parries++;
        // the devoured word is saved; the monster reels and its charge falls back
        if (b.pendingBurn) b.stack.burned.delete(L.idx(b.pendingBurn));
        b.pendingBurn = null;
        b.charge = 0.3;
        set('stagger');
      }
      const growth = b.stack.advance(c.idx);
      if (growth === 'overload') {
        st.overloads++;
        heal = Math.min(b.maxHp - b.hp, 12);
        b.hp += heal;
      }
      st.maxDepth = Math.max(st.maxDepth, b.stack.rules.length);
      const res = { ok: true, word, dmg: d.dmg, parry, overload: d.overload, long: d.long, rare: d.rare, combo: b.combo, heal, depth, foeHp: b.foeHp };
      emit('hit', res);
      emit('rules', { newIdx: b.stack.newIdx, overload: growth === 'overload' });
      if (!b.enraged && b.foeHp > 0 && b.foeHp / b.foeMax < def.enrageAt) { b.enraged = true; emit('enrage', {}); }
      if (b.foeHp <= 0) { set('won'); emit('won', {}); }
      return res;
    };

    /* SWAP: a new top rule, but the monster's charge surges */
    b.swap = function () {
      if (b.state === 'won' || b.state === 'lost') return false;
      b.stack.swap();
      b.stats.swaps++;
      if (b.state === 'idle') b.charge = Math.min(0.97, b.charge + 0.25);
      emit('swap', { newIdx: b.stack.newIdx });
      emit('rules', { newIdx: b.stack.newIdx });
      return true;
    };

    /* HINT: the first two letters of a good word */
    b.hint = function () {
      if (b.hints <= 0 || b.state === 'won' || b.state === 'lost') return null;
      const w = b.stack.hint();
      if (!w) return null;
      b.hints--; b.stats.hintsUsed++;
      const prefix = w.slice(0, 2);
      emit('hint', { prefix, word: w, left: b.hints });
      return prefix;
    };

    emit('start', {});
    return b;
  }

  SH.battle = { create, damageFor };
})(typeof window !== 'undefined' ? window : globalThis);
