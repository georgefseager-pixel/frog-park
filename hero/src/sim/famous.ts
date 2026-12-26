import { armed, breakPane, clean, clear, cutFloor, disarm, down, fair, free, fx, goTo, gripped, halt, has, hurt, kill, killHostage, knockOut, knockThrough, launch, letGo, mindAt, noise, offFlight, openDoor, persuade, ram, roomAt, route, say, sleep, spanOf, spot, stun, toAir, under, upright, type Cmd, type Guard, type World } from './sim';
import { AMMO, FOCUS, trained, type PowerId } from './powers';
import { harm, things, whole, type Thing } from './wreck';
import { isDying } from './mend';
import { away } from './stow';
import { carry } from './ups';
import { clamp } from './geom';
import { changed as suited, pair } from './pairs';
import { T } from './tuning';
/** What you learn from being famous, once for hitting people and once for two things at the same time. */
export const FAMOUS: PowerId[] = ['tea', 'phone', 'goo', 'haunt', 'fan', 'truce', 'shark', 'peek', 'crane'];
const DT = 1 / 60;
/** A cup of tea, or a pot: how many are left in it. */
export interface Mug { x: number; y: number; n: number; pot: boolean; t: number }
/** How long it's been there, and how long it'll go on ringing. */
export interface Booth { x: number; y: number; t: number; ring: number }
/** Which bit of the building isn't happy, and for how much longer. */
export interface Haunt { x0: number; x1: number; y0: number; y1: number; room: number; t: number; /** The last man out has had it. */ done: boolean }
/** Seconds of nobody hurting anybody, when somebody last said something, and the ball. */
export interface Truce { t: number; said: number; ball: { x: number; y: number; vx: number; by: number } | null; /** Who's brought a mouth organ, which note he's on, and how long till the next one. */ busk: number; n: number; next: number }
/** A trapdoor: how long it's been open, how many more times it'll go off, who's on it and who's been had. */
export interface Trap { x: number; y: number; t: number; n: number; ids: number[]; hosts: number[]; ate: number[]; /** It came up through the floor of a puddle. */ pool?: boolean }
/** Twelve tons, on the end of a chain: where from, how far, which way, and what it's up to: 0 on its way, 1 in, 2 there, 3 out. */
export interface Ball { x: number; y: number; x0: number; X: number; d: number; ph: 0 | 1 | 2 | 3; t: number }
const nope = (w: World) => fx(w, 'empty', w.hero.x, w.hero.y - 1);
const one = <X>(l: readonly X[], n: number) => l[Math.abs(Math.floor(n)) % l.length];
/** Nothing between them but a door, if that. */
const open = (w: World, x: number, y: number, X: number) => !w.lv.solids.some((s) => s.y1 > y - 1 && s.y0 < y - 0.3 && s.x0 < Math.max(x, X) && s.x1 > Math.min(x, X));
/** Nothing better to do. */
const idle = (g: Guard) => g.st === 'calm' || g.st === 'curious' || (g.st === 'search' && g.urge <= 0 && g.job === 'none');
/** Somebody else has already got plans for him. */
const taken = (g: Guard) => gripped(g) || g.job === 'tea' || g.truce > 0 || g.fan > 0 || g.scroll > 0 || g.shy > 0 || g.nook !== -1;

export function perform(w: World, k: PowerId) {
  const h = w.hero;
  if (k === 'goo') { h.goo = T.gooTime; h.gooN = 3; h.wait.goo = T.gooTime + 1; h.box = false; fx(w, k, h.x, h.y - 1.2); return; }
  if (k === 'truce') { if (w.truce) return nope(w); h.wait.truce = 1; h.gun = false; h.tool = null; w.truce = { t: T.truceTime * (has(w, 'truce.long') ? 2 : 1), said: 0.9, ball: null, busk: -1, n: 0, next: 0.45 }; fx(w, k, h.x, h.y - 2); if (has(w, 'truce.ball') && under(w, h.x, h.y)) w.truce.ball = { x: h.x + h.f * 0.5, y: h.y, vx: h.f * 5, by: -1 }; for (const g of w.guards) if (within(w, g)) pause(w, g); return; }
  if (h.st !== 'ground' || !under(w, h.x, h.y) || h.giant > 0 || h.tiny > 0) return nope(w);
  if (k === 'tea') {
    if (w.mugs.some((q) => q.n > 0 && Math.abs(q.y - h.y) < 0.3 && Math.abs(q.x - h.x) < 0.9)) return nope(w); const pot = has(w, 'tea.pot'), X = h.x + h.f * 0.45, x = free(w, X, h.y - 0.02, 0.3) && under(w, X, h.y) ? X : h.x;
    const party = !!w.truce && has(w, 'x.break'); h.wait.tea = 0.6; w.mugs = [...w.mugs, { x, y: h.y, n: pot || party ? 3 : 1, pot, t: 0 }]; fx(w, k, x, h.y - 0.2); if (party) pair(w, 'x.break', x, h.y - 0.4); return;
  }
  if (k === 'phone') {
    if (!lacking(w) || h.stop > 0 || !free(w, h.x, h.y - 0.01, 2.2)) return nope(w); halt(h); h.wait.phone = 1; h.box = h.gun = false; h.tool = null; h.vx = 0; h.booth = T.boothTime; h.inv = Math.max(h.inv, T.boothTime + 0.4); w.booths = [...w.booths, { x: h.x, y: h.y, t: 0, ring: 0 }]; fx(w, k, h.x, h.y - 1); noise(w, h.x, h.y, 6, 'thud'); return;
  }
  const q = nookNear(w); if (!q) return nope(w); halt(h); h.wait.peek = 1; h.box = h.gun = false; h.tool = null; h.vx = 0; h.nook = q.i; h.nookT = 0; h.x = h.px = clamp(q.x, h.x - 1.6, h.x + 1.6); fx(w, k, q.x, h.y - 0.6, Math.sign(q.x - h.x) || h.f); noise(w, h.x, h.y, 2, 'creak');
}
export function point(w: World, k: PowerId, dx: number, dy: number) {
  const h = w.hero;
  if (k === 'haunt') {
    const q = hauntAt(w, dx, dy); if (!q || w.haunt) return nope(w); h.wait.haunt = 1; h.tool = null; w.haunt = { ...q, t: T.hauntTime, done: false }; fx(w, k, (q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, q.room);
    w.lv.doors.forEach((d, i) => { if (Math.abs(d.y - q.y1) < 0.6 && d.x > q.x0 - 0.6 && d.x < q.x1 + 0.6) { if (!w.doors[i].open) { w.doors[i].open = true; w.doors[i].dir = d.x > (q.x0 + q.x1) / 2 ? 1 : -1; fx(w, 'slammed', d.x, d.y - 1, w.doors[i].dir); } w.doors[i].auto = 0; } });
    const o = w.guards.find((g) => fair(w, g) && g.stair < 0 && !inside(q, g) && idle(g) && Math.abs(g.y - q.y1) < 0.6 && Math.abs(g.x - clamp(g.x, q.x0, q.x1)) < 7); if (o) { say(w, o, one(['Not going in there.', 'Is that the cat?', 'Nope.'], o.id + w.tick)); o.waitT = 3; } return;
  }
  if (k === 'crane') {
    const q = craneAt(w, dx, dy); if (!q || !h.ammo.crane) return nope(w); h.ammo.crane--; h.wait.crane = 1; h.tool = null; w.ball = { x: q.x0, y: q.y, x0: q.x0, X: q.X, d: -q.side, ph: 0, t: 0 }; fx(w, k, q.x0, q.y - 1.35, -q.side); noise(w, q.x0, q.y - 1, 12, 'beep', 999);
    const g = w.guards.filter((o) => fair(w, o) && Math.abs(o.y - q.y) < 0.6).sort((a, b) => Math.abs(a.x - q.x0) - Math.abs(b.x - q.x0))[0]; if (g) say(w, g, one(['Is that a lorry?', 'What\u2019s that beeping?', 'Are they allowed to do that?'], g.id + w.tick)); return;
  }
  const g = w.guards[mindAt(w, dx, dy)]; if (!g || g.nook !== -1) return nope(w); if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx);
  if (k === 'fan') {
    h.wait.fan = 1; h.tool = null; if (g.stair >= 0) offFlight(w, g); const all = fans(w, g); all.forEach((o, i) => { smitten(o); if (i === 0 || !has(w, 'fan.group')) if (armed(o)) { o.kind = 'thug'; o.bare = true; w.stats.disarmed++; fx(w, 'laid', o.x, o.y - 0.8, 0, o.id); } });
    fx(w, k, g.x, g.y - 1.6, 0, g.id); say(w, g, one(['Is it really you?', 'My daughter\u2019s obsessed.', 'Nobody\u2019s going to believe this.', 'Can I get a photo?'], g.id + w.tick)); return;
  }
  if (g.stair >= 0 || !under(w, g.x, g.y)) return nope(w); h.wait.shark = 1; h.tool = null; const l = sharkMen(w, g); w.traps = [...w.traps, { x: g.x, y: g.y, t: 0, n: has(w, 'shark.ajar') ? 1 : 0, ids: l.ids, hosts: l.hosts, ate: [] }]; for (const i of l.ids) { stun(w.guards[i], 2); w.guards[i].vx = 0; } fx(w, k, g.x, g.y, 0, g.id); say(w, g, one(['What\u2019s that w\u2014', 'Has that always been there?', 'Mind the\u2014'], g.id + w.tick)); noise(w, g.x, g.y, 5, 'creak');
}

// ---------------------------------------------------------------- a cup of tea

/** It's a truce. There's tea. */
const civil = (w: World, g: Guard) => g.truce > 0.6 && has(w, 'x.break') && !gripped(g);
/** Who'd fancy it. Not in the middle of anything, on the same floor, and near enough to smell it. */
const thirsty = (w: World, g: Guard, m: Mug) => fair(w, g) && !g.cop && !g.tail && !g.fake && g.kind !== 'snipe' && g.stair < 0 && (civil(w, g) || (!taken(g) && g.aware < 0.35)) && idle(g) && Math.abs(g.y - m.y) < 0.5 && Math.abs(g.x - m.x) < T.teaReach * (has(w, 'tea.far') ? 2 : 1) && open(w, g.x, g.y, m.x);
function stepTea(w: World) {
  for (const g of w.guards) if (g.cup && g.st !== 'ko') g.cup = false;
  w.mugs.forEach((m, i) => {
    m.t += DT; if (m.n <= 0 || m.t < 0.5) return; let on = w.guards.filter((g) => g.job === 'tea' && g.jobId === i && g.st === 'curious' && g.sip < 0.8).length; if (on >= m.n) return;
    for (const g of w.guards.filter((o) => thirsty(w, o, m)).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))) { if (on++ >= m.n) break; Object.assign(g, { st: 'curious', job: 'tea', jobId: i, t: 0, delay: 0.5 + (g.id % 3) * 0.25, urge: 0, stoop: 0, sip: 0, truce: 0, aware: 0, seen: false, tx: m.x, ty: m.y }); fx(w, 'sniff', g.x, g.y - 1.6, 0, g.id); say(w, g, one(['Ooh. Tea.', 'Is anyone having that?', 'Who\u2019s made a brew?'], g.id + i)); }
  });
  for (const g of w.guards) if (g.sip > 0 && (g.job !== 'tea' || g.st !== 'curious')) { if (g.sip > 0.8 && upright(g)) fx(w, 'mugged', g.x + g.f * 0.3, g.y - 1.1, 0, g.id); g.sip = g.stoop = 0; }
}
/** Over to it, down to pick it up, and that's him for the afternoon. */
export function sipping(w: World, g: Guard) {
  const m = w.mugs[g.jobId]; g.vx = 0; if (g.delay > 0) { g.delay -= DT; if (m && g.delay < 0.3) g.f = Math.sign(m.x - g.x) || g.f; return; } if (!m || (m.n <= 0 && g.sip < 0.8)) { if (m) say(w, g, 'Somebody\u2019s had it.'); Object.assign(g, { job: 'none', sip: 0, stoop: 0, st: 'calm', waitT: 1 }); return; }
  if (g.sip <= 0) { g.t += DT; if (goTo(w, g, m.x, m.y, T.guardWalk * 1.5, 0.36)) { g.sip = DT; g.f = Math.sign(m.x - g.x) || g.f; } else if (g.t > 9) Object.assign(g, { job: 'none', st: 'calm', waitT: 0.5 }); return; }
  const was = g.sip; g.sip += DT; g.stoop = g.sip < 0.8 ? 0.8 - g.sip + DT : 0; if (was < 0.8 && g.sip >= 0.8) { m.n--; fx(w, 'sip', g.x + g.f * 0.25, g.y - 1.45, 0, g.id); }
  if (g.sip > 2.5) { g.sip = 0; g.job = 'none'; g.cup = true; sleep(w, g); if (g.st !== 'ko') g.cup = false; }
}

// ---------------------------------------------------------------- a phone box

/** Is there anything you'd come out of a phone box with? */
export function lacking(w: World): boolean { const h = w.hero, n = 0; return (has(w, 'phone.fresh') && h.wounds > 0) || (h.kit.includes('skin') && !h.skin) || (h.kit.includes('fly') && h.fuel < 0.9) || h.kit.some((k) => k !== 'phone' && ((!!AMMO[k] && h.ammo[k]! < carry(k, w.ups) + n) || (!AMMO[k] && (h.wait[k] ?? 0) > 1) || (trained(k) && h.focus < FOCUS.max + n))); }
function changed(w: World) {
  const h = w.hero, n = 0; for (const k of h.kit) if (k !== 'phone') { if (AMMO[k]) h.ammo[k] = Math.max(h.ammo[k]!, carry(k, w.ups) + n); h.wait[k] = 0; } h.fuel = 1; if (h.kit.some(trained)) h.focus = Math.max(h.focus, FOCUS.max + n); if (h.kit.includes('skin')) h.skin = Math.max(1, h.skin); if (has(w, 'phone.fresh')) h.wounds = 0;
  fx(w, 'changed', h.x, h.y - 1); noise(w, h.x, h.y, 7, 'thud'); for (const g of w.guards) if (fair(w, g) && g.stair < 0 && Math.abs(g.y - h.y) < 0.8 && Math.abs(g.x - h.x) < 1.5) { const d = Math.sign(g.x - h.x) || 1; fx(w, 'punch', g.x, g.y - 1.2, 1, g.id); stun(g, 2.4); g.vx = d * 5; } suited(w);
}
function stepBooths(w: World) {
  const h = w.hero; if (h.booth > 0) { h.vx = 0; if ((h.booth -= DT) <= 0) { h.booth = 0; changed(w); } }
  for (const b of w.booths) {
    const was = b.t; b.t += DT; if (has(w, 'phone.ring') && was < T.boothTime + 1.6 && b.t >= T.boothTime + 1.6) b.ring = 11; if (b.ring <= 0) continue; b.ring -= DT; if (Math.floor((b.ring + DT) / 1.4) !== Math.floor(b.ring / 1.4)) { fx(w, 'ringing', b.x, b.y - 1.4); noise(w, b.x, b.y - 0.6, 11, 'ring', 999); }
    const g = w.guards.find((o) => fair(w, o) && !o.cop && !o.tail && o.stair < 0 && !taken(o) && ['calm', 'curious', 'search'].includes(o.st) && Math.abs(o.y - b.y) < 0.5 && Math.abs(o.x - b.x) < 0.95); if (g) { b.ring = 0; Object.assign(g, { st: 'calm', job: 'none', scroll: 7, vx: 0, aware: 0, f: g.x < b.x ? 1 : -1 }); fx(w, 'answered', b.x, b.y - 1.4, 0, g.id); say(w, g, one(['Hello?', 'Who is this?', 'No, he\u2019s not here.'], g.id + w.tick)); }
  }
}

// ---------------------------------------------------------------- whatever it is that lives under your cape

const reaches = (w: World) => (has(w, 'goo.long') ? T.gooFar : T.gooNear);
/** Whoever it's looking at. It doesn't touch hostages: you've had a word. */
export const morsel = (w: World): Guard | null => { const h = w.hero, R = reaches(w); return w.guards.filter((g) => fair(w, g) && g.nook === -1 && g.st !== 'yield' && !g.tail && Math.abs(g.y - h.y) < (R > 3 ? 3.6 : 1.5) && Math.hypot(g.x - h.x, g.y - h.y) < R && clear(w, h.x, h.y - 1, g.x, g.y - 0.9)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0] ?? null; };
function stepGoo(w: World) {
  const h = w.hero; if (h.goo <= 0) return; if (h.st === 'dead' || w.over) { h.goo = 0; h.bite = -1; return; } const g = w.guards[h.bite];
  if (g) {
    const t0 = h.biteT, side = Math.sign(g.x - h.x) || h.f; h.biteT += DT; if (t0 < 0.3) { if (!upright(g)) { h.bite = -1; return; } stun(g, 1); g.vx = g.vy = 0; const k = Math.min(1, (h.biteT / 0.3) ** 2), X = g.x + (h.x + side * 0.45 - g.x) * k, Y = g.y + (h.y - g.y) * k; if (free(w, X, g.y - 0.01, 1)) g.x = X; if (free(w, g.x, Y - 0.01, 1)) g.y = Y; g.top = g.y; }
    if (t0 < 0.3 && h.biteT >= 0.3) { const soft = has(w, 'goo.fussy'); fx(w, 'gobble', h.x + side * 0.4, h.y - 1.2, 0, g.id); noise(w, h.x, h.y, 5, 'scuffle'); if (soft) { knockOut(w, g, true); if (g.st === 'ko') g.nook = -2; } else { kill(w, g, 'eaten'); if (g.st === 'dead') { fx(w, 'boots', g.x, h.y, 0, g.id); away(g); } } if (!down(g)) h.bite = -1; }
    if (h.biteT > (has(w, 'goo.fussy') ? 0.95 : 0.7)) { if (g.nook === -2) { g.nook = -1; g.x = g.px = free(w, h.x + h.f * 0.5, h.y - 0.4, 0.4) ? h.x + h.f * 0.5 : h.x; g.y = g.py = g.top = h.y - 0.35; launch(g, h.f * 12, -4.2); g.f = -h.f; fx(w, 'spatout', g.x, g.y - 0.5, h.f, g.id); noise(w, h.x, h.y, 6, 'splash'); } h.bite = -1; if (--h.gooN <= 0) { h.goo = 0; fx(w, 'full', h.x, h.y - 1.2); return; } } return;
  }
  if ((h.goo -= DT) <= 0) { h.goo = 0; fx(w, 'unhide', h.x, h.y - 1); return; } const q = morsel(w); if (!q) return; h.bite = q.id; h.biteT = 0; if (q.stair >= 0) offFlight(w, q, 1); clean(q); stun(q, 1.2); q.vx = 0; fx(w, 'lick', h.x, h.y - 1.3, Math.sign(q.x - h.x) || 1, q.id);
}

// ---------------------------------------------------------------- a white hanky

/** Can he see it? */
const within = (w: World, g: Guard) => { const h = w.hero; return fair(w, g) && !g.tail && !g.risen && g.truce <= 0 && g.job !== 'tea' && g.nook === -1 && g.gone <= 0 && ['calm', 'curious', 'search', 'fight', 'threat'].includes(g.st) && Math.hypot(g.x - h.x, (g.y - h.y) * 1.4) < T.truceReach && clear(w, h.x, h.y - 1.95, g.x, g.y - 1.5); };
/** Gun down. If there's a football, he won't be needing it. */
function pause(w: World, g: Guard) {
  Object.assign(g, { st: 'calm', truce: DT, job: 'none', aimT: 0, t: 0, vx: 0, stoop: 0, sip: 0, fan: 0, pose: 0, scroll: 0, waitT: 1 }); if (w.truce?.ball && armed(g)) { g.kind = 'thug'; g.bare = true; w.stats.disarmed++; fx(w, 'laid', g.x, g.y - 0.8, 0, g.id); }
}
const SMALL = ['Nice cape.', 'Kids well?', 'Parking\u2019s a nightmare.', 'Is it the knee again?', 'They\u2019ve moved the bins.', 'You\u2019re taller than I thought.', 'Did you see the match?', 'Is that dry clean?', 'How\u2019s your mum?', 'Milder than yesterday.'];
function chatting(w: World, g: Guard) {
  const q = w.truce, h = w.hero; if (!q) { g.truce = 0; return; } g.truce += DT; g.vx = 0; g.t = 0; g.aimT = 0; const b = q.ball, o = w.guards.filter((p) => p !== g && p.truce > 0 && Math.abs(p.y - g.y) < 0.5 && Math.abs(p.x - g.x) < 2.6).sort((p, r) => Math.abs(p.x - g.x) - Math.abs(r.x - g.x))[0];
  if (b && b.by !== g.id && q.busk !== g.id && g.stair < 0 && Math.abs(b.y - g.y) < 0.3 && w.guards.filter((p) => p.truce > 0 && p.id !== b.by && p.id !== q.busk && Math.abs(p.y - b.y) < 0.3).sort((p, r) => Math.abs(p.x - b.x) - Math.abs(r.x - b.x))[0] === g) { // his ball
    if (goTo(w, g, b.x, g.y, 2.7, 0.5)) { const to = w.guards.filter((p) => p !== g && p.truce > 0 && Math.abs(p.y - g.y) < 0.3 && Math.abs(p.x - g.x) > 1.5 && open(w, g.x, g.y, p.x)), X = to.length ? one(to, g.id + Math.floor(w.tick / 40)).x : Math.abs(h.y - g.y) < 0.5 && Math.abs(h.x - g.x) > 0.8 ? h.x : g.x + (g.id % 2 ? 4 : -4); g.f = Math.sign(X - g.x) || g.f; b.vx = g.f * (5 + Math.min(4, Math.abs(X - g.x) * 0.6)); b.by = g.id; fx(w, 'kick', b.x, b.y - 0.15, g.f, g.id); } return;
  }
  g.f = Math.sign((Math.abs(h.x - g.x) < 4.5 || !o ? h.x : o.x) - g.x) || g.f;
}
/** Silent Night, in beats. Both verses, if it goes to extra time. */
const CAROL = [1.5, 0.5, 1, 3, 1.5, 0.5, 1, 3, 2, 1, 3, 2, 1, 3, 2, 1, 1.5, 0.5, 1, 1.5, 0.5, 1, 3, 2, 1, 1.5, 0.5, 1, 1.5, 0.5, 1, 3];
function stepTruce(w: World) {
  const q = w.truce, h = w.hero; if (!q) return; const l = w.guards.filter((g) => g.truce > 0), off = l.find((g) => g.st !== 'calm'); q.t -= DT;
  if (off || h.st === 'dead' || w.over) { w.truce = null; if (off) fx(w, 'broken', h.x, h.y - 2); let n = 0; for (const g of l) { g.truce = 0; if (g === off || !upright(g) || g.st !== 'calm') continue; g.aware = 1; spot(w, g); g.cd = Math.max(g.cd, 0.45); if (!n++) say(w, g, one(['Oi! Truce!', 'That\u2019s cheating!', 'We shook on it!'], g.id + w.tick)); } return; }
  if (q.t <= 0) { w.truce = null; fx(w, 'timeup', h.x, h.y - 2); let n = 0; for (const g of l) { g.truce = 0; if (clear(w, g.x, g.y - 1.5, h.x, h.y - 0.9)) { g.aware = 1; g.f = Math.sign(h.x - g.x) || g.f; spot(w, g); g.cd = Math.max(g.cd, T.truceGrace); } else Object.assign(g, { st: 'search', job: 'none', t: 0, urge: 1, delay: 0.7, wary: 1, tx: h.x, ty: h.y }); if (!n++) say(w, g, one(['Right. Where were we?', 'Back to it, then.', 'No hard feelings.'], g.id + w.tick)); } return; }
  for (const g of w.guards) if (within(w, g)) pause(w, g);
  { const can = (g: Guard) => g.stair < 0 && Math.abs(g.vx) < 0.1 && Math.abs(g.y - h.y) < 7, on = w.guards[q.busk]; if (!on || on.truce <= 0 || !can(on)) q.busk = l.length > (q.ball ? 2 : 1) ? l.filter(can).sort((a, b) => Math.abs(b.y - h.y) < 0.5 === Math.abs(a.y - h.y) < 0.5 ? b.id - a.id : Math.abs(a.y - h.y) - Math.abs(b.y - h.y))[0]?.id ?? -1 : -1; }
  if ((q.next -= DT) <= 0 && q.n < CAROL.length) { const g = w.guards[q.busk]; q.next += CAROL[q.n] * 0.4; if (g) fx(w, 'carol', g.x + g.f * 0.2, g.y - 1.75, q.n, g.id); q.n++; }
  if ((q.said -= DT) <= 0) { const near = l.filter((g) => g.stair < 0 && g.id !== q.busk).sort((a, b) => a.told - b.told || Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; q.said = 1.5; if (near) { near.told = w.tick; say(w, near, one(SMALL, near.id * 3 + Math.floor(w.tick / 90))); } }
  const b = q.ball; if (!b) return; b.vx *= 1 - 0.55 * DT; if (Math.abs(b.vx) < 0.15) b.vx = 0; const X = b.x + b.vx * DT; if (!free(w, X, b.y - 0.02, 0.3)) { b.vx *= -0.7; b.by = -1; } else b.x = X; for (let i = 0; i < 6 && !under(w, b.x, b.y); i++) b.y += 0.1; if (!under(w, b.x, b.y)) b.by = -1; if (Math.abs(h.x - b.x) < 0.45 && Math.abs(h.y - b.y) < 0.4 && Math.abs(h.vx) > 1 && Math.abs(b.vx) < 9) { b.vx = h.vx * 1.5; b.by = -1; fx(w, 'kick', b.x, b.y - 0.15, Math.sign(h.vx)); }
}

// ---------------------------------------------------------------- your biggest fan

/** Him, and with the right upgrade everybody he's with. */
export const fans = (w: World, g: Guard): Guard[] => [g, ...(has(w, 'fan.group') ? w.guards.filter((o) => o !== g && fair(w, o) && !o.tail && !o.boss && !o.fake && o.stair < 0 && !taken(o) && o.st !== 'yield' && o.st !== 'stun' && o.kind !== 'snipe' && Math.abs(o.y - g.y) < 0.6 && Math.abs(o.x - g.x) < T.fanCrowd && open(w, g.x, g.y, o.x)) : [])];
function smitten(g: Guard) { Object.assign(g, { st: 'calm', job: 'none', aimT: 0, aware: 0, t: 0, vx: 0, stoop: 0, sip: 0, fan: T.fanTime, pose: 0, scroll: 0, truce: 0, waitT: 0.5 }); }
/** There's no shooting past somebody's camera arm. */
export const posing = (w: World, by?: Guard) => w.guards.some((g) => g.pose > 0 && g.st === 'calm' && g !== by && Math.abs(g.x - w.hero.x) < 1.7 && Math.abs(g.y - w.hero.y) < 0.8);
function fawning(w: World, g: Guard) {
  const h = w.hero; g.vx = 0; g.aimT = 0; g.t = 0;
  if (g.scroll > 0) { if ((g.scroll -= DT) <= 0) { g.scroll = 0; g.waitT = 0.5; g.aware = 0; say(w, g, one(['That came out well.', 'Nice.', 'I look awful.'], g.id + w.tick)); } return; }
  if (g.st !== 'calm' || h.st === 'dead') { g.fan = g.pose = 0; return; } const l = w.guards.filter((o) => o.fan > 0 && o.st === 'calm'), n = l.indexOf(g), first = Math.sign(l[0].x - h.x) || 1, far = h.x - first * (0.62 + (n - 1) * 0.5), X = !n ? h.x + first * 0.72 : open(w, h.x, h.y, far) ? far : h.x + first * (0.42 - n * 0.3); /* nobody stands in front of the camera */ g.fan = Math.max(g.fan - (Math.abs(g.y - h.y) > 1.5 || Math.abs(g.x - h.x) > 5 ? 0.45 : 1) * DT, g.pose > 0 ? DT : 0); /* he'll look all over for you */ if (g.fan <= 0) { g.waitT = 1; return; }
  if (g.pose > 0) {
    if (Math.abs(g.x - h.x) > 2.2 || Math.abs(g.y - h.y) > 0.6 || h.nook >= 0 || h.booth > 0) { g.pose = 0; say(w, g, 'You blinked.'); return; } g.pose += DT; g.f = Math.sign(h.x - g.x) || g.f; if (g.pose < T.fanPose) return; if (n > 0) return; const signed = has(w, 'x.auto'); for (const o of l) if (o.pose > 0) { o.fan = o.pose = 0; if (signed) { fx(w, 'signed', o.x, o.y - 1.2, o.f, o.id); persuade(w, o); } else o.scroll = T.fanScroll; } if (signed) { pair(w, 'x.auto', h.x, h.y - 1.2); say(w, g, one(['Wait till I tell my mum.', 'I\u2019m never washing this pad.', 'Worth it.'], g.id + w.tick)); } fx(w, 'photo', g.x, g.y - 1.6, g.f, g.id);
    if (has(w, 'fan.flash')) for (const o of w.guards) if (fair(w, o) && o !== g && o.fan <= 0 && o.scroll <= 0 && o.st !== 'yield' && Math.hypot(o.x - h.x, o.y - h.y) < 12 && clear(w, h.x, h.y - 1.6, o.x, o.y - 1.5)) { stun(o, 4); fx(w, 'curious', o.x, o.y, 0, o.id); } return;
  }
  if (goTo(w, g, X, h.y, T.thugRun, 0.16) || ((n === 0 || g.fan < T.fanTime - 4.5) && Math.abs(g.x - h.x) < 0.95 && Math.abs(g.y - h.y) < 0.3 && Math.abs(h.vx) < 0.5)) { g.vx = 0; g.f = Math.sign(h.x - g.x) || g.f; if (Math.abs(g.y - h.y) < 0.4 && h.st === 'ground') { g.pose = DT; if (n === 0) { fx(w, 'posed', g.x, g.y - 1.7, 0, g.id); const o = w.guards.find((p) => p.st === 'fight' && p.kind !== 'thug' && p.seen); say(w, o ?? g, o ? one(['Get out of the way!', 'Not now, Kevin!', 'Are you serious?'], o.id) : one(has(w, 'x.auto') ? ['Make it out to Kevin.', 'It\u2019s for my son. He\u2019s called Kevin.', 'Sign my cast. I\u2019ll need a cast first.'] : ['Say cheese.', 'Do the pose.', 'Big smile.'], g.id + w.tick)); } } return; }
}

// ---------------------------------------------------------------- a poltergeist

type Box = { x0: number; x1: number; y0: number; y1: number; room: number };
const inside = (q: { x0: number; x1: number; y0: number; y1: number }, g: { x: number; y: number }) => g.x > q.x0 - 0.2 && g.x < q.x1 + 0.2 && g.y > q.y0 + 0.4 && g.y < q.y1 + 0.35;
/** The room you're pointing at, or if there isn't one, whatever's about there. Point past the end of the building and it's the last one on the way. */
export function hauntAt(w: World, dx: number, dy: number): Box | null {
  const h = w.hero, m = Math.hypot(dx, dy) || 1, k = Math.min(1, T.hauntReach / m), X = h.x + dx * k, Y = h.y - 1.1 + dy * k, at = (u: number): Box | null => { const i = roomAt(w.lv, h.x + dx * k * u, h.y - 1.1 + dy * k * u), r = w.lv.rooms[i]; return r ? { x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1, room: i } : null; }, there = at(1); if (there) return there;
  const s = w.lv.spans[spanOf(w, X, Y)]; const q = !s || X < s.x0 - 0.6 || X > s.x1 + 0.6 || s.y < Y - 0.6 || s.y > Y + 4 ? null : { x0: Math.max(s.x0, X - 4.5), x1: Math.min(s.x1, X + 4.5), y0: s.y - 3, y1: s.y, room: -1 };
  if (q && things(w.lv).some((o) => o.x > q.x0 && o.x < q.x1 && o.y1 > q.y0 && o.y0 < q.y1)) return q; for (let u = 0.95; u > 0.1; u -= 0.05) { const o = at(u); if (o) return o; } return q;
}
export const hauntMen = (w: World, q: Box) => w.guards.filter((g) => fair(w, g) && !g.tail && g.stair < 0 && g.shy <= 0 && !gripped(g) && g.st !== 'stun' && g.st !== 'yield' && inside(q, g));
/** Anywhere but here: the nearest place he can walk to. */
function elsewhere(w: World, g: Guard, q: Box): [number, number] | null {
  const from = spanOf(w, g.x, g.y), S = w.lv.spans, me = S[from], l: [number, number][] = [...w.lv.rooms.filter((_, i) => i !== q.room).map((r): [number, number] => [(r.x0 + r.x1) / 2, r.y1]), [me.x0 + 0.6, me.y], [me.x1 - 0.6, me.y]]; let best: [number, number] | null = null, bd = 1e9;
  l.forEach(([x, y], i) => { if (inside(q, { x, y }) || (Math.abs(y - g.y) < 0.6 && x > q.x0 - 1.5 && x < q.x1 + 1.5)) return; const n = spanOf(w, x, y), d = (n === from ? Math.abs(x - g.x) : route(w, from, n) ? Math.abs(x - g.x) + 8 + Math.abs(y - g.y) : 1e9) + ((g.id * 7 + i * 5) % 6); if (d < bd) { bd = d; best = [x, S[n].y]; } }); return best;
}
function scare(w: World, g: Guard, q: Box) {
  if (has(w, 'haunt.drop') && armed(g)) disarm(w, g); const to = elsewhere(w, g, q); g.sip = g.stoop = g.fan = g.pose = g.scroll = 0; g.aimT = 0; g.shy = T.hauntShy; if (!to) { stun(g, 3); g.shy = 3; return; }
  Object.assign(g, { st: 'search', job: 'none', t: 0, urge: 1, delay: 0.12 + (g.id % 4) * 0.16, tx: to[0], ty: to[1], wary: 1, aware: 0, scared: true, balk: false }); fx(w, 'boo', g.x, g.y - 1.6, 0, g.id);
}
const MOVES = ['It moved! It moved!', 'Not paid enough for this.', 'Mum!', 'I knew it. I said.', 'Out! Out! Out!'];
function stepHaunt(w: World) {
  const q = w.haunt; if (!q) return; const age = T.hauntTime - q.t; q.t -= DT; if (q.t <= 0 || w.over) { w.haunt = null; return; } if (age < 0.35) return; // it gives them a moment to look round
  const l = hauntMen(w, q); let n = 0; for (const g of l) { scare(w, g, q); if (n++ < 2 && age < 1) say(w, g, one(MOVES, g.id + w.tick + n)); }
  const din = w.din, all = things(w.lv).filter((t) => t.x > q.x0 && t.x < q.x1 && t.y1 > q.y0 && t.y0 < q.y1); if (w.tick % 17 === 0 && all.length) { const t = one(all, w.tick / 17 + w.tick * 0.37), d = (w.tick / 17) % 2 < 1 ? 1 : -1; if (whole(w, t)) harm(w, t, t.k === 'lamp' ? 1 : 2, d * 8, -5, true); fx(w, 'judder', t.x, (t.y0 + t.y1) / 2, t.i); } w.din = din; // nobody comes to look. They know what it is
  if (has(w, 'haunt.last') && !q.done && age > 0.9) { const left = w.guards.filter((g) => fair(w, g) && g.shy > 0 && g.stair < 0 && inside(q, g)); if (left.length === 1 || age > 2.4) { const g = left[0]; q.done = true; if (!g) return; const t = all.filter((o) => o.k !== 'lamp' && Math.abs(o.y1 - g.y) < 1).sort((a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x))[0], d = t ? Math.sign(g.x - t.x) || 1 : g.f; fx(w, 'hurled', t ? t.x : g.x - d * 3, g.y - 1.2, t ? t.i : -1, g.id); if (t) harm(w, t, 9, d * 13, -5, true); w.din = din; ram(w, g, d * 11, -4); } }
}

// ---------------------------------------------------------------- a trapdoor

/** Him, and anybody standing on the same bit of floor. It isn't fussy. */
export const sharkMen = (w: World, g: { x: number; y: number }) => ({ ids: w.guards.filter((o) => fair(w, o) && o.stair < 0 && o.nook === -1 && Math.abs(o.y - g.y) < 0.4 && Math.abs(o.x - g.x) < T.trapWide).map((o) => o.id), hosts: w.hostages.filter((o) => (o.st === 'held' || o.st === 'free') && o.stair < 0 && Math.abs(o.y - g.y) < 0.4 && Math.abs(o.x - g.x) < T.trapWide).map((o) => o.id) });
function stepTraps(w: World) {
  if (!w.traps.length) return;
  for (const q of w.traps) {
    if (q.t > 1.5 && q.n > 0) { const g = w.guards.find((o) => fair(w, o) && o.stair < 0 && o.nook === -1 && Math.abs(o.y - q.y) < 0.4 && Math.abs(o.x - q.x) < 0.5); if (!g) continue; q.n--; q.t = 0.2; q.ids = [g.id]; q.hosts = []; stun(g, 2); g.vx = 0; say(w, g, one(['Who left th\u2014', 'Oh, for\u2014'], g.id)); }
    const was = q.t; q.t += DT; const at = (t: number) => was < t && q.t >= t; for (const i of q.ids) if (q.t < 0.55 && upright(w.guards[i])) { const g = w.guards[i]; g.vx = 0; g.x += clamp(q.x - g.x, -DT, DT); }
    if (at(0.24)) { fx(w, q.pool ? 'finned' : 'trapped', q.x, q.y); noise(w, q.x, q.y, 6, q.pool ? 'splash' : 'thud'); }
    if (at(0.55)) {
      const soft = has(w, 'shark.veg'); fx(w, 'chomp', q.x, q.y - 0.8, q.ids.length + q.hosts.length); noise(w, q.x, q.y, 9, 'splash'); for (const i of q.ids) { const g = w.guards[i]; if (!upright(g)) continue; if (soft) { knockOut(w, g, true); if (g.st === 'ko') { g.nook = -2; q.ate.push(i); } } else { kill(w, g, 'eaten'); if (g.st === 'dead') away(g); } }
      for (const i of q.hosts) { const o = w.hostages[i]; w.stats.oops++; killHostage(w, o); if (o.st === 'dead' && !isDying(w, 'hostage', i)) { o.x = o.px = -900; o.y = o.py = 900; } }
    }
    if (at(1.15)) for (const i of q.ate) { const g = w.guards[i]; if (g.nook !== -2) continue; g.nook = -1; g.x = g.px = q.x; g.y = g.py = g.top = q.y - 0.3; launch(g, (i % 2 ? 1 : -1) * 2.4, -7.5); fx(w, 'spatout', q.x, q.y - 0.4, 0, i); } if (at(1.15)) q.ate = [];
    if (at(1.4) && q.n <= 0 && !q.pool) { fx(w, 'trapshut', q.x, q.y); noise(w, q.x, q.y, 5, 'thud'); }
  }
  if (w.traps.some((q) => q.t > 1.75 && q.n <= 0)) w.traps = w.traps.filter((q) => q.t <= 1.75 || q.n > 0);
}

// ---------------------------------------------------------------- inside the furniture

/** Nowhere to put yourself. */
const TIGHT = new Set(['lamp', 'rope', 'poles', 'poles2', 'easel', 'drip', 'stools', 'bunting', 'column', 'monitor', 'trophy', 'art', 'clock', 'whiteboard', 'screens', 'xray', 'disco', 'bikes', 'golf', 'barrow', 'stove', 'fire', 'atm', 'vault', 'boiler', 'net', 'banquet', 'table', 'cards', 'barrels']);
export const roomy = (w: World, q: Thing) => !TIGHT.has(q.k) && whole(w, q) && q.x1 - q.x0 >= 0.6 && q.y1 - q.y0 >= 0.75;
/** What you'd get into from here. */
export const nookNear = (w: World): Thing | null => { const h = w.hero; return things(w.lv).filter((q) => roomy(w, q) && Math.abs(q.y1 - h.y) < 0.35 && Math.abs(h.x - clamp(h.x, q.x0, q.x1)) < 1.1 && clear(w, h.x, h.y - 1, q.x, h.y - 1) && !w.guards.some((g) => g.nook === q.i)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0] ?? null; };
/** Which one you'd come out of, if you went in through the back of this one. */
export function nookAt(w: World, vx: number, vy: number): Thing | null {
  const h = w.hero, a = Math.atan2(vy, vx); let best: Thing | null = null, bd = 0.62; for (const q of things(w.lv)) { if (q.i === h.nook || !roomy(w, q) || w.guards.some((g) => g.nook === q.i)) continue; const X = q.x - h.x, Y = q.y1 - 0.8 - (h.y - 0.8), m = Math.hypot(X, Y), b = Math.atan2(Y, X), d = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) + m * 0.012; if (m < T.nookFar && d < bd && under(w, q.x, q.y1)) { bd = d; best = q; } } return best;
}
export const nookOf = (w: World, i: number) => things(w.lv).find((q) => q.i === i) ?? null;
/** Somewhere to stand, next to it. */
function beside(w: World, q: Thing, d: number): number { for (const s of [d, -d]) for (const r of [0.45, 0.75, 1.1]) { const x = (s > 0 ? q.x1 : q.x0) + s * r; if (free(w, x, q.y1 - 0.01, 1.7) && under(w, x, q.y1) && clear(w, q.x, q.y1 - 1, x, q.y1 - 1)) return x; } return q.x; }
/** Out you come. */
export function untuck(w: World, d = 0) { const h = w.hero, q = nookOf(w, h.nook); if (h.nook < 0) return; h.nook = -1; h.nookG = -1; if (!q) return; const s = d || h.f; h.f = s; h.x = h.px = beside(w, q, s); h.y = h.py = h.peak = q.y1; fx(w, 'peekout', h.x, h.y - 1, s); }
/** Who's within reach of it. */
export const passing = (w: World): Guard | null => { const h = w.hero, q = nookOf(w, h.nook), R = has(w, 'peek.arms') ? T.nookLong : T.nookReach; return !q ? null : w.guards.filter((g) => fair(w, g) && !g.tail && g.stair < 0 && g.nook === -1 && g.gone <= 0 && Math.abs(g.y - q.y1) < 0.5 && Math.abs(g.x - clamp(g.x, q.x0, q.x1)) < R && clear(w, g.x, g.y - 1, q.x, g.y - 1)).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0] ?? null; };
/** You're a wardrobe. It gets the first few moments of whatever you do. */
export function tucked(w: World, c: Cmd): Cmd {
  const h = w.hero, q = nookOf(w, h.nook), N: Cmd = { mx: 0, my: 0 }; if (h.nook < 0) return c; h.nookT += DT; h.vx = 0; if (!q || !whole(w, q) || h.st !== 'ground' || w.over) { untuck(w); return N; } h.x = q.x; const g = w.guards[h.nookG];
  if (g) { // he's coming in
    if (!upright(g)) { h.nookG = -1; return N; } g.vx = 0; stun(g, 1); g.f = Math.sign(g.x - q.x) || 1; const k = h.nookT / 0.42; g.x += (q.x - g.x) * Math.min(1, k * k * 0.35); if (h.nookT < 0.42) return N;
    const d = g.f; sleep(w, g); if (g.st === 'ko') { g.nook = q.i; g.tied = g.found = true; g.x = g.px = q.x; g.y = g.py = g.top = q.y1; } fx(w, 'stuffed', q.x, q.y1 - 0.8, d, g.id); untuck(w, d); return N;
  }
  if (h.nookT > 0.3 && (c.leap || Math.abs(c.mx) > 0.35 || Math.abs(c.my) > 0.5 || c.use || c.hit || c.cast || c.shoot || c.draw || (c.pick && c.pick !== 'peek'))) {
    const to = c.leap && has(w, 'peek.out') ? nookAt(w, c.leap[0], c.leap[1]) : null; if (to) { fx(w, 'peek', q.x, q.y1 - 0.6, -1); h.nook = to.i; h.x = h.px = to.x; h.y = h.py = h.peak = to.y1; h.nookT = 0; untuck(w, Math.sign(c.leap![0]) || h.f); return N; } untuck(w, c.leap ? Math.sign(c.leap[0]) : Math.sign(c.mx)); return c.leap || c.pick ? c : N;
  }
  if (h.nookT < 0.25) return N; const o = passing(w); if (o) { h.nookG = o.id; h.nookT = 0; clean(o); stun(o, 1); fx(w, 'grabbed', o.x, o.y - 1.1, Math.sign(q.x - o.x) || 1, o.id); noise(w, q.x, q.y1, 3, 'scuffle'); } return N;
}

// ---------------------------------------------------------------- planning permission

/** He's heard it, or seen it, and he can get out of the way. If he's after you and it's coming up behind him, nobody tells him. */
const ducks = (w: World, g: Guard, d: number) => !g.risen && g.stair < 0 && g.st !== 'stun' && g.st !== 'lift' && g.float <= 0 && g.ice <= 0 && g.web <= 0 && g.mind <= 0 && !gripped(g) && !(g.f * d > 0 && (g.st === 'fight' || g.st === 'threat' || g.fan > 0 || g.scroll > 0 || g.agog > 0 || g.turned > 0)) && under(w, g.x, g.y);
/** In its way, near enough. */
const along = (b: { x0: number; X: number; y: number }, g: Guard) => Math.abs(g.y - b.y) < 0.6 && g.x > Math.min(b.x0, b.X) - 1.3 && g.x < Math.max(b.x0, b.X) + 1.3;
/** Which floor, from which side, how far, and who's in the way. */
export function craneAt(w: World, dx: number, dy: number): { x0: number; X: number; y: number; side: number; ids: number[]; hosts: number[]; you: boolean } | null {
  if (w.ball || w.lv.out?.road) return null; const h = w.hero, B = w.lv.building, P = clamp(h.x + dx, B.x0 + 1, B.x1 - 1), s = w.lv.spans[spanOf(w, P, h.y - 1.1 + dy)]; if (!s) return null; const y = s.y, lift = has(w, 'x.lift') && Math.abs(h.y - y) < 0.9 && h.booth <= 0 && h.nook < 0, side = (dx >= 0 ? 1 : -1) * (lift ? -1 : 1), e = side > 0 ? B.x1 : B.x0, x0 = lift ? (side > 0 ? Math.max(e + 1.6, h.x + 1.8) : Math.min(e - 1.6, h.x - 1.8)) : e + side * 1.6; let X = has(w, 'crane.far') ? (side > 0 ? B.x0 : B.x1) - side * 1.6 : P; if ((e - X) * side < 0.6) return null;
  for (let x = e; (x - X) * side > 0; x -= side * 0.3) if (w.lv.solids.some((q) => q.k !== 'wall' && q.k !== 'slab' && x + 0.9 > q.x0 && x - 0.9 < q.x1 && y - 2.2 < q.y1 && y - 0.5 > q.y0)) { X = x + side * 0.6; break; } if ((e - X) * side < 0.6) return null;
  const hit = (o: { x: number; y: number }) => Math.abs(o.y - y) < 1.2 && o.x > Math.min(x0, X) - 1 && o.x < Math.max(x0, X) + 1; return { x0, X, y, side, ids: w.guards.filter((g) => fair(w, g) && hit(g) && !ducks(w, g, -side)).map((g) => g.id), hosts: w.hostages.filter((q) => (q.st === 'held' || q.st === 'free') && hit(q)).map((q) => q.id), you: hit(h) };
}
function stepBall(w: World) {
  const b = w.ball, h = w.hero; if (!b) return; b.t += DT; const cx = b.x, y = b.y, R = 0.95;
  for (const g of w.guards) if (g.flat > 0 ? along(b, g) && upright(g) : fair(w, g) && along(b, g) && b.ph === 0 && b.t > T.craneWarn - 0.4 && ducks(w, g, b.d)) g.flat += DT; else if (g.flat > 0 && !w.place) g.flat = 0;
  if (b.ph === 0) { if ([0.36, 0.72].some((t) => b.t - DT < t && b.t >= t)) fx(w, 'crane', b.x0, y - 1.35, b.d); if (b.t >= T.craneWarn) { b.ph = 1; b.t = 0; fx(w, 'swoosh', b.x0, y - 1.35, b.d); } return; }
  if (b.ph === 2) { if (b.t > 0.3) { b.ph = 3; b.t = 0; } return; } const go = b.ph === 1 ? b.d : -b.d, v = b.ph === 1 ? Math.min(17, 9 + b.t * 40) : Math.min(12, 2 + b.t * 9); b.x += go * v * DT;
  const x0 = Math.min(cx, b.x) - R, x1 = Math.max(cx, b.x) + R, hard = b.ph === 1, V = [h.vx, h.vy, h.mighty, h.up];
  for (const s of w.lv.solids.filter((q) => q.k === 'wall' && q.x0 < x1 && q.x1 > x0 && q.y0 < y - 0.02 && q.y1 > y - 2.2)) { h.vx = go * 9; h.vy = 0; knockThrough(w, { x: (s.x0 + s.x1) / 2, y, vx: 0, vy: 0 }, s, false); } [h.vx, h.vy, h.mighty, h.up] = V;
  w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && !p.flat && p.x0 < x1 && p.x1 > x0 && p.y0 < y - 0.4 && p.y1 > y - 2.2) breakPane(w, i, p.x0, y - 1.3, go * 11, -1); }); w.lv.doors.forEach((d, i) => { if (!w.doors[i].open && Math.abs(d.y - y) < 0.5 && d.x < x1 && d.x > x0) { openDoor(w, i, go, 0); w.stats.burst++; fx(w, 'burst', d.x, d.y - 1.1, go); } });
  if (hard) for (const q of things(w.lv)) if (whole(w, q) && q.x0 < x1 && q.x1 > x0 && q.y0 < y - 0.4 && q.y1 > y - 2.2) harm(w, q, 9, go * 13, -4, true);
  for (const g of w.guards) if (upright(g) && !g.risen && g.gone <= 0 && g.nook === -1 && g.flat <= 0 && g.x > x0 - 0.2 && g.x < x1 + 0.2 && g.y > y - 1.9 && g.y < y + 0.6) { if (fair(w, g)) { fx(w, 'pounce', g.x, g.y - 1, v, g.id); ram(w, g, go * (hard ? 15 : 8), -4.5); } }
  for (const q of w.hostages) if ((q.st === 'held' || q.st === 'free') && q.x > x0 && q.x < x1 && q.y > y - 1.6 && q.y < y + 0.6 && !(q.st === 'free' && q.hide)) { q.vx = go * 7; w.stats.oops++; killHostage(w, q); }
  if (b.ph === 1 && h.tow !== 2 && has(w, 'x.lift') && !['dead', 'bound', 'mantle'].includes(h.st) && h.x > x0 - 0.2 && h.x < x1 + 0.2 && h.y > y - 1.9 && h.y - h.h < y - 0.45 && h.booth <= 0 && h.nook < 0 && h.seat < 0 && h.mount < 0) { if (h.g >= 0) letGo(w); h.stair = -1; h.pipe = -1; h.st = 'zip'; h.tow = 2; h.t = 0; h.inv = Math.max(h.inv, 0.5); h.leapt = false; h.box = false; fx(w, 'grab', h.x, h.y - 1.4); pair(w, 'x.lift', h.x, h.y - 1); }
  if (h.st !== 'dead' && h.tow !== 2 && h.x > x0 - 0.2 && h.x < x1 + 0.2 && h.y > y - 1.9 && h.y - h.h < y - 0.45 && h.inv <= 0 && h.phase <= 0 && h.giant <= 0) { hurt(w, go); if ((h.st as string) !== 'dead') { h.booth = 0; if (h.nook >= 0) untuck(w, go); if (h.g >= 0) letGo(w); h.stair = -1; h.pipe = -1; if (h.st === 'ground') h.y -= 0.002; toAir(h); h.vx = go * 12; h.vy = -5; h.inv = Math.max(h.inv, 0.6); } }
  if (b.ph === 1 && (b.x - b.X) * b.d >= 0) { b.x = b.X; b.ph = 2; b.t = 0; fx(w, 'swung', b.x, y - 1.35, b.d); noise(w, b.x, y - 1, 16, 'smash'); if (has(w, 'crane.roof')) { const s = w.lv.solids.find((q) => q.k === 'slab' && Math.abs(q.y1 - (y - 3.1)) < 0.35 && b.x > q.x0 && b.x < q.x1); if (s && [1.6, 1.1, 0.8].some((r) => cutFloor(w, s, b.x - r, b.x + r))) { fx(w, 'smash', b.x, s.y0 + 0.15, 1); fx(w, 'smash', b.x + 0.9, s.y0 + 0.15, 1); noise(w, b.x, s.y0, 16, 'smash'); } } }
  if (b.ph === 3 && (b.x - b.x0) * -b.d > 1) for (const g of w.guards) if (g.flat > 0 && along(b, g)) { g.flat = 0; g.aimT = 0; g.cd = Math.max(g.cd, 0.6); }
  if (b.ph === 3 && (b.x - b.x0) * -b.d > 7) w.ball = null;
}

/** A tick of all that. */
export function stepFamous(w: World) { for (const g of w.guards) if (g.st !== 'calm' && (g.fan > 0 || g.scroll > 0 || g.pose > 0)) g.fan = g.pose = g.scroll = 0; stepTea(w); stepBooths(w); stepGoo(w); stepTruce(w); stepHaunt(w); stepTraps(w); stepBall(w); }
/** What he's doing instead of his job. True if it's all he's doing. */
export function otherwise(w: World, g: Guard): boolean {
  if (g.shy > 0) g.shy = Math.max(0, g.shy - DT); if (g.truce > 0) { if (g.st !== 'calm') return false; chatting(w, g); return true; }
  if (g.fan > 0 || g.scroll > 0) { if (g.st !== 'calm') { g.fan = g.pose = g.scroll = 0; return false; } fawning(w, g); return true; } return false;
}
