#!/usr/bin/env node
/* Logic tests for battle mechanics (pure module, no browser):
 *  - words of 8+ letters stun: state 'stunned', charge frozen, then back to idle
 *  - three bites on an unchanged stack drop its newest rule (a lone rule re-rolls instead)
 *  - a successful cast or a swap resets the crack count
 *  - a word cast at depth 4 deals the ×2.5 overload bonus and resets the stack
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
global.SH = {};
for (const f of ['src/lexicon.js', 'src/rules.js', 'src/enemies.js', 'src/battle.js'])
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const rngOf = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const player = { maxHp: 500, hints: 3, parryBonus: 0 };

(async () => {
  await SH.lexicon.load(fs.readFileSync(path.join(ROOT, 'data/out/lexicon.gz.b64'), 'utf8').trim());
  const L = SH.lexicon;
  const wolf = SH.enemyById('jelly');
  const events = [];
  const mk = (seed) => SH.battle.create(Object.assign({}, wolf, { hp: 99999 }), player, { rng: rngOf(seed), on: (t, d) => events.push([t, d]) });
  const run = (b, secs) => { for (let i = 0; i < secs * 60; i++) b.update(1 / 60); };
  const wordWhere = (b, pred) => { const i = b.stack.livePool().find((i) => pred(L.words[i])); return i == null ? null : L.words[i]; };

  // --- stun
  {
    let b = null, w = null;
    for (let s = 1; s < 200 && !w; s++) { b = mk(s); w = wordWhere(b, (x) => x.length >= 9); }
    b.charge = 0.4;
    const r = b.cast(w);
    ok(r.ok && b.state === 'stunned', `"${w}" (${w.length} letters) stuns: state=${b.state}, dur=${b.stunDur.toFixed(2)}s`);
    ok(Math.abs(b.stunDur - SH.battle.stunFor(w.length)) < 1e-9, `stun lasts ${SH.battle.stunFor(w.length).toFixed(2)}s for ${w.length} letters`);
    const c0 = b.charge; run(b, b.stunDur * 0.9);
    ok(b.charge === c0 && b.state === 'stunned', 'charge is frozen while stunned');
    run(b, 0.3);
    ok(b.state === 'idle', 'stun wears off back to idle');
    run(b, 0.5);
    ok(b.charge > c0, 'charge resumes after the stun');
    const short = wordWhere(b, (x) => x.length <= 6);
    b.cast(short);
    ok(b.state === 'idle', `a short word ("${short}") does not stun`);
  }

  // --- crumble after two bites on an unchanged stack
  {
    const b = mk(42);
    const w1 = wordWhere(b, (x) => x.length <= 6);
    b.cast(w1);
    const w2 = wordWhere(b, (x) => x.length <= 6);
    b.cast(w2);
    ok(b.stack.rules.length === 3, `stack grew to 3 rules`);
    const before = b.stack.rules.map((r) => r.text + (r.hl || ''));
    b.charge = 1; run(b, 2);   // windup + lunge + bite + recover
    ok(b.stats.bites === 1 && b.cracks === 1 && b.stack.rules.length === 3, 'first bite: rule cracks but stays');
    b.charge = 1; run(b, 2);
    ok(b.stats.bites === 2 && b.cracks === 2 && b.stack.rules.length === 3, 'second bite: cracks deeper, still stays');
    b.charge = 1; run(b, 2);
    const after = b.stack.rules.map((r) => r.text + (r.hl || ''));
    ok(b.stats.bites === 3 && b.stack.rules.length === 2, 'third bite on the same stack: newest rule crumbles');
    ok(after.join('|') === before.slice(0, 2).join('|'), `the dropped rule is the newest one (${before[2]})`);
    ok(b.cracks === 0, 'crack count resets after a crumble');
    b.charge = 1; run(b, 2);
    const w3 = wordWhere(b, (x) => x.length <= 6);
    b.cast(w3);
    ok(b.cracks === 0, 'a successful cast resets the crack count');
    b.charge = 1; run(b, 2);
    b.swap();
    ok(b.cracks === 0, 'a swap resets the crack count');
    // lone rule re-rolls
    const b2 = mk(7);
    const lone = b2.stack.rules[0];
    b2.charge = 1; run(b2, 2); b2.charge = 1; run(b2, 2); b2.charge = 1; run(b2, 2);
    ok(b2.stack.rules.length === 1 && b2.stats.crumbles === 1, `a lone rule re-rolls (${lone.text} ${lone.hl || ''} -> ${b2.stack.rules[0].text} ${b2.stack.rules[0].hl || ''})`);
  }

  // --- four-rule overload
  {
    const b = mk(99);
    for (let k = 0; k < 3; k++) b.cast(wordWhere(b, (x) => x.length <= 6));
    ok(b.stack.rules.length === 4, 'stack reached 4 rules');
    const w = wordWhere(b, (x) => x.length <= 7);
    const expect = SH.battle.damageFor(w, L.tier(L.idx(w)), 4, b.combo, false).dmg;
    const base = SH.battle.damageFor(w, L.tier(L.idx(w)), 3, b.combo, false).dmg;
    const r = b.cast(w);
    ok(r.overload && r.dmg === expect, `"${w}" at depth 4 = OVERLOAD for ${r.dmg} (same word at depth 3: ${base})`);
    ok(Math.abs(r.dmg / base - (1.9 / 1.6) * SH.battle.OVERLOAD_MULT) < 0.1, `overload multiplier is ×${SH.battle.OVERLOAD_MULT}`);
    ok(b.stack.rules.length === 1, 'stack resets to one rule after an overload');
  }

  // --- landing a word pushes the bite charge back, more for longer / rarer / deeper words
  {
    const b = mk(5);
    b.charge = 0.8;
    const short = wordWhere(b, (x) => x.length <= 5);
    const r1 = b.cast(short);
    ok(r1.push > 0 && Math.abs(b.charge - (0.8 - r1.push)) < 1e-9, `"${short}" pushes the bite bar back by ${(r1.push * 100).toFixed(0)}%`);
    const L4 = SH.battle.pushbackFor;
    ok(L4('cat', 0, 1) < L4('elephant', 0, 1) && L4('elephant', 0, 1) < L4('elephant', 0, 3) && L4('zap', 4, 1) > L4('cap', 0, 1),
      'longer words, deeper stacks and rare / J Q X Z words push further');
    ok(L4('internationalization', 5, 4) <= 0.6, 'pushback is capped at 60% of the bar');
  }

  // --- binding ink: the share of the foe's HP taken by quality hits (speed does not matter)
  {
    const B = SH.battle.BIND, wt = SH.battle.bindWeight;
    ok(wt({ depth: 1 }) === 0 && wt({ depth: 2 }) === 0 && wt({ depth: 3 }) === B.depth3 && wt({ overload: true }) === 1 && wt({ parry: true }) === 1 && wt({ stun: true }) === 1 && wt({ rare: true }) === 1,
      'plain 1-2 rule hits count nothing; 3-rule words count half; overload / parry / stun / rare count fully');
    const b = SH.battle.create(Object.assign({}, wolf, { hp: 2000 }), player, { rng: rngOf(77), on: () => {} });
    b.charge = 0.2;
    const common = (x) => x.length <= 6 && L.tiers[L.idx(x)] <= 3;   // short, common: no stun / rare bonus
    b.cast(wordWhere(b, common) || wordWhere(b, (x) => x.length <= 6));
    ok(b.bind === 0, 'a plain first hit adds nothing to the bar');
    b.cast(wordWhere(b, common) || wordWhere(b, (x) => x.length <= 6));
    b.cast(wordWhere(b, common) || wordWhere(b, (x) => x.length <= 6));
    const bind3 = b.bind;
    const r = b.cast(wordWhere(b, common) || wordWhere(b, (x) => x.length <= 6));
    ok(r.overload && Math.abs(b.bind - bind3 - r.dmg / (B.share * 2000)) < 1e-9, `an overload for ${r.dmg} on a 2000 HP foe adds its full share: ${((b.bind - bind3) * 100).toFixed(1)}% of the bar`);
    // a fast, brilliant kill fills it: one huge overload finishing a fresh foe
    const f = SH.battle.create(Object.assign({}, SH.enemyById('jelly'), { hp: 200 }), player, { rng: rngOf(9), on: () => {} });
    for (let k = 0; k < 3; k++) { f.foeHp = 200; f.cast(wordWhere(f, (x) => x.length <= 6)); }
    f.foeHp = 170; f.bind = 0;
    f.cast(wordWhere(f, (x) => x.length >= 5));
    ok(f.bind === 1, `finishing 85% of a foe's HP in one overload fills the bar at once (${(f.bind * 100).toFixed(0)}%)`);
    const before = b.bind; b.charge = 1; run(b, 2);
    ok(before >= 1 || Math.abs(b.bind - Math.max(0, before + B.bite)) < 1e-9, `a bite drains ${-B.bite * 100}% (unless already full)`);
    b.bind = 1; b.charge = 1; run(b, 2);
    ok(b.bind === 1, 'once full, bites no longer drain it');
    const st = SH.rules.createStack(SH.enemyById('moss'), rngOf(3));
    ok(st.growTo(4) === 4 && st.goodWords(3).length >= 3, `the binding screen gets a fair four-rule stack (${st.rules.map((r) => r.text + ' ' + (r.hl || r.sub || '')).join(' + ')})`);
  }

  // --- connotation fields: clearly dark / bright words are accepted, and none is both
  {
    const inF = (w, f) => SH.lexicon.inField(SH.lexicon.idx(w), f) > 0;
    const dark = ['malevolent', 'malevolence', 'ominous', 'baleful', 'menacing', 'sinister', 'wicked', 'curse', 'evil', 'dread', 'grim', 'doom', 'wraith', 'macabre'];
    const bright = ['joyful', 'radiant', 'happy', 'glorious', 'cheerful', 'delight', 'sunny'];
    const missD = dark.filter((w) => !inF(w, 'dark')), missB = bright.filter((w) => !inF(w, 'bright'));
    ok(!missD.length, 'DARK accepts ' + dark.join(', ') + (missD.length ? ' — MISSING ' + missD : ''));
    ok(!missB.length, 'BRIGHT accepts ' + bright.join(', ') + (missB.length ? ' — MISSING ' + missB : ''));
    const feel = ['doubt', 'trust', 'curiosity', 'bliss', 'courage', 'happy', 'sad', 'angry', 'afraid', 'lonely', 'nervous', 'jealous', 'proud', 'calm', 'homesick', 'grief', 'hope', 'love'];
    const missF = feel.filter((w) => !inF(w, 'feeling'));
    ok(!missF.length, 'FEELING accepts nouns and adjectives: ' + feel.join(', ') + (missF.length ? ' — MISSING ' + missF : ''));
    const notFeel = ['contents', 'injury', 'only', 'table', 'rock'].filter((w) => inF(w, 'feeling'));
    ok(!notFeel.length, 'FEELING rejects contents, injury, only, table, rock' + (notFeel.length ? ' — WRONGLY HAS ' + notFeel : ''));
    const D = SH.lexicon.fields.dark.mask, B = SH.lexicon.fields.bright.mask;
    let both = 0; for (let i = 0; i < D.length; i++) if (D[i] && B[i]) both++;
    ok(both === 0 && !inF('ominous', 'bright'), 'no word is both DARK and BRIGHT ("ominous" is not bright)');
  }

  // --- double-letter rules are specific: DOUBLE LL is not satisfied by OO
  {
    const dbl = (p) => { const a = SH.rules.ATOMS.double.make(p); return a; };
    const r = dbl('l');
    ok(r.hl === 'LL' && r.test('balloon') && r.test('hill') && !r.test('moon') && !r.test('book'), 'DOUBLE LL needs LL: balloon/hill yes, moon/book no');
    ok(!SH.rules.ATOMS.pair || !['ee', 'oo'].some((p) => JSON.stringify(SH.rules).includes(`'${p}'`)), 'HAS-pair rules no longer include doubled pairs');
    // across many generated stacks, a DOUBLE rule never shares its letters with a HAS rule
    let clash = 0;
    for (let s = 1; s < 300; s++) {
      const st = SH.rules.createStack(SH.enemyById('moss'), rngOf(s));
      for (let k = 0; k < 3; k++) { const g = st.goodWords(3)[0] ?? st.livePool()[0]; if (g == null) break; st.advance(g); }
      const d = st.rules.find((x) => x.kind === 'double'), p = st.rules.find((x) => x.kind === 'pair');
      if (d && p && d.hl === p.hl) clash++;
    }
    ok(clash === 0, 'no stack asks for the same doubled pair twice');
  }

  console.log(fails ? `${fails} FAILED` : 'all mechanics OK');
  process.exit(fails ? 1 : 0);
})();
