import { H, type Gate, type Level, type Solid, type Spot } from './level';
import { clamp, segBox, toward } from './geom';
import { powerless } from './place';
import { team } from './pal';
import { HELLO, letOut, PACE } from './lags';
import { tempo } from './ease';
import { clear, down, DT, fair, free, fx, gripped, goTo, HW, hurt, knockOut, noise, say, spanOf, spot, stun, toAir, under, upright, type Guard, type Target, type TargetKind, type World } from './sim';

/** A prison with the gang loose in it. Gates that come down when somebody sounds the alarm; people in the cells you can let out, whether or not you ought to; nets; a searchlight; and two ways of getting about that aren't the stairs. */
export interface NickS {
  /** The gates: 0 up, 1 about to come down, 2 coming down, 3 down, 4 on their way up. How long it's been that; how long before anybody can do it again; who did it: -1 is you. */ st: 0 | 1 | 2 | 3 | 4; t: number; cd: number; by: number; down: number; bent: boolean[];
  /** Somebody's on his way to a handle, and which. */ keen: number; to: number;
  /** Nets you've had down. */ cut: boolean[]; /** The searchlight: which side, which way it's pointing and going, going round, and how long it's had you. */ on: boolean; side: number; a: number; dir: number; dark: number; got: number;
  /** In the tunnel, or down the chute: how far along it, and which way. */ trip: { way: Spot[]; d: number; v: number; wash: boolean } | null; /** Who's in the washing. */ wash: number[]; /** Whether you've let the whole lot out, and whether that was with the lever. */ riot: boolean; thrown: boolean; /** How many of them have been stood under one of the gates. */ flat: number;
}
export const WARN = 1.4, FALL = 0.25, SHUT = 14, LIFT = 1.1, AGAIN = 10, BEAM = 0.13, TURN = 0.6, REACH = 24, GAP = 0.36;
const SWEEP = 0.38, HAD = 0.5, NET = 0.14;

export const nick0 = (lv: Level): NickS | null => { const q = lv.nick; return !q ? null : { st: 0, t: 0, cd: 0, by: -1, down: 0, bent: q.gates.map(() => false), keen: -1, to: 0, cut: q.nets.map(() => false), on: true, side: lv.start.x < (q.lamp?.x ?? 0) ? 1 : -1, a: q.lamp?.lo ?? 0, dir: 1, dark: 0, got: 0, flat: 0, trip: null, wash: [], riot: false, thrown: false }; };
export const nick1 = (n: NickS | null): NickS | null => n && { ...n, trip: n.trip && { ...n.trip } };
/** Bars that are down, and nets that are up. */
export const bars = (lv: Level, n: NickS | null): Solid[] => { const q = lv.nick; return !q || !n ? [] : [...q.nets.flatMap((o, i) => (n.cut[i] ? [] : [{ k: 'net' as const, x0: o.x0, x1: o.x1, y0: o.y, y1: o.y + NET, n: i }])), ...(n.down > 0 ? q.gates.flatMap((g, i) => (n.bent[i] ? [] : [{ k: 'gate' as const, x0: g.x - 0.05, x1: g.x + 0.05, y0: g.y - g.h, y1: g.y - g.h * (1 - n.down), n: i }])) : [])]; };
export const strung = (w: World, x: number, y: number) => w.cars.some((q) => q.k === 'net' && x > q.x0 - HW && x < q.x1 + HW && Math.abs(y - q.y0) < 0.08);

// ---------------------------------------------------------------- the gates

/** Nobody's walking through that. */
function part(w: World) { const n = w.nick!; w.lv = { ...w.lv, spans: w.lv.nick!.gates.reduce((S, g, i) => (n.bent[i] ? S : S.flatMap((o) => (Math.abs(o.y - g.y) > 0.1 || g.x <= o.x0 || g.x >= o.x1 ? [o] : [{ ...o, x1: g.x - GAP }, { ...o, x0: g.x + GAP }]))), w.lv.spans) }; }
/** And now they can. */
function rejoin(w: World, l: Gate[]) {
  let S = w.lv.spans; for (const g of l) { const a = S.find((o) => Math.abs(o.y - g.y) < 0.1 && Math.abs(o.x1 - g.x + GAP) < 0.02), b = S.find((o) => Math.abs(o.y - g.y) < 0.1 && Math.abs(o.x0 - g.x - GAP) < 0.02); if (a && b) S = S.flatMap((o) => (o === a ? [{ ...a, x1: b.x1 }] : o === b ? [] : [o])); } if (S !== w.lv.spans) w.lv = { ...w.lv, spans: S };
}
/** Somebody's pulled one of the handles. */
export function lock(w: World, by: number, x: number, y: number): boolean {
  const n = w.nick; if (!n || n.st || n.cd > 0 || powerless(w)) return false; Object.assign(n, { st: 1, t: 0, by, keen: -1 }); fx(w, 'klaxon', x, y - 1.4, 0, by < 0 ? undefined : by); noise(w, x, y - 1, 24, 'klaxon', by); return true;
}
/** A gate's no good if you've bent it. */
export function bend(w: World, s: Solid): boolean {
  const n = w.nick, i = s.n ?? -1; if (!n || s.k !== 'gate' || n.bent[i]) return false; const g = w.lv.nick!.gates[i]; n.bent = n.bent.map((b, k) => b || k === i); if (n.st === 3) rejoin(w, [g]); w.cars = bars(w.lv, n); fx(w, 'bent', g.x, w.hero.y - 1, Math.sign(w.hero.vx) || w.hero.f, i); noise(w, g.x, g.y - 1, 13, 'smash'); return true;
}
/** Anyone standing where it comes down gets it on the head, and then he's on one side of it or the other. */
function clonk(w: World, i: number) {
  const g = w.lv.nick!.gates[i], h = w.hero, low = g.y - g.h * (1 - w.nick!.down), at = (b: Spot, tall: number) => Math.abs(b.x - g.x) < HW + 0.06 && b.y < g.y + 0.3 && b.y > g.y - g.h && b.y - tall < low;
  const shift = (b: { x: number; y: number; px?: number }) => { const f = Math.sign(b.x - g.x) || 1, x = [f, -f].map((d) => g.x + d * (HW + 0.07)).find((X) => !w.lv.solids.some((s) => s.k === 'wall' && X > s.x0 - HW && X < s.x1 + HW && b.y > s.y0 && b.y - 1 < s.y1)) ?? g.x + f * (HW + 0.07); b.x = x; };
  for (const o of w.guards) if (o.st !== 'away' && o.stair < 0 && at(o, upright(o) ? 1.7 : 0.4)) { const hit = upright(o) && !o.risen; shift(o); if (!hit) continue; fx(w, 'clonk', o.x, o.y - 1.7, 0, o.id); if (o.cop) { stun(o, 2); continue; } if (!o.tail) w.nick!.flat++; knockOut(w, o, false, w.nick!.by < 0); }
  for (const o of w.hostages) if (o.stair < 0 && at(o, 1)) shift(o); for (const o of team(w)) if (at(o, 1)) shift(o);
  if (h.st !== 'dead' && h.st !== 'stairs' && h.st !== 'zip' && h.phase <= 0 && h.tiny <= 0 && at(h, h.h)) { const f = Math.sign(h.x - g.x) || 1; shift(h); if (h.st !== 'pin' && h.st !== 'choke') h.vx = f * 2; hurt(w, f); }
}
function stepGates(w: World, dt: number) {
  const n = w.nick!, L = w.lv.nick!; if (!n.st) { if (n.cd > 0) n.cd -= dt; return; } n.t += dt; const to = (st: NickS['st']) => { n.st = st; n.t = 0; };
  if (powerless(w) && n.st < 4) { if (n.st === 1) { to(0); return; } if (n.st === 3) to(4); else n.t = 0; }
  if (n.st === 1) { if (n.t < WARN) return; to(2); fx(w, 'gates', 0, 0); }
  if (n.st === 2) {
    n.down = Math.min(1, n.t / FALL); L.gates.forEach((_, i) => { if (!n.bent[i]) clonk(w, i); }); w.cars = bars(w.lv, n); if (n.down < 1) return; to(3); part(w); L.gates.forEach((g, i) => { if (!n.bent[i]) fx(w, 'gatedown', g.x, g.y, i); });
    const g = w.guards.find((o) => fair(w, o) && !o.tail && !o.cop && o.st !== 'fight' && o.st !== 'yield' && o.st !== 'stun' && L.gates.some((q) => Math.abs(q.y - o.y) < 0.3 && Math.abs(q.x - o.x) < 4)); if (g) say(w, g, ['Oi! Let us out!', 'We broke INTO this place.', 'I hate prison.'][(g.id + w.tick) % 3]);
  } else if (n.st === 3) { if (n.t >= SHUT) { to(4); fx(w, 'gatesup', 0, 0); } }
  else if (n.st === 4) { n.down = Math.max(0, 1 - n.t / LIFT); if (n.down <= 0) { rejoin(w, L.gates.filter((_, i) => !n.bent[i])); to(0); n.cd = AGAIN; } w.cars = bars(w.lv, n); }
}
/** He's seen you, there's a handle on the wall, and you're not between him and it. True if that's where he's going. */
export function raises(w: World, g: Guard, look: number): boolean {
  const n = w.nick!, h = w.hero, far = Math.hypot(h.x - g.x, h.y - g.y), can = !n.st && n.cd <= 0 && !powerless(w) && g.st === 'fight' && h.st !== 'dead' && h.st !== 'zip';
  if (n.keen !== g.id) {
    if (n.keen >= 0 || !can || far < 4 || look < 2 || g.stair >= 0 || g.boss || g.fake || g.mind > 0 || !['gun', 'thug', 'shot'].includes(g.kind) || !w.lv.nick!.gates.length) return false;
    const at = spanOf(w, g.x, g.y), i = w.lv.nick!.alarms.findIndex((q) => Math.abs(q.y - g.y) < 0.4 && Math.abs(q.x - g.x) < 9 && spanOf(w, q.x, q.y) === at && !((q.x - g.x) * (h.x - g.x) > 0 && Math.abs(h.x - g.x) < Math.abs(q.x - g.x) + 2 && Math.abs(h.y - g.y) < 2.5)); if (i < 0) return false;
    n.keen = g.id; n.to = i; say(w, g, ['Lock it down!', 'I\u2019m shutting the gates!', 'Get the gates!'][(g.id + w.tick) % 3]); fx(w, 'keen', g.x, g.y - 1.9, i, g.id);
  }
  if (!can || far < 2.2) { n.keen = -1; return false; } const q = w.lv.nick!.alarms[n.to]; if (look) { g.lx = h.x; g.ly = h.y; } g.t = 0; g.aimT = 0;
  if (goTo(w, g, q.x, q.y, 4.2, 0.35)) { n.keen = -1; if (Math.abs(q.x - g.x) > 0.6) return false; g.f = Math.sign(h.x - g.x) || g.f; g.cd = 0.7; lock(w, g.id, q.x, q.y); } return true;
}

// ---------------------------------------------------------------- the searchlight

/** Where the lamp is just now. */
export const lampAt = (w: World) => { const q = w.lv.nick!.lamp!; return { x: q.x + w.nick!.side * q.w, y: q.y }; };
export const shining = (w: World) => !!w.nick?.on && !!w.lv.nick?.lamp && w.nick.dark <= 0 && !powerless(w);
/** In the beam. */
export function beamed(w: World, x: number, y: number): boolean {
  if (!shining(w)) return false; const n = w.nick!, a = lampAt(w), dx = (x - a.x) * n.side, dy = y - a.y, d = Math.hypot(dx, dy); return d < REACH && d > 0.2 && Math.abs(Math.atan2(dx, dy) - n.a) < BEAM && clear(w, a.x, a.y, x, y);
}
function stepLamp(w: World, dt: number) {
  const n = w.nick!, q = w.lv.nick!.lamp, h = w.hero; if (!q || !n.on || powerless(w)) return; const g = w.guards[q.man], up = upright(g) && g.st !== 'stun' && g.st !== 'yield' && !gripped(g) && g.mind <= 0 && Math.abs(g.x - q.at.x) < 5 && Math.abs(g.y - q.at.y) < 1;
  if (n.dark > 0) { if (up && (n.dark -= dt) <= 0) { n.dark = 0; n.side = -n.side; n.a = q.lo; n.dir = 1; fx(w, 'lampon', q.x + n.side * q.w, q.y); } return; } if (!up) { n.got = 0; return; }
  const me = h.st !== 'dead' && h.st !== 'zip' && h.hid <= 0 && !h.box && h.nook < 0 && h.sham <= 0 && beamed(w, h.x, h.y - h.h * 0.6), a = lampAt(w);
  if ((g.st === 'fight' || g.st === 'search') && h.st !== 'dead') { // on you if he's got you; about where you were if he hasn't
    const sure = g.seen || me, X = sure ? h.x : g.lx, Y = sure ? h.y - h.h * 0.5 : g.ly - 0.9, side = Math.sign(X - q.x) || n.side; if (side !== n.side && Math.abs(X - q.x) > q.w) { n.dark = TURN; return; } n.a = toward(n.a, clamp(Math.atan2((X - a.x) * n.side, Y - a.y) + (sure ? 0 : Math.sin(w.tick / 50) * 0.3), 0.05, q.hi + 0.3), (sure ? 1.3 : 0.7) * dt);
  }
  else { n.a += n.dir * SWEEP * dt; if (n.a >= q.hi) n.dir = -1; else if (n.a <= q.lo && n.dir < 0) { n.dark = TURN; return; } }
  if (!me) { n.got = Math.max(0, n.got - dt); return; } if ((n.got += dt) < HAD * tempo(w).quick) return; n.got = 0; if (g.st !== 'fight') { spot(w, g); if ((g.st as string) === 'fight') { say(w, g, 'There! By the wall!'); lock(w, g.id, q.at.x, q.at.y); } }
}

// ---------------------------------------------------------------- nets, tunnels and laundry

/** Down it comes, and whoever's under it is in it. */
export function cutNet(w: World, i: number) {
  const n = w.nick!, q = w.lv.nick!.nets[i]; if (!q || n.cut[i]) return; n.cut = n.cut.map((b, k) => b || k === i); w.cars = bars(w.lv, n); fx(w, 'netcut', (q.x0 + q.x1) / 2, q.y, i); let floor = 1e9; for (const s of w.lv.solids) if ((s.k === 'slab' || s.k === 'ground') && s.y0 > q.y + 1 && s.x0 < (q.x0 + q.x1) / 2 && s.x1 > (q.x0 + q.x1) / 2) floor = Math.min(floor, s.y0);
  for (const g of w.guards) if (fair(w, g) && !g.cop && g.stair < 0 && g.x > q.x0 - 0.1 && g.x < q.x1 + 0.1 && Math.abs(g.y - floor) < 0.4) { stun(g, 8); g.web = 8; g.vx = 0; fx(w, 'netted', g.x, g.y - 0.9, i, g.id); }
}
/** Somebody who won't be needing his own clothes for a bit. */
const washable = (w: World): Guard | undefined => { const c = w.lv.nick!.chute, h = w.hero; return !c ? undefined : w.guards.find((g) => down(g) && !g.cop && g.nook === -1 && !g.hung && Math.abs(g.y - c[0].y) < 0.4 && Math.abs(g.x - c[0].x) < 1.5 && Math.abs(h.x - g.x) < 2.6); };
const HANDY = new Set<TargetKind>(['alarm', 'cells', 'cell', 'net', 'beam', 'dig', 'chute']);
export const barred = (k: TargetKind) => HANDY.has(k);
/** What there is to pull, open, cut or climb into. */
export function warder(w: World): Target[] {
  const L = w.lv.nick, n = w.nick, h = w.hero, out: Target[] = []; if (!L || !n) return out; const s = h.soul, by = (x: number, y: number, d: number) => (s ? Math.abs(x - s.x) < 1.5 && Math.abs(y - 0.9 - s.y) < 1.7 : Math.abs(h.x - x) < d && Math.abs(h.y - y) < 0.5); if (!s && h.st !== 'ground') return out;
  if (!n.st && n.cd <= 0 && L.gates.length && !powerless(w)) L.alarms.forEach((q, i) => { if (by(q.x, q.y, 0.85)) out.push({ kind: 'alarm', id: i, x: q.x, y: q.y - 1.9, label: 'Sound the alarm' }); });
  if (L.panel && w.mob!.lags.some((q) => q.cell >= 0 && q.st === 'in' && !q.done) && !powerless(w) && by(L.panel.x, L.panel.y, 0.85)) out.push({ kind: 'cells', id: 0, x: L.panel.x, y: L.panel.y - 1.9, label: 'Open every cell' });
  for (const q of w.mob!.lags) { const c = L.cells[q.cell]; if (c && q.st === 'in' && !q.done && by(c.x, c.y, 0.85)) out.push({ kind: 'cell', id: q.id, x: c.x, y: c.y - 2.3, label: 'Let him out' }); }
  if (L.lamp && by(L.lamp.at.x, L.lamp.at.y, 0.8) && !powerless(w)) out.push({ kind: 'beam', id: 0, x: L.lamp.at.x, y: L.lamp.at.y - 1.8, label: n.on ? 'Searchlight off' : 'Searchlight on' }); if (s) return out;
  L.nets.forEach((q, i) => { if (n.cut[i] || Math.abs(h.y - q.y) > 0.3) return; const e = Math.abs(h.x - q.x0) < Math.abs(h.x - q.x1) ? q.x0 : q.x1; if (Math.abs(h.x - e) < 1) out.push({ kind: 'net', id: i, x: e, y: q.y - 0.5, label: 'Cut the net down' }); });
  if (h.giant > 0) return out; if (L.dig) for (const i of [0, 1]) { const q = i ? L.dig[L.dig.length - 1] : L.dig[0]; if (by(q.x, q.y, 0.9)) out.push({ kind: 'dig', id: i, x: q.x, y: q.y - (i ? 0.9 : 1.9), label: i ? 'Into the tunnel' : L.horse ? 'Under the horse' : 'Behind the poster' }); }
  if (L.chute && by(L.chute[0].x, L.chute[0].y, 1)) { const g = washable(w), q = L.chute[0]; if (g) out.push({ kind: 'chute', id: 1, x: q.x, y: q.y - 1.75, label: 'Send him down' }); else out.push({ kind: 'chute', id: 0, x: q.x, y: q.y - 1.75, label: 'Down the chute' }); } return out;
}
export function turnkey(w: World, kind: TargetKind, id: number) {
  const L = w.lv.nick!, n = w.nick!, h = w.hero, face = (x: number) => { h.f = Math.sign(x - h.x) || h.f; };
  if (kind === 'alarm') { const q = L.alarms[id]; if (!h.soul) face(q.x); lock(w, -1, q.x, q.y); return; } if (kind === 'net') { face((L.nets[id].x0 + L.nets[id].x1) / 2); cutNet(w, id); return; }
  if (kind === 'cells') { const q = L.panel!; fx(w, 'unlocked', q.x, q.y - 1.3); noise(w, q.x, q.y - 1, 13, 'clang'); n.riot = n.thrown = true; w.mob!.said = w.tick - 61; for (const o of w.mob!.lags) if (o.cell >= 0) letOut(w, o, true); return; }
  if (kind === 'cell') { const q = w.mob!.lags.find((o) => o.id === id); if (q) letOut(w, q); const l = w.mob!.lags.filter((o) => o.cell >= 0); if (l.length > 1 && l.every((o) => o.st !== 'in' || o.done)) n.riot = true; return; } /* the hard way */ if (kind === 'beam') { n.on = !n.on; n.got = 0; fx(w, 'beamed', L.lamp!.at.x, L.lamp!.at.y - 1.3, n.on ? 1 : 0); return; }
  if (kind === 'chute' && id === 1) { const g = washable(w); if (!g) return; const q = L.chute![1]; fx(w, 'posted', g.x, g.y - 0.8, 0, g.id); Object.assign(g, { x: q.x, y: q.y, px: q.x, py: q.y, top: q.y, vx: 0, vy: 0, nook: -2, tied: true, found: true }); n.wash = [...n.wash, g.id]; noise(w, L.chute![0].x, L.chute![0].y, 3, 'thud'); return; }
  const wash = kind === 'chute', way = wash ? [L.chute![0], { x: (L.chute![0].x + L.chute![1].x) / 2, y: L.chute![0].y + H * 0.7 }, L.chute![1]] : id ? L.dig!.slice().reverse() : L.dig!; n.trip = { way, d: 0, v: wash ? 1.5 : PACE, wash }; Object.assign(h, { st: 'zip', tow: 7, t: 0, vx: 0, vy: 0, h: 1.1, pipe: -1, leapt: false, tool: null, gun: false }); fx(w, wash ? 'chuted' : 'burrow', way[0].x, way[0].y - 0.6);
}
/** Where that is, that far along it. */
export function along(way: Spot[], d: number): { x: number; y: number; f: number; up: number; end: boolean } { for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], m = Math.hypot(b.x - a.x, b.y - a.y); if (d < m) return { x: a.x + ((b.x - a.x) * d) / m, y: a.y + ((b.y - a.y) * d) / m, f: Math.sign(b.x - a.x), up: (b.y - a.y) / m, end: false }; d -= m; } const q = way[way.length - 1]; return { x: q.x, y: q.y, f: 0, up: 0, end: true }; }
/** On your hands and knees in the dark, or on your back in somebody's sheets. */
export function tunnelled(w: World) {
  const h = w.hero, t = w.nick?.trip; if (!t) { h.tow = 0; toAir(h); return; } if (t.wash) t.v = Math.min(11, t.v + 14 * DT); t.d += t.v * DT; const q = along(t.way, t.d); h.inv = Math.max(h.inv, 0.25); h.x = q.x; h.y = q.y; if (q.f) h.f = q.f; h.peak = h.y; if (!q.end) { if (!t.wash && w.tick % 16 === 0) fx(w, 'scrape', h.x, h.y - 0.4); return; }
  w.nick!.trip = null; h.tow = 0; h.t = 0; h.vx = h.vy = 0; fx(w, t.wash ? 'laundered' : 'surfaced', h.x, h.y); noise(w, h.x, h.y, 2, 'thud'); if (under(w, h.x, h.y + 0.02)) { h.st = 'ground'; h.h = free(w, h.x, h.y - 0.001, 1.7) ? 1.7 : 1.1; h.leapt = false; } else toAir(h);
}

// ---------------------------------------------------------------- once a tick
export function stepNick(w: World) {
  const n = w.nick, m = w.mob, L = w.lv.nick, h = w.hero; if (!n || !m || !L || w.ghost) return; const dt = h.haste > 0 ? DT / 6 : DT; { const g = w.guards[n.keen]; if (n.keen >= 0 && (!g || !upright(g) || g.st !== 'fight')) n.keen = -1; }
  stepGates(w, dt); stepLamp(w, dt);
  for (const q of m.lags) if (q.st === 'under' && (q.t -= dt) <= 0) { const d = L.dig!, e = d[d.length - 1], g = w.guards[q.id], f = e.x < (w.lv.building.x0 + w.lv.building.x1) / 2 ? -1 : 1; q.st = 'out'; q.off = true; q.on = e.x + f * 1.5; q.t = 0.5; Object.assign(g, { st: 'calm', x: e.x, px: e.x, y: e.y, py: e.y, top: e.y, vx: 0, vy: 0, stair: -1, f }); fx(w, 'surfaced', e.x, e.y); }
  if (w.tick % 8 === 0 && h.st !== 'dead' && w.tick - m.said > 150 && !w.guards.some((g) => g.st === 'fight' && g.seen)) for (const q of m.lags) { const c = L.cells[q.cell]; if (!c || q.st !== 'in' || q.met || Math.abs(c.x - h.x) > 1.5 || Math.abs(c.y - h.y) > 0.5) continue; q.met = true; m.said = w.tick; m.hi = m.hi < 0 ? w.tick % HELLO.length : (m.hi + 5) % HELLO.length; say(w, w.guards[q.id], HELLO[m.hi]); break; }
}
/** A blade, a laser or a bullet that goes along one of the ropes it's hung from. */
export function slits(w: World, x: number, y: number, x2: number, y2: number) { const L = w.lv.nick, n = w.nick; if (!L || !n) return; L.nets.forEach((q, i) => { if (!n.cut[i] && [q.x0, q.x1].some((e) => segBox(x, y, x2 - x, y2 - y, { x0: e - 0.35, x1: e + 0.35, y0: q.y - 0.1, y1: q.y + 0.15 }) <= 1)) cutNet(w, i); }); }
