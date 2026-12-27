import type { FoeId } from './foes';
import { Builder, deal, H, WALL, type Level, type Span, type Stair } from './level';
/** The shape of a building: where there's inside, what's left open, how you get up, and what the roof is made of. Rooms and people come after. */
export type R = { /** Whose place it is, if it's a villain's. */ foe?: FoeId; /** Wants turning round once it's furnished. */ half?: boolean; (): number; in(a: number, b: number): number; of<X>(l: readonly X[]): X; yes(p: number): boolean };
export type Gap = [number, number];
/** A space more than one floor high. `x0`, `x1`: where its walls stand. `shelves`: what floor there is in it, above the bottom. */
export interface Hall { f0: number; f1: number; x0: number; x1: number; shelves: { f: number; x0: number; x1: number }[]; shaft?: boolean }
/** Something to fill with a room. `y1` is the floor. */
export interface Bay { f: number; x0: number; x1: number; h: number; hall?: Hall; /** No walls, no roof. */ open?: 'roof' | 'street' }
export interface Shape { mark: string; lo: number; n: number; W: number; bays: Bay[]; halls: Hall[]; stairs: (Stair & { f: number })[]; spans: (Span & { f: number })[]; ends: Gap; pipes: Level['pipes']; /** Floor you can stand on, by storey, and nothing in it but doors. */ floors: (f: number) => Gap[]; busy: (y: number) => Gap[]; top: Span | null; doorway: number }
export interface Plan { W: Gap; n: number[]; /** Shapes, likeliest first in the bag. */ mass: Mass[]; cellar: number; /** How much of a hall it is: how many, how likely. */ halls: number[]; wide: Gap; ladders: number; glass: number; shaft: number; stack?: boolean; up: number }
export type Mass = 'slab' | 'step' | 'zig' | 'podium' | 'twins' | 'court' | 'arch' | 'over' | 'bunker' | 'teeth';

export const near = (v: number, s = 0.1) => Math.round(v / s) * s;
const y = (f: number) => (f === 0 ? 0 : -f * H);
const minus = (l: Gap[], h: Gap): Gap[] => l.flatMap(([a, b]): Gap[] => (h[1] <= a || h[0] >= b ? [[a, b]] : ([[a, h[0]], [h[1], b]] as Gap[]).filter(([p, q]) => q - p > 0.01)));
const join = (l: Gap[]): Gap[] => { const out: Gap[] = []; for (const [a, b] of l.slice().sort((p, q) => p[0] - q[0])) { const o = out[out.length - 1]; if (o && a <= o[1] + 0.02) o[1] = Math.max(o[1], b); else out.push([a, b]); } return out; };
const overlap = (a: Gap, b: Gap) => Math.min(a[1], b[1]) - Math.max(a[0], b[0]);

/** Which stretches of each floor are inside. Numbers are where the outer walls stand. */
function massing(k: Mass, r: R, W: number, n: number): (f: number) => Gap[] {
  const flipped = r.yes(0.5), X = (a: number, b: number): Gap => (flipped ? [near(W - b), near(W - a)] : [near(a), near(b)]);
  if (k === 'step') { const m = 1 + Math.floor(r() * (n - 1)), c = W * r.in(0.36, 0.66); return (f) => [f < m ? [0, W] : X(0, c)]; }
  if (k === 'zig') { const a = near(r.in(2.8, 4.6)), b = r.yes(0.6) ? near(r.in(2.8, 4.6)) : 0; return (f) => { const u = Math.min(f, Math.floor((W - 8) / (a + b))); return [X(u * a, W - u * b)]; }; }
  if (k === 'podium') { const m = n > 3 && r.yes(0.4) ? 2 : 1, w = Math.max(8.6, W * r.in(0.36, 0.52)), a = r.in(0, W - w) * (r.yes(0.3) ? 0 : 1); return (f) => [f < m ? [0, W] : X(a, a + w)]; }
  if (k === 'twins') { const g = r.in(4.4, 6.4), a = Math.max(7.6, (W - g) * r.in(0.36, 0.62)), h = Math.max(1, n - Math.floor(r() * 2.4)), bridge = h > 1 ? 1 + Math.floor(r() * (h - 1)) : -9, b2 = r.yes(0.25) ? bridge + 1 : -9; return (f) => (f === bridge || (f === b2 && f < h) ? [[0, W]] : f < h ? [X(0, a), X(a + g, W)].sort((p, q) => p[0] - q[0]) : [X(0, a)]); }
  if (k === 'court') { const g = r.in(5.6, 8.6), a = Math.max(6.6, (W - g) * r.in(0.34, 0.6)), h = Math.max(2, n - Math.floor(r() * 2)); return (f) => (f < 1 ? [[0, W]] : f < h ? [X(0, a), X(a + g, W)].sort((p, q) => p[0] - q[0]) : [X(0, a)]); }
  if (k === 'arch') { const g = r.in(4, 5.6), a = Math.max(6.4, (W - g) * r.in(0.34, 0.62)); return (f) => (f < 1 ? [X(0, a), X(a + g, W)].sort((p, q) => p[0] - q[0]) : [[0, W]]); }
  if (k === 'over') { const a = near(r.in(3, 5.4)), b = r.yes(0.4) ? near(r.in(3, 5)) : 0; return (f) => [f < 1 ? X(a, W - b) : [0, W]]; }
  if (k === 'teeth') { const c = [0, near(W * r.in(0.26, 0.38)), near(W * r.in(0.6, 0.74)), W], h = r.of([[n, 1, 2], [1, n, 1], [2, 1, n], [1, n, 2], [n, 2, 1], [1, 2, n]]); return (f) => join([0, 1, 2].filter((i) => h[i] > f).map((i): Gap => [c[i], c[i + 1]])); }
  return () => [[0, W]];
}

export function shape(b: Builder, r: R, p: Plan, rx: (W: number) => number): Shape {
  const mass = r.of(p.mass), under = mass === 'bunker', W0 = near(r.in(p.W[0], p.W[1]), 0.5), n = under ? r.of([1, 1, 2]) : Math.max(mass === 'slab' || mass === 'over' || mass === 'arch' || mass === 'twins' ? 1 : 2, r.of(p.n)), W = W0 - WALL, up = massing(mass, r, W, n), right = rx(W0);
  // ---- below the street: one room, a long one, or two floors of it
  const down: Gap[] = [], dig = (a: number, c: number): Gap => { const w = Math.min(W - 2.4, r.in(a, c)), x = r.in(1, W - 1 - w); return [near(x), near(x + w)]; };
  if (under) { const a = dig(W * 0.7, W * 0.95), c = dig(W * 0.5, W * 0.85); down.push(a, overlap(a, c) < 7 ? a : c); } else if (r.yes(p.cellar)) { down.push(r.yes(0.35) || mass === 'twins' ? dig(W * 0.75, W) : dig(8.5, Math.max(9, W * 0.6))); if (r.yes(0.16)) down.push([near(down[0][0] + r.in(0, 2)), near(down[0][1] - r.in(0, 2))]); }
  const lo = -down.length, ext = (f: number): Gap[] => (f >= n || f < lo ? [] : f < 0 ? [down[-f - 1]] : up(f));
  // ---- the big spaces
  const halls: Hall[] = [], fits = (x0: number, x1: number, f0: number, f1: number) => { for (let f = f0; f <= f1; f++) { const iv = ext(f).find((q) => q[0] <= x0 + 0.01 && q[1] >= x1 - 0.01); if (!iv || (x0 - iv[0] > 0.01 && x0 - iv[0] < 5) || (iv[1] - x1 > 0.01 && iv[1] - x1 < 5)) return false; } return halls.every((h) => overlap([h.x0, h.x1], [x0, x1]) < 0.01 && (x0 - h.x1 >= 5 || h.x0 - x1 >= 5 || Math.abs(x0 - h.x1) < 0.01 || Math.abs(h.x0 - x1) < 0.01) || h.f1 < f0 || h.f0 > f1); };
  for (const chance of p.halls) if (r.yes(chance)) for (let t = 0; t < 40; t++) {
    const f0 = r.of([0, 0, 1, 1, 2, lo]), most = n - 1 - f0; if (most < 1) continue; const f1 = f0 + (most > 1 && r.yes(0.35) ? 2 : 1), iv = r.of(ext(f0)), L = iv[1] - iv[0], w = near(Math.min(L, r.in(p.wide[0], p.wide[1]))), at = r.of(['l', 'r', 'm', 'm']), x0 = near(L - w < 5 ? iv[0] : at === 'l' ? iv[0] : at === 'r' ? iv[1] - w : r.in(iv[0] + 5, iv[1] - w - 5)), x1 = L - w < 5 ? iv[1] : near(x0 + w);
    if (!fits(x0, x1, f0, f1)) continue; const h: Hall = { f0, f1, x0, x1, shelves: [] }, I0 = x0 + WALL, I = x1 - I0; let how = r.of(['one', 'one', 'both', 'mid', 'zig', 'none', 'round']);
    for (let f = f0 + 1; f <= f1; f++) { const s = near(Math.max(3, Math.min(I * 0.42, r.in(3, 5.6)))), put = (a: number, c: number) => h.shelves.push({ f, x0: near(a), x1: near(c) }); if (f === 0) how = 'both'; // you don't fall into it from the front door
      if (how === 'one') put(at === 'r' ? x1 - s : I0, at === 'r' ? x1 : I0 + s); else if (how === 'both') { put(I0, I0 + s); put(x1 - s, x1); } else if (how === 'mid' && I > 10) { const m = I0 + I * r.in(0.35, 0.65); put(m - s / 2 - 0.4, m + s / 2 + 0.4); } else if (how === 'zig') { if ((f + f0) % 2) put(I0, I0 + s); else put(x1 - s, x1); } else if (how === 'round' && I > 9) { const g = Math.max(3.4, I * r.in(0.25, 0.42)), m = I0 + I * r.in(0.35, 0.65); put(I0, m - g / 2); put(m + g / 2, x1); } }
    halls.push(h); break;
  }
  if (n - lo >= 3 && r.yes(p.shaft)) for (let t = 0; t < 20; t++) { const f0 = lo < 0 && r.yes(0.5) ? -1 : 0, f1 = n - 1, x0 = near(r.in(5, W - 7.7)), x1 = near(x0 + 2.7); if (fits(x0, x1, f0, f1)) { halls.push({ f0, f1, x0, x1, shelves: [], shaft: true }); break; } }
  // ---- floors, and what's missing from them
  const slabs = (f: number): Gap[] => { let l: Gap[] = f <= 0 ? ext(f - 1).map(([a, c]): Gap => [a + WALL, c]) : join([...ext(f), ...ext(f - 1)].map(([a, c]): Gap => [a, c + WALL])); if (f < lo + 1) return []; for (const h of halls) if (f > h.f0 && f <= h.f1) { l = minus(l, [h.x0 + WALL, h.x1]); l = join([...l, ...h.shelves.filter((s) => s.f === f).map((s): Gap => [s.x0, s.x1])]); } return l; };
  const roofs: { f: number; x0: number; x1: number }[] = []; for (let f = 1; f <= n; f++) { let l: Gap[] = ext(f - 1).map(([a, c]): Gap => [a, c + WALL]); for (const [a, c] of ext(f)) l = minus(l, [a, c + WALL]); for (const [a, c] of l) if (c - a > 1) roofs.push({ f, x0: a, x1: c }); }
  // ---- glass in the roof: none, one, a row of them, or as far as it goes
  const glass: { f: number; x0: number; x1: number }[] = [], style = r.yes(p.glass) ? r.of(['one', 'one', 'few', 'long', 'long']) : 'none', pane = (f: number, a: number, c: number) => { const m = Math.max(1, Math.round((c - a) / 3)), w = (c - a) / m; for (let i = 0; i < m; i++) glass.push({ f, x0: near(a + i * w + (i ? 0.18 : 0), 0.02), x1: near(a + (i + 1) * w - (i < m - 1 ? 0.18 : 0), 0.02) }); };
  for (const q of roofs) {
    const w = q.x1 - q.x0, h = halls.find((o) => o.f1 === q.f - 1 && overlap([o.x0, o.x1], [q.x0, q.x1]) > o.x1 - o.x0 - 0.1), clear = (a: number, c: number) => a > q.x0 + 0.8 && c < q.x1 - 0.8 && halls.every((o) => o.f1 < q.f - 1 || o.f0 > q.f - 1 || (Math.abs(o.x0 + 0.15 - a) > 0.4 && Math.abs(o.x0 + 0.15 - c) > 0.4 && Math.abs(o.x1 + 0.15 - a) > 0.4 && Math.abs(o.x1 + 0.15 - c) > 0.4));
    if (h && h.shaft) { pane(q.f, h.x0 + 0.5, h.x1 - 0.2); continue; } if (h && r.yes(style === 'none' ? 0.35 : 0.8)) { pane(q.f, h.x0 + 1, h.x1 - 0.7); continue; }
    if (style === 'none' || w < 6 || (q.f < n && r.yes(0.7))) continue;
    if (style === 'long') { const a = q.x0 + r.in(1.2, Math.min(4, w * 0.2)), c = q.x1 - r.in(1.2, Math.min(5, w * 0.3)); pane(q.f, a, c); } else for (let t = 0, got = 0; t < 14 && got < (style === 'few' ? 3 : 1); t++) { const s = style === 'few' ? r.of([1.8, 2.4]) : 2.8, a = near(r.in(q.x0 + 1, q.x1 - 1 - s)); if (clear(a, a + s) && glass.every((g) => g.f !== q.f || a > g.x1 + 1.4 || a + s < g.x0 - 1.4)) { glass.push({ f: q.f, x0: a, x1: near(a + s) }); got++; } }
  }
  for (const h of halls) for (const g of glass) if (g.f <= h.f1 && g.f > h.f0) glass.splice(glass.indexOf(g), 1);
  // ---- the walls round the outside, and round the halls. What's blocked is a list of places nobody walks through
  const shut: { f: number; x: number }[] = [], doors: { f: number; x: number }[] = [], open = new Set<string>(), ground = (f: number): Gap[] => { if (f > 0) return slabs(f); let l: Gap[] = f === 0 ? [[-5.9, right - 0.1]] : ext(f).map(([a, c]): Gap => [a + WALL, c]); for (const h of halls) if (f > h.f0 && f <= h.f1) { l = minus(l, [h.x0 + WALL, h.x1]); l = join([...l, ...h.shelves.filter((s) => s.f === f).map((s): Gap => [s.x0, s.x1])]); } return l; }, floor = (f: number, x: number) => ground(f).some(([a, c]) => x > a && x < c);
  const door = (x: number, f: number) => { b.door(x, y(f)); doors.push({ f, x }); }, win = (x: number, f: number) => { b.window(x, y(f)); shut.push({ f, x }); }, blank = (x: number, f: number) => { b.wall(x, y(f)); shut.push({ f, x }); };
  const ends: Gap = [0, 0], pipes: Level['pipes'] = [], side = [0, 0];
  for (let f = 0; f < n; f++) { const iv = ext(f); iv.forEach(([a, c], i) => { for (const s of [0, 1]) {
    const x = s ? c : a, d = s ? 1 : -1, inn = floor(f, s ? x - 0.9 : x + WALL + 0.9), gx = s ? x + WALL + 1.2 : x - 1.2, outer = s ? i === iv.length - 1 : i === 0;
    if (f === 0) { if (outer && !s) door(x, 0); else if (!inn) win(x, 0); else if (!outer && s && iv.length > 1) door(x, 0); else if (r.yes(0.7)) door(x, 0); else win(x, 0); continue; }
    if (slabs(f).some(([p2, q2]) => gx > p2 && gx < q2)) { if (inn && r.yes(0.72)) door(x, f); else win(x, f); continue; } // out on to a roof
    if (inn && side[s] < 2 && outer && !under && r.yes(0.2) && (s ? c > W - 0.1 : a < 0.1)) { door(x, f); b.balcony(s ? x + WALL : x - 3, s ? x + WALL + 3 : x, y(f)); side[s] = f; if (r.yes(0.75)) pipes.push({ x: s ? x + WALL + 3.32 : x - 3.32, y0: y(f), y1: 0, side: -d }); } else if (n > 2 && r.yes(0.12)) blank(x, f); else win(x, f);
  } }); }
  for (const h of halls) { const which = r.yes(0.5); for (let f = h.f0; f <= h.f1; f++) for (const s of [0, 1]) {
    const x = s ? h.x1 : h.x0; if (ext(f).some(([a, c]) => Math.abs(a - x) < 0.02 || Math.abs(c - x) < 0.02) || halls.some((o) => o !== h && f >= o.f0 && f <= o.f1 && Math.abs((s ? o.x0 : o.x1) - x) < 0.02 && halls.indexOf(o) < halls.indexOf(h))) continue; const inn = floor(f, s ? x - 0.7 : x + WALL + 0.7), solid = f < 0;
    if (h.shaft) { if (!!s === which && !(solid && !inn)) door(x, f); else blank(x, f); } else if (inn) { if (r.yes(0.16)) open.add(`${f}:${x}`); else door(x, f); } else if (r.yes(0.38)) open.add(`${f}:${x}`); else if (r.yes(0.7)) win(x, f); else blank(x, f);
  } }
  // ---- ground, slabs, glass and huts
  if (lo < 0) { let at = 0; for (let k = 0; k < down.length; k++) { const [a, c] = down[k]; b.box('ground', -40, at, a + WALL, at + H); b.box('ground', c, at, W0 + 60, at + H); at += H; } b.box('ground', -40, at, W0 + 60, at + 12); } else b.box('ground', -40, 0, W0 + 60, 12);
  for (let f = lo + 1; f <= n; f++) { let l = slabs(f); for (const g of glass) if (g.f === f) l = minus(l, [g.x0, g.x1]); for (const [a, c] of l) b.slab(near(a, 0.01), near(c, 0.01), y(f)); }
  for (const g of glass) b.skylight(g.x0, g.x1, y(g.f));
  const huts: { f: number; x0: number; x1: number }[] = []; for (const q of roofs) if (q.x1 - q.x0 > 7 && r.yes(0.6)) for (let t = 0; t < 8; t++) { const w = r.in(1.8, 3), a = near(r.in(q.x0 + 0.8, q.x1 - 0.8 - w)); if (glass.every((g) => g.f !== q.f || a > g.x1 + 0.3 || a + w < g.x0 - 0.3) && ext(q.f).every(([l, c]) => a > c + 2.6 || a + w < l - 2.3)) { huts.push({ f: q.f, x0: a, x1: near(a + w) }); b.box('hut', a, y(q.f) - r.in(1.2, 2.5), near(a + w), y(q.f)); break; } }
  // ---- where people can walk
  const out = b.balconies.map((o): { f: number; g: Gap } => ({ f: Math.round(-o.y / H), g: [o.x0, o.x1] })), raw = (f: number): Gap[] => { let l = join([...ground(f), ...out.filter((o) => o.f === f).map((o) => o.g)]); for (const q of shut) if (q.f === f) l = minus(l, [q.x, q.x + WALL]); for (const q of [...huts, ...glass]) if (q.f === f) l = minus(l, [q.x0, q.x1]); return l.filter(([a, c]) => c - a > 1.4); };
  const spans: (Span & { f: number })[] = []; for (let f = lo; f <= n; f++) for (const [a, c] of raw(f)) spans.push({ f, y: y(f), x0: near(a + 0.3), x1: near(c - 0.3) });
  const mid = (s: Span) => (s.x0 + s.x1) / 2, inside = (f: number, x: number) => ext(f).some(([a, c]) => x > a + 0.2 && x < c + 0.1), indoors = (s: Span & { f: number }) => ext(s.f).some(([a, c]) => overlap([a, c], [s.x0, s.x1]) > 0.6);
  // ---- the way up: whatever joins everything together, and then perhaps another
  const stairs: (Stair & { f: number; g: number })[] = [], who = spans.map((_, i) => i), find = (i: number): number => (who[i] === i ? i : (who[i] = find(who[i]))), wallsAt = (f: number): number[] => [...shut, ...doors].filter((q) => q.f === f).map((q) => q.x + WALL / 2);
  const free = (f: number, a: number, c: number, end: number, top: number, g: number) => !wallsAt(f).some((x) => x > a - 0.35 && x < c + 0.35) && !wallsAt(f).some((x) => Math.abs(x - end) < 0.95) && !wallsAt(g).some((x) => Math.abs(x - top) < 0.95) && !stairs.some((s) => (s.f <= g && s.g >= f) && overlap([Math.min(s.x0, s.x1) - 0.75, Math.max(s.x0, s.x1) + 0.75], [a, c]) > 0);
  const holds = (s: Span, x: number, m = 0) => x >= s.x0 + m && x <= s.x1 - m, climb = (i: number, j: number, want: 'stairs' | 'ladder' | 'any'): boolean => {
    const A = spans[i], B = spans[j], one = B.f - A.f === 1, from = Math.max(A.x0, B.x0 - 1), to = Math.min(A.x1, B.x1 + 1); if (to < from) return false; const small = B.x1 - B.x0 < 5.2, first = want === 'any' ? (one && !small && !r.yes(p.ladders) ? 'stairs' : 'ladder') : want;
    for (const kind of want === 'any' ? [first, first === 'stairs' ? 'ladder' : 'stairs'] : [first]) for (let t = 0; t < 26; t++) {
      if (kind === 'stairs') { if (!one) break; const x = near(r.in(A.x0 + 0.4, A.x1 - 3)), d = r.yes(0.5), x0 = d ? x : near(x + 2.6), x1 = d ? near(x + 2.6) : x; if (x < A.x0 + 0.4 || !holds(A, x + 2.6, 0.4) || !holds(B, x1, 0.35) || !inside(A.f, x) || !inside(A.f, x + 2.6) || !free(A.f, x, x + 2.6, x0, x1, B.f)) continue; stairs.push({ f: A.f, g: B.f, x0, x1, y0: A.y, y1: B.y }); return true; }
      const edge = r.yes(0.7), d = r.yes(0.5) ? 1 : -1, x0 = near(edge ? (d > 0 ? B.x0 - 0.65 : B.x1 + 0.65) : r.in(from, to)), x1 = near(x0 + d * (edge ? 0.75 : 0.55)); if (!holds(A, x0, 0.1) || !holds(B, x1, edge ? -0.05 : 0.3)) continue;
      const air = !slabs(B.f).some(([a, c]) => x0 > a - 0.25 && x0 < c + 0.25); if ((!one && !air) || (edge && !air) || !free(A.f, Math.min(x0, x1) - 0.1, Math.max(x0, x1) + 0.1, x0, x1, B.f)) continue; let blocked = false; for (let f = A.f + 1; f < B.f; f++) if (slabs(f).some(([a, c]) => x0 > a - 0.3 && x0 < c + 0.3) || wallsAt(f).some((x) => Math.abs(x - x0) < 0.4)) blocked = true; if (blocked || out.some((o) => o.f > A.f && o.f <= B.f && x0 > o.g[0] - 0.4 && x0 < o.g[1] + 0.4)) continue;
      stairs.push({ f: A.f, g: B.f, x0, x1, y0: A.y, y1: B.y, ladder: true }); return true;
    } return false; };
  const roofy = (i: number) => !indoors(spans[i]), pairs = spans.flatMap((A, i) => spans.flatMap((B, j) => (B.f > A.f && B.f - A.f <= 2 && overlap([A.x0 - 1, A.x1 + 1], [B.x0 - 1, B.x1 + 1]) > 0 ? [[i, j]] : [])));
  for (const step of [1, 2]) for (const [i, j] of deal(r, pairs)) if (spans[j].f - spans[i].f === step && !roofy(j) && find(i) !== find(j) && climb(i, j, 'any')) who[find(i)] = find(j);
  const tops = spans.map((s, i) => i).filter(roofy); for (const j of deal(r, tops)) for (const [i, k] of deal(r, pairs)) if (k === j && spans[j].f > 0 && find(i) !== find(j) && r.yes(p.up) && climb(i, j, r.yes(0.45) ? 'ladder' : 'any')) who[find(i)] = find(j);
  const more = r.of([0, 1, 1, 2]); let added = 0; for (const [i, j] of deal(r, pairs)) if (added < more && spans[j].f - spans[i].f === 1 && !roofy(j) && stairs.every((s) => s.f !== spans[i].f || Math.abs(s.x0 - mid(spans[i])) > 3 || spans[i].x1 - spans[i].x0 > 12) && spans[i].x1 - spans[i].x0 > 9 && climb(i, j, 'any')) added++;
  // ---- pipes up the sides
  const L0 = ext(0)[0][0], R0 = ext(0)[ext(0).length - 1][1] + WALL; for (const s of [0, 1]) if (!side[s] && r.yes(s ? 0.6 : 0.35)) { let f = 1; const X = s ? R0 : L0; while (f < n && ext(f).some(([a, c]) => Math.abs((s ? c + WALL : a) - X) < 0.02)) f++; if (!slabs(f).some(([a, c]) => (s ? c > X + 0.5 && a < X : a < X - 0.5 && c > X))) pipes.push({ x: s ? X + 0.31 : X - 0.31, y0: y(f), y1: 0, side: s ? -1 : 1 }); }
  // ---- what there is to put rooms in
  const bays: Bay[] = [], busy = (yy: number): Gap[] => stairs.filter((s) => Math.abs(s.y0 - yy) < 0.1 || Math.abs(s.y1 - yy) < 0.1).map((s) => [Math.min(s.x0, s.x1) - (s.ladder ? 0.5 : 0.85), Math.max(s.x0, s.x1) + (s.ladder ? 0.5 : 0.85)]);
  for (const h of halls) bays.push({ f: h.f0, x0: near(h.x0 + WALL), x1: h.x1, h: near((h.f1 - h.f0 + 1) * H), hall: h });
  for (let f = lo; f < n; f++) for (const iv of ext(f)) {
    let l: Gap[] = [iv]; for (const h of halls) if (f >= h.f0 && f <= h.f1) l = l.flatMap(([a, c]): Gap[] => (h.x0 >= a - 0.01 && h.x1 <= c + 0.01 ? ([[a, h.x0], [h.x1, c]] as Gap[]).filter(([p2, q2]) => q2 - p2 > 0.1) : [[a, c]]));
    for (const [a, c] of l) {
      const cut: number[] = [], z = [...busy(y(f)), ...glass.filter((g) => g.f === f + 1).map((g): Gap => [g.x0 - 0.3, g.x1 + 0.3])], want = Math.max(0, Math.round((c - a) / r.in(6, 11)) - 1); for (let t = 0; t < 70 && cut.length < want; t++) { const x = near(r.in(a + 4.4, c - 4.2)); if (x < a + 4.4 || x > c - 4.2 || cut.some((q) => Math.abs(q - x) < 4.4) || z.some(([p2, q2]) => x + WALL > p2 && x < q2)) continue; cut.push(x); } cut.sort((p2, q2) => p2 - q2); if (f >= 0 || cut.length) cut.forEach((x) => door(x, f));
      const xs = [a, ...cut, c]; for (let k = 0; k + 1 < xs.length; k++) bays.push({ f, x0: near(k === 0 && open.has(`${f}:${a}`) ? xs[k] : xs[k] + WALL), x1: near(k === xs.length - 2 && open.has(`${f}:${c}`) ? xs[k + 1] + WALL : xs[k + 1]), h: H });
    }
  }
  const alley = ext(0); for (let i = 0; i + 1 < alley.length; i++) bays.push({ f: 0, x0: near(alley[i][1] + WALL), x1: near(alley[i + 1][0]), h: H, open: 'street' });
  const reach = (s: Span) => find(spans.indexOf(s as (typeof spans)[0])) === find(spans.findIndex((q) => q.f === 0 && q.x0 < 0)); for (const s of spans) if (s.f > 0 && !indoors(s) && s.x1 - s.x0 > 4.6 && reach(s) && (s.f < n || r.yes(0.5)) && !out.some((o) => o.f === s.f && o.g[0] < s.x1 && o.g[1] > s.x0)) bays.push({ f: s.f, x0: s.x0, x1: s.x1, h: H, open: 'roof' });
  const top = spans.filter((s) => s.f === Math.max(...roofs.map((q) => q.f)) && !indoors(s) && reach(s)).sort((p2, q2) => q2.x1 - q2.x0 - p2.x1 + p2.x0)[0] ?? null;
  const mark = [mass, n, lo, halls.filter((h) => !h.shaft).map((h) => `${h.f0 < 0 ? 'u' : h.f0 ? 't' : 'g'}${h.x0 + h.x1 < W * 0.7 ? 'l' : h.x0 + h.x1 > W * 1.3 ? 'r' : 'm'}${h.f1 - h.f0 + 1}`).sort().join('+') || '-', style].join('.');
  return { mark, lo, n, W: W0, bays, halls, stairs, spans, ends, pipes, top, doorway: L0, floors: (f) => raw(f), busy };
}
