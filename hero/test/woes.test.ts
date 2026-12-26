import { describe, expect, it } from 'vitest';
import { tally } from '../src/headline';
import { roomy } from '../src/sim/famous';
import { levelOf } from '../src/sim/gen';
import { LEVELS } from '../src/sim/level';
import { crooks } from '../src/sim/police';
import type { PowerId } from '../src/sim/powers';
import { load, Recorder } from '../src/sim/replay';
import { CALLS, firsts, forget, grade, newRun, pool, scout } from '../src/sim/run';
import { cloneWorld, forecast, hurt, kill, knockOut, lightAt, newWorld, noise, step, targets, wake, type Cmd, type Guard, type World } from '../src/sim/sim';
import { LAG, MACS, NEXT } from '../src/sim/tail';
import type { TitleId } from '../src/sim/titles';
import { UPS } from '../src/sim/ups';
import { ALL_WOES, CLAP, FLASH, flashing, inSight, known, MOST, ROLL, rumbling, WOES, type WoeId } from '../src/sim/woes';
import { fresh, unlock } from '../src/sim/week';
import { things } from '../src/sim/wreck';
const N: Cmd = { mx: 0, my: 0 }, y = -6.8;
const run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60 && !w.over; i++) step(w, { ...N, ...c }); return w; };
const said = (w: World, s: number, c: Partial<Cmd> = {}) => { const l: string[] = []; for (let i = 0; i < s * 60 && !w.over; i++) { step(w, { ...N, ...c }); for (const e of w.ev) if (e.k === 'say') l.push((e as unknown as { text: string }).text); else if (e.k === 'fx') l.push(e.name); } return l; };
/** Second floor of Mercer Street, with these men up and the rest a long way off. */
const at = (woes: WoeId[], men: [number, number, object?][] = [], x = 14, titles: TitleId[] = [], kit: PowerId[] = [], wounds = 0) => {
  const w = newWorld({ ...LEVELS.mercer(), training: undefined }, kit, [], [], 0, titles, wounds, woes); Object.assign(w.hero, { x, px: x, y, py: y, peak: y, f: 1 });
  w.guards.forEach((g) => { if (g.tail) return; const m = men.find(([i]) => i === g.id); Object.assign(g, m ? { x: m[1], px: m[1], y, py: y, top: y, homeY: y, a: m[1], b: m[1], waitT: 99, wait: 99, helm: false, ...m[2] } : { st: 'ko', found: true, tied: true, put: 2, x: 500, px: 500 }); }); return w;
};
/** Nobody home but you and him, and a man in a block of ice so that it isn't over. */
const alone = (code: string, titles: TitleId[] = []) => { const w = newWorld(levelOf(code), [], [], [], 0, titles, 0, ['paranoia']); w.cops = null; w.guards.forEach((g) => { if (!g.tail) Object.assign(g, g.id === 0 ? { st: 'stun', t: 9999, ice: 9999 } : { st: 'ko', found: true, tied: true, put: 2, x: 500, px: 500 }); }); return { w, him: (): Guard => w.guards[w.tail!.id] }; };

describe('complications', () => {
  it('there are nine, you can have three, and none of them turns up in the tutorial', () => {
    expect([ALL_WOES.length, MOST]).toEqual([9, 3]); for (const k of ALL_WOES) { expect(WOES[k].does.length, k).toBeLessThan(75); expect(WOES[k].does).toMatch(/\.$/); }
    const w = newWorld({ ...LEVELS.mercer(), training: true } as never, [], [], [], 0, [], 0, ALL_WOES); expect(w.woes).toEqual([]); expect(w.tail).toBe(null); expect(newWorld(LEVELS.mercer()).woes).toEqual([]);
  });
  it('a call played with them plays back the same', () => {
    const go = (cmds: Cmd[], woes: WoeId[]) => { const w = newWorld(levelOf('tower-i7pq-2'), ['blast'], [], [], 0, [], 0, woes); for (const c of cmds) step(w, c); return [w.hero.x, w.hero.y, w.hero.wounds, w.hic, w.sky, w.tail?.x, w.tail?.i, ...w.guards.map((g) => g.x)]; };
    const rec = new Recorder('tower-i7pq-2', ['blast'], [], [], false, 0, [], 0, [], ['storm', 'hiccups', 'paranoia']), l: Cmd[] = []; for (let i = 0; i < 1500; i++) { const c: Cmd = { mx: i % 400 < 260 ? 1 : i % 400 < 300 ? -1 : 0, my: 0, ...(i % 330 === 200 ? { leap: [7, -7] as [number, number] } : {}) }; l.push(c); rec.push(c); }
    const d = load(rec.save()); expect(d.woes).toEqual(['storm', 'hiccups', 'paranoia']); expect(go(d.cmds, d.woes)).toEqual(go(l, ['storm', 'hiccups', 'paranoia'])); expect(load(JSON.stringify({ ...JSON.parse(rec.save()), woes: ['storm', 'nonsense'] })).woes).toEqual(['storm']);
  });
  it('they come with your first win, and the ones you\u2019ve got through a week with are kept', () => {
    const r = newRun(); r.origin = 'gadget'; r.foe = 'lord'; for (let i = 0; i < CALLS; i++) r.done.push({ id: i === CALLS - 1 ? 'lord-7k31-6' : 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false, ...(i === CALLS - 1 ? { boss: 'ko' } : {}) } as never);
    const [p, won] = unlock(fresh(), r, true); expect(p.beat).toEqual(['lord']); expect(won.woes).toBe(true); expect(p.woes ?? []).toEqual([]); const [q, again] = unlock(p, { ...r, woes: ['blind', 'storm'] }, true); expect(again.woes).toBe(false); expect(q.woes).toEqual(['blind', 'storm']);
  });
});

describe('Blindness', () => {
  it('you aren\u2019t told about anybody you can\u2019t see, and nothing else about the world changes', () => {
    const w = at(['blind'], [[0, 17], [1, 24]]); expect([inSight(w, 17, y), inSight(w, 24, y)]).toEqual([true, false]); const k = known(w); expect([k.guards[0].x, k.guards[1].st]).toEqual([17, 'away']); expect([w.guards[1].x, w.guards[1].st]).toEqual([24, 'calm']);
    const o = at([], [[0, 17], [1, 24]]); expect(known(o)).toBe(o); const a = run(at(['blind'], [[0, 17, { f: 1 }], [1, 24, { f: 1 }]]), 3), b = run(at([], [[0, 17, { f: 1 }], [1, 24, { f: 1 }]]), 3); expect(a.guards.map((g) => [g.x, g.st])).toEqual(b.guards.map((g) => [g.x, g.st]));
  });
});

describe('Amnesia', () => {
  it('one power a night, never last night\u2019s, and it comes with more of its upgrades as the week goes on', () => {
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (const o of ['gadget', 'alien', 'rad', 'occult', 'beast', 'skill', 'none', 'any'] as const) {
      const r = newRun(), got: string[] = []; r.origin = o; r.woes = ['amnesia']; for (let n = 0; n < CALLS; n++) { const k = forget(r, rnd); expect(r.kit).toEqual([k]); expect(got[got.length - 1]).not.toBe(k); if (new Set(got).size < 4) expect(got).not.toContain(k); got.push(k); expect(r.ups.every((u) => UPS[u].p === k)).toBe(true); expect(r.ups.length).toBeLessThanOrEqual([0, 1, 1, 2, 2, 3, 3][n]); expect(r.woke).toBe(n); r.done.push({ id: 'x', a: '', b: '', dead: 0, saved: 0, lost: 0, left: false }); }
    }
  });
});

describe('Thin Skin', () => {
  it('one bullet does it', () => { const a = at(['thin']); hurt(a, 1); expect(a.hero.st).toBe('dead'); const b = at([]); hurt(b, 1); expect(b.hero.st).not.toBe('dead'); });
  it('and Grow back isn\u2019t on offer', () => { expect(pool({ knows: [], woes: ['thin'] })).not.toContain('regrow'); expect(pool({ knows: ['regrow'], woes: ['thin'] })).not.toContain('regrow'); expect(pool({ knows: ['regrow'] })).toContain('regrow'); expect(firsts('any', () => 0.4, ['regrow'], ['regrow'], ['thin'])).not.toContain('regrow'); });
});

describe('Monday Blues', () => {
  it('Monday starts where Thursday does, and Sunday\u2019s no worse than it was', () => {
    const r = newRun(); expect(grade(r)).toBe(0); r.woes = ['monday']; expect(grade(r)).toBe(3); expect(scout(r, () => 0.37).every((c) => c.endsWith('-3'))).toBe(true); r.done.length = 5; expect(grade(r)).toBe(CALLS - 2); r.done.length = 1; expect(grade(r)).toBe(4);
  });
});

describe('Hiccups', () => {
  it('now and then, and a man in the next room hears them', () => {
    const w = at(['hiccups'], [[0, 18, { f: 1 }]]), l = said(w, 30); expect(l.filter((n) => n === 'hic').length).toBeGreaterThanOrEqual(1); expect(l.indexOf('hic0')).toBeLessThan(l.indexOf('hic')); expect(w.guards[0].st).not.toBe('calm');
    const o = at([], [[0, 18, { f: 1 }]]); expect(said(o, 30)).not.toContain('hic'); expect(o.guards[0].st).toBe('calm');
  });
  it('a fright sees them off for a bit, and holding your breath for good', () => {
    const w = at(['hiccups'], []); w.hic = 2; hurt(w, 1); step(w, N); expect(w.hic).toBeGreaterThan(20); const l = said(w, 20); expect(l).not.toContain('hic'); w.lastK = 'breath'; step(w, N); expect(w.hic).toBe(-1); expect(said(w, 40)).not.toContain('hic');
  });
});

describe('Insomnia', () => {
  it('men you knock out get up again, unless you tie them up', () => {
    const w = at(['insomnia'], [[0, 15, {}], [1, 24, {}], [2, 26, { f: 1 }]], 20); w.hero.hid = 999; knockOut(w, w.guards[0], true); knockOut(w, w.guards[1], true); w.guards[1].tied = true; expect(w.guards[0].nap).toBeGreaterThan(20);
    const l: string[] = []; for (let i = 0; i < 34 * 60; i++) { w.hero.hid = 9; step(w, N); for (const e of w.ev) if (e.k === 'fx') l.push(e.name); } expect(l).toContain('stir'); expect(w.guards[0].st).not.toBe('ko'); expect([w.guards[1].st, w.guards[1].tied]).toEqual(['ko', true]);
    const o = at([], [[0, 15, {}], [2, 26, { f: 1 }]], 20); knockOut(o, o.guards[0], true); for (let i = 0; i < 34 * 60; i++) { o.hero.hid = 9; step(o, N); } expect(o.guards[0].st).toBe('ko');
  });
  it('you\u2019re told you can tie them up', () => { const w = at(['insomnia'], [[0, 14.7, {}]]); knockOut(w, w.guards[0], true); w.guards[0].x = w.guards[0].px = 14.6; run(w, 0.5); expect(targets(w).some((t) => t.kind === 'tie' && t.id === 0)).toBe(true); });
});

describe('Under the Weather', () => {
  it('lightning shows everyone where you are, and thunder hides the noise', () => {
    const w = at(['storm'], [[0, 60]]); w.lights.fill(false); let lit = 0, dark = 0, roll = 0; const see = () => lightAt(w, w.hero.x, w.hero.y); const l: string[] = []; for (let i = 0; i < 60 * 60; i++) { step(w, N); for (const e of w.ev) if (e.k === 'fx') l.push(e.name); if (flashing(w)) { lit++; expect(see()).toBe('lit'); } else if (w.sky > FLASH) { dark++; expect(see()).toBe('dark'); } if (rumbling(w)) roll++; }
    expect(l.filter((n) => n === 'lightning').length).toBeGreaterThanOrEqual(3); expect(l.filter((n) => n === 'thunder').length).toBeGreaterThanOrEqual(3); expect(lit).toBeGreaterThan(60); expect(dark).toBeGreaterThan(1000); expect(roll / 60).toBeGreaterThan(ROLL * 2);
    const hear = (sky: number) => { const q = at(['storm'], [[0, 20, { f: 1 }]]); q.sky = sky; noise(q, 14, y - 1, 9, 'glass'); return q.guards[0].st; }; expect(hear(99)).not.toBe('calm'); expect(hear(CLAP + 0.5)).toBe('calm');
  });
});

describe('Paranoia', () => {
  it('he goes exactly where you went, eight seconds later', () => {
    const { w, him } = alone('tower-i7pq-2'), was: [number, number][] = []; expect(him().x).not.toBe(w.hero.x); let far = 0, n = 0, lag = 9; for (let i = 0; i < 60 * 16; i++) { step(w, { mx: 1, my: 0, ...(i === 180 ? { leap: [8, -7] as [number, number] } : {}) }); was.push([w.hero.x, w.hero.y]); const T = w.tail!; if (i > (LAG + 2) * 60 && T.on && !T.off) { n++; far = Math.max(far, Math.min(...was.map((o) => Math.hypot(o[0] - him().x, o[1] - him().y)))); lag = (w.tick - T.at) / 60; } }
    expect(n).toBeGreaterThan(200); expect(far).toBeLessThan(0.25); expect(lag).toBeGreaterThanOrEqual(LAG); expect(lag).toBeLessThan(LAG + 0.5);
  });
  it('he waits outside the wardrobe, and he keeps to a truce', () => {
    const go = (f: (w: World) => void) => { const { w } = alone('tower-i7pq-2'), l: string[] = []; run(w, 1, { mx: 1 }); for (let i = 0; i < 60 * 14 && w.hero.st !== 'dead'; i++) { f(w); step(w, N); for (const e of w.ev) if (e.k === 'fx') l.push(e.name); } return l; };
    expect(go(() => {})).toContain('lurk'); expect(go((w) => { w.truce = { t: 9, said: 0, ball: null, busk: -1, n: 0, next: 0 }; })).not.toContain('lurk'); expect(go((w) => { w.hero.booth = 1; })).not.toContain('lurk');
    const q = alone('tower-i7pq-2').w, o = things(q.lv).filter((t) => roomy(q, t)).sort((m, n) => Math.abs(m.x - q.hero.x) + Math.abs(m.y1 - q.hero.y) * 9 - Math.abs(n.x - q.hero.x) - Math.abs(n.y1 - q.hero.y) * 9)[0]; expect(go((w) => { if (w.hero.nook < 0) Object.assign(w.hero, { x: o.x, px: o.x, y: o.y1, py: o.y1, st: 'ground', nook: o.i, nookT: 0, nookG: -1 }); })).not.toContain('lurk');
  });
  it('stand about and he hits you, after telling you he\u2019s going to; then he leaves you alone for a bit', () => {
    const { w } = alone('tower-i7pq-2'); run(w, 1, { mx: 1 }); const l: [string, number][] = []; for (let i = 0; i < 60 * 40 && w.hero.st !== 'dead'; i++) { step(w, i < 60 ? { mx: 1, my: 0 } : N); for (const e of w.ev) if (e.k === 'fx' && ['lurk', 'cosh', 'wound', 'death'].includes(e.name)) l.push([e.name, i]); }
    expect(l.map(([n]) => n)).toEqual(['lurk', 'cosh', 'wound', 'lurk', 'cosh', 'death']); expect(l[1][1] - l[0][1]).toBeGreaterThanOrEqual(34); expect(l[3][1] - l[1][1]).toBeGreaterThan(6 * 60);
  });
  it('move and he misses', () => {
    const { w } = alone('tower-i7pq-2'); run(w, 2, { mx: 1 }); let t = 0; while (w.tail!.wind <= 0 && t++ < 1500) step(w, N); expect(w.tail!.wind).toBeGreaterThan(0); run(w, 1.5, { mx: 1 }); expect(w.hero.wounds).toBe(0); expect(w.tail!.wind).toBeLessThanOrEqual(0);
  });
  it('one punch sees him off for a quarter of a minute, and tying him up brings somebody else', () => {
    const { w, him } = alone('tower-i7pq-2'); run(w, 2, { mx: 1 }); let t = 0; while (w.tail!.wind <= 0 && t++ < 1500) step(w, N); const t0 = targets(w).find((q) => q.kind === 'guard'); expect(t0?.id).toBe(him().id); step(w, { ...N, use: ['guard', him().id] }); run(w, 1.2); expect(him().st).toBe('ko'); expect(w.hero.wounds).toBe(0);
    let n = 0; const c = cloneWorld(w); c.ghost = false; while (him().st === 'ko' && n++ < 1500) step(w, N); expect(n / 60).toBeGreaterThan(11); expect(n / 60).toBeLessThan(19);
    const a = c.guards[c.tail!.id]; a.tied = true; let s = 0; c.hero.x = c.hero.px = c.tail!.path[0].x + 30; while (c.tail!.n === 1 && s++ < 60 * (NEXT + 20)) step(c, N); expect(c.tail!.n).toBe(2); expect(c.tail!.id).not.toBe(a.id); expect(s / 60).toBeGreaterThan(NEXT - 1);
  });
  it('there\u2019s only so many of them, and none once the job\u2019s done', () => {
    const { w, him } = alone('tower-i7pq-2'); run(w, 2, { mx: 1 }); for (let k = 0; k < 9; k++) { him().st = 'ko'; him().tied = true; w.hero.x = w.hero.px = w.tail!.path[0].x + 30; w.tail!.done = NEXT; w.over = 0; w.cleared = 0; step(w, N); } expect(w.tail!.n).toBe(MACS); expect(w.guards.filter((g) => g.tail).length).toBe(MACS);
    const o = alone('tower-i7pq-2'); run(o.w, 2, { mx: 1 }); o.him().st = 'ko'; o.him().tied = true; o.w.hero.x = o.w.tail!.path[0].x + 30; o.w.cleared = 1; o.w.tail!.done = NEXT; step(o.w, N); expect(o.w.tail!.n).toBe(1);
  });
  it('he\u2019s nobody\u2019s business but yours: not a crook, not a witness, and nobody minds finding him asleep', () => {
    const w = newWorld(levelOf('tower-i7pq-2'), [], [], [], 0, ['ghost'], 0, ['paranoia']), g = w.guards[w.tail!.id], o = newWorld(levelOf('tower-i7pq-2'), [], [], [], 0, ['ghost']); expect(crooks(w).length).toBe(crooks(o).length); expect(w.guards.length).toBe(o.guards.length + 1);
    const before = tally(w, 0, 0, 0); knockOut(w, g, true); const after = tally(w, 0, 0, 0); expect([after.men, after.felled, after.laid, after.dead, after.thumped]).toEqual([before.men, before.felled, before.laid, before.dead, before.thumped]); expect(w.stats.spotted).toBe(0); expect(w.titles).toEqual(['ghost']);
    const m = at(['paranoia'], [[0, 17, { f: -1 }]], 40), h = m.guards[m.tail!.id]; m.hero.hid = 999; Object.assign(h, { x: 15.6, px: 15.6, y, py: y, top: y }); m.tail!.x = 15.6; m.tail!.y = y; knockOut(m, h, true); const l: string[] = []; for (let i = 0; i < 360; i++) { m.hero.hid = 9; step(m, N); for (const e of m.ev) if (e.k === 'say') l.push((e as unknown as { text: string }).text); } expect(l.some((s) => /Not one of ours|Who\u2019s this/.test(s))).toBe(true); expect(m.stats.spotted).toBe(0);
  });
  it('but he\u2019s still somebody: killing him\u2019s killing', () => { for (const t of ['pacifist', 'nokill', 'therapy'] as TitleId[]) { const w = newWorld(levelOf('tower-i7pq-2'), [], [], [], 0, [t], 0, ['paranoia']); kill(w, w.guards[w.tail!.id], 'kill'); expect(w.titles, t).toEqual([]); } });
  it('knocked off your trail, he finds his way back to it', () => {
    const { w, him } = alone('tower-i7pq-2'); run(w, 9, { mx: 1 }); run(w, 2, { mx: -1 }); const g = him(); let t = 0; while (!(w.tail!.as === 'ground' && !w.tail!.off && w.tail!.i > 5) && t++ < 900) step(w, { ...N, mx: 1 }); g.st = 'stun'; g.t = 1.5; g.vx = -3; run(w, 1); expect(w.tail!.off || g.st === 'stun').toBe(true); run(w, 9, { mx: -1 }); expect(w.tail!.off).toBe(false); expect(g.st).toBe('calm');
  });
  it('waking him by hand works, and what you\u2019re shown while you aim never moves him along', () => {
    const { w, him } = alone('tower-i7pq-2'); run(w, 12, { mx: 1 }); const T = w.tail!, n = T.path.length, i = T.i, x = him().x; forecast(w, [7, -7]); expect([w.tail!.path.length, w.tail!.i, him().x]).toEqual([n, i, x]); knockOut(w, him(), true); wake(w, him()); run(w, 3); expect(him().st).not.toBe('ko');
  });
});
