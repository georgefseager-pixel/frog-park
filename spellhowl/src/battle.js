/* Reusable battle module: pure game logic, no DOM, no rendering (so bots can run it headless).
 *
 *   const b = SH.battle.create(enemyDef, player, { rng, on(type, data) })
 *   b.update(dt)          advance real time
 *   b.cast(word)          -> { ok, reason, ... } (emits 'hit' / 'invalid')
 *   b.swap()
 *   b.palFits(word)       -> does a named friend's word fit the current rules?
 *   b.assist(word)        -> once per fight: the friend bounds in and hits (emits 'assist'); its name
 *                            counts as the word for the rules, so the stack grows (or overloads) as usual
 *
 * Monster states: idle (charging) -> windup (telegraph, shows the word it will devour) -> lunge
 * -> recover -> idle; a valid cast during windup parries -> stagger; a word of 8+ letters stuns
 * (charge frozen). Bites hurt and devour a word but never change the rules.
 * Events: start, windup, lunge, bite, hit, assist, stun, unstun, invalid, rules, swap,
 * enrage, won, lost.
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  const RARE_CH = /[jqxz]/g;
  const LUNGE = 0.16, RECOVER = 0.45, STAGGER = 0.8;
  const OVERLOAD_MULT = 2.5;                 // a word that obeys a full stack of rules hits very hard
  const STUN_LEN = 8;                         // words this long (or longer) stun the foe
  const stunFor = (len) => (len >= STUN_LEN ? Math.min(2.0, 0.9 + 0.25 * (len - STUN_LEN)) : 0);
  /* Binding ink measures how WELL you fight, not how long: it fills with the share of the foe's HP
   * dealt, weighted by quality. Overload / parry / stun (8+ letters) / rare word count fully, a
   * 3-rule word mostly, a plain 1-2 rule word a little. Full once weighted hits have dealt SHARE of
   * the foe's HP (each foe can set its own bindShare: low for the easy early foes), so a fast kill
   * fills it as surely as a long fight. */
  const BIND = { share: 0.6, depth3: 0.75, plain: 0.35, bite: -0.02 };
  const bindWeight = (h) => (h.overload || h.parry || h.stun || h.rare ? 1 : h.depth >= 3 ? BIND.depth3 : BIND.plain);
  /* LONG is judged against what the rules allow. With no length limit a word is long at 8+ letters;
   * when the rules keep words short (LENGTH 5, VOWELS 1, DOUBLE EE + LENGTH 4...) a word is long
   * once it is as long as the longest fifth of the well-known answers. Damage and pushback credit
   * the letters the rules took away, and a long word hits ×1.25, so a short-word stack deals as
   * much (and so fills BIND as fast) as a free one: measured over 6,000 typical words, BIND per
   * word is 36 on length-limited stacks and 37 on free ones (it was 26 before). The full BIND
   * weight stays with real 8+ letter words (they also stun). */
  function longAt(stack) {
    let ws = stack.goodWords(2);
    if (!ws.length) ws = stack.livePool();
    if (!ws.length) return STUN_LEN;
    const lens = ws.map((i) => SH.lexicon.words[i].length).sort((a, b) => a - b);
    return Math.max(2, Math.min(STUN_LEN, lens[Math.floor(0.8 * (lens.length - 1))]));
  }
  /* letters credited for damage and pushback: the real length plus what the rules took away */
  const creditLen = (word, la = STUN_LEN) => word.length + Math.max(0, STUN_LEN - la);
  /* a good word knocks the foe's bite charge back: longer, rarer, harder (deeper stack) = further.
   * Returned as a fraction of the full bar, capped so the foe always gets to attack eventually. */
  const pushbackFor = (word, tier, depth, la) => Math.min(0.6,
    0.025 * creditLen(word, la) + (tier >= 4 ? 0.08 : 0) + 0.04 * (word.match(RARE_CH) || []).length + 0.05 * (depth - 1));                      // bites taken on one unchanged stack before its top rule crumbles

  /* maxRules: the stack size this foe overloads at (a word cast on a full stack is an OVERLOAD) */
  /* FRIEND ASSIST: once per fight, a bound critter whose name fits every current rule can bound in
   * and hit. It is worth saving for a deeper stack: the hit is the name's normal damage times
   * ASSIST[rules - 1], never more than ASSIST_CAP of the foe's max HP. It does not change the
   * rules, parries a bite in progress, knocks the bite charge back and fills BIND at the full rate. */
  const ASSIST = [1.5, 2.5, 3.5, 4.0];
  const ASSIST_CAP = 0.5;

  function damageFor(word, tier, depth, combo, parry, la = STUN_LEN, maxRules = 4) {
    const rareCount = (word.match(RARE_CH) || []).length;
    let base = 5 + 3.5 * creditLen(word, la) + (tier >= 4 ? 10 : 0) + 4 * rareCount;
    const stackMult = 1 + 0.3 * (depth - 1);
    const comboMult = 1 + 0.15 * Math.min(combo, 6);
    const over = depth >= maxRules ? OVERLOAD_MULT : 1;
    const isLong = word.length >= la;
    const long = isLong ? 1.25 : 1;
    const par = parry ? 1.5 : 1;
    return { dmg: Math.round(base * stackMult * comboMult * over * long * par), rare: tier >= 4, overload: depth >= maxRules, long: isLong };
  }

  function create(def, player, opts = {}) {
    const rng = opts.rng || Math.random;
    const emit = opts.on || (() => {});
    const L = SH.lexicon;
    const b = {
      def, player, rng,
      state: 'idle', t: 0, stateT: 0,
      hp: player.hp ?? player.maxHp, maxHp: player.maxHp, palPower: player.palPower || 0, palUsed: false,
      foeHp: def.hp, foeMax: def.hp,
      charge: 0.15, combo: 0, enraged: false, pendingBurn: null, stunDur: 0, stunQueued: 0, bind: 0,
      stack: SH.rules.createStack(def, rng),
      stats: { damage: 0, longest: '', maxDepth: 1, parries: 0, overloads: 0, best: null, casts: 0, misses: 0, bites: 0, stuns: 0, burned: [], words: [], time: 0, swaps: 0, assist: null },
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
      const la = longAt(b.stack);
      const d = damageFor(word, L.tier(c.idx), depth, b.combo, parry, la, b.stack.max);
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
      // knock the bite charge back (a parry already resets it; mid-bite there is nothing to push)
      let push = 0;
      if (!parry && (b.state === 'idle' || b.state === 'stunned' || b.state === 'stagger')) {
        push = Math.min(b.charge, pushbackFor(word, L.tier(c.idx), depth, la));
        b.charge -= push;
      }
      const growth = b.stack.advance(c.idx);
      if (growth === 'overload') {
        st.overloads++;
        heal = Math.min(b.maxHp - b.hp, 12);
        b.hp += heal;
      }
      st.maxDepth = Math.max(st.maxDepth, b.stack.rules.length);
      const res = { ok: true, word, dmg: d.dmg, parry, stun, push, longAt: la, overload: d.overload, long: d.long, rare: d.rare, combo: b.combo, heal, depth, foeHp: b.foeHp };
      emit('hit', res);
      emit('rules', { newIdx: b.stack.newIdx, overload: growth === 'overload' });
      const w = bindWeight({ overload: d.overload, parry, stun, long: d.long, rare: d.rare, depth });
      // some foes (the lanternmoth's flare) reward a parry with extra BIND
      if (w) addBind((w * dealt * (parry && def.parryBind ? def.parryBind : 1)) / ((def.bindShare ?? BIND.share) * b.foeMax), d.overload ? 'overload' : parry ? 'parry' : stun ? 'stun' : d.rare ? 'rare' : 'deep');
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

    /* a friend's name only has to obey the rules: it can be used even if it was spoken or gobbled */
    b.palFits = function (word) {
      const w = String(word || '').toLowerCase(), i = L.idx(w);
      return i >= 0 && b.stack.rules.every((r) => r.test(w, i));
    };
    b.assist = function (word) {
      const w = String(word || '').toLowerCase();
      if (b.palUsed || b.state === 'won' || b.state === 'lost' || !b.palFits(w)) return null;
      b.palUsed = true;
      const i = L.idx(w), depth = b.stack.rules.length, parry = b.state === 'windup';
      const d = damageFor(w, L.tier(i), depth, 0, parry, longAt(b.stack), 99);
      const mult = ASSIST[Math.min(ASSIST.length, depth) - 1] * (1 + b.palPower);
      const dmg = Math.min(Math.round(d.dmg * mult), Math.round(b.foeMax * ASSIST_CAP));
      const dealt = Math.min(dmg, b.foeHp);
      b.foeHp = Math.max(0, b.foeHp - dmg);
      const st = b.stats;
      st.damage += dmg; st.assist = { word: w, dmg, depth };
      if (!st.best || dmg > st.best.dmg) st.best = { word: w, dmg };
      if (parry) {
        st.parries++;
        if (b.pendingBurn) b.stack.burned.delete(L.idx(b.pendingBurn));
        b.pendingBurn = null; b.charge = 0.3; set('stagger');
      } else if (b.state === 'idle' || b.state === 'stunned' || b.state === 'stagger') b.charge = Math.max(0, b.charge - 0.2 * depth);
      // its name was said aloud and fits the rules: the stack moves on just as for any word (a new rule,
      // or at full depth an overload, which resets it and heals a little)
      let heal = 0;
      const growth = b.stack.advance(i);   // (also marks the name as spoken)
      if (growth === 'overload') { st.overloads++; heal = Math.min(b.maxHp - b.hp, 12); b.hp += heal; }
      st.maxDepth = Math.max(st.maxDepth, b.stack.rules.length);
      const res = { word: w, dmg, depth, mult, parry, foeHp: b.foeHp, overload: growth === 'overload', heal };
      emit('assist', res);
      emit('rules', { newIdx: b.stack.newIdx, overload: growth === 'overload' });
      addBind(dealt / ((def.bindShare ?? BIND.share) * b.foeMax), 'assist');
      if (!b.enraged && b.foeHp > 0 && b.foeHp / b.foeMax < def.enrageAt) { b.enraged = true; emit('enrage', {}); }
      if (b.foeHp <= 0) { set('won'); emit('won', {}); }
      return res;
    };

    emit('start', {});
    return b;
  }

  SH.battle = { BIND, ASSIST, ASSIST_CAP, bindWeight, create, damageFor, pushbackFor, stunFor, longAt, creditLen, STUN_LEN, OVERLOAD_MULT };
})(typeof window !== 'undefined' ? window : globalThis);
