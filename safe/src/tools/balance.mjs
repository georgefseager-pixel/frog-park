// node tools/balance.mjs [fights]   plays that many fights, spread over the processor's cores
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { cpus } from 'node:os';
import { STREET } from '../data/street.js'; import { playFight } from './bot.mjs';
if (!isMainThread) { const out = []; for (let s = workerData.from; s <= workerData.to; s += workerData.step) { const F = playFight(STREET, s * 7919); out.push({ over: F.s.over, turn: F.s.turn, saved: F.s.stats.saved, squad: F.squad }); } parentPort.postMessage(out); }
else {
  const N = +process.argv[2] || 200, cores = Math.min(cpus().length, 8), t0 = Date.now();
  const all = (await Promise.all(Array.from({ length: cores }, (_, k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { from: k + 1, to: N, step: cores } }); w.on('message', ok); w.on('error', no); })))).flat();
  const each = {}, hist = [0, 0, 0, 0, 0], mean = f => all.reduce((s, r) => s + f(r), 0) / all.length;
  for (const r of all) { hist[r.squad.filter(u => u.state === 'dead').length]++; for (const u of r.squad) { const e = each[u.kind] ??= { dead: 0, kills: 0, dealt: 0, shots: 0, hits: 0 }; if (u.state === 'dead') e.dead++; for (const k of ['kills', 'dealt', 'shots', 'hits']) e[k] += u[k] / all.length; } }
  for (const e of Object.values(each)) for (const k in e) e[k] = +e[k].toFixed(1);
  console.log(`${all.length} fights: won ${(mean(r => r.over === 'win') * 100).toFixed(0)}%, ${mean(r => r.squad.filter(u => u.state === 'dead').length).toFixed(2)} dead each, ${mean(r => r.turn).toFixed(1)} turns, ${mean(r => r.saved).toFixed(1)} of 3 saved, ${all.filter(r => !r.over).length} never finished, ${Date.now() - t0} ms`);
  console.log('dead per fight 0-4:', hist.join(' ')); console.table(each);
}
