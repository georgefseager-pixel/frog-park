import { chief, foe, rouse } from './foe';
import type { FoeId } from './foes';
import { H, SLAB, WALL, walled, type GuardDef, type Level, type Solid, type Spot } from './level';
import { clear, down, DT, free, fx, hurt, knockOut, launch, letGo, noise, reach, roomAt, say, toAir, upright, type Cmd, type Guard, type World } from './sim';
import { tempo } from './ease';
import { T } from './tuning';
import { burst, things, whole } from './wreck';
/** Whose place it is, and what's wrong with it. What's been put where; the rules are further down. */
export interface Lair {
  /** The big clock: where the pendulum hangs from, and how long it is. */ clock?: { x: number; y: number; len: number; wide: number }; /** Bear traps. */ traps?: Spot[]; copier?: Spot; /** Laughing gas, on a string. */ balloons?: Spot[]; /** What the searchlight's fixed to. */ lamp?: Spot; /** Who goes about with whom. */ pairs?: [number, number][];
}
interface R { (): number; in(a: number, b: number): number; of<X>(l: readonly X[]): X; yes(p: number): boolean }
const near = (v: number) => Math.round(v * 10) / 10, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Room to put something down: not on the stairs, or in a doorway. */
const spare = (l: Level, x: number, y: number, m: number) => !l.stairs.some((s) => (Math.abs(s.y0 - y) < 0.1 || Math.abs(s.y1 - y) < 0.1) && x > Math.min(s.x0, s.x1) - m && x < Math.max(s.x0, s.x1) + m) && !l.doors.some((d) => Math.abs(d.y - y) < 0.1 && Math.abs(d.x - x) < m);
/** Some places on the floor, indoors, this far apart. */
function spots(l: Level, r: R, n: number, gap: number, edge: number, ok: (q: Spot) => boolean = () => true): Spot[] {
  const f = l.spans.filter((s) => s.x1 - s.x0 > edge * 2 + 0.6), out: Spot[] = []; for (let t = 0; t < 160 && out.length < n && f.length; t++) { const s = r.of(f), q = { x: near(r.in(s.x0 + edge, s.x1 - edge)), y: s.y }, i = roomAt(l, q.x, q.y - 0.8); if (i < 0 || !spare(l, q.x, q.y, 0.9) || !ok(q) || out.some((o) => Math.abs(o.y - q.y) < 1 && Math.abs(o.x - q.x) < gap)) continue; out.push(q); } return out;
}
/** Everything about his place that isn't like anybody else's. Says no if it won't fit in here. */
export function dress(l: Level, v: FoeId, r: R): boolean {
  const L: Lair = (l.lair = {}), boss = l.guards[l.goal!.boss ?? -1]; if (!boss) return false;
  if (v === 'twins') { // nobody at the Proctors' goes anywhere on his own
    const pool = l.guards.map((g, i) => ({ g, i })).filter(({ g, i }) => i !== l.goal!.boss && i !== l.goal!.two && g.kind !== 'taker' && g.kind !== 'snipe'); L.pairs = []; while (pool.length > 1) { const a = pool.shift()!, far = (q: { g: GuardDef }) => Math.abs(q.g.y - a.g.y) * 4 + Math.abs(q.g.x - a.g.x), b = pool.splice(pool.indexOf(pool.slice().sort((p, q) => far(p) - far(q))[0]), 1)[0]; L.pairs.push([a.i, b.i]); const s = l.spans.find((o) => Math.abs(o.y - a.g.y) < 0.2 && a.g.x > o.x0 - 0.3 && a.g.x < o.x1 + 0.3)!, A = Math.max(a.g.a, s.x0 + 0.4), B = Math.min(a.g.b, s.x1 - 0.4), wide = Math.min(1.1, (s.x1 - s.x0) / 3), d = B + wide < s.x1 - 0.3 ? wide : -wide; Object.assign(b.g, { x: near(clamp(a.g.x + d, s.x0 + 0.4, s.x1 - 0.4)), y: a.g.y, a: near(clamp(A + d, s.x0 + 0.4, s.x1 - 0.4)), b: near(clamp(B + d, s.x0 + 0.4, s.x1 - 0.4)), f: a.g.f, wait: a.g.wait }); }
    L.pairs.push([l.goal!.boss!, l.goal!.two!]); return L.pairs.length > 2;
  }
  if (v === 'major') { L.traps = spots(l, r, 9, 3.6, 0.8, (q) => Math.hypot(q.x - boss.x, q.y - boss.y) > 1.6); return L.traps.length > 4; }
  if (v === 'surgeon') { // the ones already lying down
    const l2 = spots(l, r, 3, 3.4, 1.5, (q) => !l.guards.some((g) => Math.abs(g.x - q.x) < 1.2 && Math.abs(g.y - q.y) < 0.5)); if (l2.length < 3) return false; const wide = 1.35;
    l.props = l.props.filter((p) => p.k === 'chandelier' || !l2.some((q) => Math.abs(p.y - q.y) < 0.2 && Math.abs(p.x - q.x) < wide + 0.9)); l2.forEach((q, i) => l.guards.push({ kind: i % 2 ? 'gun' : 'thug', ...beat(l, q), f: i % 2 ? 1 : -1, wait: 2.5, off: 'bed' })); return true;
  }
  if (v === 'overtime') {
    const room = l.rooms.filter((q) => q.y1 - q.y0 > 5 && q.x1 - q.x0 > 7.4 && !l.spans.some((s) => s.y < q.y1 - 1 && s.y > q.y0 && s.x0 < q.x1 - 2.2 && s.x1 > q.x0 + 2.2 && s.x1 - s.x0 > (q.x1 - q.x0) * 0.6)).sort((a, b) => b.y1 - b.y0 - (a.y1 - a.y0))[0]; if (!room) return false;
    const len = near(room.y1 - room.y0 - 0.75); let best: { x: number; wide: number } | null = null; for (let x = room.x0 + 3; x <= room.x1 - 3; x += 0.4) { // as wide a swing as there's room for, clear of the galleries and the stairs
      let wide = Math.min(x - room.x0 - 0.7, room.x1 - x - 0.7, len * 0.62); for (const s of l.solids) if (s.y0 > room.y0 + 0.4 && s.y1 < room.y1 - 0.2 && s.x1 > x - wide && s.x0 < x + wide) for (let t = -1; t <= 1; t += 0.1) { const a = Math.asin((wide / len) * Math.abs(t)), bx = x + Math.sign(t) * Math.sin(a) * len, by = room.y0 + Math.cos(a) * len; if (bx > s.x0 - 0.7 && bx < s.x1 + 0.7 && by > s.y0 - 0.7 && by < s.y1 + 0.7) wide = Math.min(wide, Math.abs(bx - x) - 0.1); }
      if (wide > 2 && (!best || wide > best.wide + 0.2)) best = { x: near(x), wide: near(wide) };
    } if (!best) return false; L.clock = { x: best.x, y: near(room.y0), len, wide: best.wide }; const [a, b] = [best.x - best.wide - 0.6, best.x + best.wide + 0.6];
    for (const g of l.guards) if (Math.abs(g.y - room.y1) < 0.3 && g.b > a && g.a < b) { const left = a - g.a, right = g.b - b; if (Math.max(left, right) < 1.6) { const s = l.spans.find((q) => Math.abs(q.y - g.y) < 0.2 && g.x > q.x0 - 0.3 && g.x < q.x1 + 0.3); if (!s) return false; const p = a - s.x0 - 0.5, q = s.x1 - 0.5 - b; if (Math.max(p, q) < 1.6) return false; if (p > q) { g.a = near(s.x0 + 0.5); g.b = near(a); } else { g.a = near(b); g.b = near(s.x1 - 0.5); } } else if (left > right) g.b = near(a); else g.a = near(b); g.x = near(clamp(g.x, g.a, g.b)); }
    l.props = l.props.filter((p) => Math.abs(p.y - room.y1) > 0.2 || p.x < a - 0.4 || p.x > b + 0.4); return true;
  }
  if (v === 'everyman') { const q = spots(l, r, 1, 1, 1.6, (o) => Math.abs(o.y - boss.y) > 2 || Math.abs(o.x - boss.x) > 7)[0]; if (!q) return false; L.copier = q; l.props = l.props.filter((p) => Math.abs(p.y - q.y) > 0.2 || Math.abs(p.x - q.x) > 1.7); l.props.push({ k: 'copier', ...q }); for (let i = 0; i < 4; i++) l.guards.push({ kind: 'gun', ...beat(l, q), f: i % 2 ? 1 : -1, wait: 2 + i * 0.4, fake: true, off: 'copy' }); return true; }
  if (v === 'hush') { glaze(l); return true; }
  if (v === 'clown') { const f = l.spans.filter((s) => s.x1 - s.x0 > 3 && Math.abs(s.x0 - l.start.x) > 5), out: Spot[] = []; for (let t = 0; t < 120 && out.length < 8 && f.length; t++) { const s = r.of(f), q = { x: near(r.in(s.x0 + 0.8, s.x1 - 0.8)), y: near(s.y - r.in(1.9, 2.4)) }; if (Math.hypot(q.x - l.start.x, q.y - l.start.y) < 6 || l.solids.some((o) => q.x > o.x0 - 0.45 && q.x < o.x1 + 0.45 && q.y > o.y0 - 0.45 && q.y < o.y1 + 0.45) || !spare(l, q.x, s.y, 0.5) || out.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 4)) continue; out.push(q); } L.balloons = out; return out.length > 4; }
  if (v === 'whaler') { const s = l.spans.filter((q) => q.x1 - q.x0 > 2 && q.y < -2.5).sort((a, b) => a.y - b.y || b.x1 - b.x0 - a.x1 + a.x0)[0]; if (!s) return false; L.lamp = { x: near((s.x0 + s.x1) / 2), y: near(s.y - 2.3) }; return !l.solids.some((q) => L.lamp!.x > q.x0 - 0.3 && L.lamp!.x < q.x1 + 0.3 && L.lamp!.y > q.y0 - 0.3 && L.lamp!.y < q.y1 + 0.3); }
  return true;
}
/** Where he'll walk once he's up. */
const beat = (l: Level, q: Spot): Pick<GuardDef, 'x' | 'y' | 'a' | 'b'> => { const s = l.spans.find((o) => Math.abs(o.y - q.y) < 0.2 && q.x > o.x0 - 0.3 && q.x < o.x1 + 0.3)!; return { x: q.x, y: q.y, a: near(Math.max(s.x0 + 0.4, q.x - 4)), b: near(Math.min(s.x1 - 0.4, q.x + 4)) }; };
/** Hush likes to see everybody: every wall between two rooms becomes a window, and the doors come off. */
function glaze(l: Level) {
  const inn = (x: number, y: number) => l.rooms.some((q) => walled(q) && x > q.x0 - 0.05 && x < q.x1 + 0.05 && y > q.y0 && y < q.y1), keep: Solid[] = []; for (const s of l.solids) { const y = s.y1 - 0.6; if (s.k !== 'wall' || s.x1 - s.x0 > WALL + 0.05 || Math.abs(s.y1 - s.y0 - (H - SLAB)) > 0.05 || !inn(s.x0 - 0.6, y) || !inn(s.x1 + 0.6, y)) { keep.push(s); continue; } keep.push({ ...s, y1: s.y1 - 2.65 }, { ...s, y0: s.y1 - 0.12 }); l.panes.push({ x0: s.x0 + 0.1, y0: s.y1 - 2.65, x1: s.x0 + 0.2, y1: s.y1 - 0.12, flat: false }); }
  l.solids = keep; l.doors = l.doors.filter((d) => !(inn(d.x - 0.7, d.y - 1) && inn(d.x + 0.7, d.y - 1)));
}
/** The other way round. */
export const mirrored = (L: Lair, W: number): Lair => { const P = <X extends { x: number }>(q: X): X => ({ ...q, x: W - q.x }); return { ...L, ...(L.clock ? { clock: P(L.clock) } : {}), ...(L.traps ? { traps: L.traps.map(P) } : {}), ...(L.copier ? { copier: P(L.copier) } : {}), ...(L.balloons ? { balloons: L.balloons.map(P) } : {}), ...(L.lamp ? { lamp: P(L.lamp) } : {}) }; };

// ---------------------------------------------------------------- the house rules
export interface Bomb { x: number; y: number; vx: number; vy: number; t: number; /** You kicked it. */ mine: boolean }
/** A harpoon: taking aim, on its way out, or on its way back with something on it. */
export interface Line { ph: 'aim' | 'out' | 'reel'; t: number; x: number; y: number; ux: number; uy: number; /** Who's on the end of it: nobody, one of his own, or -2 for you. */ on: number }
export const ROUND = 4.6, CHIME = 30, RING = 4, SWAPS = 15, WARN = 1.4, COPY = 18, CORD = 19, SQUEAL = 1.2, SWING = 14, FUSE = 2.6;
/** Is the big clock striking? You could drop a piano. */
export const striking = (w: World) => foe(w) === 'overtime' && !!w.lv.lair?.clock && w.v.clock > CHIME && w.v.clock % CHIME < RING;
/** Where the pendulum's got to. */
export function bob(w: World, at = w.v.clock): { x: number; y: number; vx: number } | null { const c = w.lv.lair?.clock; if (!c) return null; const A = Math.asin(Math.min(0.95, c.wide / c.len)), p = (at / ROUND) * Math.PI * 2, a = A * Math.sin(p); return { x: c.x + Math.sin(a) * c.len, y: c.y + Math.cos(a) * c.len, vx: A * Math.cos(p) * c.len * ((Math.PI * 2) / ROUND) }; }
/** Where the searchlight's pointing, along the ground. */
export const shone = (w: World) => { const B = w.lv.building, m = (B.x0 + B.x1) / 2, a = (B.x1 - B.x0) / 2 + 3; return w.v.lit > 0 ? w.v.spot : m + Math.sin(w.v.clock * 0.33) * a; };
/** In bed, and nothing to do with this yet. */
export const abed = (w: World, g: Guard) => w.v.beds.includes(g.id);
/** Still under the covers, as it were. */
export const tucked = (w: World, g: Guard) => abed(w, g) && g.st === 'ko' && !g.tied && w.hero.g !== g.id && g.gone <= 0;
/** What's different about some of them before you've even arrived. */
export function settleIn(w: World) { w.lv.guards.forEach((d, i) => { const g = w.guards[i]; if (d.off === 'bed') { g.st = 'ko'; g.found = true; w.v.beds = [...w.v.beds, i]; } if (d.off === 'copy') { g.st = 'away'; g.x = g.px = -900; g.y = g.py = 900; } }); }
const HANDS = new Set(['item', 'tie', 'finish', 'switch', 'hostage', 'door', 'guard', 'mend']);
/** Your foot's in a trap, or there's a harpoon in your cape. */
export function stuckIn(w: World, c: Cmd): Cmd {
  const V = w.v, h = w.hero; if (V.held > 0) { h.vx = 0; if (h.st === 'air' || h.st === 'climb' || h.st === 'zip') { V.held = 0; return c; } return { mx: 0, my: 0, use: c.use && HANDS.has(c.use[0]) ? c.use : undefined, hit: c.hit, pick: c.pick, cast: c.cast, shoot: c.shoot }; }
  if (V.line?.ph === 'reel' && V.line.on === -2 && c.leap) { V.line = null; h.coyote = 0.2; fx(w, 'cutloose', h.x, h.y - 0.9); } return c;
}
/** Anybody it's fair for the furniture to hit. */
const hits = (g: Guard) => upright(g) && !g.risen && g.gone <= 0 && g.nook === -1;
const fell = (w: World, g: Guard, vx: number, vy: number, mine = false) => { offFeet(w, g); knockOut(w, g, false, mine); if (down(g)) launch(g, vx, vy); };
const offFeet = (w: World, g: Guard) => { if (w.hero.g === g.id) letGo(w); };
/** Thrown, but not hurt. */
function toss(w: World, vx: number, vy: number) { const h = w.hero; if (h.g >= 0) letGo(w); if (h.st === 'dead' || h.st === 'bound') return; h.stair = -1; h.pipe = -1; if (h.st === 'ground') h.y -= 0.002; toAir(h); h.vx = vx; h.vy = vy; h.leapt = false; h.inv = Math.max(h.inv, 0.5); }
/** Is he somewhere it can get at you? */
const about = (w: World) => { const h = w.hero; return h.st !== 'dead' && h.phase <= 0 && h.nook < 0 && !w.over; };
/** Every tick. Whatever's wrong with the place carries on being wrong with it. */
export function house(w: World) {
  const v = foe(w); if (!v || w.over) return; const V = w.v, G = chief(w), h = w.hero, dt = h.stop > 0 ? 0 : h.haste > 0 || h.dread > 0 ? DT / 6 : DT, was = V.clock; if (!G || !dt) return; const inside = !!w.entered, up = upright(G) && G.st !== 'stun';
  if (inside || v === 'overtime' || v === 'whaler') V.clock += dt; const every = (n: number, lead = 0) => Math.floor((V.clock + lead) / n) > Math.floor((was + lead) / n);
  if (v === 'major') traps(w, dt); if (v === 'overtime') pendulum(w); if (v === 'twins') mates(w, dt); if (v === 'surgeon' && up) wards(w); if (v === 'clown') { juggle(w, G, dt); gas(w, dt); } if (v === 'whaler') { harpoon(w, G, dt); if (up) sweep(w, dt); }
  if (v === 'switch') swaps(w, G, up, dt, every(SWAPS));
  if (v === 'everyman' && up && every(COPY)) { const q = w.lv.lair?.copier, i = w.lv.guards.findIndex((d, k) => d.off === 'copy' && w.guards[k].st === 'away' && !V.used.includes(k)); if (q && i >= 0 && humming(w)) { const g = w.guards[i], d = w.lv.guards[i]; V.used = [...V.used, i]; rouse(w, g); Object.assign(g, { st: 'calm', x: q.x, px: q.x, y: q.y, py: q.y, top: q.y, a: d.a, b: d.b, homeY: q.y, wary: 0, aware: 0, waitT: 0.8, stair: -1, lx: 0, ly: 0 }); fx(w, 'copied', q.x, q.y - 0.9, 0, g.id); noise(w, q.x, q.y, 5, 'copier', 999); } }
  if (v === 'inspector' && up) { const f = w.lv.out?.rail?.f ?? 1; if (every(CORD, SQUEAL)) { V.warn = SQUEAL; fx(w, 'squeal', h.x, h.y - 1, f); say(w, G, ['Tickets, please.', 'Hold tight.', 'Mind the gap.'][V.n++ % 3]); G.vx = 0; } if (V.warn > 0 && (V.warn -= dt) <= 0) brake(w, G, f); }
  if (v === 'foreman' && up && every(SWING, 0)) wreckers(w, G);
}
/** Is the photocopier in one piece, with the electric on? */
export function humming(w: World) { const q = w.lv.lair?.copier; if (!q) return false; const i = roomAt(w.lv, q.x, q.y - 0.8), o = things(w.lv).find((t) => t.k === 'copier' && Math.abs(t.x - q.x) < 0.1 && Math.abs(t.y - q.y) < 0.2); return !!o && whole(w, o) && !(i >= 0 && w.blown[i] > 0); }
/** They're his traps, and his men know where they are. Knowing doesn't help when you're thrown into one. */
function traps(w: World, dt: number) {
  const V = w.v, h = w.hero, l = w.lv.lair?.traps ?? []; if (V.held > 0 && (V.held -= dt) <= 0) fx(w, 'untrapped', h.x, h.y - 0.2);
  l.forEach((q, i) => { if (V.used.includes(i)) return; const shut = () => { V.used = [...V.used, i]; fx(w, 'sprung', q.x, q.y - 0.1); noise(w, q.x, q.y, 11, 'clang', 999); };
    if (about(w) && h.st === 'ground' && h.g < 0 && Math.abs(h.x - q.x) < 0.3 && Math.abs(h.y - q.y) < 0.2 && h.tiny <= 0 && !h.box && h.mount < 0 && h.seat < 0 && h.crawl <= 0) { shut(); if (h.field <= 0 && h.giant <= 0) { V.held = 1.3; h.x = h.px = q.x; h.vx = 0; h.roll = h.rush = 0; } const G = chief(w)!; if (upright(G)) say(w, G, ['Got something.', 'Hold still.', 'Ah.'][V.used.length % 3]); return; }
    for (const g of w.guards) if (Math.abs(g.x - q.x) < 0.5 && Math.abs(g.y - q.y) < 0.35 && ((hits(g) && g.stair < 0 && (g.st === 'stun' || g.mind > 0)) || (g.st === 'ko' && g.flung > 0))) { shut(); if (hits(g)) { offFeet(w, g); knockOut(w, g, false); } break; } });
}
function pendulum(w: World) {
  const c = w.lv.lair?.clock, q = bob(w), h = w.hero, V = w.v; if (!c || !q) return; if (V.clock > CHIME && V.clock % CHIME < DT * 1.01) fx(w, 'chime', c.x, c.y + 1); else if (striking(w) && V.clock % 1 < DT) fx(w, 'chime', c.x, c.y + 1, 1);
  if (Math.abs(q.vx) < 1.6) return; const d = Math.sign(q.vx); if (about(w) && h.inv <= 0 && !['bound', 'climb', 'zip'].includes(h.st) && Math.hypot(h.x - q.x, h.y - h.h / 2 - q.y) < 0.95) { fx(w, 'pounce', h.x, h.y - 0.9, 9); noise(w, h.x, h.y, 9, 'thud'); toss(w, d * 9, -4.5); }
  for (const g of w.guards) if (hits(g) && g.stair < 0 && Math.hypot(g.x - q.x, g.y - 0.9 - q.y) < 0.95) { fx(w, 'pounce', g.x, g.y - 1, 9, g.id); fell(w, g, d * 11, -4.5, g.st !== 'calm'); }
}
/** Everybody at the Proctors' has a partner, and nobody leaves his on the floor. */
export const mate = (w: World, g: Guard): Guard | undefined => { const p = w.lv.lair?.pairs?.find((q) => q[0] === g.id || q[1] === g.id); return p && w.guards[p[0] === g.id ? p[1] : p[0]]; };
/** The two of them dress the same. */
export const mated = (w: World, g: Guard) => { const o = mate(w, g); return o ? Math.min(o.id, g.id) : g.id; };
function mates(w: World, dt: number) {
  const V = w.v, h = w.hero; for (const g of w.guards) { if (g.st !== 'ko' || g.tied || g.gone > 0 || h.g === g.id) { if (V.up[g.id]) V.up[g.id] = 0; continue; } const o = mate(w, g); if (!o || !upright(o) || o.st === 'stun' || o.st === 'fight' || o.st === 'yield' || o.mind > 0 || o.risen) continue;
    const by = o.stair < 0 && Math.abs(o.y - g.y) < 0.6 && Math.abs(o.x - g.x) < 1.3, t = (V.up[g.id] ?? 0) + (by || (V.up[g.id] ?? 0) < 3 ? dt : 0); V.up[g.id] = t; if (t < 3 && !by) continue; // he's a while noticing
    if (by) { o.vx = 0; o.f = Math.sign(g.x - o.x) || o.f; o.st = 'search'; o.job = 'none'; o.tx = o.x; o.ty = o.y; o.t = 0; o.delay = 0.2; if (t >= 4.6) { V.up[g.id] = 0; rouse(w, g); Object.assign(g, { st: 'search', t: 0, tx: g.x, ty: g.y, delay: 1 }); fx(w, 'rise', g.x, g.y - 1, 0, g.id); say(w, g, ['Cheers.', 'I was fine.', 'Took your time.'][g.id % 3]); } continue; }
    if (o.stair < 0 && (o.st === 'calm' || o.st === 'curious' || (o.st === 'search' && (Math.abs(o.tx - g.x) > 0.5 || Math.abs(o.ty - g.y) > 0.5) && o.t > 1))) { const first = o.st === 'calm'; Object.assign(o, { st: 'search', job: 'none', t: 0, urge: 1, delay: 0, wary: 1, tx: g.x, ty: g.y }); if (first) say(w, o, ['Where\u2019s my other half?', 'You\u2019ve gone quiet.', 'Coming.'][o.id % 3]); } }
}
/** One in, one out. */
function wards(w: World) {
  const V = w.v, n = w.guards.filter((g) => !abed(w, g) && !g.cop && !g.boss && down(g)).length; if (n > V.seen) { const l = w.guards.filter((g) => abed(w, g) && g.st === 'ko' && !g.tied && g.gone <= 0 && w.hero.g !== g.id), G = chief(w)!, g = l.sort((a, b) => Math.hypot(a.x - G.x, a.y - G.y) - Math.hypot(b.x - G.x, b.y - G.y))[0]; if (g) { V.beds = V.beds.filter((i) => i !== g.id); rouse(w, g); Object.assign(g, { st: 'search', t: 0, tx: g.x, ty: g.y, delay: 1.4 }); fx(w, 'rise', g.x, g.y - 1, 0, g.id); say(w, g, ['Is it my turn?', 'Discharged? Lovely.', 'I feel great.'][g.id % 3]); } } V.seen = n;
  const gone = V.beds.filter((i) => { const g = w.guards[i]; return g.st !== 'ko' || Math.abs(g.x - w.lv.guards[i].x) > 0.6 || Math.abs(g.y - w.lv.guards[i].y) > 0.6; }); if (gone.length) V.beds = V.beds.filter((i) => !gone.includes(i));
}
/** Juggling. */
function juggle(w: World, G: Guard, dt: number) {
  const V = w.v, h = w.hero; if (upright(G)) { if (G.aimT > 0) G.aimT = 0; G.cd = Math.max(G.cd, 0.4); } V.cool -= dt; const d = Math.hypot(h.x - G.x, h.y - G.y);
  if (G.st === 'fight' && G.seen && G.stair < 0 && V.cool <= 0 && d > 2.8 && d < 15) { const s = Math.sign(h.x - G.x) || G.f; V.cool = 2.3; G.f = s; V.bombs = [...V.bombs, { x: G.x + s * 0.4, y: G.y - 1.5, vx: s * clamp(d * 1.05, 3, 9.5), vy: -4.6 + clamp((h.y - G.y) * 0.8, -5, 1), t: FUSE, mine: false }]; fx(w, 'juggle', G.x, G.y - 1.5, s, G.id); if (V.n++ % 3 === 0) say(w, G, ['Catch!', 'And this one.', 'Don\u2019t drop it.'][(V.n / 3 | 0) % 3]); }
  if (!V.bombs.length) return; const boom: Bomb[] = [];
  V.bombs = V.bombs.map((b) => { const q = { ...b, t: b.t - dt }; q.vy = Math.min(16, q.vy + 20 * dt); let x = q.x + q.vx * dt; if (!free(w, x, q.y, 0.3)) { q.vx *= -0.65; x = q.x; if (Math.abs(q.vx) > 2) fx(w, 'boing', q.x, q.y, 0.4); } let y = q.y + q.vy * dt; if (!free(w, x, y, 0.3)) { if (q.vy > 2) fx(w, 'boing', x, y, 0.5); q.vy = q.vy > 1.4 ? -q.vy * 0.56 : 0; q.vx *= q.vy ? 0.93 : 1 - 0.7 * dt; y = q.y; } q.x = x; q.y = y;
    if (about(w) && FUSE - q.t > 0.25 && !['dead', 'bound'].includes(h.st) && Math.abs(h.x - q.x) < 0.65 && q.y > h.y - h.h - 0.2 && q.y < h.y + 0.35 && Math.abs(h.vx) > 1.4 && (Math.sign(h.vx) !== Math.sign(q.vx) || Math.abs(q.vx) < Math.abs(h.vx))) { q.vx = Math.sign(h.vx) * Math.max(11, Math.abs(h.vx) * 1.3); q.vy = -3.4; q.mine = true; fx(w, 'kick', q.x, q.y, Math.sign(h.vx)); }
    const met = q.mine && Math.abs(q.vx) > 5 && w.guards.some((g) => hits(g) && Math.abs(g.x - q.x) < 0.5 && q.y > g.y - 1.9 && q.y < g.y + 0.1); if (q.t <= 0 || met) boom.push(q); return q; }).filter((b) => !boom.includes(b) && b.y < w.lv.bounds.y1 + 2);
  for (const b of boom) blast(w, b.x, b.y - 0.15, b.mine);
}
function blast(w: World, x: number, y: number, mine: boolean) {
  const R = 2.3, h = w.hero; fx(w, 'boom', x, y, R); burst(w, x, y, R, mine); noise(w, x, y, 16, 'blast', mine ? -1 : 999); for (const g of w.guards) if (hits(g) && Math.hypot(g.x - x, g.y - 0.9 - y) < R && clear(w, x, y - 0.2, g.x, g.y - 0.9)) fell(w, g, (Math.sign(g.x - x) || 1) * 9, -5, mine);
  if (about(w) && Math.hypot(h.x - x, h.y - 0.8 - y) < R - 0.4 && clear(w, x, y - 0.2, h.x, h.y - 0.7)) { const d = Math.sign(h.x - x) || 1; hurt(w, d); if ((h.st as string) !== 'dead') toss(w, d * 8, -5); } (w.lv.lair?.balloons ?? []).forEach((q, i) => { if (Math.hypot(q.x - x, q.y - y) < R + 0.4) popped(w, i); });
}
const CLOUD = 2.5;
function popped(w: World, i: number) { const V = w.v; if (V.used.includes(i)) return; const q = w.lv.lair!.balloons![i]; V.used = [...V.used, i]; V.gas = [...V.gas, { x: q.x, y: q.y + 0.6, t: 5 }]; fx(w, 'pop', q.x, q.y); noise(w, q.x, q.y, 7, 'pop'); }
/** Nobody can hit anybody while they're laughing. That goes for you, only you make a noise as well. */
function gas(w: World, dt: number) {
  const V = w.v, h = w.hero, G = chief(w); (w.lv.lair?.balloons ?? []).forEach((q, i) => { if (V.used.includes(i)) return; const near2 = (o: { x: number; y: number }) => Math.abs(o.x - q.x) < 0.6 && Math.abs(o.y - 1 - q.y) < 1.2; if ((about(w) && Math.hypot(h.vx, h.vy) > 4.5 && near2(h)) || w.guards.some((g) => g.flung > 0 && near2(g)) || w.ev.some((e) => e.k === 'shot' && Math.abs((e.x2 - e.x) * (e.y - q.y) - (e.x - q.x) * (e.y2 - e.y)) / (Math.hypot(e.x2 - e.x, e.y2 - e.y) || 1) < 0.35 && (q.x - e.x) * (q.x - e.x2) <= 0)) popped(w, i); });
  if (!V.gas.length) return; V.gas = V.gas.map((q) => ({ ...q, t: q.t - dt })).filter((q) => q.t > 0); for (const q of V.gas) { for (const g of w.guards) if (hits(g) && g !== G && g.stair < 0 && g.st !== 'stun' && Math.hypot(g.x - q.x, g.y - 1 - q.y) < CLOUD && clear(w, q.x, q.y, g.x, g.y - 1.2)) { g.st = 'stun'; g.t = 2.6; g.aimT = 0; g.job = 'none'; g.stoop = 0; g.was.keen = false; say(w, g, ['Hahaha', 'Stop it', 'It\u2019s not even funny'][g.id % 3]); fx(w, 'giggle', g.x, g.y - 1.6, 0, g.id); } }
  if (about(w) && w.tick % 40 === 0 && V.gas.some((q) => Math.hypot(h.x - q.x, h.y - 1 - q.y) < CLOUD)) { fx(w, 'giggle', h.x, h.y - 1.5); noise(w, h.x, h.y, 7, 'laugh'); }
}
/** It goes in a straight line, and it doesn't mind who it comes back with. */
function harpoon(w: World, G: Guard, dt: number) {
  const V = w.v, h = w.hero; if (upright(G)) { if (G.aimT > 0) G.aimT = 0; G.cd = Math.max(G.cd, 0.4); } V.cool -= dt; const q = V.line, X = G.x + G.f * 0.5, Y = G.y - 1.35; if (!upright(G) || G.st === 'stun') { V.line = null; return; }
  if (!q) { if (G.st === 'fight' && G.seen && G.stair < 0 && V.cool <= 0 && about(w) && Math.hypot(h.x - G.x, h.y - G.y) > 2.4 && Math.hypot(h.x - G.x, h.y - G.y) < 15) { V.line = { ph: 'aim', t: 0, x: X, y: Y, ux: G.f, uy: 0, on: -1 }; fx(w, 'winch', X, Y); } return; }
  const n = { ...q, t: q.t + dt }; V.line = n;
  if (n.ph === 'aim') { G.vx = 0; if (n.t < 0.7) { const dx = h.x - X, dy = h.y - h.h * 0.55 - Y, m = Math.hypot(dx, dy) || 1; G.f = Math.sign(dx) || G.f; n.ux = dx / m; n.uy = dy / m; } n.x = X; n.y = Y; if (n.t >= 1) { n.ph = 'out'; n.t = 0; fx(w, 'harpoon', X, Y, G.f); noise(w, X, Y, 14, 'clang', 999); } return; }
  if (n.ph === 'out') { const L = 27 * dt, k = reach(w, n.x, n.y, n.ux * L, n.uy * L), x = n.x, y = n.y; n.x += n.ux * L * k; n.y += n.uy * L * k; const at = (bx: number, by: number) => { const t = clamp(((bx - x) * n.ux + (by - y) * n.uy), 0, L); return Math.hypot(bx - x - n.ux * t, by - y - n.uy * t); };
    const g = w.guards.find((o) => hits(o) && o !== G && o.stair < 0 && at(o.x, o.y - 1) < 0.55); if (g) { fx(w, 'pounce', g.x, g.y - 1, 6, g.id); say(w, G, 'Not you.'); fell(w, g, Math.sign(G.x - g.x) * Math.min(12, Math.abs(G.x - g.x) * 1.6 + 3), -3.5, true); V.line = null; V.cool = 2.4; return; }
    if (about(w) && h.inv <= 0 && h.st !== 'bound' && at(h.x, h.y - h.h / 2) < 0.5) { if (h.field > 0 || h.giant > 0 || h.skin > 0) { hurt(w, G.f); V.line = null; V.cool = 2.6; return; } n.ph = 'reel'; n.t = 0; n.on = -2; fx(w, 'hooked', h.x, h.y - 0.9, G.f); toss(w, 0, -1); h.inv = 0; return; }
    if (k < 1 || n.t > 0.62) { fx(w, 'ping', n.x, n.y); V.line = null; V.cool = 2.4; } return; }
  const dx = G.x - h.x, dy = G.y - 0.4 - h.y, m = Math.hypot(dx, dy); if (!about(w) || n.t > 1.9) { V.line = null; V.cool = 2.4; return; } n.x = h.x; n.y = h.y - 0.9; if (m < 1.3) { hurt(w, -Math.sign(dx)); if ((h.st as string) !== 'dead') toss(w, -Math.sign(dx) * 5, -4); V.line = null; V.cool = 3; return; }
  if (h.st !== 'air') { if (h.g >= 0) letGo(w); h.stair = -1; h.pipe = -1; if (h.st === 'ground') h.y -= 0.002; toAir(h); } h.vx = (dx / m) * 10; h.vy = (dy / m) * 10 - 0.35; h.peak = h.y;
}
/** Up and down the quay, all night. */
function sweep(w: World, dt: number) {
  const V = w.v, h = w.hero, l = w.lv.lair?.lamp; if (!l) return; const s = shone(w), B = 0.6, i = roomAt(w.lv, h.x, h.y - 0.8), out = i < 0 || !walled(w.lv.rooms[i]), dx = s - l.x, dy = B - l.y, m = Math.hypot(dx, dy), off = Math.abs((h.x - l.x) * dy - (h.y - 0.9 - l.y) * dx) / m, far = ((h.x - l.x) * dx + (h.y - 0.9 - l.y) * dy) / m, seen = out && about(w) && h.hid <= 0 && !h.box && far > 0 && off < 0.5 + far * 0.055 && Math.hypot(h.x - w.lv.start.x, h.y - w.lv.start.y) > 4 && clear(w, l.x, l.y, h.x, h.y - 0.9);
  if (V.lit > 0) { V.lit -= dt; if (seen) { const t = l.x + ((h.x - l.x) * dy) / Math.max(1, h.y - 0.9 - l.y); V.spot += clamp(t - V.spot, -4 * dt, 4 * dt); if (w.tick % 90 === 0) noise(w, h.x, h.y, 14, 'camera'); } return; }
  V.found = seen ? V.found + dt : 0; if (V.found < 0.4 * tempo(w).quick) return; V.found = 0; V.lit = 4; V.spot = s; fx(w, 'spotlit', h.x, h.y - 1.5); noise(w, h.x, h.y, 17, 'camera');
}
/** You, and somebody else. */
function swaps(w: World, G: Guard, up: boolean, dt: number, now: boolean) {
  const V = w.v, h = w.hero; if (!up) { V.swap = null; return; }
  if (now && !V.swap && about(w)) { const l = w.guards.filter((g) => hits(g) && !g.boss && !g.cop && !g.tail && g.stair < 0 && g.mind <= 0 && ['calm', 'curious', 'search', 'fight'].includes(g.st) && (Math.abs(g.y - h.y) > 2 || Math.abs(g.x - h.x) > 6)); if (l.length) { const g = l[(w.tick * 7 + w.seed) % l.length]; V.swap = { id: g.id, t: WARN }; fx(w, 'shimmer', h.x, h.y - 0.9); fx(w, 'shimmer', g.x, g.y - 0.9, 0, g.id); } return; }
  if (!V.swap) return; V.swap = { ...V.swap, t: V.swap.t - dt }; const g = w.guards[V.swap.id]; if (!hits(g) || g.st === 'stun') { V.swap = null; return; } if (V.swap.t > 0) return; V.swap = null;
  if (!about(w) || !['ground', 'pin', 'choke', 'tie', 'work', 'untie', 'mend'].includes(h.st) || g.stair >= 0) { fx(w, 'fizzle', h.x, h.y - 0.9); return; } if (h.g >= 0) letGo(w); const { x, y } = h; fx(w, 'swapped', g.x, g.y - 1); fx(w, 'swapped', x, y - 1); Object.assign(h, { x: g.x, px: g.x, y: g.y, py: g.y, vx: 0, vy: 0, st: 'ground', t: 0, h: 1.7, peak: g.y, tool: null, gun: false, f: g.f }); h.inv = Math.max(h.inv, 0.6); w.k.knelt = -1; Object.assign(g, { x, px: x, y, py: y, top: y, vx: 0, vy: 0, st: 'search', job: 'none', t: 0, tx: x, ty: y, delay: 1, seen: false, aimT: 0 }); say(w, G, ['And you stand there.', 'Change places.', 'Left a bit.'][V.n++ % 3]);
}
/** Everybody who's standing up isn't. */
function brake(w: World, G: Guard, f: number) {
  const h = w.hero; fx(w, 'jolt', h.x, h.y, f); noise(w, G.x, G.y, 12, 'clang', 999); if (about(w) && h.st === 'ground' && h.mount < 0 && h.crawl <= 0 && h.giant <= 0) toss(w, f * 7.5, -2.2); for (const g of w.guards) if (hits(g) && g !== G && g.stair < 0 && g.flat <= 0 && g.float <= 0) { g.st = 'stun'; g.t = Math.max(1.5, g.t); g.aimT = 0; g.job = 'none'; g.was.keen = false; g.vx = f * 5.5; }
}
/** He rings the crane, and tells it which floor. */
function wreckers(w: World, G: Guard) {
  const h = w.hero, B = w.lv.building; if (w.ball || !about(w)) return; const s = w.lv.spans.filter((q) => h.x > q.x0 - 0.5 && h.x < q.x1 + 0.5 && q.y > h.y - 0.6 && q.y < h.y + 3 && q.y <= 0.1).sort((a, b) => a.y - b.y)[0]; if (!s || h.x < B.x0 - 1 || h.x > B.x1 + 1) return; const y = s.y, side = h.x > (B.x0 + B.x1) / 2 ? 1 : -1, x0 = side > 0 ? Math.max(B.x1, s.x1) + 1.6 : Math.min(B.x0, s.x0) - 1.6; let X = h.x - side * 5; X = clamp(X, B.x0 + 1, B.x1 - 1);
  for (let x = x0 - side * 1.6; (x - X) * side > 0; x -= side * 0.3) if (w.lv.solids.some((q) => q.k !== 'wall' && q.k !== 'slab' && x + 0.9 > q.x0 && x - 0.9 < q.x1 && y - 2.2 < q.y1 && y - 0.5 > q.y0)) { X = x + side * 0.9; break; } if ((x0 - X) * side < 2.5) return;
  w.ball = { x: x0, y, x0, X, d: -side, ph: 0, t: T.craneWarn - 2.1, his: true }; fx(w, 'crane', x0, y - 1.35, -side); say(w, G, ['Bring it down.', 'That floor. Yes, him.', 'Mind your backs.'][w.v.n++ % 3]);
}
