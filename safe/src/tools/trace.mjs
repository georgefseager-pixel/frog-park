import { STREET } from '../data/street.js'; import { playTurn } from './bot.mjs'; import { Fight } from '../sim/fight.js';
const F = Fight.begin(STREET, +process.argv[2] || 7919); const name = id => { const u = F.unit(id); return u ? u.kind + '#' + id : id; };
const show = ev => { for (const e of ev) { if (['vis', 'say', 'focus'].includes(e.t)) continue; if (e.t === 'move') console.log('  ', name(e.id), e.how, e.path[0].join(), '->', e.path.at(-1).join()); else { const { vis, ...r } = e; for (const k of ['id', 'from', 'to', 'by']) if (typeof r[k] === 'number') r[k] = name(r[k]); console.log('  ', JSON.stringify(r)); } } };
const done = F.done.bind(F); F.done = () => { const e = done(); show(e); return e; };
while (!F.s.over && F.s.turn < (+process.argv[3] || 60)) { console.log('== turn', F.s.turn, F.squad.map(u => `${u.kind} ${u.hp}/${u.max} ${u.state} @${u.x},${u.z}`).join(' | ')); playTurn(F); console.log('-- moths'); F.endTurn(); }
