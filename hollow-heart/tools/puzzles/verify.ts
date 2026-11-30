// Puzzle verifier: every puzzle's own solution must pass its checker; state-space puzzles are solved by BFS
// to prove solvability and record the minimum number of moves. Answer puzzles are recomputed where possible.
// Usage: tsx tools/puzzles/verify.ts
import { PUZZLES } from '../../content/puzzles.ts';
import { checkPuzzle, stackState, toggleState, sticksOf, eqFromSticks, evalEquation, matchMoves } from '../../src/puzzles/check.ts';

let failed = 0;
const ok = (id: string, msg: string) => console.log(`  ✓ ${id} ${msg}`);
const bad = (id: string, msg: string) => { console.log(`  ✗ ${id} ${msg}`); failed++; };

function bfsStack(cups: number, from: number, to: number) {
  const key = (p: number[][]) => p.map(x => x.join('')).join('|');
  const start = stackState(cups, from, [])!; const q: [number[][], number][] = [[start, 0]]; const seen = new Set([key(start)]);
  while (q.length) {
    const [p, d] = q.shift()!;
    if (p[to].length === cups) return d;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      if (a === b || !p[a].length) continue;
      const c = p[a][p[a].length - 1], t = p[b][p[b].length - 1];
      if (t !== undefined && t < c) continue;
      const n = p.map(x => [...x]); n[a].pop(); n[b].push(c);
      const k = key(n); if (!seen.has(k)) { seen.add(k); q.push([n, d + 1]); }
    }
  }
  return -1;
}
function toggleSolutions(p: any) {
  const n = p.w * p.h; const sols: number[][] = [];
  for (let m = 0; m < 1 << n; m++) {
    const presses = [...Array(n).keys()].filter(i => m >> i & 1);
    if (toggleState(p, presses).every(v => v === 1)) sols.push(presses);
  }
  return sols.sort((a, b) => a.length - b.length);
}
function matchSolutions(eq: string, moves: number) {
  if (moves !== 1) return [];
  const sticks = sticksOf(eq); const all: string[] = [];
  const slots: string[] = [];
  [...eq].forEach((ch, i) => { const segs = /\d/.test(ch) ? 'abcdefg' : ch === '=' ? '' : 'hv'; for (const s of segs) slots.push(`${i}:${s}`); });
  const out = new Set<string>();
  for (const from of sticks) for (const to of slots) {
    if (sticks.has(to) || from.endsWith(':H') || from.endsWith(':L')) continue;
    const n = new Set(sticks); n.delete(from); n.add(to);
    const e = eqFromSticks(eq, n);
    if (!e.includes('?') && evalEquation(e) && matchMoves(eq, e) === 1) out.add(e);
  }
  return [...out];
}

console.log('Verifying puzzles…');
for (const d of Object.values(PUZZLES)) {
  if (!checkPuzzle(d, d.solution)) { bad(d.id, `its own solution ${JSON.stringify(d.solution)} fails the checker`); continue; }
  switch (d.template) {
    case 'stack': { const m = bfsStack(d.params.cups, d.params.from, d.params.to); m === d.params.par ? ok(d.id, `stack: minimum ${m} moves = par`) : bad(d.id, `stack min ${m} ≠ par ${d.params.par}`); break; }
    case 'toggle': { const s = toggleSolutions(d.params); s.length ? ok(d.id, `toggle: ${s.length} solution set(s), shortest ${s[0].length} presses [${s[0].map(i => i + 1)}]`) : bad(d.id, 'toggle unsolvable'); break; }
    case 'matchstick': { const s = matchSolutions(d.params.equation, d.params.moves); s.length ? ok(d.id, `matchstick: valid answers ${s.join(', ')}`) : bad(d.id, 'no valid one-move answer'); break; }
    case 'number': {
      const recompute: Record<string, () => number> = {
        '003': () => { let p = 1; for (let k = 1; k <= 3; k++) p += k; return p; },
        '004': () => { for (let n = 1; n < 100; n++) { let x = n; for (let c = 0; c < 3; c++) x = x - (x / 2 + 0.5); if (x === 0) return n; } return -1; },
      };
      const r = recompute[d.id];
      if (r) { const v = r(); v === Number(d.params.answer) ? ok(d.id, `number: recomputed ${v}`) : bad(d.id, `recomputed ${v} ≠ answer ${d.params.answer}`); }
      else ok(d.id, `number: answer ${d.params.answer} (checked by hand)`);
      break;
    }
    default: ok(d.id, `${d.template}: own solution passes`);
  }
}
if (failed) { console.error(`${failed} puzzle problem(s)`); process.exit(1); }
console.log('All puzzles verified.');
