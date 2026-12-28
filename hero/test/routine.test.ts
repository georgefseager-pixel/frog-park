import { describe, expect, it } from 'vitest';
import { levelOf } from '../src/sim/gen';
import { SORTS } from '../src/sim/gen';
import type { Habit, Level } from '../src/sim/level';
import { outer } from '../src/sim/level';
import { dozing, doing } from '../src/sim/routine';
import { trek } from '../src/sim/rota';
import { cloneWorld, hearers, newWorld, noise, step, type World } from '../src/sim/sim';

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
});
