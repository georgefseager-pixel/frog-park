// What is each piece of equipment worth?   node tools/kit.mjs [fights] [names or tiers, like 3,4 or legs,claw]
// The same hard fights, with everybody carrying one of them, and with nobody carrying anything. trouble is people killed, people knocked down and jobs lost, added up: the number at the end is how much of that the thing takes away.
// The test player (bot.mjs) isn't clever: it never uses Flare or Barrier, and doesn't plan round Bipod, Shed skin or Sentry, so those are worth more than it says to somebody who does.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { cpus } from 'node:os';
import { KIT, TIERS } from '../data/kit.js'; import { SQUAD } from '../data/units.js'; import { Fight } from '../sim/fight.js'; import { makeLevel, dice } from '../sim/mapgen.js'; import { finishFight } from './bot.mjs';
const play = (s, id) => {
  const r = dice(s * 977), k = KIT[id] || {}, job = { seed: s * 7919 + 13, kind: ['clutch', 'rescue', 'hold', 'relight'][s % 4], district: r.of(['docks', 'lanes', 'linden', 'cinder']), night: 5 + s % 4, threat: 3 }, who = r.mix(Object.keys(SQUAD)).slice(0, 4).map(kind => ({ kind, mod: { ...k.mod }, extra: k.power ? [k.power] : [] })), F = finishFight(Fight.begin(makeLevel(job), s, who));
  return F.squad.filter(u => u.state === 'dead').length + F.squad.filter(u => u.fell).length * 0.4 + (F.s.over === 'win' ? 0 : 2);
};
if (!isMainThread) { let t = 0; for (let s = workerData.from; s <= workerData.n; s += workerData.step) t += play(s, workerData.id); parentPort.postMessage(t); }
else {
  const n = +process.argv[2] || 80, want = process.argv[3]?.split(','), ids = Object.keys(KIT).filter(k => !want || want.includes(k) || want.includes(String(KIT[k].tier))), cores = Math.min(cpus().length, 4), jobs = [null, ...ids].flatMap(id => Array.from({ length: 2 }, (_, k) => ({ id, from: k + 1, n, step: 2 }))), got = {};
  await Promise.all(Array.from({ length: cores }, async () => { while (jobs.length) { const j = jobs.shift(), t = await new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: j }); w.on('message', ok); w.on('error', no); }); got[j.id] = (got[j.id] || 0) + t; } }));
  const base = got.null / n; console.log(`${n} fights, trouble with nothing: ${base.toFixed(2)}`); for (const t of [1, 2, 3, 4]) { const l = ids.filter(k => KIT[k].tier === t).map(k => [k, Math.round((1 - got[k] / n / base) * 100)]).sort((a, b) => a[1] - b[1]); if (l.length) console.log(TIERS[t].name.padEnd(10), 'average', String(Math.round(l.reduce((s, x) => s + x[1], 0) / l.length)).padStart(3), ' ', l.map(x => x.join(' ')).join('  ')); }
}
