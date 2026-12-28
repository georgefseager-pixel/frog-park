import { describe, expect, it } from 'vitest';
import { Scout } from '../src/reel';
import { headline, tally } from '../src/headline';
import { generate, levelOf } from '../src/sim/gen';
import type { Beast, Level } from '../src/sim/level';
import { inPen, keeper, WILD } from '../src/sim/pens';
import type { PowerId } from '../src/sim/powers';
import { gentle } from '../src/sim/run';
import { load, Recorder } from '../src/sim/replay';
import type { TitleId } from '../src/sim/titles';
import { breakPane, cloneWorld, down, newWorld, spanOf, step, targets, type Cmd, type Guard, type World } from '../src/sim/sim';

const N: Cmd = { mx: 0, my: 0 }, all: Level[] = Array.from({ length: 60 }, (_, i) => generate(`zoo-w${i.toString(36)}-2`)), zooOf = (l: Level) => l.out!.zoo!;
const having = (f: (l: Level) => boolean) => all.find(f)!, KINDS: Beast[] = ['lion', 'tiger', 'bear', 'croc'];
/** In there with one of them, and nobody else about. */
const pen = (k: Beast, kit: PowerId[] = [], ups: string[] = [], titles: TitleId[] = []) => {
  const l = having((q) => zooOf(q).pens.some((p) => p.k === k)), n = zooOf(l).pens.findIndex((p) => p.k === k), p = zooOf(l).pens[n], w = newWorld(l, kit, ups, [], 0, titles); w.place!.go = true; for (const g of w.guards) { g.st = 'away'; g.x = 500; g.y = 900; }
  const dry = (() => { const taken = l.solids.filter((s) => s.k === 'slab' && s.y0 > p.y - 3 && s.y1 < p.y - 1 && s.x1 > p.x0 && s.x0 < p.x1); for (const u of [0.2, 0.8, 0.3, 0.7, 0.5, 0.12, 0.88]) { const x = p.x0 + (p.x1 - p.x0) * u; if (!taken.some((s) => x > s.x0 - 0.6 && x < s.x1 + 0.6) && !(p.wade && x > p.wade[0] - 0.4 && x < p.wade[1] + 0.4)) return x; } return p.x0 + 1; })();
  return { w, l, n, p, dry };
};
const drop = (w: World, i: number, x: number, y: number, o: Partial<Guard> = {}): Guard => { const g = w.guards[i]; Object.assign(g, { st: 'stun', t: 0.6, x, px: x, y, py: y, top: y, vx: 0, vy: 0, job: 'none', helm: false, gone: 0, nook: -1, stair: -1, by: 2, ...o }); return g; };
const me = (w: World, x: number, y: number, o: object = {}) => Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', vx: 0, vy: 0, inv: 0, ...o });
const run = (w: World, s: number, c: Cmd = N, each?: (w: World) => boolean | void) => { for (let i = 0; i < s * 60; i++) { step(w, c); if (each?.(w)) return true; } return false; };
const hide = (w: World) => { w.hero.hid = 1e9; w.hero.inv = 9; };

describe('the ones with teeth', () => {
  it('see to anybody who falls in, drag him off, and it was you that put him there', () => { for (const k of KINDS) { const { w, p, dry } = pen(k); hide(w); me(w, -4, 0, { inv: 1e9, hid: 1e9 }); const g = drop(w, 0, dry, p.y); expect([k, run(w, 9, N, () => g.st === 'dead')]).toEqual([k, true]); expect([k, w.zoo!.eaten, w.zoo!.ate, tally(w, 0, 0, 0).dead]).toEqual([k, 1, k, 1]); expect([k, run(w, 9, N, () => g.nook === -2)]).toEqual([k, true]); } });
  it('knocked out cold makes no difference', () => { for (const k of KINDS) { const { w, p, dry } = pen(k); hide(w); me(w, -4, 0, { inv: 1e9, hid: 1e9 }); const g = drop(w, 0, dry, p.y, { st: 'ko' }); run(w, 9); expect([k, g.st]).toEqual([k, 'dead']); } });
  it('have you as well: once, and you\u2019re thrown clear; twice, and that\u2019s the end of it', () => { for (const k of KINDS) { const { w, p, dry } = pen(k); me(w, dry, p.y); expect([k, run(w, 8, N, () => w.hero.wounds === 1)]).toEqual([k, true]); expect([k, w.hero.st, w.hero.vy < 0]).toEqual([k, 'air', true]); expect([k, run(w, 14, N, () => w.hero.st === 'dead')]).toEqual([k, true]); expect([k, w.place!.by]).toEqual([k, 'pen']); } });
  it('you get a moment\u2019s warning, and time to leap out', () => { for (const k of KINDS) { const { w, p, dry } = pen(k); me(w, dry, p.y); let up = -1, hit = -1; run(w, 8, N, () => { if (up < 0 && w.zoo!.cats.some((c) => c.st === 'rouse')) up = w.tick; if (w.hero.wounds) { hit = w.tick; return true; } }); expect([k, (hit - up) / 60 > WILD[k].warn]).toEqual([k, true]); } });
  it('leave you alone up top, and on the glass', () => { let n = 0; for (const l of all.slice(0, 20)) for (const i of zooOf(l).glass.filter((_, k) => k % 3 === 0)) { const q = l.panes[i], w = newWorld(l); w.guards.forEach((g) => { g.st = 'away'; g.y = 900; }); me(w, (q.x0 + q.x1) / 2, q.y0); n++; run(w, 6); expect([l.id, w.hero.wounds]).toEqual([l.id, 0]); } expect(n).toBeGreaterThan(8); }, 30000);
  it('are frightened of giants, goats and roaring', () => {
    { const { w, p, dry } = pen('lion', ['grow']); me(w, dry, p.y, { giant: 8 }); run(w, 5); expect(w.hero.wounds).toBe(0); expect(w.zoo!.cats.every((c) => c.n !== inPen(w, w.hero, 2.6) || c.st === 'cower')).toBe(true); }
    { const { w, p, dry, n } = pen('tiger', ['roar']); me(w, dry, p.y); step(w, { ...N, pick: 'roar' }); step(w, { ...N, cast: [1, 0] }); run(w, 0.4); expect(w.zoo!.shy[n]).toBeGreaterThan(3); run(w, 4); expect(w.hero.wounds).toBe(0); }
  });
  it('don\u2019t know what to make of a cardboard box, and aren\u2019t interested in the dead', () => {
    for (const k of KINDS) { const a = pen(k); me(a.w, a.dry, a.p.y, { box: true }); run(a.w, 8); expect([k, 'box', a.w.hero.wounds]).toEqual([k, 'box', 0]); const b = pen(k); me(b.w, b.dry, b.p.y, { sham: 20 }); run(b.w, 8); expect([k, 'sham', b.w.hero.wounds]).toEqual([k, 'sham', 0]); }
  });
  it('can\u2019t get through a force field', () => { for (const k of KINDS) { const { w, p, dry } = pen(k); me(w, dry, p.y, { field: 6 }); let hit = 0; run(w, 5, N, () => { hit += w.ev.filter((e) => e.k === 'fx' && e.name === 'blocked').length; w.hero.field = 6; }); expect([k, w.hero.wounds, hit > 0]).toEqual([k, 0, true]); } });
  it('land on one\u2019s head and it needs a sit down', () => { for (const k of ['lion', 'tiger', 'bear'] as Beast[]) { const { w, n, dry } = pen(k), c = w.zoo!.cats.find((q) => q.n === n)!; c.x = dry; me(w, dry, c.y - 1.5, { st: 'air', vy: 8 }); expect([k, run(w, 1, N, () => w.zoo!.cats.some((q) => q.st === 'daze'))]).toEqual([k, true]); expect(w.hero.vy).toBeLessThan(0); expect(w.hero.wounds).toBe(0); } });
  it('fight over nothing: one of them has him, and the other waits', () => { const { w, p, dry } = pen('lion'); hide(w); me(w, -4, 0, { inv: 1e9, hid: 1e9 }); drop(w, 0, dry, p.y); let two = false; run(w, 12, N, () => { two ||= w.zoo!.cats.filter((c) => c.st === 'maul' || c.st === 'drag').length > 1; }); expect(two).toBe(false); expect(w.zoo!.eaten).toBe(1); });
});
describe('dinner', () => {
  it('keeps them busy, whoever drops in, and then it\u2019s all gone', () => { for (const k of KINDS) {
    const { w, p, n, dry } = pen(k); me(w, p.meat.x, p.meat.y); const t = targets(w).find((q) => q.kind === 'meat')!; expect([k, t?.label]).toEqual([k, { lion: 'Feed the lions', tiger: 'Feed the tiger', bear: 'Feed the bear', croc: 'Feed the crocodiles' }[k]]); step(w, { ...N, use: ['meat', t.id] }); expect(w.zoo!.fed[n]).toBeGreaterThan(20); run(w, 3); hide(w);
    const g = drop(w, 0, dry, p.y, { st: 'ko' }); run(w, 12); expect([k, g.st]).toEqual([k, 'ko']); run(w, 12); expect(w.zoo!.fed[n]).toBe(-1); me(w, p.meat.x, p.meat.y); expect(keeper(w).some((q) => q.kind === 'meat' && q.id === n)).toBe(false); hide(w); expect([k, run(w, 12, N, () => g.st === 'dead')]).toEqual([k, true]); } }, 20000);
});
describe('the ones without', () => {
  it('the goat goes for whoever moves, once it\u2019s out, and only once', () => { const l = having((q) => q.id.length > 0), w = newWorld(l), G = zooOf(l).goat; w.guards.forEach((g) => { g.st = 'away'; g.y = 900; }); me(w, G.gate, G.y); const t = targets(w).find((q) => q.kind === 'gate')!; expect(t.label).toBe('Let the goat out'); expect(w.goats.length).toBe(0); step(w, { ...N, use: ['gate', 0] }); expect(w.goats.length).toBe(1); expect(keeper(w).some((q) => q.kind === 'gate')).toBe(false); let hit = false; run(w, 14, { mx: 0.5, my: 0 }, () => { hit ||= w.ev.some((e) => e.k === 'fx' && e.name === 'butt'); if (w.tick % 120 < 60) w.hero.f = 1; }); expect(hit).toBe(true); });
  it('the monkeys take their guns, and don\u2019t give them back', () => {
    const l = having((q) => !!zooOf(q).apes), w = newWorld(l), A = zooOf(l).apes!; hide(w); me(w, A.gate, A.y, { inv: 1e9, hid: 1e9 }); const men = w.guards.filter((g) => ['gun', 'shot', 'smg', 'rifle', 'pair'].includes(g.kind)).slice(0, 2); w.guards.forEach((g) => { if (!men.includes(g)) { g.st = 'away'; g.y = 900; } }); men.forEach((g, i) => Object.assign(g, { x: A.gate + 1.6 + i, px: A.gate + 1.6 + i, y: A.y, py: A.y, top: A.y, st: 'calm' }));
    step(w, { ...N, use: ['cage', 0] }); expect(run(w, 12, N, () => men.every((g) => g.kind === 'thug'))).toBe(true); expect(w.zoo!.apes.filter((a) => a.gun).length).toBeGreaterThan(0); expect(w.stats.disarmed).toBe(2); run(w, 8); expect(men.every((g) => g.kind === 'thug')).toBe(true); expect(w.guards.some((g) => g.st === 'dead')).toBe(false);
  });
  it('the flamingos put up with walking, and not with running', () => { const l = having((q) => !!zooOf(q).birds), b = zooOf(l).birds!; for (const [mx, up] of [[0.5, false], [1, true]] as const) { const w = newWorld(l); w.guards.forEach((g) => { g.st = 'away'; g.y = 900; }); me(w, b.x0 - 0.8, b.y); run(w, 1.4, { mx, my: 0 }); expect(w.zoo!.birds > 0).toBe(up); } });
});
describe('and what comes of it', () => {
  it('the glass is a floor till somebody breaks it', () => { let n = 0; for (const l of all.slice(0, 25)) for (const i of zooOf(l).glass.slice(0, 1)) { const w = newWorld(l), p = l.panes[i], x = (p.x0 + p.x1) / 2; expect([l.id, spanOf(w, x, p.y0) >= 0]).toEqual([l.id, true]); breakPane(w, i, x, p.y0, 0, 5); run(w, 0.2); expect([l.id, w.lv.spans.some((s) => Math.abs(s.y - p.y0) < 0.1 && s.x0 < x && s.x1 > x)]).toEqual([l.id, false]); n++; } expect(n).toBeGreaterThan(15); });
  it('a courier who falls in leaves the case in there, and you can go and get it', () => {
    let n = 0; for (let i = 0; i < 200 && n < 10; i++) { const l = generate(`zoo-c${i.toString(36)}-2`); if (!l.parcel) continue; n++; for (const p of zooOf(l).pens) { const w = newWorld(l), g = w.guards[l.parcel.id]; w.place!.go = true; w.guards.forEach((q) => { if (q !== g) { q.st = 'away'; q.y = 900; } }); me(w, -4, 0, { inv: 1e9, hid: 1e9 }); const at = w.lv.parcel ? w.guards[l.parcel.id] : g, x = p.wade ? (p.wade[0] + p.wade[1]) / 2 : p.x0 + 1.4; Object.assign(w.courier!, { by: at.id, set: false }); w.loot = []; drop(w, at.id, x, p.y); w.guards[at.id].bare = true; run(w, 8, N, () => { w.hero.hid = w.hero.inv = 9; });
      expect([l.id, p.k, w.guards[at.id].st, w.loot[0]?.y]).toEqual([l.id, p.k, 'dead', p.y]); me(w, w.loot[0].x, p.y, { inv: 9 }); const t = targets(w).find((q) => q.kind === 'item'); expect([l.id, p.k, !!t]).toEqual([l.id, p.k, true]); step(w, { ...N, use: ['item', t!.id] }); run(w, 0.7); expect(w.items[0]).toBe(true); } } expect(n).toBe(10);
  }, 60000);
  it('it makes the highlights, with whoever it was in the picture', () => {
    const go = (croc: boolean) => { for (let i = 0; i < 200; i++) { const l = generate(`zoo-r${i.toString(36)}-2`), p = zooOf(l).pens.find((q) => (q.k === 'croc') === croc); if (!p) continue; const w = newWorld(l), q = new Scout(); w.place!.go = true; me(w, -4, 0, { inv: 1e9, hid: 1e9 }); drop(w, 0, p.wade ? (p.wade[0] + p.wade[1]) / 2 : p.x0 + 1.4, p.y); w.guards[0].bare = true; for (let n = 0; n < 480; n++) { step(w, N); q.see(w, n); } return q.beats.filter((b) => b.kind === 'eaten').map((b) => [b.line, b.who]); } return []; };
    expect(go(false)).toEqual([['Feeding time', 0]]); expect(go(true)).toEqual([['In a while', 0]]);
  }, 30000);
  it('nobody dies of it by themselves', () => { for (const l of all.slice(0, 24)) { const w = newWorld(l); me(w, l.start.x, l.start.y, { hid: 1e9, inv: 1e9 }); run(w, 25, N, () => { w.hero.hid = 9; w.hero.inv = 9; }); expect([l.id, w.guards.filter(down).length, w.zoo!.eaten]).toEqual([l.id, 0, 0]); } }, 60000);
  it('Pacifists are offered it, and Paragons can still save him', () => { expect(all.filter((l) => gentle(l.goal!.k)).length).toBeGreaterThan(8); const { w, p, dry } = pen('bear', [], [], ['home', 'nokill']); hide(w); me(w, -4, 0, { inv: 1e9, hid: 1e9 }); const g = drop(w, 0, dry, p.y); run(w, 9, N, () => !!w.dying || g.st === 'dead'); expect(!!w.dying).toBe(true); expect(g.st).not.toBe('dead'); });
  it('looking ahead changes nothing, and a recording comes out the same', () => {
    for (const k of KINDS) { const { w, p, dry } = pen(k); me(w, dry, p.y); drop(w, 0, dry + 0.6, p.y); run(w, 1); const a = JSON.stringify(w.zoo), c = cloneWorld(w); run(c, 3); expect(JSON.stringify(w.zoo)).toBe(a); expect(JSON.stringify(c.zoo)).not.toBe(a); }
    const id = having((q) => !!zooOf(q).apes).id, l = levelOf(id), A = zooOf(l).apes!, r = new Recorder(l.id), w = newWorld(l); void A; for (let i = 0; i < 1500; i++) { const c: Cmd = { mx: i % 400 < 300 ? 1 : -0.5, my: 0, ...(i % 90 === 40 ? { leap: [5, -7] as [number, number] } : {}) }; r.push(c); step(w, c); } const d = load(r.save()), v = newWorld(levelOf(d.lv)); for (const c of d.cmds) step(v, c); expect([v.hero.x.toFixed(2), JSON.stringify(v.zoo!.cats.map((c) => c.x.toFixed(2)))]).toEqual([w.hero.x.toFixed(2), JSON.stringify(w.zoo!.cats.map((c) => c.x.toFixed(2)))]);
  });
  it('makes the papers', () => { const { w, p, dry } = pen('lion'); hide(w); me(w, -4, 0, { inv: 1e9, hid: 1e9 }); drop(w, 0, dry, p.y); run(w, 6); const t = tally(w, 0, 0, 0); expect([t.eaten, t.ate]).toEqual([1, 'lion']); const seen = new Set<string>(); for (let i = 0; i < 40; i++) seen.add(headline({ ...t, day: i } as never)[0]); expect([...seen].join('|')).toMatch(/lion|zoo|dinner|fed|eaten/i); });
});
