#!/usr/bin/env node
/* Logic tests for battle mechanics (pure module, no browser):
 *  - words of 8+ letters stun: state 'stunned', charge frozen, then back to idle
 *  - bites never change the rule stack
 *  - a word cast on a full stack (3 rules for the early foes, 4 by default) deals the ×2.5 overload bonus and resets the stack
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
const player = { maxHp: 500, parryBonus: 0 };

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

  // --- bites hurt and devour a word, but never change the rules
  {
    const b = mk(42);
    b.cast(wordWhere(b, (x) => x.length <= 6));
    b.cast(wordWhere(b, (x) => x.length <= 6));
    ok(b.stack.rules.length === 3, `stack grew to 3 rules`);
    const before = b.stack.rules.map((r) => r.text + (r.hl || '')).join('|');
    for (let k = 0; k < 4; k++) { b.charge = 1; run(b, 2.5); }
    const after = b.stack.rules.map((r) => r.text + (r.hl || '')).join('|');
    ok(b.stats.bites === 4 && after === before, `four bites in a row leave the rules exactly as they were (${b.stats.bites} bites)`);
  }

  // --- full-stack overload: the early foes stop at three rules, later foes (default) at four
  ok(SH.ENEMIES.every((e) => e.maxRules === 3), 'the jelly, spotcap and bee queen stack at most three rules');
  for (const def of [wolf, Object.assign({}, wolf, { maxRules: undefined })]) {
    const b = SH.battle.create(Object.assign({}, def, { hp: 99999 }), player, { rng: rngOf(99), on: () => {} });
    const max = b.stack.max;
    for (let k = 0; k < max - 1; k++) b.cast(wordWhere(b, (x) => x.length <= 6));
    ok(b.stack.rules.length === max, `stack reached ${max} rules (maxRules ${def.maxRules ?? 'default'})`);
    const w = wordWhere(b, (x) => x.length <= 7);
    const la = SH.battle.longAt(b.stack);
    const expect = SH.battle.damageFor(w, L.tier(L.idx(w)), max, b.combo, false, la, max).dmg;
    const base = SH.battle.damageFor(w, L.tier(L.idx(w)), max - 1, b.combo, false, la, max).dmg;
    const r = b.cast(w);
    ok(r.overload && r.dmg === expect, `"${w}" at depth ${max} = OVERLOAD for ${r.dmg} (same word at depth ${max - 1}: ${base})`);
    const m = (d) => 1 + 0.3 * (d - 1);
    ok(Math.abs(r.dmg / base - (m(max) / m(max - 1)) * SH.battle.OVERLOAD_MULT) < 0.1, `overload multiplier is ×${SH.battle.OVERLOAD_MULT}`);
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

  // --- your spellkin: a theme that powers up words in it; fainting hands over to the next; tagging in costs
  {
    const L = SH.lexicon;
    // theme: a word in the fighter's field hits ×mult (and the same word without a theme does not)
    const bt = mk(41), bn = mk(41);
    bt.setTheme('food', 1.5);
    const fw = L.words.find((w) => w.length >= 4 && w.length <= 6 && L.tiers[L.idx(w)] <= 2 && L.fields.food.mask[L.idx(w)] > 0 && bt.stack.check(w).ok && bn.stack.check(w).ok);
    if (fw) {
      const rt = bt.cast(fw), rn = bn.cast(fw);
      ok(rt.themed === 'food' && rt.dmg === Math.round(rn.dmg * 1.5) && !rn.themed, `a FOOD spellkin: "${fw}" (a food word) hits ×1.5 (${rn.dmg} -> ${rt.dmg})`);
    } else ok(false, 'found a food word that fits the first rule');
    // fainting: the next fighter steps in with its own HP; with none left, the fight is lost
    const queue = [{ hp: 30, maxHp: 50 }];
    let faints = 0;
    const bf = SH.battle.create(wolf, Object.assign({}, player, { hp: 5, maxHp: 40 }), { rng: rngOf(42), on: (t) => { if (t === 'faint') faints++; }, onFaint: () => queue.shift() || null });
    run(bf, 30);
    ok(faints === 1 && bf.maxHp === 50, `a bite that drops the fighter hands over to the next (${faints} faint, now ${bf.maxHp} max HP)`);
    run(bf, 120);
    ok(bf.state === 'lost' && faints === 1, 'and when no one is left, the fight is lost');
    // tagging in: the new fighter's HP, and the foe's bite bar jumps (like REROLL)
    const bs = mk(43); bs.charge = 0.3;
    bs.tagIn(22, 60, true);
    ok(bs.hp === 22 && bs.maxHp === 60 && Math.abs(bs.charge - 0.55) < 1e-9, `a tag-in swaps the fighter in (22/60 HP) and rouses the foe (bite bar 0.30 -> ${bs.charge.toFixed(2)})`);
  }

  // --- the lanternmoth's flare: a parry fills BIND twice as fast as against other foes
  {
    const moth = SH.enemyById('moth');
    const bindAfterParry = (def) => {
      const b = SH.battle.create(Object.assign({}, def, { hp: 5000 }), player, { rng: rngOf(41), on: () => {} });
      b.charge = 1; run(b, 0.05);
      const w = wordWhere(b, (x) => x.length === 5);
      const r = b.cast(w);
      return { parry: r.parry, per: b.bind / r.dmg * (def.bindShare ?? SH.battle.BIND.share) };
    };
    const m = bindAfterParry(moth), j = bindAfterParry(Object.assign({}, moth, { parryBind: undefined }));
    ok(m.parry && j.parry && Math.abs(m.per / j.per - 2) < 1e-6, `the lanternmoth's flare: a parry fills BIND ×${moth.parryBind} (vs an ordinary foe)`);
  }

  // --- rules that keep words short do not cost damage or binding
  {
    const D = SH.battle.damageFor;
    const free8 = D('elephant', 1, 2, 0, false, 8), capped5 = D('horse', 1, 2, 0, false, 5);
    ok(capped5.long && capped5.dmg === free8.dmg, `under LENGTH 5 "horse" counts as long and hits as hard as an 8-letter word with no length rule (${capped5.dmg} = ${free8.dmg})`);
    ok(!D('horse', 1, 2, 0, false, 8).long && D('horse', 1, 2, 0, false, 8).dmg < free8.dmg, 'with no length limit a 5-letter word is not long');
    const st = SH.rules.createStack(SH.enemyById('jelly'), rngOf(1));
    st.rules = [SH.rules.ATOMS.lenExact.make(5)].map((r) => Object.assign(r, { kind: 'lenExact', param: 5, family: 'len' }));
    st.pool = L.words.map((_, i) => i).filter((i) => L.words[i].length === 5);
    ok(SH.battle.longAt(st) === 5, `a LENGTH 5 stack makes 5 letters "long" (longAt ${SH.battle.longAt(st)})`);
  }

  // --- binding ink: weighted share of the foe's HP (every hit helps; quality hits help most)
  {
    const B = SH.battle.BIND, wt = SH.battle.bindWeight, share = wolf.bindShare ?? B.share;
    ok(wt({ depth: 1 }) === B.plain && wt({ depth: 2 }) === B.plain && wt({ depth: 3 }) === B.depth3 && wt({ overload: true }) === 1 && wt({ parry: true }) === 1 && wt({ stun: true }) === 1 && wt({ rare: true }) === 1,
      `plain hits count ${B.plain}, 3-rule words ${B.depth3}, overload / parry / stun / rare fully`);
    const b = SH.battle.create(Object.assign({}, wolf, { hp: 2000 }), player, { rng: rngOf(77), on: () => {} });
    b.charge = 0.2;
    const common = (x) => x.length <= 6 && L.tiers[L.idx(x)] <= 3;   // short, common: no stun / rare bonus
    const r1 = b.cast(wordWhere(b, common) || wordWhere(b, (x) => x.length <= 6));
    ok(Math.abs(b.bind - (B.plain * r1.dmg) / (share * 2000)) < 1e-9 && b.bind > 0, `a plain first hit already helps (${(b.bind * 100).toFixed(1)}%)`);
    for (let k = 2; k < b.stack.max; k++) b.cast(wordWhere(b, common) || wordWhere(b, (x) => x.length <= 6));
    const bind3 = b.bind;
    const r = b.cast(wordWhere(b, common) || wordWhere(b, (x) => x.length <= 6));
    ok(r.overload && Math.abs(b.bind - bind3 - r.dmg / (share * 2000)) < 1e-9, `an overload for ${r.dmg} on a 2000 HP foe adds its full share: ${((b.bind - bind3) * 100).toFixed(1)}% of the bar`);
    // an easy foe: ordinary play over its whole HP fills the bar
    const e = SH.battle.create(Object.assign({}, wolf), player, { rng: rngOf(5), on: () => {} });
    for (let k = 0; k < 40 && e.foeHp > 0; k++) { e.charge = 0; const w = wordWhere(e, common) || wordWhere(e, (x) => x.length <= 6); if (!w) break; e.cast(w); }
    ok(e.bind >= 1, `defeating the jelly with ordinary short words fills the bar (${(e.bind * 100).toFixed(0)}%)`);
    const before = b.bind; b.charge = 1; run(b, 2.5);
    ok(before >= 1 || Math.abs(b.bind - Math.max(0, before + B.bite)) < 1e-9, `a bite drains ${-B.bite * 100}% (unless already full)`);
    b.bind = 1; b.charge = 1; run(b, 2.5);
    ok(b.bind === 1, 'once full, bites no longer drain it');
    const st = SH.rules.createStack(SH.enemyById('moss'), rngOf(3));
    ok(st.growTo() === 3 && st.goodWords(3).length >= 3, `the binding screen gets a fair three-rule stack (${st.rules.map((r) => r.text + ' ' + (r.hl || r.sub || '')).join(' + ')})`);
  }

  // --- meaning fields are topical: 'anything to do with X', not only 'a kind of X'
  {
    const inF = (w, f) => L.idx(w) >= 0 && L.fields[f].mask[L.idx(w)] > 0;
    const want = { tree: 'leaf leaves bark branch twig acorn trunk root sap forest wood log stump canopy pinecone timber oak', plant: 'leaf grass moss fern seed stem vine ivy weed herb bush petal thorn', flower: 'petal stem pollen nectar bouquet bud bloom vase', bird: 'feather wing beak nest egg flock chirp perch', weather: 'umbrella puddle rainbow sunny frost breeze', space: 'rocket orbit astronaut telescope crater' };
    const miss = [];
    for (const [f, ws] of Object.entries(want)) for (const w of ws.split(' ')) if (!inF(w, f)) miss.push(f + ':' + w);
    ok(!miss.length, 'topical fields: TREE takes leaf, bark, acorn, forest...; PLANT, FLOWER, BIRD, WEATHER, SPACE their parts and things' + (miss.length ? ' — MISSING ' + miss.join(' ') : ''));
    const wrong = [['university', 'bodypart'], ['hotel', 'food'], ['spoon', 'shape'], ['treasurer', 'gem'], ['stirring', 'gem']].filter(([w, f]) => inF(w, f));
    ok(!wrong.length, 'and not the drift: university is not a body part, a hotel not food...' + (wrong.length ? ' — WRONGLY HAS ' + wrong.map((x) => x.join(':')).join(' ') : ''));
  }

  // --- the dictionary: Scrabble-style (real words incl. modern ones; no names, brands, places; only obvious slurs/profanity out)
  {
    const has = (w) => L.idx(w) >= 0;
    const want = ['avast', 'ahoy', 'yikes', 'whoever', 'congrats', 'selfie', 'blog', 'website', 'podcast', 'emoji', 'who', 'coming', 'attack', 'thus', 'cannot', 'arose', 'withdrew', 'larvae', 'balls', 'hell', 'unicorn'];
    const not = ['york', 'pepsi', 'google', 'monday', 'june', 'eric', 'vegas', 'etc', 'fuck', 'shit'];
    const miss = want.filter((w) => !has(w)), bad = not.filter(has);
    ok(!miss.length, 'everyday and modern words are valid: ' + want.join(', ') + (miss.length ? ' — MISSING ' + miss : ''));
    ok(!bad.length, 'names, brands, places, abbreviations and profanity are not: ' + not.join(', ') + (bad.length ? ' — WRONGLY VALID ' + bad : ''));
    ok(SH.lexicon.tiers[L.idx('texas')] >= 4 && SH.lexicon.tiers[L.idx('website')] <= 2, 'old words spelled like names (texas) never count as well known; website does');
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
    // word families: a member's variations count too (iridescent -> iridescence, iridescently)
    const fam = { bright: 'iridescent iridescence iridescently luminous luminously luminosity radiantly sparklier', space: 'starry stars cosmic cosmically lunar',
      water: 'watery splashy oceanic', weather: 'stormy stormier windier frostiness', colour: 'redness reddish blueness', feeling: 'happiness happily sadness sadly angrily',
      dark: 'gloomily gloominess sinisterly', bird: 'feathered feathery', dance: 'dancing danced twirling' };
    const missV = []; for (const [f, ws] of Object.entries(fam)) for (const w of ws.split(' ')) if (!inF(w, f)) missV.push(f + ':' + w);
    ok(!missV.length, 'fields take word families: BRIGHT has iridescent, iridescence, iridescently; WATER watery; FEELING happiness, happily...' + (missV.length ? ' — MISSING ' + missV.join(' ') : ''));
    // topic verbs: WATER takes the verbs of liquid moving (flow -> trickle, dribble, gush...), FOOD eating and cooking...
    const verbs = { water: 'trickle trickled trickling dribble gush seep ooze spurt pour splash moisten swim', weather: 'drizzle drizzling pour sprinkle',
      food: 'eat gobble nibble fry roast bake poach', drink: 'sip gulp slurp guzzle quaff', sound: 'buzz rumble clatter chime', music: 'sing croon warble yodel', dance: 'waltz tango jive' };
    const missVb = []; for (const [f, ws] of Object.entries(verbs)) for (const w of ws.split(' ')) if (!inF(w, f)) missVb.push(f + ':' + w);
    ok(!missVb.length, 'topic verbs: WATER has trickle, dribble, gush, seep...; FOOD eat, fry; DRINK sip, gulp; MUSIC sing, croon' + (missVb.length ? ' — MISSING ' + missVb.join(' ') : ''));
    const notVb = [['salt', 'water'], ['centrifuge', 'water'], ['regurgitate', 'water'], ['down', 'drink'], ['brown', 'food']].filter(([w, f]) => inF(w, f));
    ok(!notVb.length, 'but not their drift: salt, centrifuge, regurgitate are not WATER; down is not DRINK' + (notVb.length ? ' — WRONGLY HAS ' + notVb.map((x) => x.join(':')).join(' ') : ''));
    // 'relating to' adjectives join their noun's topic (sea -> marine, bird -> avian, moon -> lunar)
    const rel = { water: 'oceanic marine maritime nautical aquatic underwater seafaring', sealife: 'marine oceanic', bird: 'avian', space: 'lunar solar celestial', flower: 'floral', creature: 'feline canine' };
    const missRel = []; for (const [f, ws] of Object.entries(rel)) for (const w of ws.split(' ')) if (!inF(w, f)) missRel.push(f + ':' + w);
    ok(!missRel.length, '"relating to" adjectives: WATER has oceanic, marine, maritime, nautical, aquatic; BIRD avian; SPACE lunar' + (missRel.length ? ' — MISSING ' + missRel.join(' ') : ''));
    ok(L.idx('spellkin') >= 0 && inF('spellkin', 'magic') && inF('spellkin', 'creature'), 'SPELLKIN is a word (and MAGIC, and a CREATURE)');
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

  // --- the rainy meadow's pair: the teacup snail bites rarely but hard, the puddle frog often but light
  {
    const sn = SH.enemyById('snail'), fr = SH.enemyById('frog'), avg = (d) => (d.bite[0] + d.bite[1]) / 2;
    ok(sn && fr && sn.theme === 'rain' && fr.theme === 'rain', 'the teacup snail and the puddle frog live in the rain');
    ok(sn.interval > 2 * fr.interval && avg(sn) > 2 * avg(fr) && sn.windup > 2 * fr.windup,
      `snail: a bite every ${sn.interval}s for ~${avg(sn)} (wind-up ${sn.windup}s); frog: every ${fr.interval}s for ~${avg(fr)} (wind-up ${fr.windup}s)`);
    const dps = (d) => avg(d) / (d.interval + d.windup), j = SH.enemyById('jelly');
    ok(Math.abs(dps(sn) / dps(j) - 1) < 0.35 && Math.abs(dps(fr) / dps(j) - 1) < 0.35, 'yet over a fight both hurt about as much as a jelly');
  }

  console.log(fails ? `${fails} FAILED` : 'all mechanics OK');
  process.exit(fails ? 1 : 0);
})();
