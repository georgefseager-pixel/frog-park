/* Reusable battle module: pure game logic, no DOM, no rendering (so bots can run it headless).
 *
 *   const b = SH.battle.create(enemyDef, player, { rng, on(type, data) })
 *   b.update(dt)          advance real time
 *   b.cast(word)          -> { ok, reason, ... } (emits 'hit' / 'invalid')
 *   b.swap(), b.hint()
 *
 * Monster states: idle (charging) -> windup (telegraph, shows the word it will devour) -> lunge
 * -> recover -> idle; a valid cast during windup parries -> stagger; a word of 8+ letters stuns
 * (charge frozen). Three bites on an unchanged rule stack make its newest rule crumble.
 * Events: start, windup, lunge, bite, crack, crumble, hit, stun, unstun, invalid, rules, swap,
 * hint, enrage, won, lost.
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  const RARE_CH = /[jqxz]/g;
  const LUNGE = 0.16, RECOVER = 0.45, STAGGER = 0.8;
  const OVERLOAD_MULT = 2.5;                 // a word that obeys four rules hits very hard
  const STUN_LEN = 8;                         // words this long (or longer) stun the foe
  const stunFor = (len) => (len >= STUN_LEN ? Math.min(2.0, 0.9 + 0.25 * (len - STUN_LEN)) : 0);
  const CRACK_LIMIT = 3;
  /* Binding ink: filled by playing well, never by the foe's HP. Locks once full. */
  /* Binding ink measures the QUALITY of a fight, not its length: it fills with the share of the
   * foe's HP taken by quality hits. A hit's weight: overload / parry / stun (8+ letters) / rare word
   * count fully, a 3-rule word partly, plain 1-2 rule words not at all. Full once quality hits have
   * dealt SHARE of the foe's HP, so a fast brilliant kill fills it as surely as a long fight. */
  const BIND = { share: 0.8, depth3: 0.5, bite: -0.04 };
  const bindWeight = (h) => (h.overload || h.parry || h.stun || h.rare ? 1 : h.depth >= 3 ? BIND.depth3 : 0);
  /* a good word knocks the foe's bite charge back: longer, rarer, harder (deeper stack) = further.
   * Returned as a fraction of the full bar, capped so the foe always gets to attack eventually. */
  const pushbackFor = (word, tier, depth) => Math.min(0.6,
    0.025 * word.length + (tier >= 4 ? 0.08 : 0) + 0.04 * (word.match(RARE_CH) || []).length + 0.05 * (depth - 1));                      // bites taken on one unchanged stack before its top rule crumbles

  function damageFor(word, tier, depth, combo, parry) {
    const rareCount = (word.match(RARE_CH) || []).length;
    let base = 5 + 3.5 * word.length + (tier >= 4 ? 10 : 0) + 4 * rareCount;
    const stackMult = 1 + 0.3 * (depth - 1);
    const comboMult = 1 + 0.15 * Math.min(combo, 6);
    const over = depth >= 4 ? OVERLOAD_MULT : 1;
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
      hp: player.hp ?? player.maxHp, maxHp: player.maxHp, hints: player.hints,
      foeHp: def.hp, foeMax: def.hp,
      charge: 0.15, combo: 0, enraged: false, pendingBurn: null, stunDur: 0, stunQueued: 0, cracks: 0, bind: 0,
      stack: SH.rules.createStack(def, rng),
      stats: { damage: 0, longest: '', maxDepth: 1, parries: 0, overloads: 0, best: null, casts: 0, misses: 0, bites: 0, stuns: 0, crumbles: 0, burned: [], words: [], time: 0, swaps: 0, hintsUsed: 0 },
    };
    const windupTime = () => def.windup + (player.parryBonus || 0);
    const interval = () => (b.enraged ? def.enrageInterval : def.interval);
    const set = (s) => { b.state = s; b.stateT = 0; };
    const addBind = (x, why) => {
      if (b.bind >= 1) return;   // once full it stays full: the chance is earned
      const before = b.bind;
      b.bind = Math.max(0, Math.min(1, b.bind + x));
      if (b.bind !== before) emit('bindfill', { bind: b.bind, delta: b.bind - before, why, full: b.bind >= 1 });
    };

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
            addBind(BIND.bite, 'bite');
            b.pendingBurn = null;
            if (b.hp <= 0) { set('lost'); emit('lost', {}); return; }
            // three bites on the same, unchanged rule stack: the newest rule crumbles away
            b.cracks++;
            if (b.cracks >= CRACK_LIMIT) {
              b.cracks = 0; b.stats.crumbles++;
              const r = b.stack.dropTop();
              emit('crumble', r);
              emit('rules', { newIdx: b.stack.newIdx, crumble: true });
            } else emit('crack', { count: b.cracks });
            set('recover');
          }
          break;
        case 'recover':
          if (b.stateT >= RECOVER) {
            b.charge = 0;
            if (b.stunQueued) { b.stunDur = b.stunQueued; b.stunQueued = 0; set('stunned'); emit('stun', { dur: b.stunDur }); }
            else set('idle');
          }
          break;
        case 'stagger':
          if (b.stateT >= STAGGER) set('idle');
          break;
        case 'stunned':      // charge is frozen while the foe is dazed
          if (b.stateT >= b.stunDur) { set('idle'); emit('unstun', {}); }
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
      const dealt = Math.min(d.dmg, b.foeHp);   // overkill does not count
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
      // long words daze the foe: its bite charge stops for a moment
      const stun = stunFor(word.length);
      if (stun) {
        st.stuns++;
        if (b.state === 'idle' || b.state === 'stagger' || b.state === 'stunned') {
          const left = b.state === 'stunned' ? b.stunDur - b.stateT : 0;
          b.stunDur = Math.max(stun, left, b.state === 'stagger' ? STAGGER : 0);
          set('stunned');
          emit('stun', { dur: b.stunDur, fromCast: true });
        } else b.stunQueued = Math.max(b.stunQueued, stun);   // mid-bite: dazed once it recovers
      }
      b.cracks = 0;   // the stack changes, so earlier bites no longer count against it
      // knock the bite charge back (a parry already resets it; mid-bite there is nothing to push)
      let push = 0;
      if (!parry && (b.state === 'idle' || b.state === 'stunned' || b.state === 'stagger')) {
        push = Math.min(b.charge, pushbackFor(word, L.tier(c.idx), depth));
        b.charge -= push;
      }
      const growth = b.stack.advance(c.idx);
      if (growth === 'overload') {
        st.overloads++;
        heal = Math.min(b.maxHp - b.hp, 12);
        b.hp += heal;
      }
      st.maxDepth = Math.max(st.maxDepth, b.stack.rules.length);
      const res = { ok: true, word, dmg: d.dmg, parry, stun, push, overload: d.overload, long: d.long, rare: d.rare, combo: b.combo, heal, depth, foeHp: b.foeHp };
      emit('hit', res);
      emit('rules', { newIdx: b.stack.newIdx, overload: growth === 'overload' });
      const w = bindWeight({ overload: d.overload, parry, stun, rare: d.rare, depth });
      if (w) addBind((w * dealt) / (BIND.share * b.foeMax), d.overload ? 'overload' : parry ? 'parry' : stun ? 'stun' : d.rare ? 'rare' : 'deep');
      if (!b.enraged && b.foeHp > 0 && b.foeHp / b.foeMax < def.enrageAt) { b.enraged = true; emit('enrage', {}); }
      if (b.foeHp <= 0) { set('won'); emit('won', {}); }
      return res;
    };

    /* SWAP: a new top rule, but the monster's charge surges */
    b.swap = function () {
      if (b.state === 'won' || b.state === 'lost') return false;
      b.stack.swap();
      b.stats.swaps++;
      b.cracks = 0;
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

  SH.battle = { BIND, bindWeight, create, damageFor, pushbackFor, stunFor, STUN_LEN, OVERLOAD_MULT, CRACK_LIMIT };
})(typeof window !== 'undefined' ? window : globalThis);
