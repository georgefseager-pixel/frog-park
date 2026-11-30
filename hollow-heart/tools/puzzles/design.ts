// Puzzle layout designer: random layouts + BFS, keep ones whose optimum falls in a target range.
import { slideApply, slideSolved, slideKey, type Piece, type SlideParams, type SlideMove } from '../../src/puzzles/check.ts';

export function solveSlide(p: SlideParams, limit = 200000): SlideMove[] | null {
  const start = p.pieces.map(q => ({ ...q }));
  const q: { s: Piece[]; path: SlideMove[] }[] = [{ s: start, path: [] }]; const seen = new Set([slideKey(start)]);
  let head = 0;
  while (head < q.length && seen.size < limit) {
    const { s, path } = q[head++];
    if (slideSolved(p, s)) return path;
    for (const pc of s) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = slideApply(p, s, [pc.id, dx, dy]); if (!n) continue;
      const k = slideKey(n); if (seen.has(k)) continue; seen.add(k); q.push({ s: n, path: [...path, [pc.id, dx, dy]] });
    }
  }
  return null;
}
function rnd(seed: number) { return () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; }

export function designSlide(min: number, max: number, seed = 1) {
  const r = rnd(seed);
  for (let tries = 0; tries < 4000; tries++) {
    const W = 4, H = 5; const grid: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));
    const pieces: Piece[] = [];
    const place = (id: string, w: number, h: number, target = false, fixed?: [number, number]) => {
      for (let k = 0; k < 60; k++) {
        const x = fixed ? fixed[0] : Math.floor(r() * (W - w + 1)), y = fixed ? fixed[1] : Math.floor(r() * (H - h + 1));
        let ok = true; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (grid[yy][xx]) ok = false;
        if (!ok) { if (fixed) return false; continue; }
        for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) grid[yy][xx] = true;
        pieces.push({ id, x, y, w, h, target }); return true;
      }
      return false;
    };
    if (!place('T', 2, 2, true, [1, 0])) continue;
    const set: [string, number, number][] = [['v1', 1, 2], ['v2', 1, 2], ['h1', 2, 1], ['h2', 2, 1], ['s1', 1, 1], ['s2', 1, 1], ['s3', 1, 1]];
    if (!set.every(([id, w, h]) => place(id, w, h))) continue;
    const p: SlideParams = { w: W, h: H, pieces, goal: { id: 'T', x: 1, y: 3 } };
    const sol = solveSlide(p);
    if (sol && sol.length >= min && sol.length <= max) return { params: p, solution: sol };
  }
  return null;
}
export function design8(min: number, max: number, seed = 3) {
  const r = rnd(seed);
  const home: Record<string, [number, number]> = {}; const base: Piece[] = [];
  for (let i = 0; i < 8; i++) { const id = 't' + (i + 1); home[id] = [i % 3, Math.floor(i / 3)]; base.push({ id, x: i % 3, y: Math.floor(i / 3), w: 1, h: 1, label: String(i + 1) }); }
  for (let tries = 0; tries < 400; tries++) {
    let ps = base.map(q => ({ ...q }));
    for (let k = 0; k < 40 + Math.floor(r() * 40); k++) {
      const opts = ps.flatMap(pc => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [pc.id, dx, dy] as SlideMove)).filter(m => slideApply({ w: 3, h: 3, pieces: ps, goal: 'home', home }, ps, m));
      ps = slideApply({ w: 3, h: 3, pieces: ps, goal: 'home', home }, ps, opts[Math.floor(r() * opts.length)])!;
    }
    const p: SlideParams = { w: 3, h: 3, pieces: ps, goal: 'home', home };
    const sol = solveSlide(p);
    if (sol && sol.length >= min && sol.length <= max) return { params: p, solution: sol };
  }
  return null;
}
export function designKnight(W: number, H: number, blocked: [number, number][], start: [number, number], end: [number, number]) {
  const key = (x: number, y: number) => `${x},${y}`; const bl = new Set(blocked.map(([x, y]) => key(x, y)));
  const q: [number, number, string[]][] = [[start[0], start[1], [key(...start)]]]; const seen = new Set([key(...start)]);
  while (q.length) {
    const [x, y, path] = q.shift()!;
    if (x === end[0] && y === end[1]) return path;
    for (const [dx, dy] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) {
      const nx = x + dx, ny = y + dy; const k = key(nx, ny);
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || bl.has(k) || seen.has(k)) continue; seen.add(k); q.push([nx, ny, [...path, k]]);
    }
  }
  return null;
}
if (process.argv[1]?.endsWith('design.ts')) {
  for (const s of [1, 2, 3, 4, 5, 6]) { const d = designSlide(18, 30, s); if (d) { console.log('slide seed', s, 'moves', d.solution.length, JSON.stringify(d.params.pieces)); break; } }
  for (const s of [3, 5, 7, 9]) { const d = design8(16, 22, s); if (d) { console.log('8puzzle seed', s, 'moves', d.solution.length, JSON.stringify(d.params.pieces.map(q => [q.id, q.x, q.y]))); break; } }
  console.log('knight', JSON.stringify(designKnight(6, 5, [[2, 1], [3, 3], [1, 3], [4, 1], [2, 4]], [0, 4], [5, 0])));
}
