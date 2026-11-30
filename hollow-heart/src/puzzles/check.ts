// Answer checkers for every puzzle template. Pure functions: used by the UI, the bot and the verifier.
import type { PuzzleDef } from '../../content/puzzles.ts';

export const norm = (s: string) => String(s).trim().toLowerCase().replace(/[^a-z0-9:.]/g, '');

// ---------- matchsticks (seven-segment) ----------
export const SEGS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};
export const OPS: Record<string, string> = { '+': 'hv', '-': 'h', '=': 'HL' }; // '=' sticks are fixed
export function decodeDigit(segs: string): string { for (const [d, s] of Object.entries(SEGS)) if (sameSet(s, segs)) return d; return '?'; }
export function decodeOp(segs: string): string { if (sameSet(segs, 'hv')) return '+'; if (segs === 'h') return '-'; return '?'; }
function sameSet(a: string, b: string) { return a.length === b.length && [...a].every(c => b.includes(c)); }
/** Sticks as a set of "slot:segment" strings. */
export function sticksOf(eq: string): Set<string> {
  const out = new Set<string>();
  [...eq].forEach((ch, i) => { const segs = SEGS[ch] ?? OPS[ch] ?? ''; for (const s of segs) out.add(`${i}:${s}`); });
  return out;
}
export function eqFromSticks(template: string, sticks: Set<string>): string {
  return [...template].map((ch, i) => {
    const segs = [...sticks].filter(k => k.startsWith(`${i}:`)).map(k => k.split(':')[1]).join('');
    if (ch === '=') return '=';
    if (ch in SEGS) return decodeDigit(segs);
    return decodeOp(segs);
  }).join('');
}
export function evalEquation(eq: string): boolean {
  const m = eq.match(/^(\d+)([+-])(\d+)=(\d+)$/) || eq.match(/^(\d+)=(\d+)([+-])(\d+)$/);
  if (!m) return false;
  if (eq.indexOf('=') > eq.search(/[+-]/)) { const [a, op, b, c] = [Number(m[1]), m[2], Number(m[3]), Number(m[4])]; return (op === '+' ? a + b : a - b) === c; }
  const [c, a, op, b] = [Number(m[1]), Number(m[2]), m[3], Number(m[4])]; return (op === '+' ? a + b : a - b) === c;
}
export function matchMoves(from: string, to: string): number {
  const A = sticksOf(from), B = sticksOf(to);
  if (A.size !== B.size) return Infinity;
  let removed = 0; for (const k of A) if (!B.has(k)) removed++;
  return removed;
}

// ---------- stack (Tower of Hanoi) ----------
export function stackState(cups: number, from: number, moves: [number, number][]): number[][] | null {
  const pegs: number[][] = [[], [], []];
  for (let c = cups; c >= 1; c--) pegs[from].push(c);
  for (const [a, b] of moves) {
    const cup = pegs[a][pegs[a].length - 1]; if (cup === undefined) return null;
    const top = pegs[b][pegs[b].length - 1]; if (top !== undefined && top < cup) return null;
    pegs[a].pop(); pegs[b].push(cup);
  }
  return pegs;
}

// ---------- toggle (lights) ----------
export function toggleState(p: { w: number; h: number; start: number[]; pattern: 'line' | 'cross' }, presses: number[]): number[] {
  const s = [...p.start];
  for (const i of presses) {
    const x = i % p.w, y = Math.floor(i / p.w);
    const hit = [[0, 0], [1, 0], [-1, 0], ...(p.pattern === 'cross' ? [[0, 1], [0, -1]] : [])];
    for (const [dx, dy] of hit) { const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < p.w && ny >= 0 && ny < p.h) s[ny * p.w + nx] ^= 1; }
  }
  return s;
}

// ---------- arrange ----------
export function arrangeOk(params: any, ans: string[]): boolean {
  if (params.kind === 'table4') {
    if (ans.length !== 4 || new Set(ans).size !== 4 || ans.some(a => !a)) return false;
    const c = ans.indexOf('colonel'), m = ans.indexOf('montague');
    return (c + 2) % 4 === m; // not adjacent = opposite
  }
  if (params.kind === 'magic3') {
    const n = ans.map(Number); if (n.length !== 9 || new Set(n).size !== 9) return false;
    const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    return lines.every(l => l.reduce((s, i) => s + n[i], 0) === 15);
  }
  if (params.kind === 'order') return JSON.stringify(ans) === JSON.stringify(params.answer);
  return false;
}

export function checkPuzzle(def: PuzzleDef, ans: any): boolean {
  const p = def.params;
  switch (def.template) {
    case 'number': return norm(ans) === norm(String(p.answer)) || (!isNaN(Number(ans)) && Number(ans) === Number(p.answer));
    case 'text': return (p.accept as string[]).some(a => norm(a) === norm(ans));
    case 'choice': return Number(ans) === p.answer;
    case 'select': return JSON.stringify([...ans].sort()) === JSON.stringify([...p.answer].sort());
    case 'arrange': return arrangeOk(p, ans);
    case 'stack': { const s = stackState(p.cups, p.from, ans); return !!s && s[p.to].length === p.cups; }
    case 'toggle': return toggleState(p, ans).every(v => v === 1);
    case 'matchstick': return typeof ans === 'string' && !ans.includes('?') && matchMoves(p.equation, ans) === p.moves && evalEquation(ans);
    default: return false;
  }
}
