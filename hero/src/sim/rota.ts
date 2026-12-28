import { type GuardDef, type Habit, type Level, type Meet, type Rota, type Spot, type Stop, outer, reach, spanAt, walled } from './level';

/** Who does what all day. Worked out once the building's finished, with dice of its own, so the building stays exactly as it was. */
export type R = (() => number) & { in(a: number, b: number): number; of<X>(l: readonly X[]): X; yes(p: number): boolean };
/** A stretch of one room's floor. */
interface Bit { x0: number; x1: number; y: number; room: number; open: boolean }
const near = (v: number) => Math.round(v * 100) / 100, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** The way a man walks from one place to another: every corner of it. Null if there isn't one. */
export function way(l: Level, a: Spot, b: Spot): Spot[] | null {
  const from = spanAt(l, a.x, a.y), to = spanAt(l, b.x, b.y); if (from < 0 || to < 0) return null; if (from === to) return [a, b];
  const q: { n: number; p: Spot[] }[] = [{ n: from, p: [a] }], seen = new Set([from]);
  while (q.length) {
    const c = q.shift()!;
    for (const s of l.stairs) { const lo = spanAt(l, s.x0, s.y0), hi = spanAt(l, s.x1, s.y1); for (const [p, n, u, v] of [[lo, hi, { x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }], [hi, lo, { x: s.x1, y: s.y1 }, { x: s.x0, y: s.y0 }]] as const) if (p === c.n && n >= 0 && !seen.has(n)) { const k = [...c.p, u, v]; if (n === to) return [...k, b]; seen.add(n); q.push({ n, p: k }); } }
  }
  return null;
}
/** How far that is, or a very long way. Nobody walks across in the middle of the play, or out in front of the police. */
export const trek = (l: Level, a: Spot, b: Spot): number => { const p = way(l, a, b), S = l.show?.stage, B = l.building; if (!p || (l.police?.here && p.some((q) => (l.police!.x < B.x0 ? q.x < B.x0 : q.x > B.x1)))) return 999; let d = 0; for (let i = 1; i < p.length; i++) if (S && p[i].y === p[i - 1].y && Math.abs(p[i].y - S.y1) < 0.6 && Math.min(p[i].x, p[i - 1].x) < S.x1 && Math.max(p[i].x, p[i - 1].x) > S.x0) return 999; else d += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); return d; };
/** All the way round and back again. */
const lap = (l: Level, p: Spot[]) => p.reduce((d, q, i) => d + trek(l, q, p[(i + 1) % p.length]), 0);
/** Shortest order to do them in, starting where he starts. There are never more than four. */
function order<S extends Spot>(l: Level, home: Spot, p: S[]): S[] {
  let best = p, d = Infinity; const go = (had: S[], left: S[]) => { if (!left.length) { const k = lap(l, [home, ...had]); if (k < d) { d = k; best = had; } return; } left.forEach((q, i) => go([...had, q], [...left.slice(0, i), ...left.slice(i + 1)])); }; go([], p); return best;
}

/** Round the table: how far along, and which way he's facing. */
const SEATS: readonly (readonly [number, number])[] = [[-1.05, 1], [1.05, -1], [-0.36, 1], [0.36, -1]];
/** Give most of them something to do. */
export function employ(l: Level, r: R): Level {
  if (l.siege || l.training || l.jail || l.out?.road) return l;
  const n = l.guards.length, guards = l.guards.map((g) => ({ ...g })), rota: (Rota | undefined)[] = guards.map(() => undefined), meets: Meet[] = [], ok = reach(l, l.safe.x, l.safe.y), keep = new Set([0, l.goal?.boss, l.goal?.two, l.parcel?.id, l.parcel?.mind]);
  const far = (q: Spot, d = 10.5) => Math.hypot(q.x - l.start.x, q.y - l.start.y) > d, stop = (x: number, y: number, f = r.yes(0.5) ? 1 : -1): Stop => ({ x: near(x), y, f });
  const stage = l.show?.stage, out = !!l.out || !!l.show, floors = l.spans.filter((_, i) => ok.has(i));
  /** Not in front of an audience, and not where there might be a tunnel. */
  const apt = (b: Bit): Bit[] => { if (l.out?.rail && b.open && b.y < -1) return []; if (!stage || b.x1 < stage.x0 || b.x0 > stage.x1 || Math.abs(b.y - stage.y1) > 0.6) return [b]; return [{ ...b, x1: Math.min(b.x1, stage.x0 - 1) }, { ...b, x0: Math.max(b.x0, stage.x1 + 1) }]; };
  const inside: Bit[] = l.rooms.flatMap((q, room) => floors.filter((s) => s.y < q.y1 + 0.15 && s.y > q.y0 + 1.5).map((s) => ({ x0: Math.max(s.x0, q.x0) + 0.8, x1: Math.min(s.x1, q.x1) - 0.8, y: s.y, room, open: !walled(q) }))), gaps: Bit[] = []; // and, out of doors, whatever's between them
  if (out) for (const s of floors) { const B = l.building, end = Math.min(s.x1, B.x1); let x = Math.max(s.x0, B.x0); /* not out in the street */ for (const b of [...inside.filter((q) => q.y === s.y && q.x1 > s.x0 && q.x0 < s.x1).sort((p, q) => p.x0 - q.x0), null]) { const e = b ? Math.min(b.x0 - 0.8, end) : end; if (e - x > 2.8) gaps.push({ x0: x + 0.8, x1: e - 0.8, y: s.y, room: -1, open: true }); if (b) x = Math.max(x, b.x1 + 0.8); } }
  const bits = [...inside, ...gaps].flatMap(apt).filter((b) => b.x1 - b.x0 > 1.2);
  const solid = (x: number, y: number) => l.solids.some((q) => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1);
  /** What's under there: how far, and is it the sea? */
  const fall = (x: number, y: number): [number, boolean] => { for (let d = 0.2; d < 30; d += 0.2) { if (solid(x, y + d)) return [d, false]; if (l.out?.water?.some((q) => x > q.x0 && x < q.x1 && y + d > q.y0 && y + d < q.y1)) return [d, true]; } return [30, false]; };
  /** Somewhere to stand with nothing in front of him. `down`: how far it is; `wet`: into the water. */
  const edges = out ? floors.flatMap((s) => ([[s.x0, -1], [s.x1, 1]] as const).flatMap(([e, f]) => {
    const foot = (x: number) => solid(x, s.y + 0.05); let x = e; for (let k = 0; k < 14 && foot(x); k++) x += f * 0.05; if (foot(x)) return []; for (let k = 0; k < 24 && !foot(x); k++) x -= f * 0.05; if (!foot(x)) return [];
    if ([0.3, 0.9, 1.5].some((u) => solid(x + f * 0.4, s.y - u) || solid(x, s.y - u)) || l.panes.some((q) => !q.flat && Math.abs((q.x0 + q.x1) / 2 - x) < 0.6 && q.y1 > s.y - 1.6 && q.y0 < s.y) || l.doors.some((q) => Math.abs(q.x - x) < 0.8 && Math.abs(q.y - s.y) < 1.5) || l.stairs.some((q) => (Math.abs(q.y0 - s.y) < 0.2 && Math.abs(q.x0 - x) < 0.8) || (Math.abs(q.y1 - s.y) < 0.2 && Math.abs(q.x1 - x) < 0.8))) return [];
    const [down] = fall(x + f * 0.8, s.y), [deep, wet] = fall(x + f * 1.9, s.y); const q = stop(x - f * 0.42, s.y, f); if (stage && x > stage.x0 - 1 && x < stage.x1 + 1 && Math.abs(s.y - stage.y1) < 0.6) return []; return down > 0.6 && far(q, 12) && !(l.police?.here && Math.abs(q.x - l.police.x) < 14 && Math.abs(q.y) < 4) ? [{ q, down, wet: wet && deep < 9 && !solid(x + f * 1.9, s.y - 1) }] : [];
  })) : [];
  const home = (g: GuardDef) => bits.find((b) => Math.abs(b.y - g.y) < 0.2 && g.x > b.x0 - 0.9 && g.x < b.x1 + 0.9), free = (i: number) => !rota[i] && !keep.has(i) && !guards[i].fake && !guards[i].off && ['gun', 'thug', 'shot'].includes(guards[i].kind) && !!home(guards[i]);
  const men = () => guards.map((_, i) => i).filter(free).map((i) => ({ i, k: r() })).sort((a, b) => a.k - b.k).map((q) => q.i);
  const held = (b: Bit) => l.hostages.some((h) => Math.abs(h.y - b.y) < 0.3 && h.x > b.x0 - 1 && h.x < b.x1 + 1);
  /** Room for something `half` wide each side, with as little as possible already there. */
  const space = (b: Bit, half: number): number | null => { let best: number | null = null, low = 1.4; for (let x = b.x0 + half - 0.4; x <= b.x1 - half + 0.4; x += 0.25) { if (l.stairs.some((s) => (Math.abs(s.y0 - b.y) < 0.2 && Math.abs(s.x0 - x) < half + 0.3) || (Math.abs(s.y1 - b.y) < 0.2 && Math.abs(s.x1 - x) < half + 0.3) || (Math.min(s.y0, s.y1) < b.y - 0.5 && Math.max(s.y0, s.y1) > b.y - 0.5 && x > Math.min(s.x0, s.x1) - half && x < Math.max(s.x0, s.x1) + half)) || (l.items ?? []).some((q) => Math.abs(q.y - b.y) < 0.3 && Math.abs(q.x - x) < half + 0.6) || l.hostages.some((q) => Math.abs(q.y - b.y) < 0.3 && Math.abs(q.x - x) < half + 0.6) || !far({ x, y: b.y }, 11.5)) continue; const c = l.props.reduce((a, p) => a + (Math.abs(p.y - b.y) < 0.3 ? Math.max(0, half + 0.8 - Math.abs(p.x - x)) : 0), 0) + r() * 0.3; if (c < low + (best === null ? 9 : 0)) { low = c; best = x; } } return best === null ? null : near(best); };
  /** A few other rooms, there and back in half a minute. */
  const tour = (from: Spot, max: number, most: number): Stop[] => {
    const own = bits.find((b) => Math.abs(b.y - from.y) < 0.2 && from.x > b.x0 - 0.9 && from.x < b.x1 + 0.9), l2 = bits.filter((b) => b !== own && b.x1 - b.x0 > 1.6).map((b) => ({ b, q: stop(r.in(b.x0 + (b.x1 - b.x0) * 0.25, b.x0 + (b.x1 - b.x0) * 0.75), b.y) })).filter(({ q }) => far(q)).map((o) => ({ ...o, d: trek(l, from, o.q) })).filter((o) => o.d < max / 2)
      .map((o) => ({ ...o, k: guards.filter((g) => Math.abs(g.y - o.b.y) < 0.2 && g.x > o.b.x0 - 0.9 && g.x < o.b.x1 + 0.9).length * 4 + Math.abs(o.d - 9) * 0.5 + r() * 6 })).sort((a, b) => a.k - b.k); let got: Stop[] = [];
    for (const { q } of l2) { if (got.length >= most) break; const t = order(l, from, [...got, q]); if (lap(l, [from, ...t]) <= max) got = t; } return got;
  };
  const rounds = (): boolean => { for (const i of men()) { const g = guards[i], t = tour(g, 46, 3); if (t.length && lap(l, [g, ...t]) > 13) { rota[i] = { k: 'rounds', stops: [stop(g.x, g.y, g.f), ...t] }; return true; } } return false; };
  /** Windows somebody could lean out of. */
  const sills = () => { const used = new Set(rota.map((q) => q?.pane)); return l.panes.flatMap((p, k) => { if (p.flat || used.has(k) || p.y1 - p.y0 > 2.4 || !outer(l.rooms, p)) return []; const x = (p.x0 + p.x1) / 2, out = l.rooms.some((q) => walled(q) && x + 0.7 > q.x0 && x + 0.7 < q.x1 && p.y1 - 0.6 > q.y0 && p.y1 - 0.6 < q.y1) ? -1 : 1, b = bits.find((o) => Math.abs(o.y - p.y1 - 0.3) < 0.35 && x - out * 1.2 > o.x0 - 0.9 && x - out * 1.2 < o.x1 + 0.9); return b && !b.open && far({ x, y: b.y }, 13) ? [{ k: k as number | undefined, q: stop(x - out * 0.58, b.y, out), up: b.y < -1 }] : []; }); };
  const taken = (q: Spot) => rota.some((o) => o && !o.set && ['smoke', 'fish', 'sick', 'feed'].includes(o.k) && o.stops.some((p) => Math.abs(p.y - q.y) < 0.3 && Math.abs(p.x - q.x) < 1.2));
  /** The nearest man to one of these, if he's near enough. */
  const post = (k: Habit, at: { q: Stop; k?: number }[], max: number): boolean => { const o = men().flatMap((i) => at.filter((o) => !taken(o.q)).map((o) => ({ ...o, i, d: trek(l, guards[i], o.q) }))).filter((c) => c.d < max && c.d > 1).sort((a, b) => a.d - b.d)[0]; if (!o) return false; rota[o.i] = { k, stops: [o.q], ...(o.k === undefined ? {} : { pane: o.k }) }; return true; };
  const fish = () => post('fish', [...edges.filter((o) => o.wet), ...sills().filter(({ q }) => { const [d, wet] = fall(q.x + q.f * 2.4, q.y); return wet && d < 12; })], 26), sick = () => post('sick', [...edges.filter((o) => !o.wet && o.down > 8), ...sills().filter(({ q }) => fall(q.x + q.f * 1.4, q.y)[0] > 8)], 24);
  const feed = (): boolean => { const z = l.out?.zoo; if (!z) return false; const at = z.pens.map((p, n) => ({ n, q: stop(p.meat.x, p.meat.y, Math.sign((p.x0 + p.x1) / 2 - p.meat.x)) })).filter(({ q }) => far(q, 12)); for (const i of men()) { const near2 = at.map((o) => ({ ...o, d: trek(l, guards[i], o.q) })).filter((o) => o.d < 20 && !taken(o.q)).sort((a, b) => a.d - b.d).slice(0, 2); if (!near2.length) continue; if (near2.length > 1 && trek(l, near2[0].q, near2[1].q) > 16) near2.pop(); rota[i] = { k: 'feed', stops: near2.map((o) => o.q), pens: near2.map((o) => o.n) }; return true; } return false; };
  const smoke = (): boolean => {
    const at = sills().concat(edges.filter((o) => !o.wet && o.down > 2 && !taken(o.q)).map((o) => ({ k: undefined, q: o.q, up: false })));
    for (const i of men()) { const g = guards[i], c = at.map((o) => ({ ...o, d: trek(l, g, o.q) })).filter((o) => o.d > 1.5 && o.d < 15).sort((a, b) => +b.up - +a.up || a.d - b.d); if (c.length) { const o = c[Math.floor(r() * Math.min(3, c.length))]; rota[i] = { k: 'smoke', stops: [o.q], ...(o.k === undefined ? {} : { pane: o.k }) }; return true; } } return false;
  };
  /** As much of that as you couldn't see the minute you got there. */
  const own = (x: number, lo: number, hi: number, y: number): [number, number] => { const q = l.start; if (!out || Math.abs(y - q.y) < 2.5) { if (q.x < x) lo = Math.max(lo, q.x + 10.1); else hi = Math.min(hi, q.x - 10.1); } return [near(lo), near(hi)]; };
  const phone = (): boolean => { for (const i of men()) { const g = guards[i], b = home(g)!; if (b.x1 - b.x0 < 4.5 || !far({ x: b.x0, y: b.y }) || !far({ x: b.x1, y: b.y })) continue; const w = Math.min(4.5, (b.x1 - b.x0) / 2), c = clamp(g.x, b.x0 + w, b.x1 - w), [lo, hi] = own(g.x, c - w, c + w, b.y); if (hi - lo < 4) continue; g.a = lo; g.b = hi; rota[i] = { k: 'phone', stops: [] }; return true; } return false; };
  /** Would that be five in a heap? */
  const heap = (moved: Map<number, Spot>): boolean => { const at = guards.map((g, i): Spot => moved.get(i) ?? g); return at.some((a) => at.filter((b) => Math.abs(b.y - a.y) < 1 && Math.abs(b.x - a.x) < 2.5).length > 4); };
  /** In a chair. `half`: how much room it takes up, with whatever he's looking at. */
  const sit = (k: 'telly' | 'nap', half: number): boolean => { for (const i of men()) { const g = guards[i], b = home(g)!, x = b.open || held(b) || b.x1 - b.x0 < half * 2 + 0.6 ? null : space(b, half); if (x === null) continue; const f = r.yes(0.5) ? 1 : -1, s = k === 'telly' ? near(x - f * 0.9) : x, [lo, hi] = own(s, clamp(s - 2.4, b.x0, b.x1 - 1.5), clamp(s + 2.4, b.x0 + 1.5, b.x1), b.y); if (hi - lo < 1.45 || s < lo - 0.1 || s > hi + 0.1 || heap(new Map([[i, { x: s, y: b.y }]]))) continue; Object.assign(g, { x: s, f, a: lo, b: hi }); rota[i] = { k, stops: [stop(s, b.y, f)] }; return true; } return false; };
  const pair = (max: number): [number, number, number] | null => { const m = men(); for (const i of m) { const q = m.filter((j) => j !== i).map((j) => ({ j, d: trek(l, guards[i], guards[j]) })).filter((o) => o.d > 2.5 && o.d < max).sort((a, b) => a.d - b.d)[0]; if (q) return [i, q.j, q.d]; } return null; };
  const look = (i: number, j: number): Stop[] => [stop(guards[j].x, guards[j].y), ...tour(guards[i], 34, 1), stop(guards[i].x, guards[i].y)];
  const join = (m: Meet, stops: Stop[][]) => { m.men.forEach((i, n) => { rota[i] = { k: m.k, stops: stops[n], set: meets.length }; }); meets.push(m); return true; };
  const chat = (): boolean => { const p = pair(18); if (!p) return false; const [i, j, d] = p, b = home(guards[i])!, x = clamp(guards[j].y === b.y ? (guards[j].x > guards[i].x ? b.x1 - 1.2 : b.x0 + 1.2) : (b.x0 + b.x1) / 2, b.x0 + 0.6, b.x1 - 0.6), s = guards[i].x < x ? -1 : 1; if (!far({ x, y: b.y })) return false; return join({ k: 'chat', men: [i, j], x: near(x), y: b.y, at: [stop(x + s * 0.6, b.y, -s), stop(x - s * 0.6, b.y, s)], first: near(r.in(5, 14)), every: near(r.in(13, 17)), wait: near(d / 1.3 + 8) }, [look(i, j), look(j, i)]); };
  const tea = (): boolean => { const p = pair(20); if (!p) return false; const [i, j, d] = p, b = home(guards[i])!, c = home(guards[j])!; if (b === c) return false; const k = space(b, 0.6), x = clamp(guards[i].y === c.y ? (guards[i].x > guards[j].x ? c.x1 - 1.4 : c.x0 + 1.4) : (c.x0 + c.x1) / 2, c.x0 + 0.6, c.x1 - 0.6), s = guards[j].x < x ? -1 : 1; if (k === null || !far({ x, y: c.y })) return false; return join({ k: 'tea', men: [i, j], x: k, y: b.y, at: [stop(x - s * 0.55, c.y, s), stop(x + s * 0.55, c.y, -s)], first: near(r.in(4, 10)), every: near(r.in(14, 18)), wait: near(d / 1.3 + 14) }, [look(i, j), look(j, i)]); };
  const door = (): boolean => { const t = l.goal?.k === 'steal' || l.goal?.k === 'bomb' ? l.items?.[0] : l.goal?.k === 'boss' && l.goal.boss !== undefined ? guards[l.goal.boss] : undefined, b = t && bits.find((o) => Math.abs(o.y - t.y) < 0.2 && t.x > o.x0 - 0.9 && t.x < o.x1 + 0.9); if (!t || !b || !far(t, 12)) return false; const m = men().map((i) => ({ i, d: trek(l, guards[i], t) })).filter((o) => o.d < 24).sort((p, q) => p.d - q.d).slice(0, 2); if (m.length < 2) return false; const s = t.x - b.x0 > b.x1 - t.x ? -1 : 1, x = clamp(t.x + s * (l.goal!.k === 'boss' ? 2.2 : 1), b.x0, b.x1); return join({ k: 'door', men: [m[0].i, m[1].i], x: near(x), y: b.y, at: [stop(x, b.y, s), stop(x, b.y, s)], first: near(r.in(8, 14)), every: near(r.in(17, 22)), wait: near(m[1].d / 1.3 + 9) }, [look(m[0].i, m[1].i), look(m[1].i, m[0].i)]); };
  const cards = (): boolean => {
    const m = men(), most = m.length > 5 && r.yes(0.4) ? 4 : m.length > 3 ? 3 : 2, l2 = bits.filter((b) => !b.open && b.x1 - b.x0 > 3.6 && !held(b)).map((b) => ({ b, x: space(b, 1.5) })).filter((o): o is { b: Bit; x: number } => o.x !== null).filter((o) => { const [lo, hi] = own(o.x, o.b.x0, o.b.x1, o.b.y); return lo < o.x - 1 && hi > o.x + 1; }).map((o) => ({ ...o, by: m.map((i) => ({ i, d: trek(l, guards[i], { x: o.x, y: o.b.y }) })).filter((q) => q.d < 20).sort((p, q) => p.d - q.d).slice(0, most) })).filter((o) => o.by.length >= 2 && !heap(new Map(o.by.map(({ i }, k) => [i, { x: o.x + SEATS[k][0], y: o.b.y }])))).sort((p, q) => q.by.length - p.by.length || p.by.reduce((a, o) => a + o.d, 0) - q.by.reduce((a, o) => a + o.d, 0)); if (!l2.length) return false;
    const o = l2[Math.floor(r() * Math.min(2, l2.length))], at = SEATS.slice(0, o.by.length).map(([dx, f]) => stop(o.x + dx, o.b.y, f)), was = o.by.map(({ i }) => ({ x: guards[i].x, y: guards[i].y })), [lo, hi] = own(o.x, o.b.x0, o.b.x1, o.b.y);
    o.by.forEach(({ i }, k) => Object.assign(guards[i], { x: at[k].x, y: o.b.y, f: at[k].f, a: lo, b: hi }));
    const stops = o.by.map((_, k) => { const t = was[k], d = trek(l, at[k], t); return [...(d > 2.5 ? [stop(t.x, t.y)] : []), ...tour(d > 2.5 ? t : at[k], 20, 1)]; }); return join({ k: 'cards', men: o.by.map((q) => q.i), x: o.x, y: o.b.y, at, first: near(r.in(5, 9)), every: near(r.in(8, 11)), wait: near(Math.max(...stops.map((s, k) => lap(l, [at[k], ...s]))) / 1.3 + 12) }, stops);
  };
  const m = men().length, most = Math.round(m * 0.9), used = () => rota.filter(Boolean).length; if (m >= 3) rounds(); if (l.out?.sea !== undefined && !l.out.zoo) { fish(); if (m > 5 && r.yes(0.5)) fish(); } if (l.out?.zoo) { feed(); if (m > 6) feed(); } if (l.out?.blimp) sick();
  const todo = [smoke, chat, door, cards, phone, () => sit('telly', 1.9), () => sit('nap', 0.8), tea, m > 5 ? rounds : smoke].map((q, i) => ({ q, k: r() * (i < 3 ? 0.65 : 1) })).sort((a, b) => a.k - b.k).map((o) => o.q); for (const q of [...todo, phone, rounds, chat]) { if (used() >= most) break; q(); }
  return used() || n < 0 ? { ...l, guards, rota, ...(meets.length ? { meets } : {}) } : l;
}
