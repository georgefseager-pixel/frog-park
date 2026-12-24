// Plays careful towns for hundreds of days, far longer than the quick tests: node test/long.mjs [seeds] [days] [home]
// The player explores and settles the valley; with `home` it never leaves the first meadow.
// Too slow to run with the rest (about a minute for each town); run it when the balance changes.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Sim } from '../js/sim.js';
import { living } from '../js/progress.js';
import { murkOf } from '../js/water.js';
import { playerStep } from './player.js';

const [seeds = '1,2,3,4', days = '200', where = 'valley', one] = process.argv.slice(2);
if (!one) {
  let failed = 0;
  await Promise.all(seeds.split(',').map((s) => new Promise((done) => {
    fork(fileURLToPath(import.meta.url), [s, days, where, 'one']).on('exit', (code) => { if (code) failed++; done(); });
  })));
  console.log(failed ? `${failed} towns failed` : 'Every town lasted');
  process.exit(failed ? 1 : 0);
}
const sim = new Sim(+seeds), lost = {}, rows = [];
let day = 0, most = 0, low = Infinity, murk = 0, ill = 0, slow = 0;
while (sim.town.day <= +days && !sim.progress.collapsed) {
  const t = performance.now();
  for (let i = 0; i < 300; i++) sim.update(1 / 60);
  slow = Math.max(slow, (performance.now() - t) / 300);
  playerStep(sim, where === 'valley');
  for (const e of sim.drainEvents()) if (e.type === 'death' || e.type === 'left') lost[e.cause || 'left'] = (lost[e.cause || 'left'] || 0) + 1;
  const n = living(sim).length;
  most = Math.max(most, n);
  if (sim.town.day > 40) low = Math.min(low, n);
  murk = Math.max(murk, murkOf(sim.town, 0));
  ill = Math.max(ill, sim.here.filter((f) => !f.dead && f.ill).length);
  if (sim.town.day !== day && (day = sim.town.day) % 20 === 0) {
    const c = {}; for (const b of sim.town.buildings) c[b.kind] = (c[b.kind] || 0) + 1;
    rows.push(`  day ${day}: ${n} frogs (${sim.world.open.join(', ')}), ${sim.frogs.length} ever, worst water ${murk.toFixed(2)}, most ill ${ill}, flies ${sim.town.flies}, herbs ${sim.town.herbs}, ${c.clinic || 0} clinics, ${c.hut || 0} huts, ${c.farm || 0} farms, ${c.house || 0} houses, save ${Math.round(JSON.stringify(sim.save()).length / 1024)} KB, lost ${JSON.stringify(lost)}`);
    murk = 0; ill = 0;
  }
}
const bad = sim.progress.collapsed || low < 10;
console.log(`Town ${seeds}: ${bad ? 'FAILED' : 'lasted'}, fewest frogs after day 40: ${low}, most ${most}, slowest stretch ${slow.toFixed(2)} ms a tick\n${rows.join('\n')}`);
process.exit(bad ? 1 : 0);
