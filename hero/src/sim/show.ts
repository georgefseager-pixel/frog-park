import { slits } from './nick';
import { H, type Level, type Rect, type Solid } from './level';
import { clamp, segBox } from './geom';
import { alarm } from './police';
import { T } from './tuning';
import { DT, HW, clear, fair, free, fx, hurt, knockOut, noise, say, toAir, under, type Guard, type Target, type World } from './sim';

/** The play. While it's on there's an audience, and nobody on either side wants to be the one who stops it. */
export interface ShowS {
  on: boolean; /** Since it stopped, and why: somebody died, a gun went off, the police came in, or something blew up. */ t: number; why: 0 | 1 | 2 | 3;
  /** Seconds of applause left, and how many rounds of it so far. */ clap: number; claps: number;
  /** Seconds of darkness left; which lights to put back; and whether they've had the one they were expecting. */ black: number; lit: number[]; body: boolean;
  /** Each trapdoor: over 0 is how long it stays open, under 0 is how long till it's wound back up. */ traps: number[];
  /** Each piece of scenery: up, falling or down; where the bottom of it is; and how fast. */ flies: { st: 0 | 1 | 2; y: number; v: number }[];
  /** Panto: who you're behind, for how long, and how long till he looks. */ creep: { id: number; t: number; go: number } | null;
  /** Men the audience has already told, and bodies somebody's already remarked on. */ told: number[]; passed: number[];
}
export const TRAP = { open: 2.6, wind: 11 }, SEEN = 5.2, CLAP = 3.5, BLACK = 4;
export const show0 = (lv: Level): ShowS | null => (lv.show ? { on: true, t: 0, why: 0, clap: 0, claps: 0, black: 0, lit: [], body: false, traps: lv.show.traps.map(() => 0), flies: lv.show.flies.map((q) => ({ st: 0, y: q.y, v: 0 })), creep: null, told: [], passed: [] } : null);
export const show1 = (s: ShowS | null): ShowS | null => s && { ...s, traps: s.traps.slice(), flies: s.flies.map((q) => ({ ...q })), creep: s.creep && { ...s.creep } };
/** Trapdoors that are shut are floor. */
export const lids = (lv: Level, s: ShowS | null): Solid[] => (!s || !lv.show ? [] : lv.show.traps.flatMap((q, i) => (s.traps[i] > 0 ? [] : [{ k: 'trap' as const, x0: q.x0, x1: q.x1, y0: q.y, y1: q.y + 0.3, n: i }])));

// ---------------------------------------------------------------- who can see what
interface At { x: number; y: number }
const inside = (r: Rect, x: number, y: number) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1 + 0.1;
/** On the stage, and low enough down for the audience to see. */
export const boards = (w: World, x: number, y: number) => { const s = w.lv.show!.stage; return x > s.x0 && x < s.x1 && y < s.y1 + 0.1 && y > s.y1 - SEEN; };
export const onStage = (w: World, b: At) => !!w.lv.show && boards(w, b.x, b.y);
/** Anywhere the audience would notice: the stage, the seats, or in with the band. */
export const inView = (w: World, x: number, y: number) => { const q = w.lv.show; return !!q && (boards(w, x, y) || q.house.some((r) => inside(r, x, y)) || (!!q.pit && inside(q.pit, x, y))); };
/** You're on, so you must be in it. The men who are on with you know better. */
export const inIt = (w: World, g: Guard) => !!w.show?.on && !g.cop && g.st !== 'fight' && g.st !== 'threat' && onStage(w, w.hero) && !onStage(w, g);
/** Nobody's going to shoot in front of an audience, or shout. */
export const hushed = (w: World, g: Guard) => !!w.show?.on && !g.cop && g.mind <= 0 && (inView(w, g.x, g.y) || inView(w, w.hero.x, w.hero.y));

// ---------------------------------------------------------------- what the audience makes of it
/** How much of a noise anybody would hear over this. */
export const cover = (w: World) => { const s = w.show; return !s ? 1 : s.on ? Math.min(s.clap > 0 ? 0.35 : 1, w.lv.show!.play === 'opera' ? 0.4 : 1) : s.t < 7 ? 0.5 : 1; };
/** A noise, in front of an audience. 0: it's just a noise. 1: nobody rings the police. 2: that too, and only the men on the stage think anything of it. */
export function reacts(w: World, x: number, y: number, r: number, what: string): 0 | 1 | 2 {
  const s = w.show; if (!s?.on || !inView(w, x, y)) return 0; const on = boards(w, x, y);
  if (what === 'shot' || what === 'blast') { if (w.lv.show!.play === 'mystery' && !s.body && on) { s.body = true; blackout(w); return 2; } stopped(w, what === 'shot' ? 1 : 3, x, y); return 0; }
  if (what === 'smash' && r >= 12) { fx(w, 'gasp', x, y); return on ? 2 : 1; } return on ? 2 : 0;
}
/** Somebody's gone down. */
export function fell(w: World, g: Guard, dead: boolean) {
  const s = w.show, play = w.lv.show?.play; if (!s?.on || g.cop) return; if (!onStage(w, g)) { if (!inView(w, g.x, g.y)) return; if (dead) stopped(w, 0, g.x, g.y); else fx(w, 'shush', g.x, g.y - 1.6); return; }
  if (play === 'mystery' && !s.body) { s.body = true; return blackout(w); } if (dead && play !== 'tragedy') return stopped(w, 0, g.x, g.y);
  s.clap = CLAP; s.claps++; fx(w, 'applause', g.x, g.y - 1, s.claps);
}
const lamps = (w: World) => w.lv.rooms.flatMap((r, i) => (r.style === 'stalls' || r.style === 'boards' ? [i] : []));
/** The one everybody's been waiting for. */
function blackout(w: World) { const s = w.show!, q = w.lv.show!.stage; s.black = BLACK; s.lit = lamps(w).filter((i) => w.lights[i]); for (const i of s.lit) w.lights[i] = false; fx(w, 'blackout', (q.x0 + q.x1) / 2, q.y1 - 2); }
/** That wasn't in the script. */
export function stopped(w: World, why: ShowS['why'], x: number, y: number) {
  const s = w.show; if (!s?.on) return; s.on = false; s.t = s.clap = s.black = 0; s.why = why; s.creep = null; for (const i of lamps(w)) if (w.blown[i] <= 0) w.lights[i] = true;
  fx(w, 'panicked', x, y - 1, why); for (const g of w.guards) if (g.st === 'fight' && !g.cop && g.kind !== 'thug') { g.aimT = 0; g.cd = Math.max(g.cd, 0.5); }
  const g = w.guards.filter((o) => fair(w, o) && !o.cop && !o.tail).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (g) say(w, g, 'Show\u2019s over.');
  if (why === 2) return; w.stats.spotted++; noise(w, x, y - 1, 60, 'scream', 1e6); alarm(w, 60, 'shot');
}

// ---------------------------------------------------------------- trapdoors and ropes
const winding = (s: ShowS, i: number) => s.traps[i] !== 0;
export function open(w: World, i: number) { const s = w.show, q = w.lv.show?.traps[i]; if (!s || !q || winding(s, i)) return; s.traps = s.traps.map((t, k) => (k === i ? TRAP.open : t)); w.cars = lids(w.lv, s); fx(w, 'lidopen', (q.x0 + q.x1) / 2, q.y, i); noise(w, (q.x0 + q.x1) / 2, q.y, 6, 'thud'); }
/** Whatever's holding it up isn't. */
export function drop(w: World, i: number) { const s = w.show, q = w.lv.show?.flies[i]; if (!s || !q || s.flies[i].st) return; s.flies = s.flies.map((o, k) => (k === i ? { ...o, st: 1, v: 0 } : o)); fx(w, 'loosed', q.x, q.y - q.h, i); }
/** A bullet, a blade or a beam from here to there. */
export function severs(w: World, x: number, y: number, x2: number, y2: number) { if (w.nick) slits(w, x, y, x2, y2); const q = w.lv.show; if (q && w.show) q.flies.forEach((f, i) => { if (!w.show!.flies[i].st && lines(w, i).some((r) => segBox(x, y, x2 - x, y2 - y, r) <= 1)) drop(w, i); }); }
/** Where its rope runs: down to where it's tied, and down to what's on the end of it. */
export const lines = (w: World, i: number): Rect[] => { const q = w.lv.show!, f = q.flies[i]; return [{ x0: f.rope - 0.05, x1: f.rope + 0.05, y0: f.top, y1: q.rail.y - 0.8 }, { x0: f.x - 0.05, x1: f.x + 0.05, y0: f.top, y1: f.y - f.h }]; };
const over = (w: World, i: number, b: At) => { const f = w.lv.show!.flies[i]; return Math.abs(b.x - f.x) < f.w / 2 && Math.abs(b.y - f.floor) < 0.4; };
/** The one worth having from up here: over somebody if any of them is, but not over you. */
function pick(w: World): number { const s = w.show!, l = s.flies.flatMap((f, i) => (f.st ? [] : [i])); return l.find((i) => w.guards.some((g) => fair(w, g) && over(w, i, g))) ?? l[0] ?? -1; }
/** What there is to pull, untie or fall through. */
export function stagehand(w: World): Target[] {
  const q = w.lv.show, s = w.show, h = w.hero, out: Target[] = []; if (!q || !s) return out; const soul = h.soul, by = (x: number, y: number) => !!soul && Math.abs(x - soul.x) < 1.5 && Math.abs(y - soul.y) < 1.7; if (!soul && h.st !== 'ground') return out;
  q.traps.forEach((o, i) => {
    if (winding(s, i)) return; const x = (o.x0 + o.x1) / 2; if (soul) { if (by(x, o.y)) out.push({ kind: 'trap', id: i, x, y: o.y - 1, label: 'Open' }); return; } const d = Math.max(o.x0 - h.x, h.x - o.x1);
    if (Math.abs(h.y - o.y) < 0.3 && d < 1) out.push({ kind: 'trap', id: i, x: clamp(x, h.x - 0.9, h.x + 0.9), y: o.y - (d < 0 ? 2.1 : 0.7), label: d < 0 ? 'Drop through' : 'Trapdoor' }); else if (Math.abs(h.y - o.y - H) < 0.4 && d < 0.5) out.push({ kind: 'trap', id: i, x, y: o.y + 0.9, label: 'Trapdoor' });
  });
  if (q.traps.some((_, i) => !winding(s, i)) && (soul ? by(q.lever.x, q.lever.y - 1) : Math.abs(h.x - q.lever.x) < 0.9 && Math.abs(h.y - q.lever.y) < 0.5)) out.push({ kind: 'lever', id: 0, x: q.lever.x, y: q.lever.y - 1.75, label: q.traps.length > 1 ? 'All the trapdoors' : 'Trapdoor' });
  const ropes = q.flies.map((f, i) => ({ f, i })).filter(({ i }) => !s.flies[i].st);
  if (soul) { const o = ropes.find(({ f }) => by(f.rope, q.rail.y - 1)); if (o) out.push({ kind: 'fly', id: o.i, x: o.f.rope, y: q.rail.y - 1.9, label: 'Untie' }); return out; }
  if (Math.abs(h.y - q.rail.y) < 0.5) { const o = ropes.filter(({ f }) => Math.abs(f.rope - h.x) < 0.75).sort((a, b) => Math.abs(a.f.rope - h.x) - Math.abs(b.f.rope - h.x))[0]; if (o) out.push({ kind: 'fly', id: o.i, x: o.f.rope, y: q.rail.y - 1.9, label: 'Untie' }); }
  else if (ropes.length && Math.abs(h.y - q.rail.up) < 0.4 && ropes.some(({ f }) => Math.abs(f.rope - h.x) < 2.2)) { const i = pick(w); if (i >= 0) out.push({ kind: 'fly', id: i, x: clamp(q.flies[i].rope, h.x - 0.9, h.x + 0.9), y: h.y - 1.9, label: 'Untie' }); }
  return out;
}
export function hands(w: World, kind: 'trap' | 'lever' | 'fly', id: number) {
  const q = w.lv.show!, s = w.show!, h = w.hero; if (kind === 'trap') return open(w, id);
  if (kind === 'lever') { fx(w, 'lever', q.lever.x, q.lever.y - 1); s.traps.forEach((_, i) => open(w, i)); return; }
  const f = q.flies[id], low = !h.soul && Math.abs(h.y - q.rail.y) < 0.5; drop(w, id); if (!low) return; // from up there you just let it go
  Object.assign(h, { st: 'zip', tow: 6, t: 0, vx: 0, vy: 0, h: 1.1, pipe: -1, leapt: false, tool: null, mx1: f.rope, my1: q.rail.up, f: q.rail.side }); fx(w, 'hoist', h.x, h.y - 1.4, id);
}
/** It goes down and you go up. */
export function hoisted(w: World) {
  const h = w.hero, q = w.lv.show!, up = q.rail.up; h.x += clamp(h.mx1 - h.x, -4 * DT, 4 * DT); h.y = Math.max(up + 0.35, h.y - Math.min(11, 1 + T.gravity * 0.7 * h.t) * DT); h.peak = h.y; if (h.t > 2.5) { h.tow = 0; toAir(h); return; } if (h.y > up + 0.36) return;
  h.tow = 0; const here = under(w, h.mx1, up), x = here ? h.mx1 : q.rail.edge + q.rail.side * (HW + 0.15); if (!free(w, x, up - 0.001, 1.65)) { toAir(h); h.vy = -2; return; } Object.assign(h, { st: 'mantle', t: 0, mx0: h.x, my0: h.y, mx1: x, my1: up, vx: 0, vy: 0, f: q.rail.side, leapt: false });
}
function falling(w: World, i: number, dt: number) {
  const f = w.lv.show!.flies[i], s = { ...w.show!.flies[i] }, h = w.hero, was = s.y; s.v = Math.min(20, s.v + T.gravity * 0.9 * dt); s.y = Math.min(f.floor, s.y + s.v * dt); if (s.y >= f.floor) s.st = 2; w.show!.flies = w.show!.flies.map((q, k) => (k === i ? s : q));
  const hit = (b: At, tall: number) => Math.abs(b.x - f.x) < f.w / 2 + 0.1 && b.y > was - 0.2 && b.y - tall < s.y; let men = 0;
  for (const g of w.guards) if (fair(w, g) && g.stair < 0 && hit(g, 1.75)) { men++; g.vx = 0; fx(w, 'clonk', g.x, g.y - 1.7, 0, g.id); knockOut(w, g, false); }
  if (h.st !== 'dead' && h.phase <= 0 && hit(h, h.h)) hurt(w, Math.sign(h.x - f.x) || 1); if (s.st === 2) { fx(w, 'flatdown', f.x, f.floor, i); noise(w, f.x, f.floor, 13, 'smash'); }
}
/** "He's behind you!" */
function pantomime(w: World) {
  const s = w.show!, h = w.hero; if (w.lv.show!.play !== 'panto' || s.black > 0) return; const c = s.creep, g = c ? w.guards[c.id] : null, idle = (o: Guard) => fair(w, o) && !o.cop && o.mind <= 0 && o.stair < 0 && (o.st === 'calm' || o.st === 'curious') && onStage(w, o);
  if (c && g && c.go > 0) { if (!idle(g)) { s.creep = null; return; } const go = c.go - DT; if (c.go > 0.55 && go <= 0.55) say(w, g, 'Oh no he isn\u2019t.'); g.waitT = Math.max(g.waitT, 1.4); s.creep = { ...c, go }; if (go > 0) return; s.creep = null; g.f = Math.sign(h.x - g.x) || g.f; return; }
  const near = !onStage(w, h) || h.st === 'dead' || h.hid > 0 || h.box || h.tiny > 0 ? undefined : w.guards.find((o) => idle(o) && !s.told.includes(o.id) && (h.x - o.x) * o.f < 0 && Math.abs(h.x - o.x) < 5 && Math.abs(h.y - o.y) < 0.8 && clear(w, o.x, o.y - 1, h.x, h.y - 0.8));
  if (!near) { s.creep = null; return; } const t = (c?.id === near.id ? c.t : 0) + DT; if (t < 1.1) { s.creep = { id: near.id, t, go: 0 }; return; } s.told = [...s.told, near.id]; s.creep = { id: near.id, t, go: 1.3 }; fx(w, 'heckle', near.x, near.y - 1, 0, near.id);
}
/** Once a tick. */
export function stepShow(w: World) {
  const s = w.show, q = w.lv.show; if (!s || !q) return; const dt = w.hero.haste > 0 ? DT / T.speedSlow : DT;
  if (!s.on) s.t += dt; if (s.clap > 0) s.clap = Math.max(0, s.clap - dt); if (s.black > 0 && (s.black -= dt) <= 0) { s.black = 0; for (const i of s.lit) if (w.blown[i] <= 0) w.lights[i] = true; s.clap = CLAP; s.claps++; fx(w, 'lightsup', (q.stage.x0 + q.stage.x1) / 2, q.stage.y1 - 2, s.claps); }
  if (s.on && w.cops?.in && !w.cleared) stopped(w, 2, q.stage.x0, q.stage.y1); if (s.on) pantomime(w);
  if (s.traps.some(Boolean)) s.traps = s.traps.map((t, i) => {
    if (t < 0) return Math.min(0, t + dt); if (!t) return 0; if (t - dt > 0) return t - dt; const o = q.traps[i], in_ = (b: At & { h?: number }) => b.x > o.x0 - HW && b.x < o.x1 + HW && b.y > o.y + 0.02 && b.y - (b.h ?? 1.75) < o.y + 0.32;
    if (in_(w.hero) || w.guards.some((g) => g.st !== 'away' && in_(g)) || w.hostages.some(in_)) return 0.05; fx(w, 'lidshut', (o.x0 + o.x1) / 2, o.y, i); return -TRAP.wind;
  });
  s.flies.forEach((f, i) => { if (f.st === 1) falling(w, i, dt); }); w.cars = lids(w.lv, s);
}
/** A man lying on the stage. To anyone who isn't on it, he's very good. True if that's all he thinks. */
export function acting(w: World, g: Guard, b: Guard): boolean {
  const s = w.show; if (!s?.on || !onStage(w, b) || onStage(w, g)) return false; if (!s.passed.includes(b.id)) { s.passed = [...s.passed, b.id]; say(w, g, ['He\u2019s good.', 'He\u2019s been lying there since act one.', 'Very convincing.'][(b.id + g.id) % 3]); } return true;
}
