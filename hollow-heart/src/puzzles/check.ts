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
    case 'number': return norm(ans) === norm(String(p.answer)) || (!isNaN(Number(ans)) && ans !== '' && Number(ans) === Number(p.answer)) || (p.accept || []).some((x: string) => norm(x) === norm(ans));
    case 'text': return (p.accept as string[]).some(a => norm(a) === norm(ans));
    case 'cipher': return (p.accept as string[]).some(a => norm(a) === norm(ans));
    case 'choice': return Number(ans) === p.answer;
    case 'select': return JSON.stringify([...ans].sort()) === JSON.stringify([...p.answer].sort());
    case 'arrange': return arrangeOk(p, ans);
    case 'stack': { const s = stackState(p.cups, p.from, ans); return !!s && s[p.to].length === p.cups; }
    case 'toggle': return toggleState(p, ans).every(v => v === 1);
    case 'matchstick': return typeof ans === 'string' && !ans.includes('?') && matchMoves(p.equation, ans) === p.moves && evalEquation(ans);
    case 'sliding': { const s = slideRun(p, ans); return !!s && slideSolved(p, s); }
    case 'path': return pathOk(p, ans);
    case 'spotdiff': return spotOk(p, ans);
    case 'crossing': { const s = crossRun(p, ans); return !!s && Object.values(s.side).every(v => v === 1); }
    case 'jugs': return jugRun(p, ans).includes(p.target);
    case 'pipes': return pipesConnected(p, ans);
    default: return false;
  }
}

// ---------- sliding blocks ----------
export interface Piece { id: string; x: number; y: number; w: number; h: number; target?: boolean; label?: string }
export interface SlideParams { w: number; h: number; pieces: Piece[]; goal: { id: string; x: number; y: number } | 'home'; home?: Record<string, [number, number]> }
export type SlideMove = [string, number, number]; // piece id, dx, dy (one cell)
export function slideApply(p: SlideParams, pieces: Piece[], m: SlideMove): Piece[] | null {
  const [id, dx, dy] = m; const pc = pieces.find(q => q.id === id); if (!pc) return null;
  const nx = pc.x + dx, ny = pc.y + dy;
  const exitOk = (q: Piece) => p.goal !== 'home' && q.target && nx === p.goal.x && ny === p.goal.y;
  if (!exitOk(pc) && (nx < 0 || ny < 0 || nx + pc.w > p.w || ny + pc.h > p.h)) return null;
  for (const q of pieces) if (q.id !== id && nx < q.x + q.w && q.x < nx + pc.w && ny < q.y + q.h && q.y < ny + pc.h) return null;
  return pieces.map(q => q.id === id ? { ...q, x: nx, y: ny } : q);
}
export function slideSolved(p: SlideParams, pieces: Piece[]) {
  if (p.goal === 'home') return pieces.every(q => !p.home![q.id] || (q.x === p.home![q.id][0] && q.y === p.home![q.id][1]));
  const g = p.goal; const t = pieces.find(q => q.id === g.id)!; return t.x === g.x && t.y === g.y;
}
export function slideRun(p: SlideParams, moves: SlideMove[]): Piece[] | null {
  let s: Piece[] | null = p.pieces.map(q => ({ ...q }));
  for (const m of moves) { s = slideApply(p, s, m); if (!s) return null; }
  return s;
}
export function slideKey(ps: Piece[]) {
  // pieces of identical shape are interchangeable (unless target/home matters)
  return ps.map(q => `${q.target ? 'T' : q.label ?? ''}${q.w}${q.h}@${q.x},${q.y}`).sort().join(';');
}

// ---------- paths on a graph ----------
export interface PathParams { nodes: { id: string; x: number; y: number; label?: string; blocked?: boolean; dot?: boolean }[]; edges?: [string, string][]; kind: 'euler' | 'knight' | 'polyline'; maxSegments?: number; start?: string; end?: string; par?: number; w?: number; h?: number }
export function pathOk(p: PathParams, route: string[]): boolean {
  if (p.kind === 'euler') {
    if (route.length !== p.edges!.length + 1) return false;
    const left = p.edges!.map(e => [...e].sort().join('|'));
    for (let i = 0; i + 1 < route.length; i++) {
      const k = [route[i], route[i + 1]].sort().join('|'); const j = left.indexOf(k);
      if (j < 0) return false; left.splice(j, 1);
    }
    return left.length === 0;
  }
  if (p.kind === 'knight') {
    if (route[0] !== p.start || route[route.length - 1] !== p.end) return false;
    if (p.par && route.length - 1 > p.par) return false;
    const pos = (id: string) => p.nodes.find(n => n.id === id)!;
    for (let i = 0; i + 1 < route.length; i++) {
      const a = pos(route[i]), b = pos(route[i + 1]); if (!a || !b || b.blocked) return false;
      const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); if (!((dx === 1 && dy === 2) || (dx === 2 && dy === 1))) return false;
    }
    return true;
  }
  if (p.kind === 'polyline') {
    if (route.length < 2 || route.length - 1 > (p.maxSegments ?? 4)) return false;
    const pos = (id: string) => p.nodes.find(n => n.id === id)!;
    const pts = route.map(pos); if (pts.some(q => !q)) return false;
    const onSeg = (d: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => {
      const cross = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x); if (Math.abs(cross) > 1e-9) return false;
      return d.x >= Math.min(a.x, b.x) - 1e-9 && d.x <= Math.max(a.x, b.x) + 1e-9 && d.y >= Math.min(a.y, b.y) - 1e-9 && d.y <= Math.max(a.y, b.y) + 1e-9;
    };
    return p.nodes.filter(n => n.dot).every(d => pts.some((a, i) => i + 1 < pts.length && onSeg(d, a, pts[i + 1])));
  }
  return false;
}

// ---------- spot the difference ----------
export function spotOk(p: { diffs: [number, number, number, number][] }, found: number[]) { return new Set(found).size === p.diffs.length; }

// ---------- river crossing ----------
// state: which bank each passenger is on (0 = start, 1 = far), and the boat's bank. The ferryman always rides.
export interface CrossParams { items: { id: string; label: string }[]; capacity: number; forbidden: [string, string][] }
export type CrossState = { side: Record<string, 0 | 1>; boat: 0 | 1 };
export function crossStart(p: CrossParams): CrossState { return { side: Object.fromEntries(p.items.map(i => [i.id, 0])) as any, boat: 0 }; }
export function crossUnsafe(p: CrossParams, s: CrossState): [string, string] | null {
  for (const [a, b] of p.forbidden) if (s.side[a] === s.side[b] && s.side[a] !== s.boat) return [a, b];
  return null;
}
export function crossApply(p: CrossParams, s: CrossState, load: string[]): CrossState | null {
  if (load.length > p.capacity || load.some(id => s.side[id] !== s.boat)) return null;
  const n: CrossState = { side: { ...s.side }, boat: (1 - s.boat) as 0 | 1 };
  for (const id of load) n.side[id] = n.boat;
  return n;
}
export function crossRun(p: CrossParams, trips: string[][]): CrossState | null {
  let s = crossStart(p);
  for (const t of trips) { const n = crossApply(p, s, t); if (!n || crossUnsafe(p, n)) return null; s = n; }
  return s;
}

// ---------- jugs ----------
export interface JugParams { caps: number[]; target: number }
export type JugMove = ['fill' | 'empty', number] | ['pour', number, number];
export function jugApply(p: JugParams, v: number[], m: JugMove): number[] {
  const n = [...v];
  if (m[0] === 'fill') n[m[1]] = p.caps[m[1]];
  else if (m[0] === 'empty') n[m[1]] = 0;
  else { const a = m[1], b = (m as ['pour', number, number])[2]; const amt = Math.min(n[a], p.caps[b] - n[b]); n[a] -= amt; n[b] += amt; }
  return n;
}
export function jugRun(p: JugParams, moves: JugMove[]) { return moves.reduce((v, m) => jugApply(p, v, m), p.caps.map(() => 0)); }

// ---------- pipes ----------
// Each tile has openings as a bitmask N=1 E=2 S=4 W=8; rotation r turns it clockwise r quarter-turns.
export interface PipeParams { w: number; h: number; tiles: number[]; start: [number, number, number]; end: [number, number, number] } // [x, y, side bit]
export const rot = (m: number, r: number) => { let x = m; for (let i = 0; i < r % 4; i++) x = ((x << 1) | (x >> 3)) & 15; return x; };
export function pipesConnected(p: PipeParams, rots: number[]): boolean {
  const open = (i: number) => rot(p.tiles[i], rots[i] || 0);
  const [sx, sy, sb] = p.start; if (!(open(sy * p.w + sx) & sb)) return false;
  const seen = new Set<number>(); const q = [sy * p.w + sx]; seen.add(q[0]);
  const D: [number, number, number, number][] = [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]];
  while (q.length) {
    const i = q.shift()!; const x = i % p.w, y = Math.floor(i / p.w); const o = open(i);
    if (x === p.end[0] && y === p.end[1] && (o & p.end[2])) return true;
    for (const [bit, dx, dy, opp] of D) {
      if (!(o & bit)) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= p.w || ny >= p.h) continue;
      const j = ny * p.w + nx; if (seen.has(j) || !(open(j) & opp)) continue; seen.add(j); q.push(j);
    }
  }
  return false;
}

export function caesar(text: string, shift: number) {
  return text.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 - shift + 26 * 10) % 26 + 65));
}
