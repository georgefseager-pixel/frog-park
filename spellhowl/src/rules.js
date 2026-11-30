/* Rule engine: composable word-criteria atoms, stacked up to profile.maxRules (3 for the early foes,
 * 4 by default), with a fairness solver.
 *
 *   const st = SH.rules.createStack(profile, rng)   // profile = enemy rule settings
 *   st.rules          -> current atoms, bottom (oldest) first
 *   st.check(word)    -> { ok, reason, fails: [bool per rule] }
 *   st.advance()      -> after a hit: add a rule (or, at full depth, overload-reset to one rule)
 *   st.swap()         -> replace the top rule
 *   st.hint()         -> a good word for the current stack (for the first-two-letters hint)
 *   st.pickBurn(pref) -> word for the monster to devour, never breaking fairness (or null)
 *
 * Fairness: a stack is only offered if its live pool (dictionary words passing every rule, minus
 * used and burned words) has >= 6 known candidates (tier <= 3) or >= 3 common ones (tier <= 2, and
 * core members of any field rule), plus a reserve so a few monster burns cannot starve it. Burns
 * respect a floor, so the current stack can never dead-end. Bites never change the rules directly;
 * the only exception is the mercy rule: three bites on an unchanged stack drop its newest rule.
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  const VOWELS = new Set('aeiou');
  const RARE = /[jqxz]/;
  const LETTER_FREQ = 'etaoinsrhldcumfpgwybvkxjqz';
  const PAIRS = {
    easy: ['er', 'an', 'in', 'on', 'at', 'en', 'ar', 'or', 'st', 're', 'al', 'le'],
    medium: ['th', 'ch', 'sh', 'ou', 'ea', 'ng', 'ck', 'ow', 'ai', 'ir'],   // doubled pairs (ee, oo) belong to DOUBLE
    hard: ['ph', 'wh', 'gh', 'qu', 'oi', 'ze', 'mb', 'kn', 'sc', 'ft'],
  };
  const FIELDS = {
    easy: ['creature', 'food', 'bodypart', 'colour', 'feeling', 'dark', 'bright', 'family', 'sound', 'weather', 'sweet', 'job', 'land'],
    medium: ['building', 'vehicle', 'music', 'bird', 'clothing', 'weapon', 'water', 'fruit', 'tool', 'myth', 'drink',
      'bug', 'sealife', 'vegetable', 'sport', 'game', 'shape', 'space', 'magic', 'plant', 'tree', 'flower'],
    hard: ['metal', 'gem', 'furniture', 'dance'],
  };
  const FIELD_SUB = { dark: 'ominous, grim', bright: 'joyful, glad' };
  const FIELD_LABEL = { bodypart: 'BODY PART', colour: 'COLOUR', dark: 'DARK', bright: 'BRIGHT', sealife: 'SEA LIFE', land: 'LANDSCAPE',
    game: 'GAME / TOY', job: 'JOB', plant: 'PLANT' };

  /* ---------------- atoms ---------------- */
  const ATOMS = {
    start: { family: 'start', icon: 'start', make: (p) => ({ text: 'FIRST', hl: p.toUpperCase(), long: `starts with ${p.toUpperCase()}`, test: (w) => w[0] === p }) },
    end: { family: 'end', icon: 'end', make: (p) => ({ text: 'LAST', hl: p.toUpperCase(), long: `ends in ${p.toUpperCase()}`, test: (w) => w[w.length - 1] === p }) },
    lenExact: { family: 'len', icon: 'len', make: (n) => ({ text: 'LENGTH', hl: String(n), long: `exactly ${n} letters`, test: (w) => w.length === n }) },
    lenMin: { family: 'len', icon: 'len', make: (n) => ({ text: 'LENGTH', hl: n + '+', long: `${n} or more letters`, test: (w) => w.length >= n }) },
    vowels: { family: 'vowels', icon: 'vowel', make: (n) => ({ text: 'VOWELS', hl: String(n), long: `exactly ${n} vowel${n > 1 ? 's' : ''} (a e i o u)`, test: (w) => { let c = 0; for (const ch of w) if (VOWELS.has(ch)) c++; return c === n; } }) },
    double: { family: 'double', icon: 'dbl', make: (p) => ({ text: 'DOUBLE', hl: (p + p).toUpperCase(), long: `contains ${(p + p).toUpperCase()}`, test: (w) => w.includes(p + p) }) },
    pair: { family: 'pair', icon: 'pair', make: (p) => ({ text: 'HAS', hl: p.toUpperCase(), long: `contains ${p.toUpperCase()} together`, test: (w) => w.includes(p) }) },
    noE: { family: 'noe', icon: 'noe', make: () => ({ text: 'NO', hl: 'E', long: 'no letter E anywhere', test: (w) => !w.includes('e') }) },
    same: { family: 'same', icon: 'same', make: () => ({ text: 'FIRST', hl: '= LAST', long: 'same first and last letter', test: (w) => w[0] === w[w.length - 1] }) },
    rare: { family: 'rare', icon: 'rare', make: () => ({ text: 'USES', hl: 'JQXZ', long: 'uses J, Q, X or Z', test: (w) => RARE.test(w) }) },
    field: { family: 'field', icon: 'field', make: (f) => {
      const F = SH.lexicon.fields[f];
      return { text: FIELD_LABEL[f] || f.toUpperCase(), sub: FIELD_SUB[f] || F.hint, sem: true, field: f, test: (w, i) => (i ?? SH.lexicon.idx(w)) >= 0 && F.mask[i ?? SH.lexicon.idx(w)] > 0 };
    } },
  };

  /* menus: which atoms (and parameter ranges) each difficulty tier offers, with weights */
  const MENUS = {
    easy: [['start', 5], ['end', 3], ['lenMin', 3], ['lenExact', 2], ['pair', 2], ['double', 1], ['field', 1]],
    medium: [['vowels', 2], ['double', 2], ['pair', 2], ['noE', 2], ['lenExact', 2], ['same', 1], ['field', 3], ['end', 2], ['start', 1], ['rare', 1]],
    hard: [['rare', 2], ['same', 2], ['field', 4], ['pair', 2], ['vowels', 2], ['noE', 1], ['lenMin', 1]],
  };

  function weighted(rng, list) {
    const tot = list.reduce((a, [, w]) => a + w, 0);
    let r = rng() * tot;
    for (const [v, w] of list) { if ((r -= w) <= 0) return v; }
    return list[list.length - 1][0];
  }

  /* parameter choice for an atom, informed by the current pool so choices are plausible */
  function chooseParam(kind, tier, pool, rng, profile) {
    const L = SH.lexicon;
    const sample = (arr) => arr[Math.floor(rng() * arr.length)];
    switch (kind) {
      case 'start': case 'end': {
        // weight letters by how many common pool words use them there (sqrt keeps variety)
        const cnt = {};
        for (const i of pool) { if (L.tiers[i] > 2) continue; const w = L.words[i]; const ch = kind === 'start' ? w[0] : w[w.length - 1]; cnt[ch] = (cnt[ch] || 0) + 1; }
        const list = Object.entries(cnt).map(([c, n]) => [c, Math.sqrt(n) * (tier === 'easy' && 'xzjq'.includes(c) ? 0.1 : 1)]);
        return list.length ? weighted(rng, list) : sample(LETTER_FREQ.slice(0, 12));
      }
      case 'lenMin': return tier === 'easy' ? 4 + Math.floor(rng() * 2) : 6 + Math.floor(rng() * 2);
      case 'lenExact': return tier === 'easy' ? 4 + Math.floor(rng() * 3) : 5 + Math.floor(rng() * 4);
      case 'vowels': return 1 + Math.floor(rng() * 3);
      case 'double': {
        // which letter is doubled: weighted by common pool words containing it
        const cnt = {};
        for (const i of pool) { if (L.tiers[i] > 2) continue; const m = L.words[i].match(/(.)\1/g); if (m) for (const d of new Set(m)) cnt[d[0]] = (cnt[d[0]] || 0) + 1; }
        const list = Object.entries(cnt).map(([c, n]) => [c, Math.sqrt(n)]);
        return list.length ? weighted(rng, list) : 'l';
      }
      case 'pair': return sample(PAIRS[tier] || PAIRS.easy);
      case 'field': {
        const fw = profile.fields;
        if (fw && rng() < 0.75) return weighted(rng, Object.entries(fw));
        return sample(FIELDS[tier] || FIELDS.easy);
      }
      default: return null;
    }
  }

  /* rules a player can search WITH (they bring words to mind); the rest can only be checked */
  const CUES = new Set(['start', 'end', 'field', 'pair', 'double', 'lenExact', 'rare']);
  const CUE_CACHE = new Map();   // cue-rule combination -> how many known words fit it (lexicon-wide)
  const CUE_SETS = new Map();    // one cue rule -> the known words that fit it
  let KNOWN_IDX = null;
  const knownIdx = (L) => KNOWN_IDX || (KNOWN_IDX = L.words.map((_, i) => i).filter((i) => L.tiers[i] <= 3));

  function createStack(profile, rng) {
    const L = SH.lexicon;
    const N = L.words.length;
    const used = new Set(), burned = new Set();     // word indices
    const st = { rules: [], pool: [], depth: 0, overloads: 0, profile, used, burned };
    const all = [];
    for (let i = 0; i < N; i++) if (L.tiers[i] <= 4 || L.words[i].length <= 8) all.push(i);
    const knownAll = knownIdx(L), KNOWN_TOTAL = knownAll.filter((i) => L.tiers[i] <= 2).length;
    const cueCache = CUE_CACHE;

    /* a word most players could come up with under these rules: one of the ~18k forms people use
     * most (tier <= 2); under a meaning rule the category itself is the cue, so any clear member
     * that people know (tier <= 3: lilac, sleigh, tangerine) counts. */
    const knownFor = (fieldRules) => (fieldRules.length
      ? (i) => L.tiers[i] <= 3 && fieldRules.every((r) => L.fields[r.field].mask[i] === 2)
      : (i) => L.tiers[i] <= 2);
    /* the answers a player would think of, with a word and its plural counted once (ball / balls) */
    function knownWords(pool, rules) {
      const ok = knownFor(rules.filter((r) => r.field));
      const k = pool.filter(ok);
      const set = new Set(k.map((i) => L.words[i]));
      return k.filter((i) => {
        const w = L.words[i];
        if (w.length < 4 || w[w.length - 1] !== 's') return true;
        const stem = w.slice(0, -1);
        return !(set.has(stem) || (w.endsWith('es') && set.has(w.slice(0, -2))) || (w.endsWith('ies') && set.has(w.slice(0, -3) + 'y')));
      });
    }
    /* How findable the answers are, not just how many. People search with one or two CUES at once
     * (starts with C + 4 letters -> cake, care, case, code...) and only then CHECK the rest (vowels,
     * no E, J/Q/X/Z, first = last). density = answers / the smallest set of known words that any one
     * or two cue rules bring to mind; 3% means roughly one word in 33 you think of fits. Rules with
     * no cue at all (5+ letters + NO E + 3 vowels) search the whole vocabulary and score lowest. */
    function cueSet(r) {   // known words (tier <= 3) passing one cue rule, computed once per rule
      const key = r.kind + ':' + r.param;
      let set = CUE_SETS.get(key);
      if (!set) { set = knownAll.filter((i) => r.test(L.words[i], i)); CUE_SETS.set(key, set); }
      return set;
    }
    function cueSize(rules) {
      const key = rules.map((r) => r.kind + ':' + r.param).sort().join('|');
      let n = cueCache.get(key);
      if (n == null) {
        const ok = knownFor(rules.filter((r) => r.field));
        const sets = rules.map(cueSet);
        const [small, other] = sets.length > 1 && sets[1].length < sets[0].length ? [sets[1], rules[0]] : [sets[0], rules[1]];
        n = 0;
        for (const i of small) if (ok(i) && (!other || other.test(L.words[i], i))) n++;
        cueCache.set(key, n);
      }
      return n;
    }
    function density(n, rules) {
      const cues = rules.filter((r) => CUES.has(r.kind));
      let g = KNOWN_TOTAL;
      for (let a = 0; a < cues.length; a++) {
        g = Math.min(g, cueSize([cues[a]]));
        for (let b = a + 1; b < cues.length; b++) g = Math.min(g, cueSize([cues[a], cues[b]]));
      }
      return n / Math.max(1, g);
    }
    // stats for a candidate pool under a list of rules
    function assess(pool, rules) {
      let cand = 0;
      for (const i of pool) if (L.tiers[i] <= 3) cand++;
      const ok = knownFor(rules.filter((r) => r.field));
      let raw = 0;
      for (const i of pool) if (ok(i)) raw++;
      // families for the count (ball / balls once); every form for the share, as the cue sets count forms
      return { cand, common: knownWords(pool, rules).length, size: pool.length, density: density(raw, rules) };
    }
    /* fair = enough WELL-KNOWN words fit (tier <= 2, and clear members of any meaning rule), so a stack
     * is never solvable only by rare words. The floor is per foe and per depth (profile.minKnown),
     * plus a margin for the words the foe will devour; growTo relaxes it via profile._relax. */
    const FLOOR = [40, 20, 12, 8];
    const floorAt = (d) => Math.ceil(((profile.minKnown || FLOOR)[Math.min(3, d)] ?? 8) * (profile._relax ?? 1));
    const densAt = (d) => ((profile.minDensity || [0, 0, 0, 0])[Math.min(3, d)] ?? 0) * (profile._relax ?? 1);
    const fair = (a, reserve, d) => a.common >= floorAt(d) + Math.ceil(reserve / 3) && (a.density == null || a.density >= densAt(d));

    function filter(base, rule) {
      const out = [];
      for (const i of base) if (!used.has(i) && !burned.has(i) && rule.test(L.words[i], i)) out.push(i);
      return out;
    }
    function fullPool(rules) {
      let p = all.filter((i) => !used.has(i) && !burned.has(i));
      for (const r of rules) p = p.filter((i) => r.test(L.words[i], i));
      return p;
    }

    function build(kind, param) {
      const a = ATOMS[kind];
      const r = a.make(param);
      return Object.assign(r, { kind, family: a.family, icon: a.icon, param });
    }

    /* choose a new atom to sit on top of `base` rules (whose pool is basePool) */
    function chooseAtom(base, basePool, depthIdx, avoidFamily) {
      const tiers = (profile.menus && profile.menus[depthIdx]) || ['easy'];
      const present = new Set(base.map((r) => r.family));
      if (avoidFamily) present.add(avoidFamily);
      const reserve = profile.reserve ?? 4;
      const tierOrder = [...tiers, 'easy'];   // fall back to easier menus
      for (const tier of tierOrder) {
        for (let attempt = 0; attempt < 24; attempt++) {
          let menu = MENUS[tier].filter(([k]) => !present.has(ATOMS[k].family) && !(profile.avoid || []).includes(k));
          if (profile.semChance != null) {
            const sc = profile.semChance[depthIdx] ?? 0;
            const wantSem = rng() < sc;
            const sem = menu.filter(([k]) => k === 'field');
            if (wantSem && sem.length) menu = sem;
            else if (!wantSem) menu = menu.filter(([k]) => k !== 'field' || sc > 0.5);
          }
          if (!menu.length) break;
          const kind = weighted(rng, menu);
          const param = chooseParam(kind, tier, basePool, rng, profile);
          const rule = build(kind, param);
          const pool = filter(basePool, rule);
          const a = assess(pool, [...base, rule]);
          if (fair(a, reserve, depthIdx)) return { rule, pool, assess: a };
        }
      }
      // exhaustive fallback: every atom and parameter, fairest first (reserve, then none)
      const all = [];
      for (const ch of 'abcdefghilmnoprstuw') { all.push(['start', ch], ['end', ch]); }
      for (const p of [...PAIRS.easy, ...PAIRS.medium]) all.push(['pair', p]);
      for (const n of [1, 2, 3]) all.push(['vowels', n]);
      for (const n of [4, 5, 6]) all.push(['lenMin', n], ['lenExact', n]);
      for (const ch of 'lseotrpfnmcdg') all.push(['double', ch]);
      all.push(['same'], ['noE'], ['rare']);
      for (const f of [...FIELDS.easy, ...FIELDS.medium]) all.push(['field', f]);
      for (const res of [reserve, 0]) {
        const ok = [];
        for (const [kind, param] of all) {
          if (present.has(ATOMS[kind].family) || (profile.avoid || []).includes(kind)) continue;
          const rule = build(kind, param);
          const pool = filter(basePool, rule);
          if (pool.length < basePool.length && fair(assess(pool, [...base, rule]), res, depthIdx)) ok.push({ rule, pool });
        }
        if (ok.length) return ok[Math.floor(rng() * ok.length)];
      }
      return null;   // nothing fits on top of this stack
    }

    st.reset = function () {
      const pick = chooseAtom([], fullPool([]), 0, st.rules.length ? st.rules[st.rules.length - 1].family : null) || { rule: build('start', 's'), pool: fullPool([build('start', 's')]) };
      st.rules = [pick.rule]; st.pool = pick.pool; st.newIdx = 0;
    };
    st.reset();

    st.mult = () => 1 + 0.3 * (st.rules.length - 1);
    st.max = Math.max(2, Math.min(4, profile.maxRules || 4));   // the stack overloads at this many rules
    st.full = () => st.rules.length >= st.max;
    /* build up to n rules at once (the binding screen's full-stack challenge) */
    st.growTo = function (n = st.max) {
      const saved = profile.reserve;
      // relax the fairness margin step by step, and start over from a new first rule if stuck
      const savedRelax = profile._relax;
      for (let attempt = 0; attempt < 16 && st.rules.length < n; attempt++) {
        profile.reserve = Math.max(0, (saved ?? 4) - attempt);
        profile._relax = Math.max(0.25, 1 - attempt * 0.1);
        while (st.rules.length < n) {
          const top = st.rules[st.rules.length - 1];
          const pick = chooseAtom(st.rules, st.livePool(), st.rules.length, top.family);
          if (!pick) break;
          st.rules = [...st.rules, pick.rule]; st.pool = pick.pool;
        }
        if (st.rules.length < n && attempt % 2 === 1) st.reset();
      }
      profile.reserve = saved; profile._relax = savedRelax;
      st.newIdx = -1;
      return st.rules.length;
    };

    /* validate a typed word */
    st.check = function (w) {
      const i = L.idx(w);
      const fails = st.rules.map((r) => !r.test(w, i));
      if (w.length < 2) return { ok: false, reason: 'short', fails };
      if (i < 0) return { ok: false, reason: 'unknown', fails };
      if (burned.has(i)) return { ok: false, reason: 'burned', fails };
      if (used.has(i)) return { ok: false, reason: 'used', fails };
      if (fails.some(Boolean)) return { ok: false, reason: 'rules', fails };
      return { ok: true, idx: i, fails };
    };

    st.livePool = () => st.pool.filter((i) => !used.has(i) && !burned.has(i));
    st.stats = () => assess(st.livePool(), st.rules);

    /* a word was spoken successfully: record it and grow (or overload-reset) the stack */
    st.advance = function (idx) {
      used.add(idx);
      if (st.full()) {
        st.overloads++;
        st.reset();
        return 'overload';
      }
      const base = st.rules;
      const pick = chooseAtom(base, st.livePool(), base.length, base[base.length - 1].family);
      if (!pick) { st.reset(); return 'reroll'; }   // the stack could not grow fairly: start afresh
      st.rules = [...base, pick.rule]; st.pool = pick.pool; st.newIdx = st.rules.length - 1;
      return 'grow';
    };

    /* the newest rule crumbles away (after repeated bites); a lone rule is re-rolled instead */
    st.dropTop = function () {
      if (st.rules.length <= 1) { const old = st.rules[0]; st.reset(); return { removed: old, reroll: true }; }
      const removed = st.rules[st.rules.length - 1];
      st.rules = st.rules.slice(0, -1);
      st.pool = fullPool(st.rules);
      st.newIdx = -1;
      return { removed, reroll: false };
    };

    /* replace the top rule with a different one */
    st.swap = function () {
      const base = st.rules.slice(0, -1);
      const top = st.rules[st.rules.length - 1];
      const basePool = fullPool(base);
      const pick = chooseAtom(base, basePool, base.length, top.family);
      if (!pick) { st.reset(); return; }
      st.rules = [...base, pick.rule]; st.pool = pick.pool; st.newIdx = st.rules.length - 1;
    };

    /* a common, valid word (shortest-feeling first) for hints and bots */
    st.goodWords = function (maxTier = 2) {
      const fieldRules = st.rules.filter((r) => r.field);
      if (maxTier <= 2) return st.livePool().filter(knownFor(fieldRules));
      return st.livePool().filter((i) => L.tiers[i] <= maxTier);
    };
    st.knownWords = () => knownWords(st.livePool(), st.rules);
    st.hint = function () {
      let g = st.goodWords(2);
      if (!g.length) g = st.goodWords(3);
      if (!g.length) g = st.livePool();
      if (!g.length) return null;
      g.sort((a, b) => L.tiers[a] - L.tiers[b] || L.words[a].length - L.words[b].length);
      const top = g.slice(0, Math.min(8, g.length));
      return L.words[top[Math.floor(rng() * top.length)]];
    };

    /* the monster picks a word to devour. Prefers its own field and words the player would
     * think of, but never leaves the stack below the fairness floor; falls back to obscure
     * valid words, then to devouring nothing. */
    st.pickBurn = function (pref) {
      const live = st.livePool();
      if (!live.length) return null;
      const a = assess(live, st.rules);
      const floorOk = (removedCommon, removedCand) => fair({ cand: a.cand - removedCand, common: a.common - removedCommon, density: a.density * (a.common - removedCommon) / Math.max(1, a.common) }, 0, st.rules.length - 1);
      const isCommon = knownFor(st.rules.filter((r) => r.field));
      const scored = live.map((i) => {
        let s = rng() * 0.5;
        if (pref && pref.field && L.fields[pref.field] && L.fields[pref.field].mask[i]) s += 1 + (pref.bias || 0);
        s += (3 - Math.min(3, L.tiers[i])) * 0.35;
        return [i, s];
      }).sort((x, y) => y[1] - x[1]);
      for (const [i] of scored.slice(0, 40)) {
        if (floorOk(isCommon(i) ? 1 : 0, L.tiers[i] <= 3 ? 1 : 0)) { burned.add(i); return L.words[i]; }
      }
      // keep every known word for the player: devour an obscure one instead
      const obscure = live.find((i) => L.tiers[i] >= 4);
      if (obscure != null) { burned.add(obscure); return L.words[obscure]; }
      return null;
    };

    return st;
  }

  SH.rules = { createStack, ATOMS, MENUS, FIELDS, FIELD_LABEL };
})(typeof window !== 'undefined' ? window : globalThis);
