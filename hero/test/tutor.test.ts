import { describe, expect, it } from 'vitest';
import { down, DT, newWorld, step, targets, type Cmd, type World } from '../src/sim/sim';
import { doom, flat, HOME, JUMP, spring, STAGES, tireless } from '../src/sim/tutor';
import { amble, ENDS, TRAP } from '../src/sim/tutor';
import { AMMO } from '../src/sim/powers';
import { ALL_LOOKS } from '../src/looks';
const N: Cmd = { mx: 0, my: 0 }, open = (id: string) => { const S = STAGES.find((q) => q.id === id)!; return { S, w: newWorld(S.level(), S.kit, [], [], 0, [], 0) }; };
/** Follows the steps in order, as the game does, given a way of playing. */
function play(id: string, how: (w: World, n: number) => Partial<Cmd>, secs = 40) {
  const { S, w } = open(id); let n = 0; const at: number[] = [];
  for (let i = 0; i < secs * 60 && n < S.steps.length; i++) { step(w, { ...N, ...how(w, n) }); tireless(w); if (w.tick % 200 === 0) for (const k of S.kit) if (AMMO[k]) w.hero.ammo[k] = AMMO[k]; while (n < S.steps.length && S.steps[n].done(w)) { n++; at.push(+(i / 60).toFixed(1)); } if (w.over) throw new Error(`${id} over at step ${n}`); const t = S.steps[Math.min(n, S.steps.length - 1)].tip; expect(typeof t === 'function' ? t(w) : t).toBeTruthy(); }
  return { w, n, all: S.steps.length, at };
}
const toward = (w: World, x: number) => Math.sign(x - w.hero.x) * (Math.abs(x - w.hero.x) > 0.1 ? 1 : 0), pin = (w: World): Partial<Cmd> | null => (w.hero.st === 'pin' ? w.guards[w.hero.g]?.st === 'pinned' ? { hit: w.tick % 12 === 0 } : { mx: 1 } : null), man = (w: World) => w.guards.filter((g) => !down(g)).sort((a, b) => Math.abs(a.x - w.hero.x) - Math.abs(b.x - w.hero.x))[0];
/** Walks up and uses whatever's offered. */
const near = (w: World, kind: string): Partial<Cmd> | null => { if (w.hero.st !== 'ground') return {}; const t = targets(w).find((q) => q.kind === kind); return t ? { use: [t.kind, t.id] } : null; }, brawl = (w: World): Partial<Cmd> => { const g = man(w); return pin(w) ?? near(w, 'guard') ?? (g ? w.hero.st === 'ground' && Math.abs(g.x - w.hero.x) < 5 && Math.abs(g.y - w.hero.y) < 0.5 && g.st !== 'calm' && w.tick % 40 === 0 ? { leap: [Math.sign(g.x - w.hero.x) * 9, -3] } : { mx: toward(w, g.x) } : {}); };
describe('the tutorial', () => {
  it('every stage can be done by doing what it says', () => {
    const got = {
      roofs: play('roofs', (w, n) => pin(w) ?? (n === 0 ? { mx: 1 } : w.hero.st !== 'ground' ? {} : w.hero.x < -5.2 ? { mx: 1 } : w.hero.x < -3 ? { leap: [8, -7] } : w.hero.x < 5.6 ? { mx: 1 } : w.hero.x < 8 && w.hero.y < -4 ? { leap: [12, -3.5] } : brawl(w))),
      quiet: play('quiet', (w, n) => (n === 1 && !pin(w) ? near(w, 'switch') ?? { mx: 1 } : brawl(w))),
      held: play('held', (w, n) => (n === 0 ? (w.hero.st === 'stairs' || w.hero.x > 4.2 ? { my: -1, mx: 0 } : { mx: 1 }) : n === 2 ? near(w, 'hostage') ?? { mx: toward(w, w.hostages[0].x) } : { ...brawl(w), ...(w.hero.st === 'stairs' ? { my: -1 } : {}) })),
      tower: play('tower', (w, n) => (n < 2 ? (w.hero.st === 'fly' ? { my: w.hero.y > -11.5 ? -1 : 0, mx: w.hero.y < -10.6 ? 1 : 0 } : w.hero.fuel >= 1 && w.tick % 30 === 0 ? { pick: 'fly' } : {}) : w.hero.st === 'fly' && w.tick % 60 === 0 ? { pick: 'fly' } : brawl(w))),
      might: play('might', (w, n) => (n === 0 ? { pick: 'force' } : w.hero.st === 'pin' && w.hero.tool === 'force' ? { cast: [6, -1] } : w.hero.tool !== 'force' && w.tick % 60 === 0 ? { pick: 'force' } : brawl(w))),
      eyes: play('eyes', (w) => (w.hero.tool !== 'laser' ? (w.tick % 30 === 0 ? { pick: 'laser' } : {}) : w.tick % 60 === 0 && w.hero.ammo.laser ? { cast: [6, 0] } : brawl(w))),
      field: play('field', (w) => (w.hero.field <= 0 && w.hero.ammo.field && w.tick % 30 === 0 ? { pick: 'field' } : brawl(w))),
      alley: play('alley', (w) => near(w, 'hostage') ?? { mx: toward(w, w.hostages[0].x) }),
    }; for (const [k, r] of Object.entries(got)) { console.log(k, r.at.join(' '), '|', r.n < r.all ? JSON.stringify([r.w.hero.st, r.w.hero.x, r.w.hero.y, r.w.hero.tool, r.w.hero.fuel, r.w.guards.map((g) => [g.st, g.x, g.y])]) : ''); } expect(Object.entries(got).map(([k, r]) => [k, r.n])).toEqual(Object.entries(got).map(([k, r]) => [k, r.all])); expect(Object.keys(got)).toEqual(STAGES.map((q) => q.id));
  });
  it('nobody dies in it until somebody has to', () => { for (const q of STAGES.slice(0, -1)) { const w = newWorld(q.level(), q.kit, []); for (let i = 0; i < 60 * 20; i++) step(w, N); expect([q.id, w.hero.wounds, w.over]).toEqual([q.id, 0, 0]); } });
  it('the alley always ends the same way, whatever you do', () => {
    let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, times: number[] = []; const ways: ((w: World) => Partial<Cmd>)[] = [() => ({}), () => ({ mx: -1 }), () => ({ mx: 1 }), (w) => brawl(w), (w) => (w.tick % 50 === 0 ? { leap: [(rnd() - 0.5) * 20, -12] } : { mx: rnd() < 0.5 ? 1 : -1 }), (w) => ({ mx: w.hero.x > -10 ? -1 : 0, my: 1, use: near(w, 'switch')?.use }), (w) => (w.hero.st === 'cling' ? { my: -1 } : w.tick % 30 === 0 ? { leap: [-9, -11] } : {})];
    for (const how of [...ways, ...ways, ...ways]) { const { w } = open('alley'); for (const g of w.guards) g.st = 'away'; w.hostages[0].st = 'safe'; w.hero.x = w.hero.px = rnd() * 6 - 2; step(w, N); spring(w); expect(w.hero.kit).toEqual([]); const t0 = w.tick; while (!w.over && w.tick - t0 < 60 * 20) { step(w, { ...N, ...how(w) }); doom(w, (w.tick - t0) * DT); } times.push((w.tick - t0) / 60); expect(w.over).toBe(1); }
    console.log(times.map((t) => t.toFixed(1)).join(' ')); expect(Math.max(...times)).toBeLessThan(12.5); expect(Math.min(...times)).toBeGreaterThan(1);
  });
  it('and out of the window', () => { const w = newWorld(flat(), [], []); let t = 0; while (!amble(w.hero, HOME.sill, 2.1, DT) && t++ < 600); expect(w.hero.x).toBeCloseTo(HOME.sill, 1); w.hero.px = w.hero.x; step(w, { ...N, leap: JUMP }); for (let i = 0; i < 40; i++) step(w, N); expect(w.panes.some((p) => p.st !== 0)).toBe(true); expect(w.hero.x).toBeGreaterThan(HOME.pane + 1); expect(w.over).toBe(0); });
  it('his costume was never yours', () => { expect(ALL_LOOKS).not.toContain('splendid'); expect(TRAP[TRAP.length - 1].w).toBe('me'); expect(ENDS.l).toBe(-ENDS.r); });
});
