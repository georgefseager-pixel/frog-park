#!/usr/bin/env node
/* Rule-combination difficulty: for every foe, build thousands of rule stacks exactly as a fight does
 * (start with one rule; after each word lands, add a rule on top, up to the foe's maxRules) and count, at every
 * depth, how many WELL-KNOWN words still satisfy the whole stack. Well-known = commonness tier <= 2
 * (roughly the 20,000 most used English words), and for a meaning rule (FOOD, COLOUR...) a clear
 * member of that field. A stack where only a couple of rare words fit is a failure. It also
 * measures FINDABILITY (see rules.js density): answers as a share of the words that the stack's
 * one or two best cue rules bring to mind, so 'FIRST N + LAST E + 4+ letters + 2 vowels' (14
 * answers among hundreds of N...E words) counts as hard even though 14 words fit.
 *
 *   node tests/difficulty.js [stacksPerFoe=1500] [enemyId]
 *
 * Fails if any foe ever offers a stack below its floors (profile.minKnown, profile.minDensity), and prints the
 * distribution per depth plus the hardest stacks seen, with the words that would solve them.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
global.SH = {};
for (const f of ['src/lexicon.js', 'src/rules.js', 'src/enemies.js', 'src/battle.js'])
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
const B64 = fs.readFileSync(path.join(ROOT, 'data/out/lexicon.gz.b64'), 'utf8').trim();
function mulberry(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

(async () => {
  await SH.lexicon.load(B64);
  const L = SH.lexicon;
  const N = +(process.argv[2] || 1500), only = process.argv[3];
  const known = (st) => st.knownWords();
  const label = (r) => (r.text + (r.hl ? ' ' + r.hl : '')).replace(/\s+/g, ' ');
  let fails = 0;
  for (const enemy of SH.ENEMIES) {
    if (only && enemy.id !== only) continue;
    const per = [[], [], [], []], dens = [[], [], [], []], worst = [];
    const floor = enemy.minKnown || [0, 0, 0, 0], dfloor = enemy.minDensity || [0, 0, 0, 0];
    let below = 0;
    // how far a stack is from its limits (1 = exactly at the floor); the hardest are the smallest
    const slack = (n, de, d) => Math.min(n / (floor[d - 1] || 1), dfloor[d - 1] ? de / dfloor[d - 1] : de * 50);
    for (let n = 0; n < N; n++) {
      const rng = mulberry(n * 977 + 13);
      const st = SH.rules.createStack(enemy, rng);
      // play a word per depth (spent words leave the pool), then let the next rule land
      for (let guard = 0; guard < 12 && st.rules.length <= 4; guard++) {
        const a = st.stats(), d = st.rules.length;
        per[d - 1].push(a.common); dens[d - 1].push(a.density);
        if (a.common < floor[d - 1] || a.density < dfloor[d - 1] - 1e-9) below++;
        if (d >= 2) {
          const k = known(st);
          worst.push({ n: a.common, de: a.density, d, s: slack(a.common, a.density, d), rules: st.rules.map(label).join(' + '), words: k.slice().sort((x, y) => L.tiers[x] - L.tiers[y]).slice(0, 8).map((i) => L.words[i]) });
          if (worst.length > 60) { worst.sort((x, y) => x.s - y.s); worst.length = 30; }
        }
        if (d >= st.max) break;
        const pool = st.livePool().filter((i) => L.tiers[i] <= 2);
        const pick = pool.length ? pool[Math.floor(rng() * pool.length)] : st.livePool()[0];
        if (pick === undefined) break;
        st.advance(pick);
      }
    }
    worst.sort((x, y) => x.s - y.s);
    const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
    const pc = (x) => (x * 100).toFixed(1) + '%';
    console.log(`\n${enemy.id}: per stack depth — well-known answers (min / 5% / median) and findability (min / 5% / median); floors ${floor.join('/')} and ${dfloor.map(pc).join('/')}`);
    per.forEach((a, d) => a.length && console.log(`  depth ${d + 1}: ${String(pct(a, 0)).padStart(4)} ${String(pct(a, 0.05)).padStart(5)} ${String(pct(a, 0.5)).padStart(6)}    ${pc(pct(dens[d], 0)).padStart(6)} ${pc(pct(dens[d], 0.05)).padStart(6)} ${pc(pct(dens[d], 0.5)).padStart(6)}   (${a.length} stacks)`));
    console.log('  hardest stacks seen:');
    for (const w of worst.slice(0, 12)) console.log(`    [${w.n}, ${pc(w.de)}] ${w.rules}  ->  ${w.words.join(', ')}`);
    if (below) { console.log(`  FAIL: ${below} stacks below the floor`); fails++; }
  }
  console.log(fails ? `\n${fails} foe(s) FAILED` : '\nOK: every stack keeps enough well-known words');
  process.exit(fails ? 1 : 0);
})();
