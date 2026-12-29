import { getUp } from './chair';
import { strung } from './nick';
import { alt, crown, cruising, flies, springy, WARY } from './aloft';
import { theirs } from './pens';
import { isDying } from './mend';
import { craft, type Level, type Rect, type Solid } from './level';
import type { Mech } from './mech';
import { bridgeAt, LOOM, mood, PARTS, rearOf, rigAt, ROAD, TAR, traffic, type Road } from './road';
import { segBox } from './geom';
import { down, DT, fair, free, fx, grounded, has, hurt, HW, kill, killHostage, knockOut, launch, letGo, noise, recruit, stun, takeItem, roomAt, say, settled, toAir, upright, cutFloor, type Guard, type Hostage, type World } from './sim';
import { toward } from './geom';
import { team } from './pal';
import { things, whole } from './wreck';
import { T } from './tuning';
/** What the outdoors is up to. It all stops when you stop time. */
export interface PlaceS { /** Nothing's due until you've made a move. */ go: boolean; /** What finished you, if it wasn't a man. */ by: '' | 'tunnel' | 'load' | 'road' | 'pen'; /** Seconds on the clock. */ t: number; /** How far round the wheel has gone. */ spin: number; /** Seconds since it was stopped, one way or another. */ halt: number; /** Seconds since it got where it was going. */ crash: number; /** How much has been said about it stopping, and when. */ asked: number; askT: number; /** The load: hanging, falling or in bits; how low it's got; how fast; how many floors it's been through. */ load: 0 | 1 | 2; ly: number; lv: number; hit: number; /** Water you've frozen, and for how long. */ ice: { x0: number; x1: number; t: number }[]; /** Somebody else has got on. */ on: boolean; warned: number; /** Only in a forecast: this leap ends on the track. */ off: boolean; /** You've jumped off, and it's going on without you. */ left: boolean; /** Knocked back along the train: tumbling, then grabbing for the ladder; for how long, and where the grab started. */ sw: 0 | 1 | 2; swt: number; swx: number; swy: number; swd: number; /** On the road: which of the small ones you're on, how fast it's changing place, which one's scooping you up, and how often you've come off. */ ride: number; rv: number; pick: number; spills: number }
export const place0 = (lv: Level): PlaceS | null => (lv.out ? { go: false, by: '', t: 0, spin: 0, halt: 0, crash: 0, asked: 0, askT: 0, load: 0, ly: lv.out.crane?.y ?? 0, lv: 0, hit: 0, ice: [], on: false, warned: -1, off: false, left: false, sw: 0, swt: 0, swx: 0, swy: 0, swd: 0, ride: -1, rv: 0, pick: 0, spills: 0 } : null);
/** The power's off, all of it. */
export const powerless = (w: World) => w.blown.length > 0 && w.blown.every((b) => b > 0);
// ---------------------------------------------------------------- the train
/** Where the helicopter hangs: clear of the last roof, where you can see it. */
export const HOVER = -8;
export const SPEED = 26, TUNNEL = 3.2, WARN = 4;
/** How fast it's going, 0 to 1: it slows down for the one stop. */
export const pace = (lv: Level, t: number) => { const r = lv.out?.rail; if (!r) return 0; const d = t - r.stop; return d < -5 || d > 7 ? 1 : d < -1 ? (-1 - d) / 4 : d < 2 ? 0 : (d - 2) / 5; };
/** How long after the front of the train this bit of it is. */
const lag = (lv: Level, x: number) => (lv.out!.rail!.f > 0 ? lv.building.x1 + 6 - x : x - lv.building.x0 + 6) / SPEED;
/** Seconds till it gets to this bit of the train: 0 while it's overhead, a lot once it's gone by. */
export function tunnelAt(lv: Level, t: number, x: number) { const r = lv.out!.rail!, d = lag(lv, x), l = r.tunnels.find((q) => t < q + d + TUNNEL); return l === undefined ? 999 : Math.max(0, l + d - t); }
/** The stretch of train inside a tunnel right now. */
export function inTunnel(lv: Level, t: number): [number, number] | null {
  const r = lv.out?.rail; if (!r) return null; const q = r.tunnels.find((a) => t >= a && t < a + TUNNEL + 3); if (q === undefined) return null; const B = lv.building, d = (t - q) * SPEED, e = (t - q - TUNNEL) * SPEED;
  return r.f > 0 ? [B.x1 + 6 - d, B.x1 + 6 - Math.max(-60, e)] : [B.x0 - 6 + Math.max(-60, e), B.x0 - 6 + d];
}
export const under = (w: World, x: number) => { const q = w.place && inTunnel(w.lv, w.place.t); return !!q && x > q[0] && x < q[1]; };
/** Which way it's going, how fast, and how long till there's something overhead here. */
export const heading = (l: Level) => l.out?.rail?.f ?? craft(l)?.f ?? 1;
/** Is the whole place on its way somewhere? */
export const moving = (l: Level) => !!(l.out?.rail || l.out?.road || craft(l));
/** Where the ground is that it's going over. */
export const verge = (l: Level) => craft(l)?.street ?? 1.2;
/** And where it is now, if it's on its way down. */
export const ground = (w: World) => (w.air ? alt(w) : verge(w.lv));
/** How fast it's all going by. Smash the controls and it comes to a stop. */
export const going = (w: World) => (w.lv.out?.blimp ? cruising(w) : w.lv.out?.mech ? (w.boom && w.place!.crash ? 0 : w.lv.out.mech.v * Math.max(0, 1 - w.place!.halt / HALT)) : w.lv.out?.rail ? SPEED * pace(w.lv, w.place!.t) : ROAD);
/** How long it takes to stop. */
export const HALT = 2.2;
/** How many steps short of it the clock says it's there: once it's this close there's no stopping it in time. */
export const SHORT = 7.4, CRUNCH = 1.75;
/** How far the front of it still has to go. */
export const ahead = (w: World) => { const v = w.lv.out?.mech?.v ?? 0, p = w.place!, t = Math.min(p.halt, HALT); return SHORT + v * (w.fuse - p.crash - t + (t * t) / (2 * HALT)); };
export const overhead = (w: World, x: number, secs: number) => { const o = w.lv.out, t = w.place?.t ?? 0; return !!o?.rail ? under(w, x) || tunnelAt(w.lv, t, x) < secs : !!o?.road && bridgeAt(w.lv, t, x) < secs; };
/** How long before the roof of a tunnel, or a bridge, goes over this spot at head height. A lot, if he isn't up where it'd catch him. */
export function clearance(w: World, x: number, y: number, tall = 1.7) {
  const o = w.lv.out, c = (o?.rail ?? o?.road)?.ceil, t = w.place?.t ?? 0; if (c === undefined || y - tall >= c || (o!.road && y < c - 1.2) || roomAt(w.lv, x, y - 0.8) >= 0) return 99; return o!.rail ? tunnelAt(w.lv, t, x) : bridgeAt(w.lv, t, x);
}
/** Friends and hostages do as they're told: flat on the roof, hands on their heads. */
export const flat = (w: World, b: { x: number; y: number }) => clearance(w, b.x, b.y) < DUCK;
const DUCK = 0.9;
/** He knows it's coming: he can see it, or he's nothing better to do than listen for the horn. A man who's after you isn't listening, and if he's facing you with his back to it, that's that. */
const minds = (w: World, g: Guard) => !g.risen && (g.f === heading(w.lv) || !(g.st === 'fight' || g.agog > 0));
/** The horn, and a shout from whoever's up top nearest you. It's you they're warning, more or less: it's as long before it gets to you, or to him if he's in front, wherever that is. */
function warn(w: World, due: number[], late: (x: number) => number, secs: number, says: string, high: (g: Guard) => boolean) {
  const p = w.place!, h = w.hero, off = (g: Guard) => Math.abs(g.x - h.x), g = w.guards.filter((o) => upright(o) && o.st !== 'stun' && off(o) < 24 && high(o) && roomAt(w.lv, o.x, o.y - 0.8) < 0 && minds(w, o)).sort((a, b) => off(a) - off(b))[0], l = Math.min(late(h.x), g ? late(g.x) : 99), n = due.findIndex((q) => p.t < q + l);
  if (w.ghost || n < 0 || due[n] + l - p.t > secs || p.warned >= n) return; p.warned = n; fx(w, 'horn', h.x, h.y); if (g) say(w, g, says);
}
/** Anybody up top throws himself flat for it, if he can and he's seen it coming. The rest of them get what you'd get. */
function heads(w: World) {
  const f = heading(w.lv), o = w.lv.out!; for (const g of w.guards) {
    if (g.flat > 0 ? g.gone > 0 || g.rope || g.stair >= 0 || g.frog > 0 || g.float > 0 || !upright(g) : upright(g)) g.flat = 0; if (g.gone > 0 || g.rope || g.stair >= 0 || g.frog > 0 || g.low > 0 || !(upright(g) || g.st === 'lift')) continue;
    const s = clearance(w, g.x, g.y); if (g.flat > 0) { if (s <= DUCK + 0.3) g.flat += DT; else if (!w.ball) g.flat = 0; continue; } if (s > DUCK) { if (!w.ghost && s < 1.6 && g.st === 'fight' && g.seen && !minds(w, g) && !w.told.includes('roof')) { w.told = [...w.told, 'roof']; say(w, g, OBLIVIOUS[(w.tick + g.id) % OBLIVIOUS.length]); } continue; }
    if (g.st !== 'stun' && g.st !== 'lift' && g.float <= 0 && minds(w, g)) { g.flat = DT; g.aimT = 0; g.vx = 0; continue; } if (s > 0.02) continue;
    const mine = g.st !== 'fight'; if (w.hero.grip === g.id) w.hero.grip = -1; g.float = 0; fx(w, o.rail ? 'tunnelhit' : 'bridgehit', g.x, g.y - 1.4, 0, g.id); knockOut(w, g, false, mine); // if he could have got down but for you, he's yours; if he just wasn't looking, that's between him and the tunnel
    if (down(g)) { launch(g, -f * 13, -1.5); g.flat = -1; } else { g.flat = DT; g.vx = -f * 8; } // he won't make the same mistake with the rest of it
  }
}
const OBLIVIOUS = ['You\u2019re out of roof.', 'Look at me when I\u2019m talking to you.', 'Nowhere to go now, is there?'];
/** Up where the wind is. */
export const windy = (w: World) => !!w.lv.out?.rail && w.hero.y < -2 && roomAt(w.lv, w.hero.x, w.hero.y - 0.8) < 0;
/** Off the train, or swept off it: you catch hold at the back, the worse for it. Unless you fell, and you've got something to catch it with. */
function thrown(w: World, dir: number, fell = false) {
  const h = w.hero, r = w.lv.out!.rail!, was = h.wounds, p = w.lv.pipes[r.back.pipe], line = fell ? (['hook', 'web'] as const).find((k) => h.kit.includes(k) && !((h.wait[k] ?? 0) > 0)) : undefined; if (w.ghost) { w.place!.off = true; return; } if (h.g >= 0) letGo(w); if (h.seat >= 0) getUp(w);
  if (line) { h.wait[line] = line === 'hook' ? T.hookWait : T.webWait; w.ev.push({ k: 'beam', what: line === 'hook' ? 'line' : 'web', x: h.x, y: h.y - 0.8, x2: p.x, y2: -1.9 }); fx(w, line, h.x, h.y - 1); } else hurt(w, dir); const q = w.place!, dead = (h.st as string) === 'dead'; if (dead) q.by = 'tunnel';
  if (!dead) h.st = 'air'; Object.assign(h, { pipe: -1, t: 0, leapt: false, glide: 0, rush: 0, roll: 0, haste: 0, tool: null, h: 0.6 }); if (h.wounds !== was || dead) fx(w, 'tunnelhit', h.x, h.y - 1);
  if (line) grab(w, Math.min(0.9, Math.max(0.3, Math.abs(p.x - h.x) / 30))); else { q.sw = 1; q.swt = 0; h.vx = dir * SWEPT; h.vy = fell ? 0 : -1.5; }
}
/** How fast it takes you along with it: not quite as fast as it's going. */
const SWEPT = 21;
/** What's under you as you go: the roofs, or the track. */
const topAt = (w: World, x: number, y: number) => w.lv.solids.reduce((a, s) => (s.k === 'slab' && x > s.x0 && x < s.x1 && s.y0 > y - 0.5 && s.y0 < a ? s.y0 : a), 1.2) - 0.35;
function grab(w: World, secs: number) { const h = w.hero, q = w.place!; q.sw = 2; q.swt = 0; q.swd = secs; q.swx = h.x; q.swy = h.y; }
/** Along the roofs, off the end, and one hand on the ladder. Or not. */
export function swept(w: World) {
  if (w.lv.out!.road) return rolled(w);
  const h = w.hero, q = w.place!, r = w.lv.out!.rail!, p = w.lv.pipes[r.back.pipe], B = w.lv.building, dir = -r.f, dead = h.st === 'dead', end = dir < 0 ? B.x0 - 0.3 : B.x1 + 0.3; q.swt += DT; h.t += DT; h.inv = Math.max(h.inv, 0.3); h.f = -dir;
  if (q.sw === 1) {
    h.x += h.vx * DT; h.vy = Math.min(20, h.vy + T.gravity * DT); h.y += h.vy * DT; const y = topAt(w, h.x, h.y);
    if (h.y >= y) { h.y = y; if (h.vy > 1.2) { fx(w, 'bump', h.x, y, dir); h.vy = -Math.min(3.6, 1.6 + h.vy * 0.25); } else h.vy = -2.2; } h.peak = h.y;
    if ((h.x - end) * dir < 0) return; if (!dead) return grab(w, 0.36); q.sw = 0; h.vx = dir * 6; return;
  }
  const k = Math.min(1, q.swt / q.swd), e = k * k * (3 - 2 * k), X = p.x - p.side * 0.02, x = h.x, y = h.y; h.x = q.swx + (X - q.swx) * e + dir * Math.sin(k * Math.PI) * (q.swd < 0.37 ? 1.15 : 0.3); h.y = q.swy + (-1.1 - q.swy) * e; h.vx = (h.x - x) / DT; h.vy = (h.y - y) / DT;
  if (k < 1) return; q.sw = 0; Object.assign(h, { st: 'climb', pipe: r.back.pipe, x: X, y: -1.1, vx: 0, vy: 0, t: 0, f: p.side, h: 1.1, peak: -1.1, inv: 0.6 }); fx(w, 'thrown', h.x, h.y - 0.8, h.wounds);
}
/** Off the back of it, on purpose. */
export function leapOff(w: World, jump = true) {
  const h = w.hero, f = heading(w.lv); if (w.over) return; w.over = settled(w) ? 2 : 3; w.place!.left = true; if (h.g >= 0) letGo(w); Object.assign(h, { st: 'air', t: 0, pipe: -1, roll: 0, rush: 0, glide: 0, haste: 0, stop: 0, h: 1.1 }); if (jump) { h.vx = -f * 3.5; h.vy = -5.5; h.f = -f; h.y -= 0.02; } fx(w, 'leave', h.x, h.y);
}
/** You keep some of the train's speed for the first few rolls. */
const drag = (t: number) => Math.min(1, t / 1.4) ** 1.5;
/** The ground's where it always was. It's the train that's going somewhere. */
export function adrift(w: World) {
  const o = w.lv.out, h = w.hero, f = heading(w.lv), dead = h.st === 'dead', low = ground(w); h.t += DT; if (w.air && !dead && (h.canopy || (h.t > RIP && low - h.y > 7))) { if (!h.canopy) { h.canopy = true; fx(w, 'canopy', h.x, h.y - 1.4, 1); } h.vy = toward(h.vy, FLOAT, 30 * DT); h.vx = toward(h.vx, -f * Math.max(1.2, going(w) * 0.7), 6 * DT); h.y -= w.air.vs * DT; if (h.y >= low) { h.canopy = false; h.st = 'ground'; h.t = 0; h.h = 1.7; h.vx = -f * going(w); h.f = f; fx(w, 'land', h.x, low, 3); } } else h.vy = Math.min(26, h.vy + T.gravity * DT); h.x += h.vx * DT; h.y += h.vy * DT; if (h.y < low) return;
  if (h.st === 'air') { h.st = 'ground'; h.t = 0; h.roll = 1.3; fx(w, 'land', h.x, low, 9); fx(w, 'thump', h.x, low); } h.y = h.peak = low; h.vy = 0; h.vx = toward(h.vx, 0, 5 * DT); h.x -= f * going(w) * drag(h.t) * DT;
  if (!dead && h.roll > 0 && (h.roll -= DT) <= 0) { h.roll = 0; h.h = 1.7; h.vx = 0; h.f = f; }
  for (const q of team(w)) if (q.st !== 'dead' && !q.off) { q.x = h.x - f * (1.1 + q.slot * 0.8); q.y = low; q.px = q.x; q.py = q.y; q.f = f; }
  if (o?.blimp && w.lv.goal?.k === 'stop') return; if (o?.mech && w.lv.goal?.k === 'stop') { if (!w.done && !w.boom && h.t > 1.6) { w.boom = true; fx(w, 'arrive', h.x + f * 60, low); } return; } // it carries on without you
  if (w.fuse > 0 && !w.done && !w.boom && h.t > 1.6) { w.boom = true; w.items.forEach((q, i) => { if (!q) fx(w, 'boom', w.lv.items![i].x, w.lv.items![i].y - 1, 6); }); } // you left it ticking
}
/** Somebody you've freed, on the way home. Off a train there's only one way down. Off a lorry there's something coming up behind, so they go out to the side and it goes by them. */
export function homeward(w: World, q: Hostage) {
  const o = w.lv.out, f = heading(w.lv); q.out += DT; q.moving = true; if ((o?.mech || o?.blimp) && q.out <= DT * 1.5 && w.hostages.some((p) => p !== q && p.st === 'safe' && !p.t && p.out < 1 && (p.id < q.id || p.out > DT * 1.5))) { q.out = DT * 0.1; q.moving = false; q.vx = q.vy = 0; return; } /* one at a time */ if (o?.mech || o?.blimp) return chute(w, q, heading(w.lv), ground(w)); if (q.out > 5 && !(o?.road && q.out < 60 && q.x > w.lv.bounds.x0 - 30)) return; if (!o?.rail && !o?.road) { const f = Math.sign(w.lv.safe.x - (w.lv.building.x0 + w.lv.building.x1) / 2) || 1; q.f = f; q.x += f * 4.4 * DT; return; }
  const low = o.road ? VERGE : 1.2; if (q.out <= DT * 1.5) { q.t = 0; q.vx = -f * (o.road ? 1.6 : 3); q.vy = o.road ? -5 : -4.6; q.f = -f; } q.vy = Math.min(26, q.vy + T.gravity * DT); q.x += q.vx * DT; q.y += q.vy * DT; if (q.y >= low) { q.y = low; if (o.road && q.vy > 3) { fx(w, 'thump', q.x, low); q.vy *= -0.42; } else { q.vy = 0; q.vx = toward(q.vx, 0, 5 * DT); } if (!q.t) q.t = DT; }
  if (q.t) { q.t += DT; q.x -= f * going(w) * drag(q.t) * DT; } // he's stopping. It isn't
}
/** How long after jumping it opens, and how fast you come down under it. */
export const RIP = 0.45, FLOAT = 2.6;
/** There's a rack of parachutes by the way out. */
function chute(w: World, q: Hostage, f: number, low: number) {
  if (q.y >= low - 0.01) { q.y = low; if (!q.t) q.t = DT; q.t += DT; q.x -= f * going(w) * DT; return; } if (q.out <= DT * 1.5) { q.t = 0; q.vx = -f * 2.6; q.vy = -4.4; q.f = -f; } const open = q.out > RIP && !(w.air && w.air.down > 0 && q.out < w.air.down);
  q.vy = open ? toward(q.vy, FLOAT, 16 * DT) : q.vy + T.gravity * DT; q.vx = toward(q.vx, open ? -f * Math.max(1.6, going(w) * 0.8) : q.vx, 5 * DT); q.x += q.vx * DT; q.y = Math.min(low, q.y + (q.vy - (w.air?.vs ?? 0)) * DT); // it's walking away from them
}
/** The hard shoulder: this side of everything on the road. */
export const VERGE = TAR + 0.85;
/** Where they get off: the back of whatever they're on, or as near as they can get to it. */
export const alight = (w: World, x: number) => (w.lv.out?.road ? { x: rigAt(w.lv, x).x0 + 0.5, y: 0 } : w.lv.safe);
/** Out past the back of it all, with nothing coming up behind. Not in front of it, and not in between. */
const behind = (w: World) => { const B = w.lv.building; return heading(w.lv) > 0 ? w.hero.x < B.x0 + 0.2 : w.hero.x > B.x1 - 0.2; };
function train(w: World, dt: number) {
  const p = w.place!, r = w.lv.out!.rail!, h = w.hero, go = pace(w.lv, p.t); warn(w, r.tunnels, (x) => lag(w.lv, x), WARN, 'Tunnel!', (o) => o.y < -1); heads(w);
  if (!p.on && p.t >= r.stop) { p.on = true; if (!w.cleared && !w.over && !w.ghost) { fx(w, 'boarding', r.on.x, r.on.y); const s = r.on.x + r.f * 2.7; for (let i = 0; i < r.more; i++) { const x = r.on.x + r.f * i * 0.35, g = recruit(w.lv, w.city, { kind: i % 2 ? 'thug' : 'gun', x, y: 0, f: r.f, a: Math.min(s - r.f * 0.8, s + r.f * 5), b: Math.max(s - r.f * 0.8, s + r.f * 5), wait: 2 + i }, w.guards.length, w.titles); Object.assign(g, { st: 'search', wary: 1, urge: 0, t: -6, delay: 0.5 + i * 0.7, tx: s + r.f * (14 + i * 9), ty: 0 }); w.guards = [...w.guards, g]; if (!i) say(w, g, 'We got your message.'); } } }
  // nobody who comes off it keeps up with it
  if (go > 0.05) for (const g of w.guards) if (g.y > 1 && g.st !== 'away' && g.gone <= 0 && g.st !== 'pinned' && g.st !== 'held' && Math.abs(g.x) < 200) { if (upright(g)) knockOut(w, g, false); g.found = true; g.x -= r.f * SPEED * go * dt; } if (go > 0.05) for (const q of w.chairs) if (q.y > 1 && h.seat !== q.id) q.x -= r.f * SPEED * go * dt;
  if (p.sw) return; if (h.st === 'dead' && h.y > 1.1 && !p.left) { p.left = true; h.vx = 0; } if (w.over || h.st === 'dead') return;
  if (h.st === 'air' && windy(w) && h.crawl <= 0) h.vx -= r.f * go * dt * (h.glide > 0 ? 9 : 3);
  if (h.y > 1.1 && h.haste <= 0 && h.st !== 'fly' && (go > 0.3 || settled(w))) { if (settled(w) && behind(w)) { if (w.ghost) p.off = false; else leapOff(w, false); } else if (go > 0.3) thrown(w, -r.f, true); return; } // the ground's doing sixty
  if (under(w, h.x) && h.y - h.h < r.ceil && h.phase <= 0 && roomAt(w.lv, h.x, h.y - 0.8) < 0 && h.y < -1.5) { const had = h.wounds, inv = h.inv; if (inv > 0) return; if (w.ghost) { p.off = true; return; } hurt(w, -r.f); if (h.wounds === had && (h.st as string) !== 'dead') { fx(w, 'tunnelhit', h.x, h.y - 1); return; } if ((h.st as string) !== 'dead') { h.wounds = had; h.inv = 0; } thrown(w, -r.f); }
}
// ---------------------------------------------------------------- the motorway
/** What he's got hold of, or his feet on. */
function holding(w: World, x: number): number {
  const h = w.hero; if (h.st === 'air' || h.st === 'fly' || h.st === 'zip' || h.st === 'dead') return -1; const by = (s: Solid) => (h.st === 'cling' ? h.y > s.y0 && h.y - h.h < s.y1 && (Math.abs(x + HW - s.x0) < 0.16 || Math.abs(x - HW - s.x1) < 0.16) : h.st === 'mantle' ? h.mx1 > s.x0 - 0.1 && h.mx1 < s.x1 + 0.1 && Math.abs(h.my1 - s.y0) < 0.12 : Math.abs(h.y - s.y0) < 0.1 && x > s.x0 - HW && x < s.x1 + HW);
  return w.cars.find(by)?.n ?? -1;
}
/** Everything where it is now, and whoever's on it with it. */
/** Whatever's standing on it, or been left on it, goes where it goes. */
function aboard(w: World, on: (b: { x: number; y: number }) => readonly [number, number] | null) {
  const h = w.hero, go = (b: { x: number; y: number }) => { const d = on(b); if (d) { b.x += d[0]; b.y += d[1]; } return b; };
  for (const q of team(w)) if (on(q)) { q.path = q.path.map((o) => (on(o) ? (go({ ...o }) as typeof o) : o)); /* new ones: whoever's looking ahead has hold of the old ones */ go(q); }
  if (w.tail) { const q = w.tail; q.path = q.path.map((o, i) => (i >= q.i && on(o) ? (go({ ...o }) as typeof o) : o)); go(q); }
  for (const q of w.goats) if (h.mount !== q.id) go(q); for (const q of w.chairs) if (h.seat !== q.id) go(q); w.wet.forEach(go); w.snares.forEach(go); if (w.mark) go(w.mark); if (w.decoy) go(w.decoy); w.mugs.forEach(go); for (const q of w.mob?.lags ?? []) if (q.from) go(q.from); w.traps.forEach(go);
  if (w.k.tramps.some(on)) w.k.tramps = w.k.tramps.map((q) => go({ ...q }) as typeof q); if (w.k.gates.some(on)) w.k.gates = w.k.gates.map((q) => go({ ...q }) as typeof q);
  if (w.charge) { const d = on({ x: w.charge.x, y: w.charge.y + 0.1 }); if (d) w.charge = { ...w.charge, x: w.charge.x + d[0], y: w.charge.y + d[1] }; }
}
function motorway(w: World, r: Road, dt: number): Solid[] {
  const p = w.place!, h = w.hero, on = p.sw ? -1 : holding(w, h.x), was = p.t - (p.go ? dt : 0), l = traffic(r, p.t), by = r.cars.map((c) => rearOf(c, p.t) - rearOf(c, was));
  const clip = (b: { x: number; y: number }, tall: number) => { for (const s of l) if (b.x + HW > s.x0 && b.x - HW < s.x1 && b.y > s.y0 + 0.12 && b.y - tall < s.y1) { const left = Math.abs(b.x + HW - s.x0) < Math.abs(b.x - HW - s.x1), X = left ? s.x0 - HW : s.x1 + HW; if (Math.abs(X - b.x) < 0.6) b.x = X; } }; // it runs into you
  const rider = (b: { x: number; y: number }) => w.cars.find((s) => Math.abs(b.y - s.y0) < 0.1 && b.x > s.x0 - HW && b.x < s.x1 + HW)?.n ?? -1;
  for (const g of w.guards) if (g.y < TAR - 0.1 && g.st !== 'away' && !g.rope) { const n = rider(g); if (n >= 0) g.x += by[n]; } aboard(w, (b) => { const n = rider(b); return n >= 0 && by[n] ? [by[n], 0] : null; }); for (const q of w.chairs) { if (q.y > TAR - 0.15) q.x -= ROAD * dt; else if (w.hero.seat !== q.id) clip(q, 0.95); }
  if (on >= 0) { const d = by[on]; h.x += d; h.mx0 += d; h.mx1 += d; p.rv = d / DT; } else if (p.ride >= 0 && h.st === 'air') h.vx += p.rv; // you leave with whatever it was doing
  if (on < 0 && !p.sw && !p.left && h.st !== 'dead') clip(h, h.h);
  p.ride = on; if (!w.ghost && p.go) r.cars.forEach((c, i) => { const m = mood(c, p.t); if (m && !mood(c, was) && Math.abs(rearOf(c, p.t) + c.L / 2 - h.x) < 16) fx(w, m < 0 ? 'brakes' : 'revs', rearOf(c, p.t) + (m < 0 ? 0 : c.L), 0.4, i); }); return l;
}
/** You come off it: rolled along the tarmac till the next small one behind scoops you up. */
function spilled(w: World, up = false) {
  const h = w.hero, p = w.place!, r = w.lv.out!.road!; if (!up && settled(w) && behind(w)) { if (w.ghost) p.off = false; else leapOff(w, false); return; } if (w.ghost) { p.off = true; return; } const had = h.wounds; if (up && h.inv > 0) return; if (h.g >= 0) letGo(w); if (h.seat >= 0) getUp(w);
  hurt(w, -1); if ((h.st as string) === 'dead') { p.by = 'road'; h.vx = -SWEPT; return; } if (up && h.wounds === had) return; p.spills++; p.pick = 0; r.cars.forEach((c, i) => { if (rearOf(c, p.t) + PARTS[c.k].on[0] < h.x - 0.5) p.pick = i; });
  Object.assign(h, { st: 'air', pipe: -1, t: 0, leapt: false, glide: 0, rush: 0, roll: 0, haste: 0, tool: null, h: 0.6, vx: -SWEPT, vy: -2 }); p.ride = -1; p.sw = 1; p.swt = 0; fx(w, 'tunnelhit', h.x, h.y - 0.4);
}
function rolled(w: World) {
  const h = w.hero, q = w.place!, c = w.lv.out!.road!.cars[q.pick], [dx, Y] = PARTS[c.k].on, X = rearOf(c, q.t) + dx, low = TAR - 0.32; q.swt += DT; h.t += DT; h.inv = Math.max(h.inv, 0.2); h.f = 1;
  if (q.sw === 1) {
    h.x += h.vx * DT; h.vy = Math.min(20, h.vy + T.gravity * DT); h.y += h.vy * DT; if (h.y >= low) { h.y = low; if (h.vy > 1.2) fx(w, 'bump', h.x, TAR, -1); h.vy = -2.4; } h.peak = h.y; if ((h.x > X + 5.4 || q.swt < 0.25) && h.x > X - 3) return; q.sw = 2; q.swt = 0; q.swd = 0.5; q.swx = h.x; q.swy = h.y; return;
  }
  const k = Math.min(1, q.swt / q.swd), e = k * k * (3 - 2 * k), x = h.x, y = h.y; h.x = q.swx + (X - q.swx) * e; h.y = q.swy + (Y - q.swy) * e - Math.sin(k * Math.PI) * 1.7; h.vx = (h.x - x) / DT; h.vy = (h.y - y) / DT; if (k < 1) return;
  q.sw = 0; Object.assign(h, { st: 'ground', x: X, y: Y, vx: 0, vy: 0, t: 0, h: 1.1, peak: Y, inv: 0.9, leapt: false }); fx(w, 'thrown', h.x, h.y - 0.8, h.wounds);
}
/** Into the road, with traffic coming. If you'd nothing to do with putting him out, it isn't on you. */
function mown(w: World, g: Guard) {
  const mine = !down(g) || g.by > 0; g.helm = false; g.tied = false; g.frog = 0; g.stair = -1; kill(w, g, 'road', mine); if ((g.st as string) === 'dead') { if (mine) w.stats.mown++; } else if (upright(g)) knockOut(w, g, false, mine);
}
function onRoad(w: World, r: Road, dt: number) {
  const h = w.hero, p = w.place!; if (h.st === 'dead' && h.y > TAR - 0.1 && !p.left) { p.left = true; h.vx = 0; }
  for (const g of w.guards) if (g.y > TAR - 0.15 && g.st !== 'away' && g.gone <= 0 && g.st !== 'pinned' && g.st !== 'held' && Math.abs(g.x) < 220) { if (g.st !== 'dead') mown(w, g); g.found = true; g.x -= ROAD * dt; } // nobody who comes off keeps up
  if (p.go && !w.over) warn(w, r.bridges, (x) => (w.lv.building.x1 + 8 - x) / ROAD, LOOM, 'Bridge!', (o) => o.y - 1.7 < r.ceil); heads(w); if (p.go && !w.ghost && bridgeAt(w.lv, p.t, h.x) <= 0 && bridgeAt(w.lv, p.t - dt, h.x) > 0) fx(w, 'swoop', h.x, h.y - 1);
  if (p.sw || p.left || w.over || h.st === 'dead') return; if (h.haste <= 0 && h.st !== 'fly' && h.y > TAR - 0.06 && (h.st !== 'air' || h.vy >= 0)) return spilled(w);
  if (h.y - h.h < r.ceil && h.phase <= 0 && h.tiny <= 0 && roomAt(w.lv, h.x, h.y - 0.8) < 0 && h.y > r.ceil - 1.2 && bridgeAt(w.lv, p.t, h.x) < 0.02) spilled(w, true);
}
/** It's a long way down, and it isn't going to stop for you. */
function walks(w: World, m: Mech, dt: number) {
  const h = w.hero, p = w.place!, by = m.f * going(w) * dt; if (p.halt) { if (p.halt < HALT && (p.halt += dt) >= HALT) fx(w, 'settle', (m.legs[0] + m.legs[m.legs.length - 1]) / 2, m.street); } else if (w.lv.goal?.k !== 'stop') { const q = things(w.lv).find((o) => o.k === 'cockpit' || o.k === 'helm'); if (q && !whole(w, q)) { stops(w, q.x, q.y); noise(w, q.x, q.y, 14, 'thud'); } } for (const g of w.guards) if (g.y > m.street - 0.15 && g.st !== 'away' && g.gone <= 0 && g.st !== 'pinned' && g.st !== 'held' && Math.abs(g.x) < 200) { if (upright(g)) knockOut(w, g, false); g.found = true; g.x -= by; } for (const q of w.chairs) if (q.y > m.street - 0.15 && h.seat !== q.id) q.x -= by;
  if (h.st === 'dead' && h.y > m.street - 0.15 && !p.left) { p.left = true; h.vx = 0; } if (p.left || w.over || h.st === 'dead' || h.y < m.street - 0.6) return; if (w.ghost) p.off = true; else leapOff(w, false);
}
/** Broken is as good as off. */
export function panels(w: World) { w.loot.forEach((q, i) => { if (!w.items[i] && things(w.lv).some((o) => (o.k === 'panel' || o.k === 'valve') && Math.abs(o.x - q.x) < 0.2 && Math.abs(o.y - q.y) < 0.2 && !whole(w, o))) takeItem(w, i); }); }
/** That's it, it's stopping. You knew that was coming. Everybody else is on his way to the front of it. */
export function stops(w: World, x: number, y: number) {
  if (w.air) return; // it's got further to go
  const m = w.lv.out!.mech!, f = m.f; w.place!.halt = DT; fx(w, 'halt', x, y - 1);
  for (const g of w.guards) if (upright(g) && !['stun', 'yield', 'away'].includes(g.st) && g.y < m.street - 0.6 && g.stair < 0 && g.gone <= 0 && g.float <= 0 && g.ice <= 0 && g.frog <= 0 && g.flung <= 0 && g.seat < 0 && !g.rope && grounded(w, g.x, g.y)) { stun(g, 2.3 + (g.id % 4) * 0.35); g.excused = true; const s = w.lv.spans.find((o) => Math.abs(o.y - g.y) < 0.2 && g.x > o.x0 - 0.3 && g.x < o.x1 + 0.3); if (s && g.x + f * 1.1 > s.x0 && g.x + f * 1.1 < s.x1) g.vx = f * 3.4; }
  for (const q of w.chairs) if (w.hero.seat !== q.id && q.y < m.street - 0.6) q.vx += f * 3.6;
}
/** The last bit of floor before the street. You don't walk off it by accident: you jump, or the job's done. */
export function lip(w: World, x: number, y: number) { const m = craft(w.lv)!; if (w.air?.down) return false; const c = w.air && crown(w.lv, x); if (c && y > c.y - 0.5 && y < c.y + 0.2) return !settled(w) && !w.over && Math.abs(c.slope) > WARY && (x - w.hero.x) * c.slope > 0; return !settled(w) && w.over === 0 && !grounded(w, x, y) && !w.lv.solids.some((s) => (s.k === 'slab' || s.k === 'cargo' || s.k === 'skin') && x > s.x0 - 0.1 && x < s.x1 + 0.1 && s.y0 > y + 0.1 && s.y0 < m.street - 0.5); }
/** Where somebody who wants no more to do with it goes. */
export const haven = (w: World, x: number) => (w.lv.out?.road ? rigAt(w.lv, x).cab : w.lv.safe);
// ---------------------------------------------------------------- the crane
export const cable = (w: World): Rect | null => { const c = w.lv.out?.crane; return c && w.place!.load === 0 ? { x0: c.x - 0.09, x1: c.x + 0.09, y0: c.jib + 0.35, y1: w.place!.ly - c.h } : null; };
export function dropLoad(w: World) { const p = w.place; if (!p || !w.lv.out?.crane || p.load) return; p.load = 1; p.lv = 0; const h = w.hero, c = w.lv.out.crane; fx(w, 'cable', c.x, p.ly - c.h); if (h.st === 'cling' && Math.abs(h.x - c.x) < c.w) toAir(h); }
/** A bullet, a blade or a beam from here to there. */
export function snip(w: World, x: number, y: number, x2: number, y2: number) { const q = w.place && cable(w); if (q && segBox(x, y, x2 - x, y2 - y, q) <= 1) dropLoad(w); }
function falling(w: World, dt: number) {
  const p = w.place!, c = w.lv.out!.crane!, x0 = c.x - c.w / 2, x1 = c.x + c.w / 2, was = p.ly; if (p.load !== 1) return; p.lv = Math.min(24, p.lv + T.gravity * dt); let y = p.ly + p.lv * dt, end = false;
  const s = w.lv.solids.filter((q) => (q.k === 'slab' || q.k === 'ground') && q.x0 < x1 - 0.05 && q.x1 > x0 + 0.05 && q.y0 >= was - 0.01 && q.y0 < y).sort((a, b) => a.y0 - b.y0)[0]; if (s) { y = s.y0; if (s.k === 'ground' || p.hit >= 2 || !cutFloor(w, s, x0 - 0.15, x1 + 0.15)) end = true; else { p.hit++; p.lv *= 0.55; y = s.y0 + 0.02; } fx(w, end ? 'crash' : 'smash', c.x, y, 1); noise(w, c.x, y, 22, 'smash'); }
  const aside = (b: { x: number; px: number }) => { b.x = b.px = b.x < (x0 + x1) / 2 ? x0 - 0.6 : x1 + 0.6; }; // not under it, or you'd never get to them
  const hit = (b: { x: number; y: number }) => b.x > x0 - 0.2 && b.x < x1 + 0.2 && b.y > was - 0.25 && b.y - 1.85 < y; for (const g of w.guards) if (g.st !== 'dead' && g.st !== 'away' && !isDying(w, 'guard', g.id) && hit(g)) { w.stats.crushed++; kill(w, g, 'crush'); if (isDying(w, 'guard', g.id)) aside(g); } for (const q of w.hostages) if (q.st !== 'dead' && hit(q)) { w.stats.oops++; killHostage(w, q); if (isDying(w, 'hostage', q.id)) aside(q); }
  const h = w.hero; if (hit(h) && h.phase <= 0 && h.st !== 'dead') { hurt(w, Math.sign(h.x - c.x) || 1, 9); if ((h.st as string) === 'dead') p.by = 'load'; } p.ly = y; if (end) p.load = 2;
}
// ---------------------------------------------------------------- the water
/** Is this under water? */
export const wet = (w: World, x: number, y: number) => !!w.lv.out?.water && w.lv.out.water.some((q) => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1);
/** Open water at x, not the bit under a ship. */
const open = (w: World, x: number) => w.lv.out!.water!.find((q) => q.y0 === w.lv.out!.sea && x > q.x0 && x < q.x1);
/** Right down, where nobody can see you. */
export const sunk = (w: World) => w.hero.st === 'swim' && w.hero.y > w.lv.out!.sea! + 0.95;
/** In you go. */
export function plunge(w: World) {
  const h = w.hero, sea = w.lv.out?.sea; if (sea === undefined || h.st === 'swim' || h.st === 'mend' || h.st === 'climb' || h.st === 'mantle' || h.st === 'stairs' || h.st === 'dead' || !wet(w, h.x, h.y - 0.55) || (h.st === 'air' && h.leapt && h.vy < 0) || (h.st === 'fly' && h.vy < 0)) return; if (h.st === 'pin' || h.st === 'choke') letGo(w);
  const v = h.vy, top = h.py - 0.55 <= sea + 0.02; if (top) { fx(w, 'splash', h.x, sea, v); noise(w, h.x, sea, v > 9 ? 7 : 3, 'splash'); } h.st = 'swim'; h.t = 0; h.vx *= 0.5; h.vy *= 0.4; h.h = 1.1; h.pipe = -1; h.glide = h.rush = h.roll = 0; h.leapt = h.hung = h.maul = false; h.peak = h.y;
}
/** Freeze it where you're pointing. */
export function freeze(w: World, x: number, y: number, ux: number, uy: number, R: number) {
  const sea = w.lv.out?.sea; if (sea === undefined) return; for (let d = 0.2; d < R + 1.5; d += 0.2) { const X = x + ux * d, Y = y + uy * d; if (!wet(w, X, Math.max(Y, sea + 0.05)) || Y < sea - 0.3) continue; const q = open(w, X); if (!q) return; const s = { x0: Math.max(q.x0, X - 2.6), x1: Math.min(q.x1, X + 2.6), t: has(w, 'ice.deep') ? 45 : 25 }; w.place!.ice = [...w.place!.ice, s]; fx(w, 'frozen', X, sea); const h = w.hero; if (h.st === 'swim' && h.x > s.x0 - HW && h.x < s.x1 + HW && h.y < sea + 1.4) { h.y = h.peak = sea - 0.1; h.st = 'ground'; h.h = 1.7; } return; }
}
/** None of them can swim. A frog can, for as long as he's a frog; and ice isn't water. */
export function floats(w: World, g: Guard): boolean {
  const sea = w.lv.out?.sea; if (sea === undefined || g.gone > 0 || !wet(w, g.x, g.y - 0.3)) return false; if (g.y - g.vy * DT * 2 < sea + 0.5 && g.top < sea) { fx(w, 'splash', g.x, sea, 9); noise(w, g.x, sea, 7, 'splash', g.id); } g.float = 0; g.flung = 0; g.top = sea + 0.2;
  if (g.frog > 0) { g.y = sea + 0.3; g.vy = 0; return true; } if (g.st !== 'dead' && !g.was.mended && !isDying(w, 'guard', g.id)) { g.helm = false; g.stair = -1; g.tied = false; if (w.zoo && theirs(w, g) && !(g.st === 'ko' && g.t > 6)) { if (g.st !== 'ko') { knockOut(w, g, true); g.found = true; } } else kill(w, g, 'drown'); if (isDying(w, 'guard', g.id)) return true; if ((g.st as string) === 'dead') w.stats.soaked++; else if (upright(g)) knockOut(w, g, true); g.found = true; } g.vx *= 0.94; g.vy = 0; g.y += (sea + 0.22 - g.y) * 0.2; const x = g.x + g.vx * DT; if (free(w, x, g.y, 0.3)) g.x = x; return true;
}
/** Everyone standing in, on or right beside the water, if that's where you let it off. */
export function soaked(w: World): Guard[] { const h = w.hero, l = w.lv.out?.water, sea = w.lv.out?.sea; if (!l || sea === undefined) return []; const by = (x: number, y: number) => y > sea - 1.6 && l.some((q) => q.y0 === sea && x > q.x0 - 1.6 && x < q.x1 + 1.6); return by(h.x, h.y) ? w.guards.filter((g) => fair(w, g) && by(g.x, g.y)) : []; }
// ---------------------------------------------------------------- the fair
export const bouncy = (w: World, x: number, y: number) => springy(w.lv, x, y) || (!!w.nick && strung(w, x, y)) || !!w.lv.out?.bounce?.some((q) => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1 + 0.1);
const TURN = 46;
export function cars(lv: Level, spin: number): Solid[] { const q = lv.out?.wheel; return !q ? [] : Array.from({ length: q.n }, (_, i) => { const a = spin + (i / q.n) * Math.PI * 2, x = q.x + Math.cos(a) * q.r, y = q.y + Math.sin(a) * q.r; return { k: 'car' as const, x0: x - 1.05, x1: x + 1.05, y0: y, y1: y + 0.28 }; }); }
// ---------------------------------------------------------------- all of it, once a tick
function leaves(w: World, dt: number) { // whatever else has come off it, and nobody's coming back for
  const by = heading(w.lv) * going(w) * dt, low = ground(w), off = (q: { y: number }) => q.y > low - 0.15; for (const q of w.goats) if (q.st !== 'off' && w.hero.mount !== q.id && off(q)) { q.x -= by; if (q.y > low) { q.y = low; q.vy = Math.min(0, q.vy); } }
  for (const p of team(w)) if (p.st === 'dead' && off(p)) { p.x -= by; if (w.air) p.y = Math.min(p.y, low); } if (w.k.tramps.some(off)) w.k.tramps = w.k.tramps.map((q) => (off(q) ? { ...q, x: q.x - by, y: Math.min(q.y, low) } : q)).filter((q) => q.x > w.lv.bounds.x0 - 60 && q.x < w.lv.bounds.x1 + 60);
}
export function stirs(w: World, moved = true) {
  const p = w.place, o = w.lv.out, h = w.hero; if (!p || !o) return; const dt = h.haste > 0 ? DT / T.speedSlow : DT; p.go ||= moved; if (p.go || !(o.rail || o.road)) p.t += dt; const now: Solid[] = [];
  if (o.wheel) {
    const was = w.cars; if (!powerless(w)) p.spin += (dt / TURN) * Math.PI * 2; const l = cars(w.lv, p.spin); now.push(...l);
    l.forEach((c, i) => { const q = was[i]; if (!q) return; const on = (b: { x: number; y: number }) => Math.abs(b.y - q.y0) < 0.08 && b.x > q.x0 - HW && b.x < q.x1 + HW, dx = c.x0 - q.x0; if (['ground', 'tie', 'untie', 'work', 'mend'].includes(h.st) && on(h)) { h.x += dx; h.y = c.y0; h.peak = h.y; } for (const g of w.guards) if (on(g) && g.stair < 0 && g.st !== 'away') { g.x += dx; g.y = g.top = c.y0; } }); aboard(w, (b) => { const i = was.findIndex((q) => Math.abs(b.y - q.y0) < 0.08 && b.x > q.x0 - HW && b.x < q.x1 + HW), c = l[i]; return c ? [c.x0 - was[i].x0, c.y0 - was[i].y0] : null; });
  }
  if (o.crane) { falling(w, dt); if (p.load < 2) now.push({ k: 'load', x0: o.crane.x - o.crane.w / 2, x1: o.crane.x + o.crane.w / 2, y0: p.ly - o.crane.h, y1: p.ly }); }
  if (o.sea !== undefined) {
    if (p.ice.length) { p.ice = p.ice.map((q) => ({ ...q, t: q.t - dt })).filter((q) => q.t > 0); for (const q of p.ice) now.push({ k: 'load', x0: q.x0, x1: q.x1, y0: o.sea - 0.1, y1: o.sea + 0.25 }); }
    if (h.haste > 0 && open(w, h.x) && h.y < o.sea + 0.1) now.push({ k: 'car', x0: h.x - 1.2, x1: h.x + 1.2, y0: o.sea - 0.08, y1: o.sea + 0.2 }); // too quick to sink
  }
  if (o.road) now.push(...motorway(w, o.road, dt)); w.cars = now; if (o.rail) train(w, dt); if (o.road) onRoad(w, o.road, dt); if (o.mech) walks(w, o.mech, dt); if (o.blimp) flies(w, o.blimp, dt); if (moving(w.lv)) leaves(w, dt);
}
