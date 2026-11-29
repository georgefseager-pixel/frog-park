#!/usr/bin/env node
/* Rule-combination difficulty: for every foe, build thousands of rule stacks exactly as a fight does
 * (start with one rule; after each word lands, add a rule on top, up to four) and count, at every
 * depth, how many WELL-KNOWN words still satisfy the whole stack. Well-known = commonness tier <= 2
 * (roughly the 20,000 most used English words), and for a meaning rule (FOOD, COLOUR...) a clear
 * member of that field. A stack where only a couple of rare words fit is a failure.
 *
 *   node tests/difficulty.js [stacksPerFoe=1500] [enemyId]
 *
 * Fails if any foe ever offers a stack below its floor (profile.minKnown), and prints the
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
  const known = (st) => {
    const fr = st.rules.filter((r) => r.field);
    return st.livePool().filter((i) => L.tiers[i] <= 2 && fr.every((r) => L.fields[r.field].mask[i] === 2));
  };
  const label = (r) => (r.text + (r.hl ? ' ' + r.hl : '')).replace(/\s+/g, ' ');
  let fails = 0;
  for (const enemy of SH.ENEMIES) {
    if (only && enemy.id !== only) continue;
    const per = [[], [], [], []], worst = [];
    const floor = enemy.minKnown || [0, 0, 0, 0];
    let below = 0;
    for (let n = 0; n < N; n++) {
      const rng = mulberry(n * 977 + 13);
      const st = SH.rules.createStack(enemy, rng);
      // play a few words per depth (the pool shrinks as words are spent), then let a rule land
      for (let guard = 0; guard < 12 && st.rules.length <= 4; guard++) {
        const k = known(st), d = st.rules.length;
        per[d - 1].push(k.length);
        if (k.length < floor[d - 1]) below++;
        worst.push({ n: k.length, d, rules: st.rules.map(label).join(' + '), words: k.slice().sort((a, b) => L.tiers[a] - L.tiers[b]).slice(0, 8).map((i) => L.words[i]) });
        if (worst.length > 40) { worst.sort((a, b) => a.n / (floor[a.d - 1] || 1) - b.n / (floor[b.d - 1] || 1)); worst.length = 20; }
        if (d === 4) break;
        const pool = st.livePool().filter((i) => L.tiers[i] <= 2);
        const pick = pool.length ? pool[Math.floor(rng() * pool.length)] : st.livePool()[0];
        if (pick === undefined) break;
        st.advance(pick);
      }
    }
    worst.sort((a, b) => a.n / (floor[a.d - 1] || 1) - b.n / (floor[b.d - 1] || 1));
    const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : '-'; };
    console.log(`\n${enemy.id}: well-known words that fit, per stack depth (min / 5% / 25% / median) — floor ${floor.join('/')}`);
    per.forEach((a, d) => console.log(`  depth ${d + 1}: ${String(pct(a, 0)).padStart(4)} ${String(pct(a, 0.05)).padStart(5)} ${String(pct(a, 0.25)).padStart(5)} ${String(pct(a, 0.5)).padStart(6)}   (${a.length} stacks)`));
    console.log('  hardest stacks seen:');
    for (const w of worst.slice(0, 8)) console.log(`    [${w.n}] ${w.rules}  ->  ${w.words.join(', ')}`);
    if (below) { console.log(`  FAIL: ${below} stacks below the floor`); fails++; }
  }
  console.log(fails ? `\n${fails} foe(s) FAILED` : '\nOK: every stack keeps enough well-known words');
  process.exit(fails ? 1 : 0);
})();
