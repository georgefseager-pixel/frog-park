import { H, type Spot, type Stair } from './level';
import { T } from './tuning';
import type { Area, Yard } from './yard';
/** Where it's headed. Whichever it is, it goes up if you tread on it. */
export const BOUND = ['gasworks', 'power station', 'oil refinery', 'fireworks factory'] as const;
export type Bound = (typeof BOUND)[number];
/** Half as wide as one is, with somewhere to put your elbows. */
const HALF = 0.67;
/** The panels: one where whoever's driving would sit, and the rest as far from it and from each other as they'll go. They stand against the wall, so the furniture has to make room. */
export function fit(b: Yard, rooms: Area[], n: number, start: Spot): Area[] {
  const used: Area[] = [], near = (v: number) => Math.round(v * 10) / 10, hits = (q: { k: string; x: number; y: number }, x: number, y: number) => Math.abs(q.y - y) < 0.1 && !b.hangs(q.k) && Math.abs(q.x - x) < HALF + b.broad(q.k), stand = (a: Area, x: number) => { b.props = b.props.filter((q) => !hits(q, x, a.y)); b.props.push({ k: 'panel', x, y: a.y }); b.items.push({ x, y: a.y }); used.push(a); };
  const busy = (a: Area, x: number) => b.stairs.some((s) => (Math.abs(s.y0 - a.y) < 0.1 && x > Math.min(s.x0, s.x1) - HALF - 0.3 && x < Math.max(s.x0, s.x1) + HALF + 0.3) || (Math.abs(s.y1 - a.y) < 0.1 && Math.abs(s.x1 - x) < 1)) || Math.abs(b.rooms[a.room].sw - x) < HALF + 0.2;
  const seat = b.props.find((q) => q.k === 'cockpit' || q.k === 'helm'), cab = seat && rooms.find((a) => Math.abs(a.y - seat.y) < 0.1 && seat.x > a.x0 - 0.6 && seat.x < a.x1 + 0.6); if (!seat || !cab) return []; b.props = b.props.filter((q) => q.k !== 'cockpit' && q.k !== 'helm'); stand(cab, seat.x);
  const gap = (a: Area) => { const x = (a.x0 + a.x1) / 2; return Math.min((Math.abs(x - start.x) + Math.abs(a.y - start.y) * 2.5) * 0.7, ...b.items.map((q) => Math.abs(x - q.x) + Math.abs(a.y - q.y) * 2.5)); };
  while (used.length < n) {
    const left = rooms.filter((a) => a.room >= 0 && !used.some((q) => q.room === a.room) && b.rooms[a.room].style !== 'deck' && a.x1 - a.x0 > 3.4 && Math.abs(b.rooms[a.room].y1 - a.y) < 0.1).sort((p, q) => gap(q) - gap(p)); let got = false;
    for (const a of left) { const all: number[] = []; for (let x = a.x0 + 0.7; x < a.x1 - 0.7; x += 0.2) if (!busy(a, x)) all.push(near(x)); const free = all.filter((x) => !b.props.some((q) => hits(q, x, a.y))), l = free.length ? free : all; if (!l.length) continue; stand(a, b.r.of(l)); got = true; break; }
    if (!got) return [];
  }
  return used;
}
/** How long it'd take to go round the lot and switch them off, on foot, with nobody in the way: the quickest order there is. */
export function round(l: { spans: { y: number; x0: number; x1: number }[]; stairs: Stair[] }, start: Spot, items: Spot[]): number {
  const on = (x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.35 && x <= s.x1 + 0.35), at: { x: number; s: number }[] = [], add = (x: number, y: number) => at.push({ x, s: on(x, y) }) - 1; add(start.x, start.y); for (const q of items) add(q.x, q.y);
  const n = at.length, up = l.stairs.map((s) => [add(s.x0, s.y0), add(s.x1, s.y1), Math.abs(s.y0 - s.y1) / (s.ladder ? T.climb : H / 1.1)]), d = at.map((p, i) => at.map((q, k) => (i === k ? 0 : p.s >= 0 && p.s === q.s ? Math.abs(p.x - q.x) / T.run : 1e3))); for (const [a, c, t] of up) d[a][c] = d[c][a] = Math.min(d[a][c], t);
  for (let k = 0; k < at.length; k++) for (let i = 0; i < at.length; i++) for (let j = 0; j < at.length; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
  const go = (i: number, left: number[]): number => (left.length ? Math.min(...left.map((k) => d[i][k] + T.defuse + go(k, left.filter((q) => q !== k)))) : 0); return go(0, Array.from({ length: n - 1 }, (_, i) => i + 1));
}
