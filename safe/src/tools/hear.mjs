// Plays a fight with the test player and prints everything anybody says.   node tools/hear.mjs [seed] [job] [rabbit,frog,...]
import { Talk } from '../sim/talk.js'; import { Fight } from '../sim/fight.js'; import { makeLevel, dice } from '../sim/mapgen.js'; import { finishFight } from './bot.mjs';
import { SQUAD } from '../data/units.js';
const KINDS = ['clutch', 'rescue', 'hold', 'relight', 'join', 'last', 'beast'];
export const job = (seed, kind, going = []) => ({ ...(kind === 'join' && { who: dice(seed + 3).mix(Object.keys(SQUAD).filter(k => !going.includes(k)))[0] }), seed: seed * 7919 + 1, kind, district: 'docks', night: 3 + seed % 5, threat: 1 + seed % 3, dark: 0, reward: 'kit' });
export function hear(seed, who, o = {}) {
  const F = Fight.begin(makeLevel(job(seed, o.kind || KINDS[seed % KINDS.length], who)), seed, who), T = new Talk(F, { rand: dice(seed + 9), heard: o.heard || [], info: o.info }), out = [], alive = new Set(F.squad.filter(u => u.state === 'ok').map(u => u.id)); let orders = 0;
  const first = T.open(); if (first) { out.push({ n: 0, key: 'open', lines: first.lines, alive: new Set(alive), turn: 1 }); T.said(first.id); }
  const done = F.done.bind(F); F.done = () => { const ev = done(); if (!ev.length) return ev; orders++; for (const e of T.weave(ev)) { if (e.t === 'down' || e.t === 'dead') alive.delete(e.id); if (e.t === 'heal') alive.add(e.id); if (e.t === 'say') throw Error('an old line got through'); if (e.t !== 'talk' && e.t !== 'cry') continue; out.push({ n: orders, key: e.key || e.t, lines: e.lines || e.list, alive: new Set(alive), turn: F.s.turn }); if (e.id) T.said(e.id); } return ev; };
  finishFight(F, 30); return { F, T, out, orders };
}
if (process.argv[1]?.endsWith('hear.mjs')) { const [, , s = 1, kind, who = 'rabbit,frog,lizard,doctor'] = process.argv, r = hear(+s, who.split(','), { kind }); let t = 0; for (const g of r.out) { if (g.turn !== t) console.log(`-- turn ${t = g.turn}`); console.log(`${String(g.n).padStart(3)} ${g.key.padEnd(10)} ${g.lines.map(l => `${l.who}: ${l.text}`).join('  /  ')}`); } console.log(r.F.s.over, r.orders, 'orders,', r.out.reduce((n, g) => n + g.lines.length, 0), 'lines'); }
