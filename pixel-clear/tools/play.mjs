// Throwaway text-mode view. Run: node pixel-clear/tools/play.mjs [chapter] [level number]
// Type a column number to tap its front box, r to restart, q to quit.

import { createInterface } from 'node:readline';
import { createState, tap, whyNot } from '../js/rules.js';

const chapterId = process.argv[2] || 'friggle';
const { LEVELS } = await import(`../js/levels/${chapterId}.js`).catch(() => { console.error(`No chapter called ${chapterId}.`); process.exit(1); });
const level = LEVELS[(Number(process.argv[3]) || 1) - 1];
if (!level) { console.error(`No such level. ${chapterId} has ${LEVELS.length}.`); process.exit(1); }
let s = createState(level);

function show() {
  const out = [''];
  for (let y = 0; y < s.h; y++) {
    let row = '  ';
    for (let x = 0; x < s.w; x++) {
      const i = y * s.w + x, c = s.grid[i];
      row += c === null ? ' ' : s.rmask[i] ? c : c.toLowerCase();
    }
    out.push(row);
  }
  out.push('', '  (capital = reachable, entry: ' + s.entry + ')', '');
  out.push('  slots: ' + s.slots.map((id) => (id ? `[${s.boxes[id].c}${s.boxes[id].r}${s.boxes[id].link ? '~' : ''}]` : '[  ]')).join(' '));
  out.push('');
  const depth = Math.max(0, ...s.columns.map((c) => c.length));
  out.push('  ' + s.columns.map((c, i) => String(i + 1).padEnd(7)).join(''));
  for (let d = 0; d < depth; d++) {
    out.push('  ' + s.columns.map((col, ci) => {
      const b = s.boxes[col[d]];
      if (!b) return '       ';
      const mark = d === 0 ? (whyNot(s, ci) ? ' ' : '*') : ' ';
      return (mark + b.c + b.n + (b.link ? '~' + b.link : '') + (b.g && !b.g.open ? '!' : '')).padEnd(7);
    }).join(''));
  }
  out.push('', `  ${s.pixels} pixels left. * = can be tapped, ~ = linked, ! = held back (timer, lock or nap).`);
  if (s.status !== 'play') out.push(`  ${s.status === 'won' ? 'CLEARED' : 'STUCK'} after ${s.taps} taps. r to restart, q to quit.`);
  console.log(out.join('\n'));
}

show();
const rl = createInterface({ input: process.stdin, output: process.stdout, prompt: '> ' });
rl.prompt();
rl.on('line', (line) => {
  const t = line.trim();
  if (t === 'q') return rl.close();
  if (t === 'r') s = createState(level);
  else {
    const r = tap(s, Number(t) - 1);
    if (!r.ok) console.log('  not allowed: ' + r.reason);
  }
  show();
  rl.prompt();
});
