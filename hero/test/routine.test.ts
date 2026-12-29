import { describe, expect, it } from 'vitest';
import { faults, levelOf, plain, SORTS } from '../src/sim/gen';
import { flaws } from '../src/sim/out';
import type { Habit, Level } from '../src/sim/level';
import { outer } from '../src/sim/level';
import { dozing, doing } from '../src/sim/routine';
import { trek } from '../src/sim/rota';
import { cloneWorld, down, hearers, lightsOut, newWorld, noise, step, targets, type World } from '../src/sim/sim';

const idle = { mx: 0, my: 0 }, codes = SORTS.filter((s) => s !== 'lord').flatMap((s) => Array.from({ length: 14 }, (_, i) => `${s}-${(i * 677 + 91).toString(36)}-${i % 6}`)), all = codes.map((c) => levelOf(c)).filter((l) => !l.siege);
/** Nobody about but them. */
const alone = (l: Level) => { const w = newWorld(l); return { w, run: (secs: number, until?: (w: World) => boolean) => { for (let i = 0; i < secs * 60; i++) { w.hero.hid = 9; w.hero.y = -300; w.hero.vy = 0; step(w, idle); if (until?.(w)) return true; } return false; } }; };
const find = (k: Habit, ok: (l: Level, i: number) => boolean = () => true) => { for (const l of all) { const i = l.rota?.findIndex((q, n) => q?.k === k && ok(l, n)) ?? -1; if (i >= 0) return { l, i }; } throw new Error('nobody does ' + k); };
const said = (w: World, id: number) => w.ev.flatMap((e) => (e.k === 'say' && e.g === id ? [e.text] : []));
const gone = (w: World, i: number) => { Object.assign(w.guards[i], { st: 'ko', x: -400, px: -400, y: 900, py: 900 }); };

describe('what they do all day', () => {
  it('most of them have something to do, and no building is all one thing', () => {
    let men = 0, busy = 0; for (const l of all) { const q = l.guards.map((_, i) => l.rota?.[i]?.k).filter(Boolean); men += l.guards.length; busy += q.length; if (l.guards.length > 5) expect(new Set(q).size, l.id).toBeGreaterThan(1); } expect(busy / men).toBeGreaterThan(0.6);
    const seen = new Set(all.flatMap((l) => (l.rota ?? []).flatMap((q) => (q ? [q.k] : [])))); for (const k of ['rounds', 'smoke', 'phone', 'telly', 'nap', 'chat', 'cards', 'tea', 'door']) expect(seen.has(k as Habit), k).toBe(true);
  });
  it('and the building\u2019s no worse for it', () => { for (const l of all) if (!l.parcel) expect(faults(l), l.id).toEqual(faults(plain(l.id))); for (const l of out) if (!l.parcel) expect(flaws(l), l.id).toEqual(flaws(plain(l.id))); });
  it('the same building every time', () => { const c = codes[5]; expect(JSON.stringify(levelOf(c).rota)).toBe(JSON.stringify(levelOf(c).rota)); });
  it('nobody has further to go than half a minute there and back, and nobody starts out looking at you', () => {
    for (const l of all) { l.rota?.forEach((q, i) => { if (q?.k !== 'rounds') return; let d = 0; q.stops.forEach((s, n) => { d += trek(l, s, q.stops[(n + 1) % q.stops.length]); expect(Math.hypot(s.x - l.start.x, s.y - l.start.y), l.id).toBeGreaterThan(9.5); }); expect(d, `${l.id} ${i}`).toBeLessThan(47); }); for (const m of l.meets ?? []) for (const s of m.at) expect(Math.hypot(s.x - l.start.x, s.y - l.start.y), `${l.id} ${m.k}`).toBeGreaterThan(9.5); }
  });
  it('left to themselves they never give up on it or go looking for one another', () => { for (const l of all.filter((_, i) => i % 5 === 0)) { const { w, run } = alone(l); run(50); expect(w.shift.filter((s) => s.off || s.hunt || s.miss >= 0).length, l.id).toBe(0); } });
  it('one on his rounds gets to every room on the list', () => { const { l, i } = find('rounds', (q, n) => q.rota![n]!.stops.length > 2), { w, run } = alone(l), got = new Set<number>(); run(50, () => { const s = w.shift[i]; if (s.ph === 1) got.add(s.i); return false; }); expect(got.size).toBe(l.rota![i]!.stops.length); });
  it('a smoker opens his window, has one, and shuts it', () => {
    const { l, i } = find('smoke', (q, n) => q.rota![n]!.pane !== undefined), p = l.rota![i]!.pane!, { w, run } = alone(l); expect(outer(l.rooms, l.panes[p])).toBe(true); expect(run(40, () => w.panes[p].st === 1)).toBe(true); expect(doing(w, w.guards[i])).toBe('smoke'); expect(w.guards[i].f).toBe(l.rota![i]!.stops[0].f); expect(run(15, () => w.panes[p].st === 0)).toBe(true);
  });
  it('knocked out with it open, it stays open', () => { const { l, i } = find('smoke', (q, n) => q.rota![n]!.pane !== undefined), p = l.rota![i]!.pane!, { w, run } = alone(l); run(40, () => w.panes[p].st === 1); gone(w, i); run(20); expect(w.panes[p].st).toBe(1); });
  it('two of them meet up, face each other, and have a word', () => { const { l, i } = find('chat'), m = l.meets![l.rota![i]!.set!], { w, run } = alone(l); expect(run(60, () => m.men.every((k) => doing(w, w.guards[k]) === 'chat'))).toBe(true); const [a, b] = m.men.map((k) => w.guards[k]); expect(Math.sign(b.x - a.x)).toBe(a.f); expect(Math.sign(a.x - b.x)).toBe(b.f); });
  it('and if one of them doesn\u2019t turn up, the other goes to look, and isn\u2019t happy', () => {
    const { l, i } = find('chat'), m = l.meets![l.rota![i]!.set!], [a, b] = m.men, { w, run } = alone(l); gone(w, a); expect(run(70, () => w.shift[b].miss === a)).toBe(true); expect(said(w, b).length).toBe(1); expect(run(40, () => w.shift[b].hunt)).toBe(true); expect(w.guards[b].wary).toBe(1); const seen = new Set<number>(); run(40, () => { seen.add(w.shift[b].i); return false; }); expect(seen.size).toBeGreaterThan(1);
  });
  it('unless he\u2019s only late', () => { const { l, i } = find('chat'), m = l.meets![l.rota![i]!.set!], [a, b] = m.men, { w, run } = alone(l); w.shift[a].off = true; if (run(70, () => w.shift[b].miss === a)) { run(40, () => w.shift[b].miss < 0); expect(w.shift[b].hunt).toBe(false); } });
  it('tea gets made and handed over', () => { const { l, i } = find('tea'), m = l.meets![l.rota![i]!.set!], { w, run } = alone(l); expect(run(20, () => doing(w, w.guards[m.men[0]]) === 'brew')).toBe(true); expect(run(50, () => doing(w, w.guards[m.men[1]]) === 'tea')).toBe(true); });
  it('and if it never comes he wonders where it is', () => { const { l, i } = find('tea'), m = l.meets![l.rota![i]!.set!], [a, b] = m.men, { w, run } = alone(l); gone(w, a); expect(run(80, () => w.shift[b].miss === a)).toBe(true); expect(said(w, b)[0]).toBe('Where\u2019s my tea?'); });
  it('one of the card players gets up now and then; if he doesn\u2019t come back somebody goes after him', () => { const { l, i } = find('cards'), m = l.meets![l.rota![i]!.set!], { w, run } = alone(l), up = () => m.men.find((k) => w.shift[k].ph === 2); expect(run(40, () => up() !== undefined && Math.abs(w.guards[up()!].x - m.x) > 2.5)).toBe(true); const o = up()!; gone(w, o); expect(run(60, () => m.men.some((k) => w.shift[k].miss === o))).toBe(true); });
  it('two of them take it in turns by whatever you came for, and if nobody comes to take over he leaves it', () => { const { l, i } = find('door'), n = l.rota![i]!.set!, m = l.meets![n], { w, run } = alone(l), q = m.at[0]; expect(Math.abs(w.guards[m.men[0]].x - q.x)).toBeLessThan(0.1); expect(run(80, () => w.meets[n].n === 1)).toBe(true); gone(w, m.men[0]); expect(run(80, () => w.shift[m.men[1]].miss === m.men[0])).toBe(true); });
  it('a man asleep doesn\u2019t see you, hardly hears you, and wakes up for something loud', () => {
    const { l, i } = find('nap'), { w, run } = alone(l), g = w.guards[i]; w.guards.forEach((o) => { if (o !== g) gone(w, o.id); }); expect(run(6, () => dozing(w, g))).toBe(true); const at = { x: g.x - g.f * 5, y: g.y }; expect(hearers(w, at.x, at.y, 6).includes(g)).toBe(false); Object.assign(w.hero, { hid: 0, x: g.x + g.f * 1.6, px: g.x + g.f * 1.6, y: g.y, py: g.y, vy: 0, peak: g.y, st: 'ground' }); for (let k = 0; k < 40; k++) step(w, idle); expect(g.st).toBe('calm'); noise(w, g.x, g.y, 9, 'glass'); expect(g.st).toBe('search');
  });
  it('a man on the phone doesn\u2019t hear much', () => { const { l, i } = find('phone'), { w, run } = alone(l), g = w.guards[i]; run(3, () => doing(w, g) === 'phone'); const r = 4; expect(hearers(w, g.x + 3, g.y, r).includes(g)).toBe(false); w.shift[i].off = true; expect(hearers(w, g.x + 0.5, g.y, r).includes(g)).toBe(true); });
  it('nobody goes back to it once there\u2019s been trouble', () => { const { l, i } = find('cards'), { w, run } = alone(l), g = w.guards[i]; run(5); Object.assign(g, { st: 'search', t: 8.9, urge: 0, delay: 0, job: 'none', tx: g.x, ty: g.y }); run(2); expect(g.st).toBe('calm'); expect(w.shift[i].off).toBe(true); });
  it('looking ahead doesn\u2019t change anything', () => { const { l } = find('chat'), { w, run } = alone(l); run(9); const a = JSON.stringify([w.shift, w.meets, w.panes]), c = cloneWorld(w); for (let k = 0; k < 900; k++) step(c, idle); expect(JSON.stringify([w.shift, w.meets, w.panes])).toBe(a); });
  it('you can have a smoker out of his window from outside', () => {
    const { l, i } = find('smoke', (q, n) => { const R = q.rota![n]!, o = R.stops[0]; return R.pane !== undefined && o.y < -3 && ![0.5, 1.2, 2].some((u) => q.solids.some((z) => o.x + o.f * (0.6 + u) > z.x0 && o.x + o.f * (0.6 + u) < z.x1 && o.y + 0.3 > z.y0 && o.y < z.y1)); }), p = l.panes[l.rota![i]!.pane!], { w, run } = alone(l), g = w.guards[i]; w.guards.forEach((o) => { if (o !== g) gone(w, o.id); }); expect(run(40, () => doing(w, g) === 'smoke')).toBe(true);
    const x = (p.x0 + p.x1) / 2 + g.f * 0.45; Object.assign(w.hero, { hid: 9, x, px: x, y: g.y + 1.1, py: g.y + 1.1, vx: 0, vy: 0, peak: g.y, st: 'cling', side: -g.f }); const t = targets(w).find((o) => o.kind === 'pull'); expect(t?.id).toBe(g.id); step(w, { ...idle, use: ['pull', g.id] }); expect(down(g)).toBe(true); for (let k = 0; k < 150; k++) step(w, idle); expect(g.y).toBeGreaterThan(l.rota![i]!.stops[0].y + 2);
  });
  it('turn the lights off and a man in a chair stays asleep; pull the plug on the telly and he nods off as well', () => {
    const { l, i } = find('nap'), { w, run } = alone(l), g = w.guards[i]; run(6, () => dozing(w, g)); lightsOut(w, l.rooms.findIndex((r) => g.x > r.x0 && g.x < r.x1 && g.y > r.y0 && g.y < r.y1 + 0.3)); expect(g.st).toBe('calm');
    const o = find('telly'), v = alone(o.l), e = v.w.guards[o.i]; v.run(6, () => doing(v.w, e) === 'telly'); const r = o.l.rooms.findIndex((q) => e.x > q.x0 && e.x < q.x1 && e.y > q.y0 && e.y < q.y1 + 0.3); v.w.blown[r] = 9999; expect(v.run(12, () => dozing(v.w, e))).toBe(true);
  });
});

const out = (['docks', 'site', 'fair', 'zoo', 'blimp', 'mech', 'train', 'theatre', 'prison'] as const).flatMap((s) => Array.from({ length: 10 }, (_, i) => levelOf(`${s}-${(i * 677 + 91).toString(36)}-${i % 6}`))).filter((l) => !l.siege), seek = (k: Habit) => { for (const l of out) { const i = l.rota?.findIndex((q) => q?.k === k) ?? -1; if (i >= 0) return { l, i }; } throw new Error('nobody does ' + k); };
describe('and out of doors', () => {
  it('there\u2019s plenty going on there too, and nobody gives up on it', () => { let men = 0, busy = 0; out.forEach((l, n) => { men += l.guards.length; busy += (l.rota ?? []).filter(Boolean).length; if (n % 4) return; const { w, run } = alone(l); run(45); expect(w.shift.filter((s) => s.off || s.hunt || s.miss >= 0).length, l.id).toBe(0); expect(w.guards.filter((g) => g.st !== 'calm' && !g.cop && !g.tail && !l.guards[g.id]?.off).map((g) => [l.id, g.id, g.st]), l.id).toEqual([]); }); expect(busy / men).toBeGreaterThan(0.5); });
  it('nobody wanders on in the middle of the play, or up where the tunnels are', () => { for (const l of out) { const S = l.show?.stage; (l.rota ?? []).forEach((q, i) => { for (const s of [...(q?.stops ?? []), ...(q?.set === undefined ? [] : l.meets![q.set].at)]) { if (S) expect(s.x > S.x0 && s.x < S.x1 && Math.abs(s.y - S.y1) < 0.6, `${l.id} ${i}`).toBe(false); if (l.out?.rail) expect(s.y < -5, `${l.id} ${i}`).toBe(false); } }); } });
  it('the animals get fed, and leave you alone while they are', () => { const { l, i } = seek('feed'), n = l.rota![i]!.pens![0], { w, run } = alone(l); expect(run(50, () => w.zoo!.snack[n] > 0)).toBe(true); expect(w.zoo!.fed[n]).toBe(0); run(4); expect(w.zoo!.cats.filter((c) => c.n === n).every((c) => c.st === 'eat' || c.st === 'walk')).toBe(true); });
  it('a man fishing sits at the edge with his back to everything', () => { const { l, i } = seek('fish'), { w, run } = alone(l), g = w.guards[i]; expect(run(60, () => doing(w, g) === 'fish')).toBe(true); expect(g.f).toBe(l.rota![i]!.stops[0].f); });
  it('and one on the blimp isn\u2019t well', () => { const { l, i } = seek('sick'), { w, run } = alone(l), g = w.guards[i]; let n = 0; expect(run(60, () => { n += w.ev.filter((e) => e.k === 'fx' && e.name === 'retch' && e.g === i).length; return n > 1; })).toBe(true); expect(doing(w, g)).toBe('sick'); });
  it('nobody strolls out into the street, least of all to the police', () => {
    let n = 0; for (const l of out) for (const q of l.rota ?? []) if (q && q.k !== 'fish') for (const s of q.stops) expect([l.id, q.k, s.x > l.building.x0 && s.x < l.building.x1]).toEqual([l.id, q.k, true]);
    for (const c of ['zoo-wj-2', 'zoo-zm-2', 'zoo-2nl-4', 'site-2rd-2', 'site-5r1-5', 'docks-3vi-2', 'docks-55s-5', 'fair-2mn-2', 'fair-vd-3', 'fair-3m2-2']) { const l = levelOf(c); if (!l.police?.here || !l.rota) continue; n++; const { w, run } = alone(l); expect([c, run(35, () => w.guards.some((g) => g.st === 'fight' || down(g)))]).toEqual([c, false]); } expect(n).toBeGreaterThan(7);
  }, 30000);
  it('and nobody\u2019s card table makes a crowd', () => { for (const l of [...all, ...out, levelOf('foreman-a9sx-5')]) if (l.rota?.some((q) => q?.k === 'cards')) for (const g of l.guards) expect(l.guards.filter((q) => Math.abs(q.y - g.y) < 1 && Math.abs(q.x - g.x) < 2.5).length, l.id).toBeLessThan(5); });
});
