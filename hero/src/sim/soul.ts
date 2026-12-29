import { boarded, breakPane, clean, cloneWorld, down, fair as fine, fallen, fast, free, fx, has, move, noise, openDoor, say, stun, toAir, under, upright, use, type Cmd, type Guard, type Target, type World } from './sim';
import { warder } from './nick';
import { stagehand } from './show';
import { glass } from './chair';
import { bolt } from './feats';
import { TAR } from './road';
import { T } from './tuning';
const DT = 1 / 60;
/** You, without the rest of you. */
export interface Soul { x: number; y: number; px: number; py: number; vx: number; vy: number; f: number; t: number }
const fair = (w: World, g: Guard) => fine(w, g) && g.stair < 0 && g.seat < 0 && g.boo <= 0;
const toward = (v: number, to: number, by: number) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));
/** Out you come. Not with somebody looking straight at you. */
export function leaveBody(w: World) {
  const h = w.hero; if ((h.wait.soul ?? 0) > 0 || (h.st !== 'ground' && h.st !== 'bound') || h.box || h.mount >= 0 || h.seat >= 0 || h.giant > 0 || h.tiny > 0 || !under(w, h.x, h.y) || w.guards.some((g) => g.seen && upright(g) && (g.st === 'fight' || g.st === 'threat'))) { fx(w, 'empty', h.x, h.y - 1); return; }
  h.wait.soul = 1; h.vx = 0; h.tool = null; h.gun = false; h.guise = 0; h.soul = { x: h.x, y: h.y - 1, px: h.x, py: h.y - 1, vx: 0, vy: -3, f: h.f, t: T.soulTime }; fx(w, 'soul', h.x, h.y - 1);
}
/** Room to stand, as near as makes no difference. */
function spot(w: World, x: number, y: number) { for (const r of [0, 0.3, 0.6, 0.9, 1.2, 1.6]) for (const [a, b] of [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) if (free(w, x + a * r, y + b * r, 1.15)) return { x: x + a * r, y: y + b * r }; return null; }
/** Back in. If you chose to stop, and you've learned how, the rest of you comes and finds you. */
export function home(w: World, chose: boolean) {
  const h = w.hero, q = h.soul; if (!q) return; h.soul = null; h.wait.soul = 0.5; const to = chose && has(w, 'soul.there') ? spot(w, q.x, q.y + 0.9) : null;
  if (to) { fx(w, 'soulgone', h.x, h.y - 0.6); Object.assign(h, { x: to.x, px: to.x, y: to.y, py: to.y, peak: to.y, vx: 0, vy: 0, f: q.f, h: 1.1 }); if (h.st === 'bound') { Object.assign(h, { st: 'ground', t: 0, pull: 0 }); /* and the ropes don't */ fx(w, 'freed', h.x, h.y - 0.9); } if (!under(w, h.x, h.y)) toAir(h); } fx(w, 'soulback', h.x, h.y - 0.8, 0, chose ? undefined : 1);
}
/** What a ghost can get its hands on. */
export function haunts(w: World): Target[] {
  const q = w.hero.soul!, out: Target[] = [], by = (x: number, y: number) => Math.abs(x - q.x) < 1.5 && Math.abs(y - q.y) < 1.7;
  w.lv.doors.forEach((d, i) => { if (by(d.x, d.y - 1.1)) out.push({ kind: 'door', id: i, x: d.x, y: d.y - 1.2, label: 'Slam' }); }); w.lv.rooms.forEach((r, i) => { if (by(r.sw, r.y1 - 1.3)) out.push({ kind: 'switch', id: i, x: r.sw, y: r.y1 - 1.35, label: w.lights[i] ? 'Lights off' : 'Lights on' }); });
  { const o = vessel(w); if (o) out.push({ kind: 'possess', id: o.id, x: o.x, y: o.y - 2.15, label: 'Possess' }); }
  if (w.show) out.push(...stagehand(w)); if (w.nick) out.push(...warder(w)); const c = w.lv.out?.crane; if (c && w.place?.load === 0 && by(c.lever.x, c.lever.y - 1)) out.push({ kind: 'drop', id: 0, x: c.lever.x, y: c.lever.y - 1.9, label: 'Drop the load' }); return out.sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y));
}
/** Open or shut, but either way hard. Whoever's standing in it knows about it. */
export function slam(w: World, i: number) {
  const q = w.hero.soul!, d = w.doors[i], L = w.lv.doors[i]; if (d.open) d.open = false; else { d.open = true; d.dir = Math.sign(L.x - q.x) || 1; d.auto = 0; } fx(w, 'slammed', L.x, L.y - 1, d.open ? d.dir : 0); noise(w, L.x, L.y, 11, 'door');
  for (const g of w.guards) if (fair(w, g) && g.st !== 'yield' && Math.abs(g.y - L.y) < 0.8 && Math.abs(g.x - L.x) < 0.95) { const f = Math.sign(g.x - L.x) || 1; if (Math.abs(g.x - L.x) < 0.45) { const x = L.x + f * 0.5; if (free(w, x, g.y - 0.01, 1.7)) g.x = x; } fx(w, 'punch', g.x, g.y - 1.4, 1, g.id); stun(g, 2); g.vx = f * 3; g.excused = true; }
}
/** Which way he'd go: the opposite of where it came from. */
const away = (q: Soul, g: Guard) => (Math.abs(g.x - q.x) > 0.12 ? Math.sign(g.x - q.x) : Math.sign(q.vx) || q.f);
export function spook(w: World, g: Guard, f: number) { clean(g); stun(g, 3); Object.assign(g, { t: 3, boo: T.booTime, flee: f, f, excused: true }); fx(w, 'boo', g.x, g.y - 1.6, f, g.id); noise(w, g.x, g.y, 7, 'shout', g.id); say(w, g, ['Something touched me!', 'It\u2019s cold!', 'Nope. Nope.'][(g.id + w.tick) % 3]); }
/** Everything but stop. */
export function flee(w: World, g: Guard) {
  if (g.was.cower) return bolt(w, g);
  g.boo -= DT; g.t = Math.max(g.t, 1); g.seen = false; g.aware = 0; g.f = g.flee; g.moving = true; g.job = 'none'; const on = under(w, g.x, g.y + 0.02); g.vx = toward(g.vx, g.flee * T.booRun, 34 * DT); g.vy = Math.min(g.vy + T.gravity * DT, 26); g.top = Math.min(g.top, g.y); const v = g.vx, m = move(w, g, 1.7, false);
  if (on && w.tick % 13 === 0) { fx(w, 'run', g.x, g.y); noise(w, g.x, g.y, 5, 'steps', g.id); }
  const i = !m.wall || !m.hit ? -1 : m.hit.kind === 'p' ? (boarded(w, m.hit.id) ? -1 : m.hit.id) : m.hit.kind === 's' ? glass(w, g.x, g.y, g.flee) : -1;
  if (m.wall && m.hit) { if (m.hit.kind === 'd') { const L = w.lv.doors[m.hit.id]; fx(w, 'burst', L.x, L.y - 1.1, g.flee); openDoor(w, m.hit.id, g.flee, 9); g.vx = v * 0.9; } else if (i >= 0) { if (m.hit.kind === 's') g.y = w.lv.panes[i].y1 - 0.001; breakPane(w, i, g.x, g.y - 1, v, 0); g.outed = g.outed || 1; g.vx = v * 0.95; } else if (Math.abs(v) > 3) { g.boo = 0; stun(g, 2.2); g.vx = -g.flee * 2; fx(w, 'bonk', g.x + g.flee * 0.3, g.y - 1.4, g.flee); noise(w, g.x, g.y, 8, 'thud'); return; } }
  if (m.floor) fallen(w, g); if (down(g) || g.st !== 'stun') { g.boo = 0; return; }
  for (const o of w.guards) if (o !== g && fair(w, o) && o.st !== 'stun' && Math.abs(o.x - g.x) < 0.65 && Math.abs(o.y - g.y) < 0.8 && (o.x - g.x) * g.flee > -0.2) { fx(w, 'pounce', o.x, o.y - 0.9, 5, o.id); noise(w, o.x, o.y, 6, 'scuffle'); stun(o, 1.7); o.vx = v * 0.6; o.excused = true; g.vx *= 0.6; }
  if (g.boo <= 0 && under(w, g.x, g.y + 0.02)) { g.boo = 0; Object.assign(g, { st: 'search', job: 'none', t: 0, urge: 0, delay: 1, tx: g.x, ty: g.y, wary: 1, aware: 0, excused: false }); }
}
/** Whoever it would be, if you went and touched him now. */
export const nearest = (w: World): Guard | null => { const q = w.hero.soul; return !q || !has(w, 'soul.boo') || w.guards.some((g) => g.boo > 0 && g.st === 'stun') ? null : w.guards.filter((g) => fair(w, g) && !fast(g) && g.float === 0 && g.mind <= 0 && !g.sucked && g.spat <= 0 && g.st !== 'yield' && Math.hypot(g.x - q.x, g.y - 0.9 - q.y) < T.booNear).sort((a, b) => Math.hypot(a.x - q.x, a.y - 0.9 - q.y) - Math.hypot(b.x - q.x, b.y - 0.9 - q.y))[0] ?? null; };
/** Whose head you could get into from here. */
export const vessel = (w: World): Guard | null => { const q = w.hero.soul; return !q || !has(w, 'x.snatch') || (w.hero.ammo.mind ?? 0) < 1 ? null : w.guards.filter((g) => fair(w, g) && !fast(g) && !g.boss && !g.fake && !g.tail && g.float === 0 && g.frog <= 0 && g.mind <= 0 && !g.sucked && g.spat <= 0 && g.st !== 'yield' && Math.hypot(g.x - q.x, g.y - 0.9 - q.y) < T.booNear).sort((a, b) => Math.hypot(a.x - q.x, a.y - 0.9 - q.y) - Math.hypot(b.x - q.x, b.y - 0.9 - q.y))[0] ?? null; };
/** Where he'd run to, and what would become of him. */
export function booView(w: World): { pts: [number, number][]; out: number[]; dead: number[] } | null {
  const q = w.hero.soul, g0 = nearest(w); if (!q || !g0) return null; const c = cloneWorld(w), g = c.guards[g0.id], was = new Set(c.guards.filter(down).map((o) => o.id)), pts: [number, number][] = [[g.x, g.y - 0.7]]; c.hero.soul = null; c.hero.inv = 99; c.hero.hid = 99; spook(c, g, away(q, g0));
  for (let i = 0; i < 230; i++) { c.ev.length = 0; flee(c, g); if (g.x > -400) pts.push([g.x, g.y - 0.7]); if (down(g) || (g.boo <= 0 && g.vy < 1)) break; }
  if (w.lv.out?.road && g.y > TAR - 0.15) g.st = 'dead'; const l = c.guards.filter((o) => down(o) && !was.has(o.id) && o.x > -500); return { pts, out: l.filter((o) => o.st !== 'dead').map((o) => o.id), dead: l.filter((o) => o.st === 'dead').map((o) => o.id) };
}
/** The stick moves the ghost. Your body gets nothing at all. */
export function drift(w: World, c: Cmd): Cmd {
  const h = w.hero, q = h.soul!, N: Cmd = { mx: 0, my: 0 }, B = w.lv.bounds; if ((h.st !== 'ground' && h.st !== 'bound') || w.over) { home(w, false); return N; } q.px = q.x; q.py = q.y; q.t -= DT; if (w.guards.some((g) => g.seen && g.aware >= 1 && upright(g) && g.st !== 'stun')) { home(w, false); return N; }
  const m = Math.max(1, Math.hypot(c.mx, c.my)); q.vx = toward(q.vx, (c.mx / m) * T.soulRun, 34 * DT); q.vy = toward(q.vy, (c.my / m) * T.soulRun, 34 * DT); q.x = Math.max(B.x0 + 1, Math.min(B.x1 - 1, q.x + q.vx * DT)); q.y = Math.max(B.y0 + 1, Math.min(w.lv.building.y1 + w.lv.deep - 0.6, q.y + q.vy * DT)); if (Math.abs(q.vx) > 0.6) q.f = Math.sign(q.vx);
  if (c.use) use(w, c.use[0], c.use[1]); const g = nearest(w); if (g && Math.hypot(g.x - q.x, (g.y - 0.9 - q.y) * 0.8) < T.booTouch) spook(w, g, away(q, g));
  if (q.t <= 0 || (c.pick === 'soul' && q.t < T.soulTime - 0.25)) home(w, true); return N;
}
