import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { type PowerId } from '../src/sim/powers';
import { Scout } from '../src/reel';
import { down, newWorld, step, targets, upright, type Cmd, type Guard, type World, was0 } from '../src/sim/sim';

/** The silly things you can do with some of them. */
const N: Cmd = { mx: 0, my: 0 }, y = F[2];
function room(kit: PowerId[], men: [number, Partial<Guard>][], ups: string[] = []): World {
  const base = LEVELS.mercer(), lv = { ...base, solids: [...base.solids, { k: 'slab' as const, x0: 10, x1: 25.7, y0: y, y1: y + 0.3 }] }, w = newWorld(lv, kit, ups);
  w.guards.forEach((q, i) => { const m = men[i]; Object.assign(q, m ? { x: m[0], px: m[0], y, py: y, top: y, homeY: y, a: m[0], b: m[0], waitT: 99, f: 1, kind: 'gun', look: 'gun', helm: false, ...m[1] } : { st: 'ko', found: true, x: 500, px: 500 }); });
  Object.assign(w.hero, { x: 14, px: 14, y, py: y, peak: y, st: 'ground', f: 1, focus: 3 }); w.lights.fill(true); return w;
}
const run = (w: World, c: Partial<Cmd> = {}, n = 1) => { const ev: string[] = []; for (let i = 0; i < n; i++) { w.hero.inv = 9; step(w, { ...N, ...(i ? {} : c) }); for (const e of w.ev) if (e.k === 'fx') ev.push(e.name); else if (e.k === 'say') ev.push(e.text); } return ev; };
const label = (w: World, id: number) => targets(w).find((t) => t.id === id && ['guard', 'laces'].includes(t.kind))?.label;
describe('tricks', () => {
  it('a frog can be punted into somebody', () => {
    const w = room(['hex'], [[15.1, { st: 'stun', t: 12, frog: 12 }], [19.5, { f: 1 }]]); run(w); expect(label(w, 0)).toBe('Punt'); const ev = run(w, { use: ['guard', 0] }, 90); expect(ev).toContain('punt'); expect(w.guards[0].st).toBe('ko'); expect(w.guards[1].st).toBe('ko'); expect(w.guards[0].frog).toBeGreaterThan(0);
  });
  it('a frog lands on its feet, wherever it lands', () => {
    const w = room(['hex'], [[24.5, { st: 'stun', t: 12, frog: 12 }]]); w.hero.x = w.hero.px = 23.6; w.lv = { ...w.lv, solids: w.lv.solids.filter((s) => s.k !== 'wall'), panes: [], doors: [] }; w.panes = []; w.doors = []; run(w); run(w, { use: ['guard', 0] }, 240); expect(w.guards[0].st).toBe('ko'); expect(w.guards[0].y).toBeGreaterThan(y + 3);
  });
  it('a floating man can be booted across the room, and takes others with him', () => {
    const w = room(['lift'], [[15.2, {}], [19.4, {}]]); run(w, { pick: 'lift' }, 60); expect(w.guards[0].float).toBeGreaterThan(0); expect(label(w, 0)).toBe('Boot'); run(w, { use: ['guard', 0] }, 120); expect(down(w.guards[0])).toBe(true); expect(down(w.guards[1])).toBe(true); expect(w.guards[0].x).toBeGreaterThan(17);
  });
  it('laces: nothing till he takes a step', () => {
    const w = room(['shrink'], [[14.6, { st: 'calm' }]]); run(w, { pick: 'shrink' }, 20); expect(label(w, 0)).toBe('Tie his laces'); run(w, { use: ['laces', 0] }, 60); expect(w.guards[0].was.laced).toBe(true); expect(upright(w.guards[0])).toBe(true); expect(label(w, 0)).toBeUndefined();
    Object.assign(w.guards[0], { a: 16, b: 24, waitT: 0 }); run(w, {}, 240); expect(w.guards[0].st).toBe('ko'); expect(w.guards[0].was.laced).toBe(false);
  });
  it('he stops for your money, and doesn\u2019t see you while he\u2019s down there', () => {
    const w = room(['coin'], [[18, { f: 1 }]]); run(w, { pick: 'coin' }, 2); run(w, { cast: [8.5, 1.1] }, 2); expect(w.money).not.toBeNull(); let bent = 0, saw = 0; const said: string[] = []; for (let i = 0; i < 900 && w.money; i++) { said.push(...run(w)); if (w.guards[0].stoop > 0) { bent++; w.guards[0].f = -1; if (w.guards[0].seen) saw++; } }
    expect(bent).toBeGreaterThan(80); expect(saw).toBe(0); expect(said).toContain('pocket'); expect(w.money).toBeNull(); expect(w.guards[0].st).toBe('calm');
  });
});
describe('disguise', () => {
  it('leaves him in his underwear, and takes the nearest one who\u2019s still got a suit', () => {
    const w = room(['guise'], [[14.8, { st: 'ko' }], [15.4, { st: 'ko', look: 'thug', kind: 'thug' }]]); run(w, { pick: 'guise' }, 2); expect(w.hero.guise).toBeGreaterThan(0); expect(w.hero.garb).toBe(0); expect(w.guards[0].was.robbed).toBe(true);
    w.hero.guise = 0; run(w, { pick: 'guise' }, 2); expect(w.hero.garb).toBe(1); expect(w.guards[1].was.robbed).toBe(true);
  });
  it('whoever finds him wants to know about the trousers', () => {
    const w = room(['guise'], [[14.8, { st: 'ko', was: { ...was0(), robbed: true } }], [19, { f: -1, a: 12, b: 20, waitT: 0 }]]); w.hero.x = w.hero.px = 24.5; w.hero.hid = 99; expect(run(w, {}, 300)).toContain('Where are his trousers?');
  });
  it('without a body it\u2019s whatever he had with him', () => { const w = room(['guise'], [], ['guise.quick']); run(w, { pick: 'guise' }, 2); expect(w.hero.guise).toBeGreaterThan(0); expect(w.hero.garb).toBe(-1); });
});
describe('the highlights', () => {
  const film = (w: World, c: Partial<Cmd>, n: number) => { const s = new Scout(); for (let i = 0; i < n; i++) { w.hero.inv = 9; step(w, { ...N, ...(i ? {} : c) }); s.see(w, i); } return s.cut(0).filter((q) => !['mess', 'wreck'].includes(q.kind)).map((q) => q.line); };
  it('know a good kick when they see one', () => { const w = room(['hex'], [[15.1, { st: 'stun', t: 12, frog: 12 }], [19.5, { f: 1 }]]); run(w); expect(film(w, { use: ['guard', 0] }, 200)).toEqual(['Over the bar']); });
  it('and aren\u2019t impressed by a power that hits nobody, unless it cost a fortune', () => { for (const k of ['huff', 'melt', 'lift', 'magnet'] as PowerId[]) { const w = room([k], []); expect(film(w, { pick: k }, 200), k).toEqual([]); } });
});
