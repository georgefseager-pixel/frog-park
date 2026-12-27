import { describe, expect, it } from 'vitest';
import { begin, chatOf, lines, mine, TURN , recall } from '../src/sim/chat';
import { F, LEVELS } from '../src/sim/level';
import type { PowerId } from '../src/sim/powers';
import { load, Recorder } from '../src/sim/replay';
import { armed, inReach, knockOut, newWorld, noise, sees, step, works, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, HOT = { st: 'fight', seen: true, aware: 1, f: -1 };
type Man = [number, number, Record<string, unknown>?];
function at(rep: number, men: Man[] = [[3, 18]], ups: string[] = [], kit: PowerId[] = ['talk'], wall = false) {
  const w = newWorld(LEVELS.mercer(), kit, ups, [], rep), y = F[2]; w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 25.7, y0: y, y1: y + 0.3 }, ...(wall ? [{ k: 'wall' as const, x0: 16, x1: 16.2, y0: y - 3.1, y1: y }] : [])] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, waitT: 99, a: m[1], b: m[1], kind: 'gun', look: 'gun', helm: false, ...m[2] }); else { g.st = 'ko'; g.found = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x: 14, px: 14, y, py: y, peak: y, st: 'ground', f: 1 }); step(w, N); return w;
}
const talk = (w: World, dx = 4) => { step(w, { ...N, pick: 'talk' }); step(w, { ...N, cast: [dx, 0.4] }); return w; };
/** Everything anybody says, and who. */
function listen(w: World, s: number, c: Partial<Cmd> = {}) { const l: [number, string][] = []; for (let i = 0; i < s * 60; i++) { for (const e of w.ev) if (e.k === 'say') l.push([e.g, e.text]); w.ev.length = 0; step(w, { ...N, ...c }); } return l; }

describe('Talk him down', () => {
  it('is a conversation: he turns round, you take it in turns, and then he puts it down', () => {
    const w = at(0); talk(w); const g = w.guards[3], c = mine(w)!; expect([g.st, armed(g), c.l.length, c.to]).toEqual(['calm', true, 4, 3]); expect(inReach(w, 'talk', g)).toBe(false); expect(works(w, 'talk')).toBe(false); // one at a time
    const l = listen(w, 8); expect(l.slice(0, 4).map((q) => q[0])).toEqual([-1, 3, -1, 3]); expect(l.slice(0, 4).map((q) => q[1])).toEqual(c.l); expect([g.st, armed(g), g.bare, w.chats.length, w.hero.focus]).toEqual(['yield', false, true, 0, 1]);
  });
  it('takes under eight seconds, and he can\u2019t see you while he\u2019s at it', () => {
    const w = at(0); talk(w); let n = 0; while (w.guards[3].st !== 'yield' && n < 900) { step(w, N); if (w.chats.length) { expect(sees(w, w.guards[3]) > 0 && w.guards[3].seen).toBe(false); expect(w.guards[3].aware).toBe(0); } n++; } expect(n).toBeLessThan(8 * 60); expect(n).toBeGreaterThan(3.5 * 60);
  });
  it('depends what they think of you', () => {
    const said = new Map<number, Set<string>>(); for (const rep of [-2, -1, 0, 0.5, 1, 2]) { const s = new Set<string>(); for (let t = 0; t < 60; t++) { const w = at(rep); w.tick = t * 13; s.add(lines(w, w.guards[3])[1]); } said.set(rep, s); }
    const own = (r: number) => [...said.get(r)!].filter((q) => [...said].every(([o, s]) => o === r || !s.has(q))).length; for (const r of said.keys()) expect([r, own(r) >= 3]).toEqual([r, true]);
    const down = (rep: number) => { const w = talk(at(rep)); listen(w, 8); return w.guards[3].sworn; }; expect([-2, -1, 0, 1, 2].map(down)).toEqual([2, 2, 1, 1, 1]); // on his knees, or having a sit down
  });
  it('he stops, looks over, and keeps looking at you until you\u2019re done', () => {
    const w = at(0, [[3, 18, { vx: 1.2, waitT: 0, a: 16, b: 24 }]]); talk(w); const g = w.guards[3]; expect([g.f, g.vx]).toEqual([1, 0]); listen(w, TURN + 0.05); expect([g.f, mine(w)!.n]).toEqual([-1, 1]); // before he's said a word
    for (const x of [21, 15, 22]) { w.hero.x = w.hero.px = x; listen(w, 0.1); expect([x, g.f]).toEqual([x, Math.sign(x - g.x)]); } expect(w.chats.length).toBe(1);
  });
  it('he has to be able to see you: not through a wall or a floor, and not if you\u2019re invisible', () => {
    const yes = (w: World) => { const g = w.guards[3], r = [inReach(w, 'talk', g), works(w, 'talk')]; talk(w, Math.sign(g.x - w.hero.x) * 4); return [...r, w.chats.length > 0, w.hero.focus]; };
    const off = (x: number) => { const w = at(0, [[3, x]]); w.hero.x = w.hero.px = 11; return yes(w); }; expect(yes(at(0))).toEqual([true, true, true, 1]); expect(off(24.6)).toEqual([true, true, true, 1]); expect(off(25.3)).toEqual([false, false, false, 2]); // further than you can jump, but there's a limit
    expect(yes(at(0, undefined, [], ['talk'], true))).toEqual([false, false, false, 2]); expect(yes(at(0, [[3, 14.4, { y: F[1], py: F[1], top: F[1] }]]))).toEqual([false, false, false, 2]);
    for (const h of [{ hid: 5 }, { box: true }, { sham: 5 }]) { const w = at(0); Object.assign(w.hero, h); expect([h, inReach(w, 'talk', w.guards[3])]).toEqual([h, false]); }
  });
  it('step out of his sight and it\u2019s over', () => {
    const w = talk(at(0)); listen(w, 1.5); const hide = (s: number) => { w.hero.hid = s; return listen(w, s); }; hide(0.5); expect(w.chats.length).toBe(1); listen(w, 0.3); const l = hide(1.2); expect(['Hello?', 'Rude.', 'Nobody ever finishes.', 'I was listening to that.', 'Fine. Go, then.']).toContain(l.pop()![1]); expect([w.chats.length, w.guards[3].st, armed(w.guards[3])]).toEqual([0, 'calm', true]);
  });
  it('anybody who gives up keeps his eyes on you', () => {
    const w = at(0, [[3, 18]]), g = w.guards[3]; Object.assign(g, { st: 'yield', quietT: -7, t: 0 }); for (const x of [16, 20.5, 15]) { w.hero.x = w.hero.px = x; listen(w, 0.05); expect([x, g.st, g.f]).toEqual([x, 'yield', Math.sign(x - g.x)]); }
    w.hero.hid = 9; w.hero.x = w.hero.px = 21; listen(w, 0.05); expect(g.f).toBe(-1); // if he can see you
  });
  it('depends what you\u2019re wearing', () => {
    const w = at(-2); w.hero.guise = 20; const suit = lines(w, w.guards[3]); w.hero.guise = 0; const known = lines(w, w.guards[3]); expect(suit).not.toEqual(known); w.hero.guise = 20; talk(w); listen(w, 8); expect(w.guards[3].sworn).toBe(1);
  });
  it('never has the same one twice in a call, and nobody puts down a thing he hasn\u2019t got', () => {
    const w = at(1), l = new Set<string>(); for (let i = 0; i < 3; i++) l.add(lines(w, w.guards[3]).join()); expect(l.size).toBe(3);
    for (const rep of [-2, -1, 0, 0.5, 1, 2]) for (const kind of ['gun', 'thug', 'taker', 'look', 'snipe'] as const) for (let t = 0; t < 40; t++) { const o = at(rep, [[3, 18, { kind, look: kind }]]); o.tick = t * 17; const q = lines(o, o.guards[3]); expect(q).toHaveLength(4); for (const s of q) { expect(s).not.toMatch(/[{}]/); expect(s.length).toBeLessThanOrEqual(36); } if (kind === 'thug') expect(q.join(' ')).not.toMatch(/\bgun\b/); }
    const none = at(0, [[3, 18, { kind: 'thug', bare: true }]]); for (let t = 0; t < 60; t++) { none.tick = t * 7; none.told = []; expect(lines(none, none.guards[3]).join(' ')).not.toMatch(/bat|gun|down[.!]/); }
  });
  it('ends if something louder happens, if you wander off, or if he thinks better of it', () => {
    const a = talk(at(0)); listen(a, 1.5); noise(a, 21, F[2], 9, 'crash', -1); step(a, N); expect([a.chats.length, ['curious', 'search'].includes(a.guards[3].st)]).toEqual([0, true]); listen(a, 6); expect(armed(a.guards[3])).toBe(true);
    const b = talk(at(0)); listen(b, 1.5); noise(b, b.hero.x, b.hero.y, 3, 'steps', -1); step(b, N); expect(b.chats.length).toBe(1);
    const c = talk(at(0)); listen(c, 1.5); c.hero.x = c.hero.px = -20; expect(['Hello?', 'Rude.', 'Nobody ever finishes.', 'I was listening to that.', 'Fine. Go, then.']).toContain(listen(c, 1).pop()![1]); expect([c.chats.length, c.guards[3].st]).toEqual([0, 'calm']);
    const d = talk(at(0)); listen(d, 2.5); Object.assign(d.guards[3], HOT); expect(['I nearly fell for that.', 'Was any of that true?', 'And I was starting to like you!', 'You had me there.', 'Nearly. You nearly had me.']).toContain(listen(d, 0.2).pop()![1]); expect(d.chats.length).toBe(0);
    const e = talk(at(0)); listen(e, 1.5); knockOut(e, e.guards[3], true); step(e, N); expect([e.chats.length, e.guards[3].st]).toEqual([0, 'ko']);
  });
  it('he means it: he stays where he is until you tie him up', () => { const w = talk(at(-2)); listen(w, 8); w.hero.x = w.hero.px = 400; w.hero.hid = 99; const x = w.guards[3].x; listen(w, 25); expect([w.guards[3].st, w.guards[3].bare, w.guards[3].x]).toEqual(['yield', true, x]); });
  it('nobody listens once they\u2019re fighting', () => { const w = talk(at(2, [[3, 18, HOT]])); expect([w.chats.length, w.hero.focus]).toEqual([0, 2]); });
  it('Good speech: then he goes and has a word with his friend', () => {
    const w = talk(at(1, [[3, 17], [4, 21]], ['talk.two']), 3), l: [number, string][] = []; for (let i = 0; i < 60 && !chatOf(w, w.guards[4]); i++) l.push(...listen(w, 0.25)); const c = chatOf(w, w.guards[4])!; l.push(...listen(w, 0.4)); expect([w.guards[3].st, w.guards[4].st]).toEqual(['yield', 'calm']);
    expect([c.who, c.to, w.guards[4].f, Math.abs(w.guards[3].x - w.guards[4].x) < 1.6]).toEqual([3, 4, -1, true]); l.push(...listen(w, 9)); expect(l.map((q) => q[0])).toEqual([-1, 3, -1, 3, 3, 4, 3, 4]); expect(w.guards[4].st).toBe('yield');
  });
  it('plays back the same', () => {
    const go = (rep: number) => { const r = new Recorder('mercer', ['talk'], [], [], false, rep); const w = newWorld(LEVELS.mercer(), ['talk'], [], [], rep); for (let i = 0; i < 900; i++) { const c: Cmd = i === 5 ? { ...N, pick: 'talk' } : i === 6 ? { ...N, cast: [8, 0] } : { ...N, mx: i > 60 && i < 160 ? 1 : 0 }; r.push(c); step(w, c); } const d = load(r.save()); expect(d.rep).toBe(rep); const o = newWorld(LEVELS[d.lv](), d.kit, d.ups, d.city, d.rep); for (const c of d.cmds) step(o, c); expect(JSON.stringify([o.guards, o.hero, o.chats, o.told])).toBe(JSON.stringify([w.guards, w.hero, w.chats, w.told])); return o; };
    expect([go(0.5).mixed, go(0).mixed, go(-2).rep]).toEqual([true, false, -2]);
  });
  it('one of them can\u2019t be in two conversations', () => { const w = at(0, [[3, 17], [4, 21]]); begin(w, -1, w.guards[3], ['a', 'b', 'c', 'd']); expect([inReach(w, 'talk', w.guards[3]), inReach(w, 'talk', w.guards[4])]).toEqual([false, false]); });
  it('nobody says the same thing to you twice until they\u2019ve run out, whichever call you\u2019re on', () => {
    let heard: string[] = []; const got: string[] = []; for (let call = 0; call < 60; call++) { const w = newWorld(LEVELS.mercer(), ['talk'], [], [], 0.5, [], 0, [], heard); w.tick = call * 137; got.push(lines(w, w.guards[call % 3]).join('|')); heard = recall(w); } expect(new Set(got).size).toBe(60);
    for (const rep of [2, 0, -2]) { const w = newWorld(LEVELS.mercer(), ['talk'], [], [], rep), l: string[] = []; for (let i = 0; i < 50; i++) { w.tick = i * 211; l.push(lines(w, w.guards[3]).join('|')); } expect(new Set(l).size).toBeGreaterThan(rep < 0 ? 38 : 45); }
  });
  it('and a replay remembers what you\u2019d heard', () => { const r = new Recorder('mercer', ['talk'], [], [], false, 0, [], 0, [], [], ['t:abc']); r.push(N); expect(load(r.save()).heard).toEqual(['t:abc']); expect(load(Recorder.from(r.save()).save()).heard).toEqual(['t:abc']); });
});
