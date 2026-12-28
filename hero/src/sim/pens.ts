import { flight } from './beasts';
import { clamp, toward } from './geom';
import { goat } from './goat';
import type { Beast, Level, Pen } from './level';
import { isDying } from './mend';
import { hitPal, team } from './pal';
import { armed, clear, disarm, down, DT, fair, fx, hurt, kill, killHostage, letGo, noise, say, startle, stun, toAir, upright, type Guard, type Target, type World } from './sim';
import { T } from './tuning';

/** The zoo. The things in the pits are behind a rail for a reason. */
export type Mood = 'doze' | 'walk' | 'watch' | 'rouse' | 'run' | 'spring' | 'land' | 'maul' | 'drag' | 'den' | 'cower' | 'daze' | 'sit' | 'eat';
/** `at`: who it's after. You're -1, men are by number, hostages from 500, friends from 900, and -9 is nobody. */
export interface Cat { id: number; n: number; k: Beast; x: number; y: number; px: number; py: number; vx: number; vy: number; f: number; st: Mood; t: number; at: number; /** Seconds till it'll have another go. */ gap: number; /** Where it's strolling to. */ tx: number }
/** Out of the cage: going for a gun, or off with one. */
export interface Ape { id: number; x: number; y: number; px: number; py: number; f: number; st: 'in' | 'go' | 'off' | 'sit'; t: number; at: number; again: number; pts: [number, number][]; /** What it's got hold of. */ gun: string }
export interface ZooS { cats: Cat[]; /** Seconds of dinner left, for each pen. -1: there's no more in the bucket. */ fed: number[]; /** The same, when it's one of them feeding them. */ snack: number[]; /** Seconds of hiding, for each pen. */ shy: number[]; /** Is the goat out? */ goat: boolean; apes: Ape[]; /** Seconds since the birds went. */ birds: number; /** Glass that isn't floor any more. */ cut: number[]; /** How many men, and what had the last one. */ eaten: number; ate: Beast; /** Which of the men has already remarked on it. */ told: number }
/** How fast it runs; how long you've got from when it sees you; how far it leaps, and how high up it can get you; how long before it comes again; and how hard it hits. */
export const WILD: Record<Beast, { run: number; warn: number; reach: number; up: number; gap: number; hit: number; tall: number }> = {
  lion: { run: 7.4, warn: 0.8, reach: 2.7, up: 1.75, gap: 1.6, hit: 5.5, tall: 1.15 }, tiger: { run: 9.2, warn: 0.6, reach: 3.6, up: 2.9, gap: 1.8, hit: 5.5, tall: 1.1 }, bear: { run: 6, warn: 1.1, reach: 1.7, up: 2, gap: 2, hit: 9, tall: 1.3 }, croc: { run: 7, warn: 0.5, reach: 2, up: 1.1, gap: 1.8, hit: 5, tall: 0.5 },
};
const DINNER = 25, CALM = new Set<Mood>(['doze', 'walk', 'watch', 'sit']);
export const zoo0 = (l: Level): ZooS | null => {
  const z = l.out?.zoo; if (!z) return null; let id = 0; const cats = z.pens.flatMap((p, n) => Array.from({ length: p.n }, (_, i): Cat => { const x = p.x0 + (p.x1 - p.x0) * (p.n > 1 ? 0.3 + i * 0.4 : 0.5), y = footing(l, p, x); return { id: id++, n, k: p.k, x, y, px: x, py: y, vx: 0, vy: 0, f: i % 2 ? -1 : 1, st: i % 2 ? 'walk' : 'doze', t: i * 2, at: -9, gap: 0, tx: x }; }));
  const c = z.apes, apes = c ? Array.from({ length: c.n }, (_, i): Ape => { const x = c.x0 + (c.x1 - c.x0) * ((i + 1) / (c.n + 1)), y = i % 2 ? c.y : c.top + 1.6; return { id: i, x, y, px: x, py: y, f: i % 2 ? 1 : -1, st: 'in', t: i * 1.3, at: -9, again: 0, pts: [], gun: '' }; }) : [];
  return { cats, fed: z.pens.map(() => 0), snack: z.pens.map(() => 0), shy: z.pens.map(() => 0), goat: false, apes, birds: 0, cut: [], eaten: 0, ate: 'lion', told: -99 };
};
export const zoo1 = (z: ZooS | null): ZooS | null => z && { ...z, cats: z.cats.map((c) => ({ ...c })), apes: z.apes.map((a) => ({ ...a })), fed: z.fed.slice(), snack: z.snack.slice(), shy: z.shy.slice(), cut: z.cut.slice() };
/** What it stands on: the floor of the pen, or the water. */
function footing(l: Level, p: Pen, x: number) { const w = p.wade, sea = l.out!.sea; return w && sea !== undefined && x > w[0] && x < w[1] ? sea + 0.3 : p.y; }
const rnd = (w: World, n: number) => { const s = Math.sin(n * 78.233 + Math.floor(w.tick / 7) * 12.9898) * 43758.5453; return s - Math.floor(s); };
/** In with them, or on the way there. */
export const inPen = (w: World, b: { x: number; y: number }, up = 1.75): number => (w.lv.out?.zoo?.pens ?? []).findIndex((p) => b.x > p.x0 - 0.05 && b.x < p.x1 + 0.05 && b.y > p.y - up && b.y < p.y + 2.6);

// ---------------------------------------------------------------- who's for dinner
interface Prey { id: number; x: number; y: number; flat: boolean }
function prey(w: World, n: number, k: Beast): Prey[] {
  const h = w.hero, up = WILD[k].up, on = (b: { x: number; y: number }) => inPen(w, b, up) === n, out: Prey[] = [];
  if (h.st !== 'dead' && !w.over && h.phase <= 0 && h.hid <= 0 && h.nook < 0 && h.mount < 0 && h.giant <= 0 && h.inv <= 0.25 && !h.box && h.sham <= 0 && on(h)) out.push({ id: -1, x: h.x, y: h.y, flat: false });
  for (const g of w.guards) if (g.st !== 'away' && g.gone <= 0 && g.nook === -1 && !g.hung && !g.risen && g.frog <= 0 && g.stair < 0 && !isDying(w, 'guard', g.id) && on(g) && !(g.st === 'dead' && w.zoo!.cats.some((c) => c.at === g.id && (c.st === 'maul' || c.st === 'drag')))) out.push({ id: g.id, x: g.x, y: g.y, flat: down(g) });
  for (const q of w.hostages) if ((q.st === 'held' || q.st === 'free') && !isDying(w, 'hostage', q.id) && on(q)) out.push({ id: 500 + q.id, x: q.x, y: q.y, flat: false });
  team(w).forEach((p, i) => { if (p.st === 'up' && p.hurt <= 0 && on(p)) out.push({ id: 900 + i, x: p.x, y: p.y, flat: false }); }); return out;
}
/** Something it wants no part of. */
const bully = (w: World, n: number) => { const h = w.hero; return (h.st !== 'dead' && (h.giant > 0 || h.mount >= 0) && inPen(w, h, 2.6) === n) || w.goats.some((q) => q.st !== 'lie' && inPen(w, q, 1.5) === n); };
const set = (c: Cat, st: Mood) => { c.st = st; c.t = 0; };
/** Whoever's leaning over the rail. */
function rail(w: World, p: Pen, c: Cat): number | null {
  const see = (b: { x: number; y: number }) => b.x > p.x0 - 3 && b.x < p.x1 + 3 && b.y < p.y - 1.2 && b.y > p.y - 8.5 && clear(w, c.x, c.y - 0.8, b.x, b.y - 0.6), h = w.hero; if (h.st !== 'dead' && h.hid <= 0 && see(h)) return h.x;
  let x: number | null = null; for (const g of w.guards) if (upright(g) && g.stair < 0 && (x === null || Math.abs(g.x - c.x) < Math.abs(x - c.x)) && see(g)) x = g.x; return x;
}
/** He's in there with them, and that's that. */
function bite(w: World, c: Cat, q: Prey) {
  const p = w.lv.out!.zoo!.pens[c.n], B = WILD[c.k], h = w.hero, f = Math.sign(q.x - c.x) || c.f, wet = footing(w.lv, p, c.x) !== p.y; c.f = f; c.gap = B.gap; fx(w, wet ? 'jaws' : 'chomped', q.x, q.y - 0.6, f, c.id);
  if (q.id === -1) {
    if (h.field > 0) { fx(w, 'blocked', h.x - f * 0.8, h.y - 0.8, -f); set(c, 'daze'); c.vx = -f * 4; return; } const was = h.wounds; if (h.g >= 0) letGo(w); hurt(w, f); noise(w, h.x, h.y, 6, 'scuffle');
    if ((h.st as string) === 'dead') { w.place!.by = 'pen'; set(c, 'watch'); return; } h.y -= 0.03; toAir(h); h.vx = f * B.hit; h.vy = -6.8; h.leapt = true; h.inv = Math.max(h.inv, 1); if (h.wounds === was) c.gap += 0.4; set(c, 'watch'); return;
  }
  if (q.id >= 900) { hitPal(w, team(w)[q.id - 900], f, 9); set(c, 'watch'); return; }
  if (q.id >= 500) { const o = w.hostages[q.id - 500]; w.stats.oops++; killHostage(w, o); set(c, 'watch'); return; }
  const g = w.guards[q.id], dead = g.st === 'dead'; if (!dead) { g.found = true; g.tied = false; g.vx = f * 1.5; kill(w, g, 'mauled', g.st !== 'ko' || g.by > 0); if (g.st === 'dead' && !g.fake) { z(w).eaten++; z(w).ate = c.k; seen(w, g, p); } } g.found = true;
  c.at = g.id; set(c, g.st === 'dead' && !g.fake && !isDying(w, 'guard', g.id) ? 'maul' : 'watch');
}
const z = (w: World) => w.zoo!;
/** Somebody up at the rail saw that. */
function seen(w: World, g: Guard, p: Pen) {
  if (w.tick - z(w).told < 240) return; const o = w.guards.filter((q) => q !== g && fair(w, q) && !q.cop && !q.tail && q.stair < 0 && ['calm', 'curious', 'search', 'fight'].includes(q.st) && Math.abs(q.x - g.x) < 11 && q.y < p.y && q.y > p.y - 8 && clear(w, q.x, q.y - 1.4, g.x, g.y - 0.8)).sort((a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x))[0]; if (!o) return;
  z(w).told = w.tick; gulp(w, o, clamp(g.x, p.x0 - 1, p.x1 + 1), AGHAST[(o.id + w.tick) % AGHAST.length]);
}
const gulp = (w: World, o: Guard, x: number, what: string) => { if (o.st === 'fight') { stun(o, 0.9); o.meek = false; o.f = Math.sign(x - o.x) || o.f; say(w, o, what); } else startle(w, o, x, o.y, what); };
/** And from where he's standing. */
const UHOH: Record<Beast, string[]> = { lion: ['Nice kitty.', 'They\u2019re awake.', 'Oh no.'], tiger: ['Nice kitty.', 'Don\u2019t run. Don\u2019t run.', 'Oh no.'], bear: ['Is that a bear?', 'Play dead. Play dead.', 'Oh no.'], croc: ['That log moved.', 'Tell my wife.', 'Oh no.'] };
const AGHAST = ['That\u2019s what the rail\u2019s for.', 'There\u2019s a sign!', 'Oh, Gary.', 'It\u2019s eating him!', 'Did you SEE that?', 'I\u2019m not going down there.'];
/** Something loud. They don't like it any more than anybody else does. */
export function startled(w: World, x: number, y: number, r: number, what: string) {
  const s = w.zoo, q = w.lv.out?.zoo; if (!s || !q) return; const big = what === 'blast' || what === 'roar'; if (big && r >= 9) q.pens.forEach((p, n) => { if (Math.hypot(clamp(x, p.x0, p.x1) - x, p.y - y) < 13) s.shy[n] = Math.max(s.shy[n], what === 'roar' ? 9 : 7); });
  if (what === 'shot') for (const c of s.cats) if (c.st === 'doze' && Math.hypot(c.x - x, c.y - y) < 16) set(c, 'watch'); const b = q.birds; if (b && !s.birds && r >= 12 && what !== 'siren' && Math.hypot(clamp(x, b.x0, b.x1) - x, b.y - y) < 12) flock(w, false);
}
function flock(w: World, mine: boolean) { const b = w.lv.out!.zoo!.birds!, x = (b.x0 + b.x1) / 2; z(w).birds = DT; fx(w, 'flock', x, b.y - 1); noise(w, x, b.y, 15, 'squawk', mine ? -1 : 999); }

// ---------------------------------------------------------------- the ones with teeth
function stepCat(w: World, c: Cat) {
  const p = w.lv.out!.zoo!.pens[c.n], B = WILD[c.k], s = z(w), lo = p.x0 + 0.7, hi = p.x1 - 0.7, ground = () => footing(w.lv, p, c.x); c.px = c.x; c.py = c.y; c.t += DT; if (c.gap > 0) c.gap -= DT;
  const go = (x: number, v: number, near = 0.3) => { const d = clamp(x, lo, hi) - c.x; if (Math.abs(d) < near) { c.vx = toward(c.vx, 0, 30 * DT); return true; } c.f = Math.sign(d); c.vx = toward(c.vx, c.f * v, (v > 4 ? 26 : 12) * DT); return false; }, still = () => { c.vx = toward(c.vx, 0, 22 * DT); }, slow = p.wade && ground() === p.y ? 0.55 : 1;
  const settle = () => { c.x = clamp(c.x + c.vx * DT, lo, hi); const y = ground(); c.y = Math.abs(c.y - y) < 0.05 ? y : toward(c.y, y, 5 * DT); };
  if (c.st === 'spring') {
    c.vy += T.gravity * DT; c.x = clamp(c.x + c.vx * DT, lo, hi); c.y += c.vy * DT; const q = prey(w, c.n, c.k).find((o) => Math.abs(o.x - c.x) < 0.85 && o.y > c.y - B.tall - 0.5 && o.y - (o.flat ? 0.5 : 1.6) < c.y); if (q && c.gap <= 0) { c.vx *= 0.3; bite(w, c, q); if ((c.st as Mood) === 'watch' || (c.st as Mood) === 'daze') c.vy = Math.max(c.vy, 0); return; }
    if (c.y >= ground() && c.vy > 0) { c.y = ground(); c.vy = 0; set(c, 'land'); fx(w, p.wade && c.y !== p.y ? 'splash' : 'pawed', c.x, c.y, 4); } return;
  }
  if (s.shy[c.n] <= 0 && bully(w, c.n)) s.shy[c.n] = 4; const hero = w.hero;
  if (hero.st === 'air' && hero.vy > 5.5 && Math.abs(hero.x - c.x) < 0.95 && hero.y > c.y - B.tall - 0.25 && hero.y < c.y && !['den', 'daze', 'cower'].includes(c.st) && c.k !== 'croc' && hero.phase <= 0) { hero.vy = -7.5; hero.peak = hero.y; hero.leapt = true; fx(w, 'winded', c.x, c.y - 0.8, 0, c.id); noise(w, c.x, c.y, 6, 'thud'); set(c, 'daze'); c.gap = 1; return settle(); }
  if (c.st === 'daze') { still(); if (c.t > 2.4) set(c, 'watch'); return settle(); }
  if (c.st === 'maul' || c.st === 'drag') { // off with him
    const g = w.guards[c.at], wet = ground() !== p.y; if (!g || g.st !== 'dead' || g.risen || g.nook !== -1 || Math.abs(g.x - c.x) > 2.2 || Math.abs(g.y - c.y) > 2.2) { set(c, 'watch'); return settle(); }
    if (c.st === 'maul') { still(); if (c.t > (wet ? 1.5 : 1.2)) set(c, 'drag'); return settle(); } if (wet && c.t > 0.7) { g.nook = -2; fx(w, 'sunk', c.x, c.y, 0, g.id); set(c, 'den'); return settle(); }
    const home = go(wet ? c.x : p.den, wet ? 1 : 2.3, 0.25); settle(); if (!wet) { g.x = clamp(c.x + c.f * 0.75, p.x0 + 0.35, p.x1 - 0.35); g.y = p.y; g.vx = g.vy = 0; g.top = g.y; } if (home && !wet) { g.nook = -2; fx(w, 'denned', c.x, c.y - 0.5, 0, g.id); set(c, 'den'); } return;
  }
  if (s.shy[c.n] > 0) { if (c.st === 'cower') { still(); return settle(); } if (go(p.den, B.run, 0.35)) { set(c, 'cower'); fx(w, 'cowed', c.x, c.y - 0.6, 0, c.id); } else c.st = 'walk'; return settle(); }
  if (c.st === 'cower') { set(c, 'watch'); c.gap = Math.max(c.gap, 0.8); } if (c.st === 'den') { still(); if (c.t > 6) { set(c, 'doze'); } else return settle(); }
  if (s.fed[c.n] > 0 || s.snack[c.n] > 0) { const x = clamp(p.meat.x, p.x0 + 1.5, p.x1 - 1.5) + (c.id % 2 ? 0.9 : -0.2); if (go(x, 4, 0.3)) { if (c.st !== 'eat') set(c, 'eat'); c.f = p.meat.x < (p.x0 + p.x1) / 2 ? -1 : 1; } else c.st = 'walk'; return settle(); } if (c.st === 'eat') set(c, 'doze');
  const l = prey(w, c.n, c.k), mates = s.cats.filter((o) => o !== c && o.n === c.n), cost = (q: Prey) => Math.abs(q.x - c.x) + (q.flat ? 4 : 0) + (mates.some((o) => o.at === q.id && !CALM.has(o.st)) ? 5 : 0) - (q.id === c.at ? 1 : 0), q = l.sort((a, b) => cost(a) - cost(b))[0];
  if (!q) {
    if (!w.over && inPen(w, hero) === c.n && hero.st !== 'dead' && (hero.box || hero.sham > 0)) { if (go(hero.x - Math.sign(hero.x - c.x || 1) * 1.1, 2, 0.35)) { if (c.st !== 'sit') { set(c, 'sit'); fx(w, 'nosed', c.x, c.y - 0.7, 0, c.id); } c.f = Math.sign(hero.x - c.x) || c.f; } else if (c.st !== 'walk') set(c, 'walk'); return settle(); } // it's a box
    if (!CALM.has(c.st)) set(c, 'watch'); c.at = -9; const X = c.t > 0.5 || c.st === 'watch' ? rail(w, p, c) : null;
    if (X !== null && (c.st !== 'doze' || c.t > 5)) { if (c.st !== 'watch') { if (c.st === 'doze') fx(w, 'curled', c.x, c.y - 0.6, 0, c.id); set(c, 'watch'); } if (Math.abs(clamp(X, lo, hi) - c.x) > 1.6) go(X + (c.id % 2 ? 1 : -1) * 0.9, 1.9, 0.4); else { still(); c.f = Math.sign(X - c.x) || c.f; } return settle(); }
    if (c.st === 'walk') { if (go(c.tx, 1.25 * slow, 0.25) || c.t > 14) set(c, rnd(w, c.id + 3) < 0.45 ? 'doze' : 'watch'); } else { still(); if (c.t > (c.st === 'doze' ? 11 : 4) + rnd(w, c.id) * 6) { c.tx = lo + rnd(w, c.id + 9) * (hi - lo); set(c, 'walk'); } } return settle();
  }
  c.at = q.id; if (CALM.has(c.st)) { if (c.gap > 0) { still(); c.f = Math.sign(q.x - c.x) || c.f; return settle(); } set(c, 'rouse'); fx(w, 'growl', c.x, c.y - 0.8, c.k === 'croc' ? 1 : 0, c.id); if (!q.flat) noise(w, c.x, c.y, 5, 'growl', 999); const g = w.guards[q.id]; if (g && !q.flat && ['calm', 'curious', 'search', 'fight'].includes(g.st)) gulp(w, g, c.x, UHOH[c.k][(g.id + c.id) % 3]); }
  const d = q.x - c.x; if (c.st === 'rouse') { still(); c.f = Math.sign(d) || c.f; if (c.t > B.warn) set(c, 'run'); return settle(); } if (c.st === 'land') { still(); if (c.t > 0.3) set(c, 'run'); return settle(); }
  if (q.flat) { if (Math.abs(d) < 0.95) { still(); if (c.gap <= 0) bite(w, c, q); } else go(q.x, B.run * 0.8 * slow, 0.5); return settle(); } const rise = c.y - q.y;
  if (Math.abs(d) < B.reach && c.gap <= 0 && c.t > 0.12) { const t = clamp(Math.abs(d) / (B.run * 1.25), 0.2, 0.42); c.f = Math.sign(d) || c.f; c.vx = clamp(d / t, -13, 13); c.vy = -clamp(rise, 0, B.up) / t - 0.5 * T.gravity * t; if (c.k === 'croc') c.vy = Math.max(c.vy, -5); set(c, 'spring'); fx(w, 'sprang', c.x, c.y - 0.5, c.f, c.id); return; }
  if (c.gap > 0 && Math.abs(d) < 2.4) { go(q.x - Math.sign(d || 1) * 2.6, 2.2, 0.2); c.f = Math.sign(d) || c.f; } else go(q.x, B.run * slow, 0.3); settle();
}

// ---------------------------------------------------------------- the ones without
/** High places, for sitting on with somebody else's gun. */
function perches(w: World): [number, number][] {
  const B = w.lv.building, out: [number, number][] = []; for (let x = B.x0 + 1; x < B.x1; x += 2.2) { const s = w.lv.solids.filter((q) => q.k !== 'wall' && x > q.x0 + 0.4 && x < q.x1 - 0.4).sort((a, b) => a.y0 - b.y0)[0]; if (s && s.y0 < -3) out.push([x, s.y0]); } return out;
}
function stepApe(w: World, a: Ape) {
  a.px = a.x; a.py = a.y; a.t += DT; if (a.st === 'in' || a.st === 'sit') { if (a.st === 'sit' && a.gun && a.id === 0 && a.t > 1.4 && a.t - DT <= 1.4) { w.ev.push({ k: 'shot', x: a.x + a.f * 0.4, y: a.y - 0.9, x2: a.x + a.f * 6, y2: a.y - 14, g: -2, hit: false }); noise(w, a.x, a.y, 11, 'shot', 999); } return; }
  if (a.st === 'go') {
    const wants = (g: Guard) => armed(g) && fair(w, g) && g.stair < 0 && !z(w).apes.some((o) => o !== a && o.st === 'go' && o.at === g.id); let g: Guard | undefined = w.guards[a.at];
    if (!g || !wants(g)) { g = undefined; a.pts = []; if (a.t < 14) for (const o of w.guards.filter(wants).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y)).slice(0, 4)) { const l = flight(w, a.x, a.y - 0.5, o.x, o.y - 1.2); if (l) { g = o; a.pts = l.slice(1); a.again = 0.4; break; } } a.at = g ? g.id : -9; if (!g) return away(w, a); }
    const X = g.x, Y = g.y - 1.2; if (Math.hypot(X - a.x, Y - a.y + 0.5) < 0.75) { const kind = g.look; fx(w, 'snatched', g.x, g.y - 1.2, Math.sign(X - a.x) || 1, g.id); noise(w, g.x, g.y, 5, 'chatter', 999); disarm(w, g); if (g.kind === 'thug') a.gun = kind; return away(w, a); }
    if ((a.again -= DT) <= 0) { a.again = 0.4; if (clear(w, a.x, a.y - 0.5, X, Y)) a.pts = [[X, Y]]; else { const l = flight(w, a.x, a.y - 0.5, X, Y); if (l) a.pts = l.slice(1); else { a.at = -9; return; } } }
  }
  let d = (a.st === 'go' ? 8.5 : 7.5) * DT; while (d > 0 && a.pts.length) { const [X, Y] = [a.pts[0][0], a.pts[0][1] + (a.st === 'go' || a.pts.length > 1 ? 0.5 : 0)], m = Math.hypot(X - a.x, Y - a.y); if (Math.abs(X - a.x) > 0.1) a.f = Math.sign(X - a.x); if (m <= d) { a.x = X; a.y = Y; d -= m; a.pts = a.pts.slice(1); } else { a.x += ((X - a.x) / m) * d; a.y += ((Y - a.y) / m) * d; d = 0; } }
  if (a.st === 'off' && !a.pts.length) { a.st = 'sit'; a.t = 0; }
}
function away(w: World, a: Ape) {
  a.at = -9; const took = z(w).apes.filter((o) => o !== a && (o.st === 'off' || o.st === 'sit')), l = perches(w).filter(([x, y]) => !took.some((o) => { const [X, Y] = o.pts.length ? o.pts[o.pts.length - 1] : [o.x, o.y]; return Math.abs(X - x) < 0.9 && Math.abs(Y - y) < 1; })).sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.y) - Math.hypot(q[0] - a.x, q[1] - a.y));
  for (const [x, y] of l.slice(0, 5)) { const q = flight(w, a.x, a.y - 0.5, x, y - 0.4); if (q) { a.pts = [...q.slice(1, -1), [x, y]]; a.st = 'off'; a.t = 0; return; } } a.pts = []; a.st = 'sit'; a.t = 0; const f = w.lv.spans.filter((s) => a.x > s.x0 - 0.3 && a.x < s.x1 + 0.3 && s.y > a.y - 0.4).sort((p, q) => p.y - q.y)[0]; if (f) a.y = f.y;
}

// ---------------------------------------------------------------- what there is to open
export function keeper(w: World): Target[] {
  const q = w.lv.out?.zoo, s = w.zoo, h = w.hero, out: Target[] = [], soul = h.soul; if (!q || !s || (!soul && h.st !== 'ground')) return out; const by = (x: number, y: number) => (soul ? Math.abs(x - soul.x) < 1.5 && Math.abs(y - soul.y) < 1.7 : Math.abs(x - h.x) < 1 && Math.abs(y - h.y) < 0.5);
  q.pens.forEach((p, i) => { if (!s.fed[i] && by(p.meat.x, p.meat.y)) out.push({ kind: 'meat', id: i, x: p.meat.x, y: p.meat.y - 1.6, label: p.n > 1 ? `Feed the ${p.k}s` : `Feed the ${p.k}` }); });
  if (!s.goat && by(q.goat.gate, q.goat.y)) out.push({ kind: 'gate', id: 0, x: q.goat.gate, y: q.goat.y - 1.75, label: 'Let the goat out' }); if (q.apes && s.apes[0]?.st === 'in' && by(q.apes.gate, q.apes.y)) out.push({ kind: 'cage', id: 0, x: q.apes.gate, y: q.apes.y - 1.95, label: 'Let the monkeys out' }); return out.map((o) => (o.label.endsWith('crocs') ? { ...o, label: 'Feed the crocodiles' } : o));
}
export function opens(w: World, kind: 'meat' | 'gate' | 'cage', id: number) {
  const q = w.lv.out!.zoo!, s = z(w), h = w.hero; if (kind === 'meat') { const p = q.pens[id]; s.fed[id] = DINNER; h.f = Math.sign((p.x0 + p.x1) / 2 - p.meat.x) || h.f; fx(w, 'fedthem', p.meat.x, p.meat.y - 0.9, h.f, id); noise(w, p.meat.x, p.meat.y, 2, 'click'); return; }
  if (kind === 'gate') { const o = q.goat, x = (o.x0 + o.x1) / 2; s.goat = true; w.goats = [...w.goats, { ...goat(w.tick * 2 + 1, x, o.y, Math.sign(o.gate - x) || 1), vy: 0 }]; fx(w, 'gateopen', o.gate, o.y - 0.7); noise(w, o.gate, o.y, 4, 'creak'); return; }
  const o = q.apes!; fx(w, 'cageopen', o.gate, o.y - 1); noise(w, o.gate, o.y, 7, 'chatter'); s.apes = s.apes.map((a) => ({ ...a, st: 'go', t: 0, x: o.gate + (a.id - 1) * 0.35, y: o.y - 0.4 * (a.id % 2), at: -9 }));
}

/** Once a tick. */
export function stepPens(w: World) {
  const q = w.lv.out?.zoo, s = w.zoo, h = w.hero; if (!q || !s) return; s.fed = s.fed.map((t) => (t > 0 ? (t - DT <= 0 ? -1 : t - DT) : t)); s.shy = s.shy.map((t) => Math.max(0, t - DT)); if (s.snack.some((t) => t > 0)) s.snack = s.snack.map((t) => Math.max(0, t - DT));
  for (const i of q.glass) if (w.panes[i].st === 2 && !s.cut.includes(i)) { // nobody walks where it was
    s.cut = [...s.cut, i]; const p = w.lv.panes[i]; w.lv = { ...w.lv, spans: w.lv.spans.flatMap((o) => (Math.abs(o.y - p.y0) > 0.1 || o.x1 < p.x0 || o.x0 > p.x1 ? [o] : [{ ...o, x1: p.x0 - 0.25 }, { ...o, x0: p.x1 + 0.25 }].filter((r) => r.x1 - r.x0 > 0.15))) };
  }
  for (const c of s.cats) stepCat(w, c); for (const a of s.apes) stepApe(w, a);
  const b = q.birds; if (b && s.birds) s.birds += DT; else if (b && ((Math.abs(h.vx) > 3.4 && ['ground', 'air'].includes(h.st) && h.x > b.x0 && h.x < b.x1 && Math.abs(h.y - b.y) < 1.3) || w.goats.some((o) => Math.abs(o.vx) > 4 && o.x > b.x0 && o.x < b.x1 && Math.abs(o.y - b.y) < 1))) flock(w, true); else if (b && w.guards.some((g) => Math.abs(g.vx) > 3.4 && g.st !== 'away' && g.x > b.x0 && g.x < b.x1 && Math.abs(g.y - b.y) < 1.3)) flock(w, false);
}
/** Whoever's lying in the water where they live. True if they'll see to him. */
export const theirs = (w: World, g: Guard) => { const n = inPen(w, g, 2); return !!w.zoo && n >= 0 && w.lv.out!.zoo!.pens[n].k === 'croc' && w.zoo.fed[n] <= 0 && w.zoo.shy[n] <= 0; };
