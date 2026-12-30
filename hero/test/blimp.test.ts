import { describe, expect, it } from 'vitest';
import { headline, tally } from '../src/headline';
import { alt, crown, flat, SINK, squeaky, STEEP, wears } from '../src/sim/aloft';
import { HIGH, LANDED } from '../src/sim/blimp';
import { levelOf, PLACES } from '../src/sim/gen';
import { goalLine, twist, type Level, type Twist } from '../src/sim/level';
import { flaws, OUTSIDE } from '../src/sim/out';
import { going } from '../src/sim/place';
import type { PowerId } from '../src/sim/powers';
import { load, Recorder } from '../src/sim/replay';
import { gentle } from '../src/sim/run';
import { COMBOS, type TitleId } from '../src/sim/titles';
import { ALL_WOES } from '../src/sim/woes';
import { harm, things } from '../src/sim/wreck';
import { cloneWorld, cutFloor, DT, forecast, knockThrough, leapVel, newWorld, ram, route, settled, spanOf, step, targets, type Cmd, type Guard, type World } from '../src/sim/sim';

const N: Cmd = { mx: 0, my: 0 }, ALL = Array.from({ length: 72 }, (_, i) => `blimp-${(i * 257 + 40).toString(36)}-${i % 6}`).map((c) => levelOf(c)), JOBS = ALL.filter((l) => l.goal!.k === 'stop'), ship = (l: Level) => l.out!.blimp!, of = (b: string, n = 5) => ALL.filter((l) => ship(l).body === b).slice(0, n);
const run = (w: World, s: number, c: Partial<Cmd> = {}, each?: (w: World) => boolean | void) => { for (let i = 0; i < s / DT; i++) { step(w, { ...N, ...c }); if (each?.(w)) return true; } return false; };
/** The hero aboard, and nobody else. */
const alone = (l = ALL[0], kit: PowerId[] = [], ups: string[] = [], titles: TitleId[] = []) => { const w = newWorld(l, kit, ups, [], 0, titles); w.guards.forEach((g) => { g.st = 'away'; g.x = 400; g.y = 900; }); step(w, N); return w; };
const put = (w: World, x: number, y: number, o: object = {}) => Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', vx: 0, vy: 0, inv: 0, ...o });
const man = (w: World, i: number, x: number, y: number, o: Partial<Guard> = {}) => Object.assign(w.guards[i], { st: 'stun', t: 9, x, px: x, y, py: y, top: y, vx: 0, vy: 0, job: 'none', helm: false, gone: 0, stair: -1, by: 2, found: true, ...o }) as Guard;
const open = (w: World, i: number) => { const c = ship(w.lv).cells[i]; put(w, c.x, c.y); step(w, N); const t = targets(w).find((q) => q.kind === (w.lv.goal!.k === 'stop' ? 'item' : 'valve'))!; step(w, { ...N, use: [t.kind, t.id] }); if (w.lv.goal!.k === 'stop') run(w, 1.2); return t; };
const aft = (l: Level) => (ship(l).f > 0 ? -1 : 1), off = (l: Level) => (aft(l) < 0 ? l.building.x0 - 4 : l.building.x1 + 4), done = (w: World) => { w.done = 1; w.cleared = 1; w.items = w.items.map(() => true); w.hostages.forEach((q) => (q.st = 'safe')); return w; };

describe('the blimp', () => {
  it('turns up in the week, in three shapes, and it\u2019s never the same one twice', () => {
    expect([...PLACES, ...OUTSIDE]).toContain('blimp'); expect(new Set(ALL.map((l) => ship(l).body))).toEqual(new Set(['long', 'soft', 'twin'])); expect(new Set(ALL.map((l) => l.plan)).size).toBeGreaterThan(ALL.length * 0.7);
    for (const l of ALL) { expect(flaws(l), l.id).toEqual([]); expect(ship(l).cells.length, l.id).toBeGreaterThan(1); expect(ship(l).cells.length, l.id).toBeLessThan(4); expect(l.rooms.length, l.id).toBeGreaterThan(4); }
  });
  it('says how many men, and leaves it at that', () => { for (const l of ALL) expect(l.call!.length, l.call).toBeLessThan(62); });
  it('the top of the balloon holds you, and puts you back in the air if you drop on it', () => {
    let n = 0; for (const l of [...of('long'), ...of('soft'), ...of('twin')]) for (const s of ship(l).skins) { const x = s.cx + s.a * 0.36, c = crown(l, x); if (!c || c.slope === 0 || Math.abs(c.slope) > STEEP || l.solids.some((q) => q.x0 < x + 0.6 && q.x1 > x - 0.6 && q.y0 < c.y - 0.05 && q.y0 > c.y - 6)) continue; n++;
      const w = alone(l); put(w, x, c.y); run(w, 1); expect([l.id, w.hero.st, Math.abs(w.hero.y - crown(l, w.hero.x)!.y) < 0.1]).toEqual([l.id, 'ground', true]);
      put(w, x, c.y - 4, { st: 'air', peak: c.y - 4 }); let up = false; run(w, 3, {}, () => { up ||= w.hero.vy < -3; }); expect([l.id, up, w.hero.wounds]).toEqual([l.id, true, 0]); } expect(n).toBeGreaterThan(4);
  });
  it('but the bridge over it is only a bridge', () => {
    let n = 0; for (const l of of('twin', 9)) for (const s of l.solids.filter((q) => q.k === 'slab' && q.y0 < -19 && q.x1 - q.x0 > 9)) { const w = alone(l), g = man(w, 0, s.x0 + 1, s.y0, { st: 'calm', t: 0, a: s.x0 + 1, b: s.x1 - 1, homeY: s.y0, kind: 'thug' }); w.hero.hid = 1e9; n++; let trip = false; run(w, 9, {}, () => { trip ||= g.st === 'stun'; }); expect([l.id, trip, Math.abs(g.y - s.y0) < 0.05]).toEqual([l.id, false, true]); } expect(n).toBeGreaterThan(3);
  });
  it('a man on the slope can\u2019t stay there', () => { let n = 0; for (const l of of('soft')) { const s = ship(l).skins[0], x = s.cx + s.a * 0.5, c = crown(l, x)!; if (l.solids.some((q) => q.x0 < x && q.x1 > x && Math.abs(q.y0 - c.y) < 3 && q.k === 'slab')) continue; const w = alone(l); w.hero.hid = 1e9; const g = man(w, 0, x, c.y, { st: 'calm', t: 0, pack: 1 }); n++; expect([l.id, run(w, 14, {}, () => g.pack === 2)]).toEqual([l.id, true]); } expect(n).toBeGreaterThan(0); });
});
describe('off the side', () => {
  it('jumping off leaves, on your own parachute, whether you meant it or not', () => {
    for (const l of ALL.slice(0, 14)) for (const ok of [false, true]) { const w = alone(l); if (ok) done(w); put(w, off(l), 3, { st: 'air', vx: 0 }); let chute = false; run(w, 5, {}, () => { chute ||= !!w.hero.canopy; }); expect([l.id, w.over, w.place!.left, chute, w.hero.wounds]).toEqual([l.id, ok ? 2 : 3, true, true, 0]); }
  });
  it('the way out is a jump off the back', () => { for (const l of ALL.slice(0, 14)) { const w = done(alone(l)), e = l.exits[0]; put(w, e.x, e.y); step(w, N); const t = targets(w).find((q) => q.kind === 'exit')!; expect([l.id, t?.label]).toEqual([l.id, 'Jump off']); step(w, { ...N, use: ['exit', t.id] }); run(w, 6); expect([l.id, w.over]).toEqual([l.id, 2]); expect(Math.sign(w.hero.x - e.x)).toBe(aft(l)); } });
  it('nobody strolls off it by accident', () => { for (const l of ALL.slice(0, 20)) { const w = alone(l), e = l.exits[0]; put(w, e.x, e.y); run(w, 4, { mx: aft(l) }); expect([l.id, w.over]).toEqual([l.id, 0]); } });
  it('the aim says when a leap takes you off it', () => {
    let n = 0; for (const l of ALL.slice(0, 10)) for (const a of [0.4, 1, 2.1, 2.7]) { const w = alone(l), v = leapVel(w, Math.cos(a), -Math.sin(a), 1), f = forecast(w, v); step(w, { ...N, leap: v }); for (let i = 0; i < 240 && !w.over && w.hero.st === 'air'; i++) step(w, N); if (f.end === 'land') { n++; expect([l.id, a, w.over]).toEqual([l.id, a, 0]); } } expect(n).toBeGreaterThan(5);
  });
  it('a man with a parachute floats down, and one without doesn\u2019t', () => {
    for (const l of ALL.slice(0, 8)) for (const pack of [1, 0] as const) { const w = alone(l), g = man(w, 0, off(l), 1, { pack, cop: false }); w.hero.hid = 1e9; run(w, 22); expect([l.id, pack, g.st]).toEqual([l.id, pack, pack ? 'ko' : 'dead']); }
  });
  it('but not if you knocked him out first: nobody\u2019s awake to open it', () => {
    for (const l of ALL.slice(0, 8)) for (const o of [{ pack: 1 as const }, { pack: 0 as const }, { pack: 1 as const, cop: true }]) for (const t of [[], COMBOS.paragon.of] as TitleId[][]) { const w = alone(l, [], [], t), g = man(w, 0, off(l), 1, { cop: false, ...o }); w.hero.hid = 1e9; ram(w, g, aft(l) * 9, -4); expect(g.st).toBe('ko'); run(w, 1.6); expect([l.id, o, g.st, w.dying]).toEqual([l.id, o, 'dead', null]); if (!g.cop) expect(w.stats.plunge).toBeGreaterThan(30); }
  });
  it('off the back it opens where you can see it, and he\u2019s awake', () => {
    let n = 0; for (const l of ALL.slice(0, 20)) { const x = aft(l) < 0 ? Math.min(...l.solids.filter((q) => q.k !== 'ground').map((q) => q.x0)) - 1.5 : Math.max(...l.solids.filter((q) => q.k !== 'ground').map((q) => q.x1)) + 1.5, w = alone(l), g = man(w, 0, x, -6, { pack: 1, cop: false, t: 1 }); w.hero.hid = 1e9; let y = 99; run(w, 1, {}, () => { if (g.pack === 2 && y > 90) y = g.y; }); n++; expect([l.id, y < -3.5]).toEqual([l.id, true]); run(w, 21); expect([l.id, g.st]).toEqual([l.id, 'ko']); } expect(n).toBe(20);
  });
  it('letting the gas out never drops a man who\u2019s got one and is awake to open it', () => {
    let over = 0; for (const l of JOBS.slice(0, 12)) { const w = newWorld(l, [], [], [], 0, ['pacifist', 'nokill']); w.hero.hid = 1e9; ship(l).cells.forEach((_, i) => { open(w, i); w.hero.hid = 1e9; }); let was = w.guards.map((g) => g.st as string); const lost: number[] = []; run(w, 8, {}, () => { for (const e of w.ev) if (e.k === 'fx' && e.name === 'plummet' && w.guards[e.g!].pack && was[e.g!] !== 'ko') lost.push(e.g!); was = w.guards.map((g) => g.st); }); over += w.guards.filter((g) => g.pack > 1).length; expect([l.id, lost]).toEqual([l.id, []]); } expect(over).toBeGreaterThan(0);
  });
  it('the men outside wear them, the men inside don\u2019t, and the police always do', () => {
    let on = 0, none = 0; for (const l of ALL) { const w = newWorld(l); for (const g of w.guards) { if (g.cop) { expect(wears(g)).toBe(true); continue; } if (g.pack) on++; else none++; } } expect(on).toBeGreaterThan(60); expect(none).toBeGreaterThan(on);
  });
  it('hostages go one at a time', () => {
    const l = ALL.find((q) => q.hostages.length > 1)!, w = alone(l), at: number[] = []; w.hostages.forEach((q) => { q.st = 'free'; q.x = q.px = l.safe.x; q.y = q.py = l.safe.y; q.wait = 0; }); run(w, 12, {}, () => { w.hostages.forEach((q, i) => { if (q.st === 'safe' && q.out > 0.05 && at[i] === undefined) at[i] = w.tick * DT; }); }); const s = [...at].sort((a, b) => a - b); expect(at.filter((v) => v !== undefined).length).toBe(l.hostages.length); expect(s[1] - s[0]).toBeGreaterThan(0.7); expect(w.hostages.every((q) => q.st === 'safe')).toBe(true);
  });
});
describe('the gas', () => {
  it('opening a valve drops that end of it, and staggers whoever\u2019s aboard', () => {
    for (const l of ALL.filter((q) => q.goal!.k !== 'stop').slice(0, 9)) { const w = alone(l), c = ship(l).cells[0], side = c.side; expect(open(w, 0).label).toBe('Let the gas out'); const g = man(w, 0, l.rooms[0].x0 + 1.5, l.rooms[0].y1, { st: 'calm', t: 0 }); w.hero.hid = 1e9; let out = false; run(w, 4, {}, () => { out ||= g.st === 'stun'; }); expect([l.id, out]).toEqual([l.id, true]); if (Math.abs(side) > 0.2) expect(Math.sign(w.air!.list), l.id).toBe(Math.sign(side)); expect(alt(w)).toBeLessThan(HIGH); expect(flat(w)).toBe(false); expect(w.over).toBe(0); }
  });
  it('everybody near it talks funny', () => { const l = ALL.find((q) => q.goal!.k !== 'stop')!, w = alone(l), c = ship(l).cells[0]; expect(squeaky(w, c.x, c.y)).toBe(false); open(w, 0); expect(squeaky(w, c.x + 1, c.y)).toBe(true); expect(squeaky(w, c.x + 30, c.y)).toBe(false); });
  it('a hole in a bag does the same as the valve', () => { let n = 0; for (const l of ALL) for (const [i, c] of ship(l).cells.entries()) { if (!c.bag || n > 6) continue; n++; const w = alone(l), q = things(w.lv).find((o) => o.k === 'gasbag' && Math.abs(o.x - c.bag!.x) < 0.2 && Math.abs(o.y - c.bag!.y) < 0.2)!; harm(w, q, 99, 0, 0, true); run(w, 0.2); expect([l.id, w.air!.open[i]]).toEqual([l.id, true]); if (l.goal!.k === 'stop') expect(w.items[i]).toBe(true); } expect(n).toBeGreaterThan(3); });
  it('all of it, and it comes down in the street, where you can walk off', () => {
    for (const l of [of('long')[0], of('soft')[0], of('twin')[0]]) { const w = alone(l); w.hero.hid = 1e9; ship(l).cells.forEach((_, i) => { if (!w.air!.open[i]) open(w, i); }); let v = 0; run(w, SINK + 4, {}, () => { v = Math.max(v, w.air!.vs); return w.air!.down > 0; }); expect([l.id, w.air!.down > 0, w.lv.out!.blimp!.street, going(w)]).toEqual([l.id, true, LANDED, 0]); expect(w.over).toBe(0); expect(w.hero.wounds).toBe(0); expect(v).toBeGreaterThan(8);
      const e = w.lv.exits[0]; done(w); put(w, e.x, e.y); step(w, N); expect(targets(w).find((q) => q.kind === 'exit')!.label).not.toBe('Jump off'); put(w, off(l), 0, { st: 'air' }); run(w, 5); expect([l.id, w.over, w.hero.wounds]).toEqual([l.id, 2, 0]); expect(w.hero.y).toBeCloseTo(LANDED, 1); }
  });
});
describe('bring down the blimp', () => {
  it('two or three valves, and the time to do it', () => {
    expect(JOBS.length).toBeGreaterThan(9); for (const l of JOBS) { expect(l.items!.length, l.id).toBe(ship(l).cells.length); expect(things(l).filter((o) => o.k === 'valve').length, l.id).toBe(l.items!.length); expect(l.goal!.secs! % 5).toBe(0); expect(l.goal!.secs, l.id).toBeGreaterThanOrEqual(60); expect(l.goal!.secs, l.id).toBeLessThanOrEqual(110); expect(goalLine(l)).toBe('Bring down the blimp'); }
  });
  it('open them all and down it comes, however late', () => {
    for (const l of JOBS.slice(0, 6)) for (const late of [false, true]) { const w = alone(l), n = l.items!.length; w.hero.hid = 1e9; for (let i = 0; i < n - 1; i++) open(w, i); expect([l.id, w.done]).toEqual([l.id, 0]); if (late) w.fuse = 1.3; open(w, n - 1); expect(w.done, l.id).toBeGreaterThan(0); expect(settled(w)).toBe(true); expect([l.id, run(w, SINK + 5, {}, () => w.air!.down > 0)]).toEqual([l.id, true]); expect(headline(tally(w, 0, 0, 0)).join()).not.toMatch(/undefined|NaN/); }
  });
  it('too late, and it\u2019s in the clouds', () => { const w = alone(JOBS[0]); w.fuse = 0.5; run(w, 8, {}, () => w.over > 0); expect([w.over, w.done, w.hero.st]).toEqual([3, 0, 'ground']); expect(headline(tally(w, 0, 0, 0)).join()).toMatch(/cloud/i); });
  it('jump off early and you haven\u2019t done it', () => { const w = alone(JOBS[1]); put(w, off(w.lv), 3, { st: 'air' }); run(w, 6); expect(w.over).toBe(3); expect(headline(tally(w, 0, 0, 0)).join()).not.toMatch(/undefined|NaN/); });
  it('a Pacifist can do it, and last night\u2019s trouble doesn\u2019t spoil it', () => {
    expect(gentle('stop')).toBe(true); for (const l of JOBS.slice(0, 10)) for (const t of [['man'], ['gun'], ['helmet', 'torch'], ['cut'], ['boards'], ['snipe'], ['bait'], ['hunt']] as Twist[][]) { const o = twist(l, t); expect(flaws(o).filter((f) => f !== 'wrong danger'), `${l.id} ${t}`).toEqual([]); expect(o.goal).toEqual(l.goal); expect(o.items).toEqual(l.items); }
  });
  it('whatever\u2019s wrong with you, it can be done', () => { for (const k of ALL_WOES) { const w = newWorld(JOBS[2], [], [], [], 0, [], 0, [k]); w.guards.forEach((g) => { g.st = 'away'; g.y = 900; }); step(w, N); w.items.forEach((_, i) => { for (let t = 0; t < 6 && !w.items[i]; t++) open(w, i); }); run(w, 0.2); expect(w.done, k).toBeGreaterThan(0); } });
});
describe('and the rest of it', () => {
  it('a world copied halfway down lands the same', () => { const w = alone(JOBS[3]); JOBS[3].items!.forEach((_, i) => open(w, i)); run(w, 2); const c = cloneWorld(w); c.ghost = w.ghost; run(w, 6); run(c, 6); expect([c.air!.down, c.air!.list, c.hero.x, alt(c)]).toEqual([w.air!.down, w.air!.list, w.hero.x, alt(w)]); });
  it('a recording of it plays back the same', () => { const l = JOBS[4], w = newWorld(l, []), r = new Recorder(l.id); for (let i = 0; i < 700; i++) { const c = { ...N, mx: i % 240 < 120 ? 1 : -1, ...(i % 50 === 20 ? { use: ['item', 0] as Cmd['use'] } : {}) }; r.push(c); step(w, c); } const d = load(r.save()), v = newWorld(levelOf(d.lv), d.kit, d.ups); for (const c of d.cmds) step(v, c); expect([v.fuse, v.hero.x, v.items]).toEqual([w.fuse, w.hero.x, w.items]); });
  it('the police come down a rope, and get where they\u2019re going', () => { for (const l of [of('long')[0], of('soft')[0], of('twin')[0]]) { const w = alone(l); w.guards.filter((g) => g.cop).forEach((g) => { g.x = g.y = 900; }); w.place!.go = true; w.cops!.heat = 2; w.cops!.eta = 9.1; w.hero.hid = 1e9; let trip = false; run(w, 24, {}, () => { trip ||= w.guards.some((g) => g.cop && g.st === 'stun'); w.hero.wounds = 0; }); const c = w.guards.filter((g) => g.cop && g.st !== 'away'); expect([l.id, c.length > 1, trip]).toEqual([l.id, true, false]); expect(c.every((g) => g.y < 1), l.id).toBe(true); } });
});
/** Walks there the way you would: along the floor, and up and down whatever's on the way. */
const walk = (w: World, x: number, y: number) => { for (let i = 0; i < 60 / DT; i++) { const h = w.hero, a = spanOf(w, h.x, h.y), b = spanOf(w, x, y), c = { ...N }; if (h.st === 'ground') { if (a === b) { if (Math.abs(h.x - x) < 0.6) return true; c.mx = Math.sign(x - h.x); } else { const r = route(w, a, b); if (!r) return false; const s = w.lv.stairs[r.stair], at = r.dir > 0 ? s.x0 : s.x1; if (Math.abs(h.x - at) > 0.08) c.mx = Math.sign(at - h.x) * (Math.abs(at - h.x) < 1 ? 0.3 : 1); else c.my = r.dir > 0 ? -1 : 1; } } step(w, c); h.wounds = 0; } return false; };
describe('getting to everything', () => {
  const twins = ALL.filter((l) => ship(l).body === 'twin'), deck = (l: Level) => l.rooms.find((r) => r.style === 'deck' && Math.abs(r.y1) < 0.1 && l.doors.filter((d) => Math.abs(d.y) < 0.1 && (Math.abs(d.x - r.x0) < 0.5 || Math.abs(d.x - r.x1) < 0.5)).length === 2)!;
  it('there\u2019s a ladder down to the deck slung between the cabins, from right above it', () => { expect(twins.length).toBeGreaterThan(5); for (const l of twins) { const d = deck(l); expect(d, l.id).toBeTruthy(); const s = l.stairs.find((q) => Math.abs(q.y0) < 0.1 && q.x0 > d.x0 && q.x0 < d.x1)!; expect(s, l.id).toBeTruthy(); const w = alone(l); put(w, s.x1, s.y1); run(w, 4, { my: 1 }, (v) => v.hero.st === 'ground' && Math.abs(v.hero.y) < 0.1); expect([w.hero.y < 0.1 && w.hero.y > -0.1, w.hero.x > d.x0 && w.hero.x < d.x1], l.id).toEqual([true, true]); } });
  it('you can walk to every bomb', () => { const l = ALL.filter((q) => q.goal!.k === 'bomb'); expect(l.length).toBeGreaterThan(8); for (const q of l) for (const o of q.items!) expect(walk(alone(q), o.x, o.y), `${q.id} ${o.x},${o.y}`).toBe(true); });
  it('no two ladders start from the same spot', () => { for (const id of ['blimp-civ-3', 'blimp-3e6o-4', 'blimp-3op1-3', 'blimp-o0x-1', ...ALL.map((q) => q.id)]) { const S = levelOf(id).stairs; S.forEach((s, i) => S.forEach((q, j) => { if (j > i) expect((Math.abs(s.y0 - q.y0) < 0.1 && Math.abs(s.x0 - q.x0) < 1) || (Math.abs(s.y1 - q.y1) < 0.1 && Math.abs(s.x1 - q.x1) < 1), id).toBe(false); })); } });
  it('nothing puts a hole in the floor under a bomb', () => { let n = 0; for (const id of [...ALL.filter((q) => q.goal!.k === 'bomb').slice(0, 6).map((q) => q.id), 'tower-1td-3', 'museum-89-1']) { const l = levelOf(id); for (const o of l.items!) for (const by of [-1.6, -0.8, 0, 0.8, 1.6]) { const w = newWorld(l), s = l.solids.find((q) => q.k === 'slab' && Math.abs(q.y0 - o.y) < 0.05 && q.x0 < o.x && q.x1 > o.x); if (!s) continue; n++; cutFloor(w, s, o.x + by - 1, o.x + by + 1); const t = w.lv.solids.find((q) => q.k === 'slab' && Math.abs(q.y0 - o.y) < 0.05 && q.x0 < o.x + by && q.x1 > o.x + by); if (t) knockThrough(w, { x: o.x + by, y: o.y, vx: 0, vy: 20 }, t, true); expect(w.lv.solids.some((q) => q.k === 'slab' && Math.abs(q.y0 - o.y) < 0.05 && q.x0 <= o.x - 0.7 && q.x1 >= o.x + 0.7) || o.x - s.x0 < 0.8 || s.x1 - o.x < 0.8, `${id} ${o.x} ${by}`).toBe(true); expect(spanOf(w, o.x, o.y), id).toBeGreaterThanOrEqual(0); } } expect(n).toBeGreaterThan(50); });
});
