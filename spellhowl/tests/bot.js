#!/usr/bin/env node
/* Headless battle bot: loads the real game modules (lexicon, rules, enemies, battle) in Node and
 * plays whole fights at simulated real time (dt = 1/60 s) with player models of different skill.
 * Checks after every event that the stack has live candidates (never dead-ends) and reports win
 * rates and fight lengths, so the fight can be tuned to be tense, winnable and losable.
 *
 *   node tests/bot.js [fightsPerCase=20] [enemyId]
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
global.SH = {};
for (const f of ['src/lexicon.js', 'src/rules.js', 'src/enemies.js', 'src/battle.js'])
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
const B64 = fs.readFileSync(path.join(ROOT, 'data/out/lexicon.gz.b64'), 'utf8').trim();

function mulberry(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* player models: how long to find + type a word, which words they know, tactics */
const MODELS = {
  // think: base seconds to find a word for ONE rule; each extra rule adds perRule; scarce options
  // (few common candidates) add scarcity / sqrt(options). Typing costs perLetter on a phone.
  expert:  { think: [2.0, 4.0], perRule: 1.2, scarcity: 6, perLetter: 0.2, knows: 3, prefersLong: 0.7, parries: 0.85, swapWhenStuck: 5 },
  skilled: { think: [2.6, 5.0], perRule: 1.6, scarcity: 7, perLetter: 0.25, knows: 2, prefersLong: 0.45, parries: 0.6, swapWhenStuck: 8 },
  casual:  { think: [4.5, 8.5], perRule: 3.0, scarcity: 12, perLetter: 0.32, knows: 2, prefersLong: 0.15, parries: 0.25, swapWhenStuck: 10 },
  idle:    { think: [9999, 9999], perLetter: 0, knows: 0, prefersLong: 0, parries: 0, swapWhenStuck: 1e9 },
};

function fight(enemy, modelName, seed, player) {
  const model = MODELS[modelName];
  const rng = mulberry(seed), brain = mulberry(seed * 7 + 1);
  const L = SH.lexicon;
  const log = { deadEnds: 0, minPool: Infinity, events: 0 };
  const check = (b) => {
    const s = b.stack.stats();
    log.minPool = Math.min(log.minPool, s.cand);
    if (s.size === 0 || (s.cand < 1 && s.common < 1)) log.deadEnds++;
  };
  let b;
  b = SH.battle.create(enemy, player || { maxHp: 100, hints: 3, parryBonus: 0 }, { rng, on: (type) => { log.events++; if (b && type !== 'start') check(b); } });
  check(b);
  let plan = null;     // { word, readyAt }
  let stuckSince = 0;
  const planWord = () => {
    let pool = b.stack.goodWords(model.knows);
    if (!pool.length) return null;
    pool = pool.map((i) => L.words[i]);
    if (brain() < model.prefersLong) pool.sort((x, y) => y.length - x.length), pool = pool.slice(0, Math.max(3, pool.length >> 2));
    const w = pool[Math.floor(brain() * pool.length)];
    const [a, c] = model.think;
    const depth = b.stack.rules.length;
    const think = a + brain() * (c - a) + (depth - 1) * model.perRule + model.scarcity / Math.sqrt(pool.length);
    return { word: w, readyAt: b.t + think + w.length * model.perLetter };
  };
  const dt = 1 / 60;
  while (b.state !== 'won' && b.state !== 'lost' && b.t < 400) {
    b.update(dt);
    if (b.state === 'won' || b.state === 'lost') break;
    if (!plan) { plan = planWord(); if (!plan) { if (!stuckSince) stuckSince = b.t; } else stuckSince = 0; }
    if (stuckSince && b.t - stuckSince > model.swapWhenStuck) {
      if (b.hints > 0 && brain() < 0.5) { const p = b.hint(); if (p) { const w = b.stack.hint(); plan = { word: w, readyAt: b.t + 1.2 }; } }
      else b.swap();
      stuckSince = 0;
    }
    if (plan && b.t >= plan.readyAt) {
      // a word in hand: tactically hold it for a parry if the monster is about to wind up
      const holding = brain() < model.parries && b.state === 'idle' && b.charge > 0.82;
      if (!holding || b.t - plan.readyAt > 2.5) {
        const r = b.cast(plan.word);
        if (!r.ok) { /* word got devoured or rules changed */ }
        plan = null;
      }
    }
  }
  return { won: b.state === 'won', bindFull: b.bind >= 1, bind: b.bind, time: b.t, hp: b.hp, foeHp: b.foeHp, stats: b.stats, log, overloads: b.stats.overloads };
}

if (require.main !== module) module.exports = { fight, MODELS, ready: SH.lexicon.load(B64) };
else (async () => {
  await SH.lexicon.load(B64);
  const N = +(process.argv[2] || 20);
  const only = process.argv[3];
  let deadEnds = 0, failures = [];
  for (const enemy of SH.ENEMIES) {
    if (only && enemy.id !== only) continue;
    for (const m of ['expert', 'skilled', 'casual', 'idle']) {
      const res = [];
      // later foes are met by a Wren who levelled up at camp (as in the real game)
      const lv = SH.ENEMIES.indexOf(enemy);
      // levels add +10 max HP each: roughly one level before the spirit, three before the boss
      const player = [{ maxHp: 100, hints: 3, parryBonus: 0 }, { maxHp: 110, hints: 3, parryBonus: 0 }, { maxHp: 130, hints: 3, parryBonus: 0 }][lv];
      for (let s = 1; s <= (m === 'idle' ? 3 : N); s++) res.push(fight(enemy, m, s * 101 + enemy.level, player));
      const wins = res.filter((r) => r.won);
      const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
      const de = res.reduce((a, r) => a + r.log.deadEnds, 0);
      deadEnds += de;
      console.log(`${enemy.id.padEnd(6)} ${m.padEnd(8)} win ${String(Math.round((wins.length / res.length) * 100)).padStart(3)}%  ` +
        `time(win) ${avg(wins.map((r) => r.time)).toFixed(0).padStart(3)}s  hpLeft ${avg(wins.map((r) => r.hp)).toFixed(0).padStart(3)}  ` +
        `parries ${avg(res.map((r) => r.stats.parries)).toFixed(1)}  overloads ${avg(res.map((r) => r.overloads)).toFixed(1)}  ` +
        `bindFull(wins) ${String(Math.round(100 * wins.filter((r) => r.bindFull).length / Math.max(1, wins.length))).padStart(3)}%  ` +
        `maxDepth ${Math.max(...res.map((r) => r.stats.maxDepth))}  minPool ${Math.min(...res.map((r) => r.log.minPool))}  deadEnds ${de}`);
      if (m === 'idle' && wins.length) failures.push(`${enemy.id}: idle bot won`);
    }
  }
  const sample = fight(SH.ENEMIES[0], 'skilled', 7);
  console.log('sample words:', sample.stats.words.join(' '), '| burned:', sample.stats.burned.join(' '));
  if (deadEnds) failures.push(`${deadEnds} dead-end states`);
  if (failures.length) { console.log('FAIL', failures); process.exit(1); }
  console.log('OK: no dead-ends; idle player always loses');
})();
