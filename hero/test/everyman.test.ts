import { describe, expect, it } from 'vitest';
import { generate } from '../src/sim/gen';
import { lightAt, roomAt } from '../src/sim/sim';
import { down, newWorld, step, type Cmd, type World } from '../src/sim/sim';
import type { PowerId } from '../src/sim/powers';
const N: Cmd = { mx: 0, my: 0 };
const lair = (n: number, kit: PowerId[] = [], ups: string[] = []) => newWorld(generate(`everyman-7k3${n}-5`), kit, ups);
/** Him or one of his copies, alone, with you a few steps in front of him and the room to do it in. */
const facing = (fake: boolean, d: number, kit: PowerId[] = [], ups: string[] = []): [World, number] => { for (let n = 0; n < 9; n++) { const w = lair(n, kit, ups); for (let i = 0; i < w.guards.length; i++) { const g = w.guards[i]; if (g.st === 'away' || (fake ? !g.fake : !g.boss)) continue; const r = w.lv.rooms.find((o) => g.x > o.x0 && g.x < o.x1 && Math.abs(o.y1 - g.y) < 0.2); if (!r) continue; const s = r.x1 - g.x > d + 0.8 ? 1 : g.x - r.x0 > d + 0.8 ? -1 : 0; if (!s) continue; w.guards.forEach((o, k) => { if (k !== i && ((!o.fake && !o.boss) || w.lv.guards[k]?.off)) Object.assign(o, { st: 'away', x: 900, y: 900 }); else if (k !== i) Object.assign(o, { waitT: 99, st: 'stun', t: 99 }); }); w.hostages = []; Object.assign(g, { waitT: 99, f: -s }); Object.assign(w.hero, { x: g.x + s * d, px: g.x + s * d, y: g.y, py: g.y, peak: g.y, st: 'ground', f: -s, inv: 99 }); return [w, i]; } } throw new Error('no room'); };
const run = (w: World, s: number, c: Partial<Cmd> = {}) => { const f: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, i ? N : { ...N, ...c }); for (const e of w.ev) if (e.k === 'fx') f.push(e.name); } return f; };
const WAYS: Record<string, [PowerId[], string[], number, (w: World, i: number, s: number) => string[]]> = {
  gun: [[], [], 3, (w, _, s) => { Object.assign(w.hero, { gun: true, rounds: 6 }); return [run(w, 0.8, { shoot: [s, -0.08] }), run(w, 0.8, { shoot: [s, -0.08] })].flat(); }],
  'the ice, then tied': [['ice'], ['ice.hold'], 1, (w, i) => { w.guards[i].ice = 6; w.guards[i].st = 'stun'; w.guards[i].t = 6; return run(w, 4, { use: ['tie', i] }); }],
  'a quiet one from behind': [[], [], 1, (w, i, s) => { w.guards[i].f = s; return run(w, 4, { use: ['guard', i] }); }],
  'pressure point': [['nerve'], [], 1, (w) => run(w, 1, { pick: 'nerve' })],
};
describe('Mister Everyman', () => {
  it('a copy goes up in smoke and the real one goes down, however you do it', () => { for (const [k, [kit, ups, d, go]] of Object.entries(WAYS)) for (const fake of [true, false]) {
    const [w, i] = facing(fake, d, kit, ups), f = go(w, i, Math.sign(w.guards[i].x - w.hero.x));
    expect([k, fake, w.guards[i].st === 'away', down(w.guards[i]), f.filter((q) => q === 'pop').length]).toEqual([k, fake, fake, !fake, fake ? 1 : 3]); expect([w.stats.felled > 0 && fake, !!(w.done || w.cleared)], k).toEqual([false, !fake]); expect(['ground', 'air']).toContain(w.hero.st);
  } });
  it('nothing but the dark tells them apart, and every one of them can be put in the dark', () => { for (let n = 0; n < 9; n++) { const w = lair(n), l = w.guards.filter((g) => (g.fake || g.boss) && g.st !== 'away'); expect(l.length).toBe(4); expect(new Set(l.map((g) => [g.kind, g.helm, g.look, g.bare].join())).size, `lair ${n}`).toBe(1); for (const g of l) { const r = roomAt(w.lv, g.x, g.y - 0.8); expect(r, `lair ${n}`).toBeGreaterThanOrEqual(0); w.lights = w.lights.map((v, i) => (i === r ? false : v)); } run(w, 0.05); for (const g of l) if (!w.lv.panes.some((p) => Math.abs((p.x0 + p.x1) / 2 - g.x) < 4)) expect(lightAt(w, g.x, g.y - 0.8), `lair ${n}`).toBe('dark'); } });
});
