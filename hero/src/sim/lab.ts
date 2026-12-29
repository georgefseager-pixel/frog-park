import { AMMO, FOCUS, trained, type Origin, type PowerId } from './powers';
import { Builder, H, SLAB, WALL, type GuardDef, type Kind, type Level } from './level';
import { down, DT, free, fx, noise, recruit, say, under, type Guard, type World } from './sim';
import { pal0 } from './pal';
import { carry } from './ups';
/** Somewhere to try it out first: a lock-up under a railway arch, and robots somebody made in it. They can't hurt you, and there's always another one. */

/** Where one of them stands, and which floor; which way he's looking, 1 for away from the door. `stay`: he doesn't walk about. `out`: he's here to be found like that. */
interface Post { x: number; up?: 1; f?: 1 | -1; kind?: Kind; stay?: true; a?: number; b?: number; out?: 'ko' | 'dead' }
/** Whose place it is. */ export type Source = Exclude<Origin, 'any'>;
interface Setup { men: Post[]; /** Where you start, and which floor. */ at?: [number, number]; /** Serves tennis balls, for anything that's about being shot at. */ balls?: true; /** And they sting. */ sting?: true; /** You start with a wound, to have something to mend. */ sore?: true; /** Rooms with the lights off, by number. */ off?: number[]; /** Once he's had a go at you he gets on with his round, for anything that needs him to walk into it. */ busy?: true }
/** The yard, the hall, the store under the loft and the loft. */
export const YARD = -12.5, HALL = 15, END = 28, TOP = -2 * H, F1 = -H;
export const PLACES = { hall: 0, store: 1, loft: 2 };

const back = (...l: number[]): Post[] => l.map((x) => ({ x, stay: true })), face = (...l: number[]): Post[] => l.map((x) => ({ x, f: -1, stay: true })), walk = (...l: number[]): Post[] => l.map((x) => ({ x })), loft = (...l: number[]): Post[] => l.map((x) => ({ x, up: 1 }));
/** Right round the hall and back. */ const ROUND = { a: 1.2, b: 13.8 };
const ONE: Setup = { men: walk(10) };
/** Whatever it takes to see what each of them does. */
const SET: Partial<Record<PowerId, Setup>> = {
  laser: { men: back(8, 11.5) }, ice: { men: back(8, 11.5) }, blast: { men: back(6.2, 7.6, 11) }, force: { men: back(8, 12) }, claw: { men: [...back(8), { x: 17.6, f: -1, stay: true }] }, web: { men: walk(8, 12) }, lunge: { men: [...back(8), ...loft(18)] }, toss: { men: walk(8, 12.4) }, nerve: { men: walk(8, 12.4) }, chair: { men: back(8, 11) },
  speed: { men: walk(6.5, 9.5, 12.6) }, lift: { men: back(5.4, 7.6, 10) }, magnet: { men: back(5.6, 8, 10.4) }, roar: { men: back(5.6, 7.8, 10) }, bull: { men: back(6, 9, 12) }, grow: { men: [...back(6.5, 10), { x: 17.4, stay: true }] }, melt: { men: back(4.6, 6, 11.5) }, quick: { men: back(6.5, 9.4, 12.4) }, flurry: { men: back(6.5, 9, 11.5) }, rang: { men: [...back(5.8, 8.2, 10.6, 13)] }, hole: { men: back(6.6, 9, 11.6) }, shunt: { men: back(5.6, 8.4, 11.2) }, lucky: { men: walk(6, 9, 12) }, rocket: { men: back(9.4, 10.8, 12.6) }, bang: { men: face(8, 10, 12.4) }, herd: { men: walk(7, 10, 13) }, bomb: { men: back(9, 10.6) }, plank: { men: back(6.4, 9.6) },
  hide: { men: face(8, 12) }, smoke: { men: face(8.5, 12) }, clip: { men: face(8.5, 12.4) }, forget: { men: face(7.6, 9.8) }, decoy: { men: face(8, 11) }, sham: { men: face(8, 11) }, drone: { men: face(8, 12) }, box: { men: [{ x: 8.5, f: -1 }] }, hush: { men: back(8, 12) }, blade: { men: [...back(7.4), ...face(12.6)] },
  field: { men: face(9, 12.4), balls: true }, skin: { men: face(9.5), balls: true }, sense: { men: face(9.5), balls: true }, pan: { men: face(8.6), balls: true }, stop: { men: face(8, 11.4), balls: true }, roll: { men: face(6.6, 11), balls: true }, phase: { men: [...face(9.5), { x: 18, stay: true }], balls: true }, hard: { men: [...face(10), ...loft(18.5)], balls: true },
  regrow: { men: face(9.5), balls: true, sting: true, sore: true }, drain: { men: back(6, 10.5), sore: true }, counter: { men: [{ x: 7, f: -1, kind: 'thug', stay: true }, { x: 11, f: -1, kind: 'thug', stay: true }] },
  fly: { men: [...walk(9), ...loft(18.5)] }, crawl: { men: [...walk(9), ...loft(18.5)] }, hook: { men: [...walk(9), ...loft(18.5)] }, bounce: { men: [...walk(9), ...loft(18.5)] }, portal: { men: [...walk(8.5), ...loft(19)] }, glide: { men: back(9.5, 12.8) }, swap: { men: [...walk(9), ...loft(18.5)] }, blink: { men: [...walk(9), { x: 18 }, ...loft(19)] }, recall: { men: walk(9) },
  shadow: { men: [{ x: 8 }, { x: 20 }], off: [0] }, volt: { men: back(7.65, 12.55) }, trip: { men: walk(6.5, 11.5) }, voice: { men: walk(8, 11.5) }, tele: { men: walk(8, 12) },
  mind: { men: back(7, 10, 12.8) }, link: { men: back(6.8, 11) }, hex: { men: back(6.8, 11) }, wolf: { men: walk(8, 12) }, bees: { men: walk(8, 12) }, ape: { men: [{ x: 7, stay: true }, { x: 9.4, kind: 'thug', stay: true }, { x: 12, stay: true }] }, goo: { men: back(5, 10) }, spear: { men: back(6.8, 11) }, side: { men: walk(8, 11.5) }, mate: { men: walk(8, 11.5) }, soul: { men: walk(8, 12) }, haunt: { men: walk(7.5, 12) }, shark: { men: walk(7.5, 12) },
  guise: { men: [{ x: 4.6, stay: true, out: 'ko' }, { x: 11 }], at: [3.2, 0] }, raise: { men: [{ x: 5, stay: true, out: 'dead' }, ...back(9.6, 12.4)] },
  coin: { men: walk(8, 12) }, tea: { men: [{ x: 8, ...ROUND }], busy: true }, wet: { men: [{ x: 7, ...ROUND }, { x: 11.5, ...ROUND }], busy: true }, snare: { men: [{ x: 8, ...ROUND }], busy: true }, laugh: { men: walk(8, 12) }, peek: { men: [{ x: 9, ...ROUND }], busy: true }, talk: { men: back(8, 12) }, behind: { men: [{ x: 5, a: 4, b: 14 }] }, keys: { men: [{ x: 19, f: -1, a: 10, b: 19 }], at: [13.7, 0] },
  shrink: { men: [...face(9), { x: 18.5 }] }, inch: { men: [{ x: 16.3, stay: true }, { x: 18.4, up: 1, stay: true }], at: [13.4, 0] },
  abduct: { men: [{ x: -6.4, stay: true }, { x: -9.4, stay: true }], at: [-2, 0] }, crane: { men: [{ x: 3.4, stay: true }, { x: 6, stay: true }], at: [11.5, 0] }, huff: { men: [{ x: 17.2, up: 1, f: 1, stay: true }, { x: 19, up: 1, f: 1, stay: true }], at: [23, 1] }, sink: { men: [{ x: 19.6, up: 1, stay: true }, { x: 19.6, stay: true }], at: [24, 1] }, rifle: { men: [{ x: 13, stay: true }, { x: 17.4, up: 1, f: -1, stay: true }, { x: -9.6, f: -1, stay: true }], at: [1.6, 0] },
};
const setup = (k: PowerId): Setup => SET[k] ?? ONE;
/** What else is in there says who it belongs to. */
const OWN: Record<Source, [string, number, 0 | 1][]> = {
  gadget: [['servers', 13.9, 0], ['screens', 11.6, 0], ['lab', 21.4, 1]], alien: [['tarp', 12.4, 0], ['telescope', 21.6, 1]], rad: [['barrels', 13.6, 0], ['scanner', 11.4, 0], ['tank', 21.4, 1]], occult: [['circle', 11.4, 0], ['bookcase', 13.8, 0], ['skeleton', 21.4, 1]],
  beast: [['cattree', 13.6, 0], ['hay', 11.2, 0], ['palm', 21.4, 1]], skill: [['dummy', 12.6, 0], ['weights', 10.6, 0], ['mirror', 21.4, 1]], none: [['pingpong', 12, 0], ['vending', 14.2, 0], ['basket', 21.2, 1]],
};
/** The lock-up, set out for one power. */
export function lockup(k: PowerId, whose: Source): Level {
  const S = setup(k), b = new Builder(), p = (q: string, x: number, y: number) => ({ k: q, x, y }), X0 = YARD, base = (up?: number) => (up ? F1 : 0);
  b.box('ground', X0 - 20, 0, END + 24, 12); b.box('out', X0 - 20, -4.4, X0, 0); b.box('out', END, TOP - 3.6, END + 24, 0); b.box('out', 0, TOP - 3.6, END, TOP); /* the railway */
  b.slab(0, END, TOP); b.slab(HALL, END, F1); b.door(0, 0); b.window(0, F1); b.door(HALL, 0); b.window(HALL, F1); b.wall(END - WALL, 0); b.wall(END - WALL, F1);
  b.room('Lock-up', 0, WALL, HALL, 14.2, !S.off?.includes(PLACES.hall), 'arch', 2 * H); b.room('Store', 0, HALL + WALL, END - WALL, 16, false, 'store'); b.room('Loft', F1, HALL + WALL, END - WALL, 26.6, !S.off?.includes(PLACES.loft), 'loft');
  const guards: GuardDef[] = S.men.map((m) => { const lo = m.x < 0 ? X0 + 0.8 : m.x < HALL ? 0.9 : HALL + 0.9, hi = m.x < 0 ? -0.8 : m.x < HALL ? HALL - 0.7 : END - 1; return { kind: m.kind ?? 'gun', x: m.x, y: base(m.up), f: m.f ?? 1, a: m.stay ? m.x : m.a ?? Math.max(lo, m.x - 2.4), b: m.stay ? m.x : m.b ?? Math.min(hi, m.x + 2.4), wait: m.stay ? 99 : 2.2 }; });
  const at = S.at ?? [2.2, 0], start = { x: at[0], y: base(at[1]) };
  return {
    ...b, id: 'lab', name: 'The lock-up', brief: '', call: '', deep: 0, training: true, sealed: true, lab: k, hostages: [], safe: { ...start }, exits: [], pipes: [{ x: -0.31, y0: TOP, y1: 0, side: -1 }], start,
    stairs: [{ x0: 26, y0: 0, x1: 23.4, y1: F1 }], spans: [{ y: 0, x0: X0 + 0.5, x1: END - 0.7 }, { y: F1, x0: HALL + 0.7, x1: END - 0.7 }], guards,
    bounds: { x0: X0, y0: TOP - 12, x1: END, y1: 3 }, building: { x0: 0, y0: TOP, x1: END, y1: 0 },
    props: [p('bench', 1.9, 0), p('corkboard', 4.6, 0), p('mat', 8, 0), p('punchbag', 6.5, 0), p('lockers', 9.4, 0), ...OWN[whose].map(([q, x, up]) => p(q, x, base(up))), p('crates', 17.2, 0), p('shelf', 19.6, 0), p('tyres', 21.8, 0), p('sofa', 19, F1), p('tv', 17, F1), p('fridge', 25.2, F1), p('bins', -1.6, 0), p('pallet', -4.2, 0), p('bikes', -11, 0)],
  };
}

/** How long each has been out of action, and how long he'll leave you alone for; how long since anything was broken, and what was; the place as it was; how long since you were last hurt, or your skin was last dented; your friend, if you've lost him; and how long it's been since a light went. */
export interface LabS { out: number[]; rest: number[]; still: number; was: string; base: Level; ache: number; balls: boolean; pal: number; dim: number }
export const lab0 = (lv: Level): LabS | null => (lv.lab ? { out: lv.guards.map(() => 0), rest: lv.guards.map(() => 0), still: 0, was: '', base: lv, ache: 0, balls: !!setup(lv.lab).balls, pal: 0, dim: 0 } : null);
export const lab1 = (q: LabS | null): LabS | null => q && { ...q, out: q.out.slice(), rest: q.rest.slice() };
/** As you find it. */
export function setOut(w: World) {
  const S = setup(w.lv.lab!), h = w.hero; if (S.sore) h.wounds = 1; if (w.guards.length && h.x > w.guards[0].x) h.f = -1; w.guards.forEach((g, i) => { const o = S.men[i]?.out; if (o) { g.st = o; g.found = true; } });
}
/** Whatever he'd have said, the way he'd say it. */
export const drone = (s: string) => s.toUpperCase().replace(/[!?\u2026]+/g, '.').replace(/\u2014$/, '.');
/** He's not going to do anything about you just now. */
export const resting = (w: World, g: Guard) => !!w.lab && (w.lab.rest[g.id] ?? 0) > 0;
/** It isn't that sort of gun. */
export function flag(w: World, g: Guard) {
  fx(w, 'flag', g.x, g.y - 1.4, g.f, g.id); calmed(w, g, setup(w.lv.lab!).busy ? 16 : 5);
}
function calmed(w: World, g: Guard, secs: number) { w.lab!.rest[g.id] = secs; Object.assign(g, { st: 'calm', t: 0, aware: 0, wary: 0, aimT: 0, urge: 0, job: 'none', seen: false, vx: 0, waitT: 1.8, blind: 0 }); }
/** Everything that would have hurt. */
export function bump(w: World, dir: number) {
  const h = w.hero, S = setup(w.lv.lab!); h.inv = 0.9; fx(w, 'pat', h.x, h.y - 1.1, dir); if (S.sting && !h.wounds) { h.wounds = 1; w.lab!.ache = 0; } for (const g of w.guards) if (g.kind === 'thug' && g.st === 'fight' && Math.abs(g.x - h.x) < 2.2) calmed(w, g, 2);
}
/** Without a gun he's got nothing to point but a finger. */
export function mock(w: World, g: Guard): boolean { if (!w.lab || g.mind > 0 || w.lab.base.guards[g.id]?.kind !== 'gun') return false; say(w, g, 'Bang.'); calmed(w, g, 5); return true; }
/** He's a long way from where he's meant to be, and there's nothing on. */
export const hurried = (w: World, g: Guard) => !!w.lab && (Math.abs(g.y - g.homeY) > 0.5 || g.x < g.a - 3 || g.x > g.b + 3);
/** You've got hold of him, one way or another, or something of yours has. */
const kept = (w: World, g: Guard) => { const h = w.hero; return h.g === g.id || h.grip === g.id || h.lug === g.id || (h.goo > 0 && h.bite === g.id) || h.nookG === g.id || g.gone > 0 || g.flung > 0 || g.float > 0 || w.k.beam?.id === g.id || (g.nook === -2 && !!w.k.gut) || Math.abs(g.vx) > 0.4 || (!!w.hole && g.sucked); };
/** On a floor he could get up off and walk home from. */
const footed = (w: World, g: Guard) => !g.tied && !g.snag && !g.hung && g.nook < 0 && g.stair < 0 && g.slip < 0 && w.lv.spans.some((s) => Math.abs(s.y - g.y) < 0.12 && g.x > s.x0 && g.x < s.x1) && under(w, g.x, g.y) && free(w, g.x, g.y - 0.02, 1.7);
/** Where the next one comes down from: a hopper over each of them. */
export const hopper = (l: Level, d: { x: number; y: number }) => (d.x < 0 ? -4.6 : d.y < -1 || d.x < HALL ? TOP + SLAB : F1 + SLAB);
function another(w: World, g: Guard, i: number, up: boolean) {
  const q = w.lab!, d = q.base.guards[i], o = setup(w.lv.lab!).men[i]?.out, { x, y, f } = g; q.out[i] = 0; q.rest[i] = 1.2; if (!up && g.st !== 'away') fx(w, 'scrap', x, y - 0.4, 0, i);
  Object.assign(g, recruit(q.base, [], d, i)); g.waitT = 1; if (up) { Object.assign(g, { x, px: x, y, py: y, top: y, f }); say(w, g, 'Rebooting.'); fx(w, 'reboot', x, y - 0.6, 0, i); return; }
  const top = hopper(q.base, d) + 0.1; g.y = g.py = g.top = top; if (o) { g.st = o; g.found = true; g.y = g.py = g.top = top + 0.6; } else { g.rope = true; g.drop = d.y; } fx(w, 'hatch', d.x, top, 0, i);
}
/** Every part of it that's been knocked about, in a word. */
const state = (w: World) => `${w.holes.length}|${w.panes.map((p) => p.st).join('')}|${w.harm.map((n) => n ?? 0).join('')}|${w.doors.map((d) => +(d.open && d.auto <= 0)).join('')}|${w.lights.map((l, i) => +(w.lv.lab === 'trip' && l !== w.lab!.base.rooms[i].on)).join('')}`;
const FINE = /^0\|0*\|0*\|0*\|0*$/;
/** Nobody's standing where it's got to go. */
const clearOf = (w: World) => { const l = w.lab!.base.solids.filter((s) => !w.lv.solids.includes(s)), d = w.lv.doors; return ![w.hero, ...w.guards].some((b) => l.some((s) => b.x > s.x0 - 0.35 && b.x < s.x1 + 0.35 && b.y > s.y0 - 0.02 && b.y - 1.75 < s.y1) || d.some((q, i) => w.doors[i].open && Math.abs(q.x - b.x) < 0.6 && Math.abs(q.y - b.y) < 1)); };
/** Good as new. */
function putRight(w: World) {
  const q = w.lab!; if (w.holes.length) for (const s of w.holes) fx(w, 'patched', (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2); w.panes.forEach((p, i) => { if (p.st) { const o = w.lv.panes[i]; fx(w, 'patched', (o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2); } });
  if (w.harm.some((n) => n > 0)) fx(w, 'patched', w.hero.x + 2, w.hero.y - 0.4, 1); w.lv = q.base; w.holes = []; w.panes = q.base.panes.map(() => ({ st: 0, noted: false })); w.harm = []; w.gaps = 0; w.lights = w.lights.map((l, i) => (w.blown[i] > 0 || w.lv.lab === 'trip' ? q.base.rooms[i].on : l)); w.blown = w.blown.map(() => 0); w.doors.forEach((d) => { d.open = false; d.auto = 0; });
}
/** You've got something going, and it'll finish when it finishes. */
const midway = (w: World) => { const h = w.hero; return h.haste > 0 || h.hid > 0 || h.field > 0 || h.phase > 0 || h.hush > 0 || h.stop > 0 || h.sham > 0 || h.pan > 0 || h.crawl > 0 || h.par > 0 || h.guise > 0 || h.roll > 0 || h.rush > 0 || h.giant > 0 || h.tiny > 0 || h.glide > 0 || h.goo > 0 || !!h.soul || !!w.drone || !!w.decoy || !!w.haunt || !!w.wolf || !!w.ball || !!w.hole; };
export function stepLab(w: World) {
  const q = w.lab!, h = w.hero, k = w.lv.lab!, S = setup(k); w.cleared = 0; if (w.over || h.st === 'dead') { w.over = 0; h.st = 'ground'; h.h = 1.7; h.wounds = 0; h.t = 0; h.inv = 1; }
  // as many goes as you like, and no waiting about
  for (const p of h.kit) { if (AMMO[p]) h.ammo[p] = Math.max(h.ammo[p] ?? 0, carry(p, w.ups)); if (trained(p)) h.focus = FOCUS.max; if ((h.wait[p] ?? 0) > 1 && !midway(w)) h.wait[p] = 1; } h.fuel = Math.max(h.fuel, h.st === 'fly' ? 0 : 0.99);
  if (h.stop > 0 || w.bead) return; q.ache += DT;
  if (k === 'skin') { if (h.skin) q.ache = 0; else if (q.ache > 2.5) { h.skin = 1; fx(w, 'toughen', h.x, h.y - 0.9); } } if (S.sore && !S.sting) { if (h.wounds) q.ache = 0; else if (q.ache > 5) { h.wounds = 1; q.ache = 0; fx(w, 'sore', h.x, h.y - 1); } }
  if (h.kit.includes('side') && w.pal && w.pal.st === 'dead' && (q.pal += DT) > 4) { q.pal = 0; w.pal = pal0(w.lv.start.x, w.lv.start.y, w.ups); fx(w, 'reboot', w.pal.x, w.pal.y - 0.6); }
  w.guards.forEach((g, i) => {
    if (!q.base.guards[i]) return; g.call = 9; if (q.rest[i] > 0) q.rest[i] -= DT; const o = S.men[i].out, lost = g.st === 'away' || g.y > 1 || g.x < q.base.bounds.x0 - 0.5 || g.x > q.base.bounds.x1 + 0.5 || g.y < TOP - 6 || (!!g.hung && !down(g));
    if (g.st === 'search' && g.job === 'none' && g.t > 4) calmed(w, g, 0); if (g.bare && g.st === 'calm' && q.base.guards[i].kind !== 'thug' && !hurried(w, g) && q.rest[i] < 0.5 && g.waitT > 0 && Math.abs(g.x - w.hero.x) > 2) { g.kind = q.base.guards[i].kind; g.bare = false; fx(w, 'rearm', g.x, g.y - 1.1, 0, i); }
    if (o && g.st === o && !g.was.robbed && Math.abs(g.x - q.base.guards[i].x) < 3) { q.out[i] = 0; return; } /* he's meant to be like that */
    if (kept(w, g) || !(down(g) || lost || g.st === 'yield')) { q.out[i] = 0; return; }
    const spare = k === 'raise' || k === 'guise', most = lost ? 1.5 : g.st === 'yield' ? 7 : spare ? 9 : g.st === 'dead' ? 2.6 : 3.4; if ((q.out[i] += DT) < most || (spare && h.guise > 0)) return;
    another(w, g, i, !o && !lost && g.st !== 'dead' && !g.risen && footed(w, g));
  });
  if (w.wet.length > 4) w.wet = w.wet.slice(-4); if (w.snares.length > 4) w.snares = w.snares.slice(-4);
  if (w.mob) { const l = w.mob.lags.filter((o) => o.st === 'out'); if (l.length > 2) { l[0].st = 'down'; l[0].t = 0; const g = w.guards[l[0].id]; g.vx = 0; fx(w, 'hatched', g.x, g.y, 0, g.id); } } // that's enough of them
  if (k !== 'trip' && w.blown.some((n) => n > 0)) { if ((q.dim += DT) > 3) { q.dim = 0; w.blown = w.blown.map((n, i) => { if (n > 0 && q.base.rooms[i].on) { w.lights[i] = true; fx(w, 'relamp', (q.base.rooms[i].x0 + q.base.rooms[i].x1) / 2, q.base.rooms[i].y0 + 0.6); } return 0; }); } } else q.dim = 0; // somebody's put a new bulb in
  const s = state(w); if (s !== q.was) { q.was = s; q.still = 0; } else if (!FINE.test(s)) { q.still += DT; const wait = k === 'trip' && w.lights.some((l) => !l) ? 9 : 5; if (q.still > wait && !w.ball && !w.hole && !w.haunt && h.giant <= 0 && clearOf(w)) { putRight(w); noise(w, h.x, h.y, 0, 'mend'); q.still = 0; } }
}
