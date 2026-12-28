import { describe, expect, it } from 'vitest';
import { generate, newCode, SORTS } from '../src/sim/gen';
import { OUTSIDE } from '../src/sim/out';
import { LEVELS, type Level } from '../src/sim/level';
import { cloneWorld, newWorld, step, type Cmd, type World } from '../src/sim/sim';
import { bill, burst, harm, lamps, pounds, silenced, things, whole, type Thing } from '../src/sim/wreck';
import { judge, nobody, type Feat, type TitleId } from '../src/sim/titles';
import type { PowerId } from '../src/sim/powers';
import { tally } from '../src/headline';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60 && !w.over; i++) step(w, { ...N, ...c }); return w; }, y = -6.8;
/** Second floor of Mercer Street, with this to break and nobody about but `men`. */
const at = (kit: PowerId[], ups: string[], props: [string, number][], men: [number, number, object?][] = [], x = 14, titles: TitleId[] = []) => {
  const lv: Level = { ...LEVELS.mercer(), props: props.map(([k, x]) => ({ k, x, y })) }, w = newWorld(lv, kit, ups, [], 0, titles); Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1, focus: 3 });
  w.guards.forEach((g) => { const m = men.find(([i]) => i === g.id); Object.assign(g, m ? { x: m[1], px: m[1], y, py: y, top: y, homeY: y, a: m[1], b: m[1], waitT: 999, wait: 999, f: 1, ...m[2] } : { st: 'ko', tallied: true, found: true, x: 500, px: 500 }); }); return w;
};
const cast = (w: World, k: PowerId, d?: [number, number]) => { step(w, { ...N, pick: k }); if (d) { step(w, N); step(w, { ...N, cast: d }); } return w; }, gone = (w: World, i = 0) => !whole(w, things(w.lv)[i]), F: Feat = { felled: 1, men: 3, dead: 0, friendly: 0, spotted: 1, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 0, walls: 0, burst: 0, left: false, boom: false, broke: [] };
describe('things to break', () => {
  it('everything drawn in every place can be broken, costs something, and is where it looks', () => {
    let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), none = new Set<string>(); let n = 0;
    for (const s of [...SORTS, ...OUTSIDE, 'mech' as const]) for (let i = 0; i < 6; i++) { const lv = generate(newCode(s, i, rnd)), l = things(lv); for (const q of l) { n++; expect(q.cost).toBeGreaterThan(0); expect(q.hp).toBeGreaterThan(0); expect(q.x1).toBeGreaterThan(q.x0); expect(q.y1).toBeGreaterThan(q.y0); expect(q.y1).toBeLessThan(q.y + 0.03); } lv.props.forEach((p, i) => { if (!l.some((q) => q.i === i) && !lv.items?.some((q) => Math.abs(q.x - p.x) < 1.15 && Math.abs(q.y - p.y) < 0.5)) none.add(p.k); }); expect(new Set(l.map((q) => q.i)).size).toBe(l.length); }
    expect([...none]).toEqual([]); expect(n).toBeGreaterThan(1500);
  }, 40000);
  it('a blast wrecks what it hits and leaves the rest', () => {
    const w = cast(at(['blast'], [], [['sofa', 16], ['tv', 11], ['vault', 17.2]]), 'blast', [4, 0]); expect([gone(w), gone(w, 1), gone(w, 2)]).toEqual([true, false, false]); expect(w.harm[2]).toBeGreaterThan(0); expect(w.stats.smashed).toBe(1); expect(bill(w)).toEqual({ sum: 1250, most: 'sofa' });
  });
  it('getting about quietly breaks nothing', () => {
    const w = at([], [], [['vase', 15.5], ['tv', 17], ['banquet', 19.5]]); run(w, 1.2, { mx: 1 }); step(w, { ...N, leap: [5, -3] }); run(w, 1.5, { mx: 1 }); expect(w.hero.x).toBeGreaterThan(17); expect(w.stats.smashed).toBe(0); expect(w.stats.noise).toBeLessThan(6);
  });
  it('a giant doesn\u2019t go round the furniture, and neither does a charge', () => {
    const g = cast(at(['grow'], [], [['desk', 16.5], ['sofa', 18.6]]), 'grow'); run(g, 3, { mx: 1 }); expect([gone(g), gone(g, 1)]).toEqual([true, true]); const b = cast(at(['bull'], [], [['desk', 16.5], ['shelf', 18.2]]), 'bull'); run(b, 1.2); expect(gone(b)).toBe(true);
  });
  it('men land in things, and that counts as you', () => {
    const w = cast(at(['blast'], [], [['tv', 19]], [[3, 16.2]]), 'blast', [4, 0]); run(w, 1); expect(gone(w)).toBe(true); expect(w.stats.smashed).toBe(1);
  });
  it('barrels go off, throw everybody about, set off the next lot, and kill nobody', () => {
    const w = at(['quick'], [], [['barrels', 19], ['barrels', 21.6]], [[3, 20.2], [4, 24]]); Object.assign(w.hero, { hid: 99 }); harm(w, things(w.lv)[0], 1, 5, 0, true); expect(w.bangs).toEqual([]); harm(w, things(w.lv)[0], 1, 5, 0, true); expect(w.bangs.length).toBe(1); run(w, 1.2); expect(gone(w, 1)).toBe(true); expect(w.guards[3].st).toBe('ko'); expect(w.guards.some((g) => g.st === 'dead')).toBe(false); expect(w.guards[4].st).not.toBe('calm');
  });
  it('shoot every light and the room goes dark for good; one isn\u2019t enough', () => {
    const w = at([], [], []), l = things(w.lv).filter((q) => q.k === 'lamp'), room = l.find((q) => lamps(w.lv.rooms[q.room]).length > 1)!.room, mine = l.filter((q) => q.room === room); w.lights[room] = true; harm(w, mine[0], 1, 0, 0, true); expect(w.lights[room]).toBe(true); for (const q of mine) harm(w, q, 1, 0, 0, true); expect(w.lights[room]).toBe(false); expect(w.blown[room]).toBeGreaterThan(999);
  });
  it('they hear it, and only once however much goes', () => {
    const w = at([], [], [['tv', 16], ['sofa', 17], ['desk', 18]], [[3, 22, { f: 1 }]]); burst(w, 17, y, 3, true); const n = w.ev.filter((e) => e.k === 'noise').length; step(w, N); run(w, 0.5); expect(n).toBe(0); expect(w.stats.smashed).toBeGreaterThanOrEqual(3); expect(['curious', 'search']).toContain(w.guards[3].st);
  });
  it('wet things leave a puddle, and somebody finds it', () => {
    const w = at([], [], [['tank', 18]], [[3, 21, { f: -1, st: 'search', tx: 15, ty: y, urge: 0, delay: 0 }]]); w.hero.hid = 99; harm(w, things(w.lv)[0], 1, 0, 0, true); w.din = null; expect(w.wet[0]).toMatchObject({ x: 18, n: 2, spill: true }); let slid = false; for (let i = 0; i < 300 && !slid; i++) { step(w, N); slid = w.ev.some((e) => e.k === 'fx' && e.name === 'skid'); } expect(slid).toBe(true);
  });
  it('turn the music off and they can hear again', () => {
    const lv = generate('club-8guk-0'), w = newWorld(lv), dj = things(lv).find((q) => q.does === 'music')!; expect(silenced(w)).toBe(false); harm(w, dj, 9, 0, 0, true); expect(silenced(w)).toBe(true);
  });
  it('floats while there\u2019s no gravity, and lands hard', () => {
    const w = cast(at(['lift'], [], [['tv', 16], ['vault', 18]], [[3, 17]]), 'lift'); run(w, 1); expect(w.adrift).toBeTruthy(); expect(gone(w)).toBe(false); run(w, 5); expect(w.adrift).toBeNull(); expect([gone(w), gone(w, 1)]).toEqual([true, false]);
  });
  it('a hard enough shove puts it through the window', () => {
    const lv = LEVELS.mercer(), k = lv.panes.findIndex((p) => !p.flat && p.y0 < y - 0.5 && p.y1 > y - 2.5), p = lv.panes[k], d = p.x0 > 18 ? 1 : -1, w = at([], [], [['tv', p.x0 - d * 1.6]]); harm(w, things(w.lv)[0], 1, d * 6, 0, true); expect(w.panes[k].st).toBe(0); const v = at([], [], [['tv', p.x0 - d * 1.6]]); harm(v, things(v.lv)[0], 1, d * 13, 0, true); expect(v.panes[k].st).toBe(2);
  });
  it('time going back mends it, and a guess never breaks anything', () => {
    const w = at(['blast'], [], [['tv', 16]]), g = cloneWorld(w); cast(g, 'blast', [4, 0]); expect(g.stats.smashed).toBe(1); expect(gone(w)).toBe(false); const r = at(['rewind', 'blast'], [], [['tv', 16]]); run(r, 1); cast(r, 'blast', [4, 0]); expect(gone(r)).toBe(true); run(r, 0.5); step(r, { ...N, pick: 'rewind' }); run(r, 0.1); expect(gone(r)).toBe(false);
  });
  it('makes a Loose Cannon of you, and goes in the paper', () => {
    expect(judge(judge(nobody(), { ...F, smashed: 12 }), { ...F, smashed: 12 }).won).toContain('cannon'); expect(judge(judge(nobody(), { ...F, smashed: 9 }), { ...F, smashed: 9 }).won).not.toContain('cannon'); const n = { ...nobody(), worn: ['cannon'] as TitleId[] }; expect(judge(n, { ...F, smashed: 1 }).worn).toEqual(['cannon']); expect(judge(n, F).worn).toEqual([]);
    const w = at([], [], [['piano', 18], ['tv', 16]]); for (const q of things(w.lv)) if (q.k !== 'lamp') harm(w, q, 9, 0, 0, true); expect(tally(w, 0, 0, 0)).toMatchObject({ smashed: 2, bill: 28650, most: 'piano' }); expect([pounds(28650), pounds(1240000), pounds(900), pounds(2000000)]).toEqual(['\u00a328,650', '\u00a31.2m', '\u00a3900', '\u00a32m']);
  });
  it('the same thing happens every time', () => {
    const go = () => { const w = newWorld(generate('house-1dvt-1'), ['grow', 'blast'], [], [], 0, []); const o: Thing[] = things(w.lv); for (let i = 0; i < 900 && !w.over; i++) step(w, { ...N, mx: i % 300 < 200 ? 1 : -1, ...(i === 200 ? { pick: 'grow' as PowerId } : {}), ...(i % 160 === 80 ? { leap: [7, -3] as [number, number] } : {}) }); return JSON.stringify([w.harm, w.stats, w.hero.x, o.length]); }; expect(go()).toBe(go());
  });
});
