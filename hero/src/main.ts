import { chairView } from './sim/chair';
import { Fresh } from './fresh';
import { recall as chatted } from './sim/chat';
import { booView, nearest } from './sim/soul';
import { ALL_FOES, boss, FOES, teacher, WOMEN, woman, type FoeId } from './sim/foes';
import './style.css';
import { Application } from 'pixi.js';
import { craft, goalLine, JOBS, LEVELS, type Level, type Twist } from './sim/level';
import { lockup } from './sim/lab';
import { AMMO, FOCUS, costs, onHouse, trained, SETS, ORIGINS, POWERS, ALL_POWERS, slotted, SLOTS, type PowerId } from './sim/powers';
import { carry, FULL, fromOf, isUp, lethalOf, PAIRS, pairsWith, partner, UPS } from './sim/ups';
import { isCode, levelOf, newCode, newPlace, PLACES, sight as looksLike, SORTS, handed, tonightAt, wanted } from './sim/gen';
import { CHOICE, DIFFS, easeOf, howHard, isEase, tempo, type Diff } from './sim/ease';
import { bag, Understudy, venue } from './demo';
import { OUTSIDE, type Outside } from './sim/out';
import { bridgeAt, LOOM } from './sim/road';
import { moving, sunk, tunnelAt, windy } from './sim/place';
import { pounds, silenced, things } from './sim/wreck';
import { coming, early } from './sim/siege';
import { escaped, running } from './sim/courier';
import { band, BANDS, MIXED, moved, standing, verdict, type Band } from './sim/rep';
import { ALL_COMBOS, ALL_TITLES, carried, COMBOS, desert, together, joined, type ComboId, GOOD, judge, clash, recall, shun, streak, TITLES, wear, type TitleId } from './sim/titles';
import { adapt, CALLS, DAYS, scout, site, skip, CITY, newRun, firsts, renown, rewards, bury, take, finished, type City, type Run, isFoeId, wild, secret, BOONS, isBoon, lock, rack, seized, forget } from './sim/run';
import { lecture } from './sim/trap';
import { ASKS, choices, fresh as newProg, kept, known as open, meanwhile, obituary, READY, rested, learned, skipOf, standby, sunday, survivedBy, twists, unlock, showOff, type Cause, type Prog, type Won } from './sim/week';
import { blank, frame as framed, pace, pick, Scout, until, type Clip, type Reel } from './reel';
import { powered } from './sim/lord';
import { ALL_LOOKS, LOOKS, worn, type LookId } from './looks';
import { figure } from './view/costume';
import { locker, type Tab } from './locker';
import { buzz as flightTo, finAt } from './sim/beasts';
import { jolt, pounceView, webSpot, wiring } from './sim/feats';
import { dropView, sittable, spewView, swapAt } from './sim/tricks';
import { craneAt, hauntAt, hauntMen, nookAt } from './sim/famous';
import { holeSize, rangMen, sinkMen, spitView } from './sim/wonders';
import { GAS, roped, shuntView, spearAt, spearView } from './sim/spoils';
import { chain, gateSpot, inch, owed, packMen, packSlab, rush, slab, trampSpot } from './sim/kit';
import { targetsFor } from './sim/bead';
import { isDying } from './sim/mend';
import { MILES, mileOf, type MileId } from './sim/miles';
import { Mini } from './mini';
import { map } from './map';
import { BOON_ICONS, ICONS, SIGILS, WOE_ICONS } from './icons';
import { ALL_WOES, isWoe, known as told, WOES, type WoeId } from './sim/woes';
import { cloneWorld, lightAt, roomAt, SLIPS, works, tossMen, webMen, bladeMen, cone, coneMen, hookLine, mindAt, inReach, fated, smokeSpot, has, lasts, voiceReach, laserLine, canCast, canLeap, canShoot, forecast, grabAt, grabs, hearers, merciless, ready, shadowSpot, throwForecast, leapVel, newWorld, shotLine, stairsNear, step, targets, quiet as calm, DT, fuse, type Cmd, type Forecast, type Shot, type Target, type World , linkMen, blinkSpot, BOX, clear as sightline } from './sim/sim';
import { isJail, JAILS, type Jail } from './sim/cell';
import { crooks, mood } from './sim/police';
import { hunted, left, squad, whose } from './sim/hit';
import { aimed, extras } from './sim/extras';
import { route, settled, spanOf, upright, type Guard } from './sim/sim';
import { DEFAULTS, T, type Tuning } from './sim/tuning';
import { load, quantise, Recorder } from './sim/replay';
import { Scene, type CastView, type Marks, type Prompt } from './view/scene';
import { Tape } from './view/tape';
import { Input, type Aim } from './input';
import { Sound } from './audio';
import { Tutor } from './tutor';
import { Beat } from './beat';
import { clamp } from './sim/geom';
import { featsFor, headline, tally } from './headline';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
const mem = { get<X>(k: string, d: X): X { try { const v = localStorage.getItem('collateral.' + k); return v ? { ...d, ...JSON.parse(v) } : d; } catch { return d; } }, set(k: string, v: unknown) { try { localStorage.setItem('collateral.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
const localStorageHas = (k: string) => { try { return !!localStorage.getItem('collateral.' + k); } catch { return false; } };
const opts = mem.get('opts', { sling: false, assist: true, vol: 0.8 }), feats = mem.get<Record<string, boolean>>('feats', {});
for (const k of Object.keys(feats)) if (!k.includes('.')) { feats['mercer.' + k] = true; delete feats[k]; } // from when there was one building
Object.assign(T, mem.get<Partial<Tuning>>('tune', {}));
/** Practice: any powers you like, everything grown, nothing at stake. */
/** What some of them used to be. */ const WAS: Record<string, PowerId | string> = { pizza: 'box', drill: 'chair', pact: 'soul', phone: 'portal', truce: 'hard', fan: 'bounce', duel: 'behind', look: 'keys', armour: 'rifle', breath: 'flurry', row: 'inch', 'drill.long': 'chair.back', 'drill.guns': 'chair.jet', 'drill.more': 'chair.more', 'pact.all': 'soul.boo', 'pact.free': 'soul.there', 'pact.more': 'soul.more', 'volt.city': 'volt.live', 'lift.hard': 'lift.float', 'forget.far': 'forget.new', 'huff.wall': 'huff.straw', 'shark.ajar': 'shark.tame', 'abduct.two': 'abduct.roof', 'goo.fussy': 'goo.keep', 'talk.tie': 'talk.row',
  'armour.ram': 'rifle.dart', 'armour.long': 'rifle.dart', 'phone.ring': 'portal.trap', 'phone.fresh': 'portal.fast', 'phone.more': 'portal.more', 'truce.ball': 'hard.pass', 'truce.long': 'hard.long', 'truce.more': 'hard.more', 'fan.group': 'bounce.high', 'fan.flash': 'bounce.fold', 'fan.more': 'bounce.more',
  'duel.win': 'behind.swap', 'duel.twice': 'behind.pocket', 'look.long': 'keys.all', 'look.walk': 'keys.slam', 'row.both': 'inch.hole', 'row.far': 'inch.far', 'breath.far': 'flurry.five', 'breath.tie': 'flurry.tie' }, boxed = <K extends string>(k: K) => (WAS[k] ?? k) as K; const night = mem.get<{ kit: PowerId[]; ups: string[]; rep: number; titles: TitleId[]; woes: WoeId[]; diff?: Diff }>('night', { kit: [], ups: FULL, rep: 0, titles: [], woes: [] }), keep = () => mem.set('night', night); night.kit = night.kit.map(boxed).filter((k) => k in POWERS); night.ups = night.ups.map(boxed).filter(isUp); night.woes = (night.woes ?? []).filter(isWoe);
/** The real thing, saved after every call. */
let run: Run = mem.get<Run>('run', newRun()), real = false, booked = false, wasRep = 0; run.kit = run.kit.map(boxed).filter((k) => k in POWERS); run.offer = run.offer.map(boxed); run.ups = run.ups.map(boxed).filter(isUp); run.offer = run.offer.filter((k) => k in POWERS || isUp(k) || isBoon(k)); run.city = run.city.filter((c) => c in CITY); run.next = run.next.filter(isCode); run.names = recall(run.names); run.seen ||= band(run.rep) !== 0 || !!run.told || run.done.length >= 3; run.knows = (run.knows ?? []).map(boxed).filter((k) => k in POWERS); if (!isFoeId(run.foe)) run.foe = 'lord'; run.due ??= []; if (run.cell && !isJail(run.cell.id.split('-')[0])) run.cell = null; run.asks ??= []; if (run.next.length > 2 || (run.next.length > 0 && (run.done.length >= CALLS - 1) !== run.next[0].startsWith(run.foe))) run.next = []; if (!run.origin && run.kit[0]) run.origin = POWERS[run.kit[0]].from; if (!run.kit.length) run.offer = run.origin ? run.offer : [];
/** What people have said to you, so they don't all say it again. */ let lately = mem.get<{ l: string[] }>('heard', { l: [] }).l, listened: string[] | null = null;
const listenUp = () => { if (w.told === listened) return; listened = w.told; const l = chatted(w); if (l.length && l[l.length - 1] !== lately[lately.length - 1]) mem.set('heard', { l: (lately = l) }); };
const saveRun = () => mem.set('run', run), gear = (): [PowerId[], string[], City[], number, TitleId[], number, WoeId[], string[]] => (tut.on ? [tutKit, [], [], 0, [], 0, [], []] : trial ? [[trial], [], [], 0, [], 0, [], []] : real ? [run.kit.slice(), run.ups.slice(), run.city.slice(), band(run.rep) || (run.seen ? 0.5 : 0), carried(run.names), run.hurt ? 1 : 0, woes(), lately] : [night.kit.slice(), night.ups.slice(), [], night.rep, night.titles.slice(), 0, night.woes.filter(isWoe), lately]);
/** Having a go with one, and where you were: choosing between them, or reading about them in the menu. */
let trial: PowerId | null = null, home: { lv: Level; which: string; bent: Twist[]; menu: boolean } | null = null;
/** What's wrong with you this week. */
const woes = (): WoeId[] => (run.woes ?? []).filter(isWoe), fogged = () => woes().includes('amnesia');
const VERSION = '0.52.3'; /** The buildings aren't what they were: a call you'd started can't be finished, and the ones on offer have to be looked up again. */ if (mem.get('ver', { v: '' }).v !== VERSION) { if (run.on && !run.cell) { run.next = []; saveRun(); } mem.set('live', { s: '' }); mem.set('ver', { v: VERSION }); }
/** What stays with you between weeks. Anyone who played before there was anything to unlock keeps every origin they had. */
let prog = mem.get<Prog>('prog', { ...newProg(), far: localStorageHas('run') ? 4 : 0 }); prog.beat ??= (prog as Prog & { lord?: boolean }).lord ? ['lord'] : []; prog.foe ??= ''; prog.used ??= ['gadget', 'alien', 'rad', 'occult']; prog.four ??= []; prog.miles ??= []; for (const f of prog.beat as FoeId[]) if (!prog.miles.includes(f)) { prog.miles.push(f); prog.looks.push(MILES[f].look); } prog.tried ??= []; const keepProg = () => mem.set('prog', prog); keepProg();
const dressed = mem.get<{ id: LookId }>('worn', { id: 'rags' }); worn.id = dressed.id in LOOKS && prog.looks.includes(dressed.id) ? dressed.id : 'rags';

type Mode = 'scene' | 'reel' | 'title' | 'plan' | 'play' | 'paused' | 'dead' | 'won' | 'replay';
let lv: Level = LEVELS.mercer(); const root = $('app'), panel = $('panel'), hint = $('hint'), row = $('men'), snd = new Sound(); snd.vol = opts.vol;
let w: World = newWorld(lv), mode: Mode = 'title', rec = new Recorder(), lastRec = '', film: Cmd[] = [], filmI = 0, after: Mode = 'title', realTune: Tuning | null = null;
let acc = 0, scale = 1, pend: { cast?: Aim; /** Already worked out. */ sent?: [number, number, number?]; /** Down the rifle. */ fire?: boolean; tie?: [number, number]; pick?: PowerId; shoot?: Aim; draw?: boolean; leap?: Aim; age: number; use?: Target; hit?: boolean } = { age: 0 }, autoMy = 0, autoT = 0, over = 0, pounces = 0, quiet = 0, falls = 0, taught = new Set<string>(), aimKey = '', aimF: Forecast | null = null;

const app = new Application();
await app.init({ background: 0x070b18, antialias: true, resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true, preference: 'webgl', autoStart: false, powerPreference: 'high-performance' });
await Promise.all(['400 20px Anton', '700 20px "Barlow Condensed"', '500 20px "Barlow Condensed"'].map((f) => document.fonts.load(f))).catch(() => {});
$('stage').appendChild(app.canvas); const tape = new Tape($('stage')), far = (w: World) => (has(w, 'rewind.long') ? 360 : 180);
let scene = new Scene(app, lv); const input = new Input($('stage'), opts); scene.reset(w);

let which = 'mercer';
let bent: Twist[] = [];
function use(id: string, again = false, tw: Twist[] = []) { const key = [id, ...tw].join('~') + (again ? '+' : ''); if (which === key) return; which = key; bent = tw; lv = tonightAt(id, tw, again); scene.destroy(); scene = new Scene(app, lv); listen(); w = newWorld(lv); scene.reset(w); layout(); }
function layout() {
  const W = window.innerWidth, H = window.innerHeight, turn = H > W, a = turn ? H : W, b = turn ? W : H; // a phone held upright gets the game sideways anyway
  root.style.width = a + 'px'; root.style.height = b + 'px'; root.style.transform = turn ? `translateX(${W}px) rotate(90deg)` : ''; root.classList.toggle('turn', turn);
  input.rotated = turn; input.width = a; scene.resize(a, b); scene.snap(w);
}
window.addEventListener('resize', layout); layout();

// ---------------------------------------------------------------- aiming

function velOf(a: Aim): [number, number] { return leapVel(w, a.dx, a.dy, a.power); }
/** The forecast for this aim, nudged on to a gunman if one is only a hair away. What is drawn is what you get. */
function look(a: Aim): Forecast {
  const key = [w.tick, a.dx.toFixed(1), a.dy.toFixed(1), a.power.toFixed(2)].join(); if (aimF && key === aimKey) return aimF;
  const v = velOf(a); let f = forecast(w, v);
  if (opts.assist && f.end !== 'pin') for (const [da, dp] of [[0.045, 1], [-0.045, 1], [0.09, 1], [-0.09, 1], [0, 0.94], [0, 1.05]]) {
    const c = Math.cos(da), s = Math.sin(da), q = forecast(w, [(v[0] * c - v[1] * s) * dp, (v[0] * s + v[1] * c) * dp]); if (q.end === 'pin') { f = q; break; }
  }
  aimKey = key; return (aimF = f);
}
/** The line of fire for this aim, eased on to a man if the bullet would otherwise only just miss everyone. */
function sight(a: Aim): Shot {
  const s = shotLine(w, a.dx, a.dy), live = (q: Shot) => q.guard >= 0 && w.guards[q.guard].st !== 'ko'; if (!opts.assist || s.guard >= 0 || s.hostage >= 0) return s;
  for (const da of [0.03, -0.03, 0.06, -0.06, 0.09, -0.09]) { const c = Math.cos(da), n = Math.sin(da), q = shotLine(w, a.dx * c - a.dy * n, a.dx * n + a.dy * c); if (live(q)) return q; } return s;
}
// ---------------------------------------------------------------- powers in the hand

/** There's a black hole with people in it, waiting to be told which way. */
const spitting = () => !!w.hole && !w.hole.out && !w.hero.tool && w.hero.st !== 'pin' && w.hero.st !== 'dead';
/** Does the next drag use a power, rather than leap or shoot? */
const casting = () => { const h = w.hero; return spitting() || (!!h.tool && !h.gun && h.tool !== 'glide' && (h.tool !== 'force' || h.st === 'pin') && canCast(h) && !w.k.scope && (ready(h, h.tool) || owed(w, h.tool))); };
/** A point on the glass, as a cast: measured from him. */
const spot = (x: number, y: number): [number, number] => { const k = scene.world.scale.x * 48; return [(x - scene.world.position.x) / k - w.hero.x, (y - scene.world.position.y) / k - w.hero.y + 1.2]; };
/** The ones that take two of them. */
const pairing = () => w.hero.tool === 'link', between = (x: number, y: number, not = -1) => fated(w, x, y, not);
/** The ones you draw, right where you want them. */
const drawing = () => w.hero.tool === 'hard' || w.hero.tool === 'flurry';
/** The first of two to share a fate, waiting for you to say who with. */
let tied = -1; const pickOf = (a: number, b: number) => { if (b >= 0) { pend.tie = [a, b]; tied = -1; } else tied = a; };
/** Every man it could be, wherever he is, so you can see your choices before you make one. */
const REACHERS: PowerId[] = ['mind', 'hex', 'swap', 'abduct', 'link', 'sink', 'bees', 'ape', 'wolf', 'talk', 'web', 'lunge'], couldBe = (k: PowerId): number[] => (k === 'link' && tied >= 0 ? w.guards.filter((g) => fated(w, g.x - w.hero.x, g.y - 0.9 - w.hero.y + 1.2, tied) === g) : w.guards.filter((g) => inReach(w, k, g))).map((g) => g.id);
/** Which two it would be, if you let go now. The drag says, or failing that, which way it goes. */
function sides(a: Aim | null): { a: number; b: number } {
  const t = input.trace, at = (g?: { id: number } | null) => (g ? g.id : -1), first = w.guards[tied]; if (input.last !== 'pad' && t && (a || first)) { const p = first ?? between(...spot(t.x, t.y)); if (p) return { a: p.id, b: at(between(...spot(t.x2, t.y2), p.id)) }; }
  if (!a) return { a: at(first), b: -1 }; const [x, y] = castVec(a); const i = mindAt(w, x, y); return { a: i, b: linkMen(w, i)[0] ?? -1 };
}
/** Casts that have to land on somebody, one a tick. */
const queue: [number, number][] = [];
/** Who the line's gone through so far, and where it had got to. */
let brush: number[] = [], brushed: { x: number; y: number; x2: number; y2: number } | null = null;
function sweep() {
  const t = input.trace; if (w.hero.tool !== 'flurry' || !input.aim || !t) { if (!input.aim) brushed = null; return; } if (!brushed || brushed.x !== t.x || brushed.y !== t.y) { brush = []; brushed = { ...t, x2: t.x, y2: t.y }; }
  const [ax, ay] = spot(brushed.x2, brushed.y2), [bx, by] = spot(t.x2, t.y2), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.2)); for (let i = 1; i <= n; i++) { const X = w.hero.x + ax + ((bx - ax) * i) / n, Y = w.hero.y - 1.2 + ay + ((by - ay) * i) / n, g = w.guards.filter((q) => upright(q) && !brush.includes(q.id) && Math.abs(q.x - X) < 0.6 && Math.abs(q.y - 0.9 - Y) < 1.15).sort((p, q) => Math.abs(p.x - X) - Math.abs(q.x - X))[0]; if (g && rush(w, [...brush, g.id]).ids.length > brush.length) brush.push(g.id); } brushed = { ...t };
}
/** What you've drawn, for whoever has to do something about it. */
function drawn(a: Aim): [number, number, number?] {
  const t = input.last === 'pad' ? null : input.trace; if (w.hero.tool === 'flurry') { const l = t ? brush : []; return [...castVec(a), l.length ? packMen(l) : -1]; } if (!t) return castVec(a);
  const [ax, ay] = spot(t.x, t.y), [bx, by] = spot(t.x2, t.y2); return [(ax + bx) / 2, (ay + by) / 2, packSlab(Math.abs(by - ay) > Math.abs(bx - ax), Math.max(Math.abs(bx - ax), Math.abs(by - ay)))];
}
/** Where a wolf goes to get to him. */
function path2(g: { id: number; x: number; y: number }): [number, number][] { const h = w.hero, out: [number, number][] = [[h.x, h.y - 0.1]]; let at = spanOf(w, h.x, h.y); const to = spanOf(w, g.x, g.y); for (let n = 0; n < 8 && at !== to; n++) { const r = route(w, at, to); if (!r) break; const q = w.lv.stairs[r.stair], a: [number, number] = [q.x0, q.y0 - 0.1], b: [number, number] = [q.x1, q.y1 - 0.1]; out.push(...(r.dir > 0 ? [a, b] : [b, a])); at = spanOf(w, r.dir > 0 ? q.x1 : q.x0, r.dir > 0 ? q.y1 : q.y0); } return [...out, [g.x, g.y - 0.1]]; }
let put: { k: string; v: ReturnType<typeof dropView> } = { k: '', v: null };
let spat: { k: string; v: ReturnType<typeof spitView> } = { k: '', v: null }, path: { k: string; v: { pts: [number, number][]; out: number[]; dead: number[] } | null } = { k: '', v: null };
const ahead = (k: string, f: () => typeof path.v) => { if (path.k !== k) path = { k, v: f() }; return path.v; };
/** How far out a full drag points. */
const farOf = (k: PowerId | null) => (k === 'wolf' ? T.wolfFar : k === 'bees' || k === 'ape' ? T.beesFar : k === 'abduct' ? T.beamFar : k === 'shark' ? T.finReach : k === 'swap' && has(w, 'swap.far') ? 30 : T.reachFar);
function castVec(a: Aim): [number, number] {
  const m = Math.hypot(a.dx, a.dy) || 1, k = w.hero.tool; const thr = k === 'force' || (k === 'tele' && w.hero.grip >= 0), L = thr ? 5 + a.power * (T.throwMax - 5) : k === 'tele' || k === 'laser' || k === 'ice' || k === 'blast' || k === 'hook' || k === 'blade' || k === 'lunge' || (k === 'goo' && !!w.k.gut) || k === 'toss' || k === 'rocket' || k === 'rang' || k === 'inch' || k === 'magnet' || k === 'chair' || k === 'spear' || k === 'shunt' || !k ? 5 : input.last === 'mouse' ? Math.min(farOf(k) * 1.4, m / (scene.world.scale.x * 48)) : 1 + a.power * (farOf(k) - 1); return [(a.dx / m) * L, (a.dy / m) * L - (thr ? 2.5 : 0)]; // a throw always has some lift, enough to clear a window sill
}
function castView(): (CastView & Marks) | null {
  const c = castOf(), h = w.hero; if (h.soul && mode === 'play') { const g = nearest(w), v = g && ahead(`boo${g.id},${Math.sign(g.x - h.soul.x)},${Math.floor(w.tick / 12)}`, () => booView(w)); return v ? { k: 'spit', ...v, shot: null, col: 0xbfe6fb } : null; } if (!c || !h.tool) return c; if (c.k === 'tele') { const q = c.on; return q && (q.kind === 'item' || q.kind === 'rope') ? { ...c, plus: extras(w, 'tele').filter((o) => o.id === q.id && (o.kind === 'rope') === (q.kind === 'rope')) } : c; }
  const plus = input.aim ? aimed(w, h.tool, ...castVec(input.aim)) : [], q = plus[0]; if (!q || (c.k === 'hook' && c.l.guard >= 0)) return c;
  if (c.k === 'hook') return { ...c, l: { ...c.l, x2: q.x, y2: q.y, ok: true }, plus }; if (c.k === 'mind') return { ...c, x: q.x, y: q.y, plus }; if (c.k === 'blade' && q.kind === 'rope') return { ...c, s: { ...c.s, hostage: -1 }, plus }; return { ...c, plus };
}
function castOf(): (CastView & Marks) | null {
  const h = w.hero; if (mode !== 'play' || !casting() || h.tool === 'force' || h.grip >= 0) return null; const a = input.aim; if (spitting()) { if (!a) return null; const v = castVec(a), k = `${Math.round(Math.atan2(v[1], v[0]) * 40)},${Math.floor(w.tick / 4)}`; if (spat.k !== k) spat = { k, v: spitView(w, ...v) }; return spat.v && { k: 'spit', ...spat.v }; } if (h.tool === 'tele') { const v = a && castVec(a); return { k: 'tele', all: grabs(w), on: v ? grabAt(w, v[0], v[1]) : null }; } if (pairing()) { const s = sides(a), k = h.tool!, p = w.guards[s.a], q = w.guards[s.b], t = !a ? null : input.last !== 'pad' && input.trace ? spot(input.trace.x2, input.trace.y2) : castVec(a); return { k: 'row', a: s.a, b: s.b, x: t ? h.x + t[0] : NaN, y: t ? h.y - 1.2 + t[1] : 0, ids: [], men: couldBe(k), col: 0xff6f8a, also: p && q ? linkMen(w, s.a, s.b).slice(1) : [] }; }
  if (h.tool === 'volt') { const v = a ? castVec(a) : null; return { k: 'jolt', lamps: wiring(w), q: v && jolt(w, ...v), x: v ? h.x + v[0] : NaN, y: v ? h.y - 1.2 + v[1] : 0 }; } if (h.tool === 'abduct' && w.k.beam) { if (!a) return null; const v = castVec(a), k = `drop${Math.round(v[0] * 4)},${Math.floor(w.tick / 8)}`; if (put.k !== k) put = { k, v: dropView(w, v[0]) }; return { k: 'drop', x: h.x + v[0], y: h.y - 1.2 + v[1], q: put.v }; } if (h.tool === 'goo') { if (!a) return null; const v = castVec(a), q = ahead(`spew${Math.round(Math.atan2(v[1], v[0]) * 40)},${Math.floor(w.tick / 8)}`, () => spewView(w, v[0], v[1])); return q && { k: 'spit', ...q, shot: null, col: 0xb79cff }; }
  if (h.tool === 'swap') { const v = a ? castVec(a) : null, q = v ? swapAt(w, ...v) : { g: -1, q: -1 }; return { k: 'trade', ...q, x: v ? h.x + v[0] : NaN, y: v ? h.y - 1.2 + v[1] : 0, hosts: w.hostages.filter((o) => sittable(w, o)).map((o) => o.id), men: couldBe('swap') }; }
  const men = h.tool && REACHERS.includes(h.tool) ? couldBe(h.tool) : undefined; if (!a) return men?.length ? { k: 'mind', id: -1, x: NaN, y: NaN, men } : null; const [x, y] = castVec(a);
  if (h.tool === 'haunt') { const q = hauntAt(w, x, y); return { k: 'room', x: h.x + x, y: h.y - 1.1 + y, q, ids: q ? hauntMen(w, q).map((g) => g.id) : [] }; } if (h.tool === 'crane') return { k: 'crane', x: h.x + x, y: h.y - 1.1 + y, q: craneAt(w, x, y) };
  if (h.tool === 'portal') return { k: 'gate', p: gateSpot(w, x, y), n: w.k.gates.length % 2, x: h.x + x, y: h.y - 1.2 + y }; if (h.tool === 'bounce') return { k: 'tramp', p: trampSpot(w, x, y), x: h.x + x, y: h.y - 1 + y }; if (h.tool === 'inch') return { k: 'inch', p: inch(w, x, y), hole: has(w, 'inch.hole'), x: h.x + (Math.abs(x) > Math.abs(y) ? Math.sign(x) * 1.1 : 0), y: h.y - 1 + (Math.abs(y) >= Math.abs(x) ? Math.sign(y) * 1.1 : 0) };
  if (h.tool === 'hard') { const v = drawn(a); return { k: 'slab', s: slab(w, v[0], v[1], v[2]), x: h.x + v[0], y: h.y - 1.2 + v[1] }; } if (h.tool === 'flurry') { const t = input.last === 'pad' ? null : input.trace, v = t ? spot(t.x2, t.y2) : null; return { k: 'rush', ...rush(w, t && brush.length ? brush : t ? [] : chain(w, x, y)), x: v ? h.x + v[0] : NaN, y: v ? h.y - 1.2 + v[1] : 0 }; }
  if (h.tool === 'shark') return { k: 'fin', q: finAt(w, x, y), x: h.x + x, y: h.y - 1.1 + y };
  if (h.tool === 'bees' || h.tool === 'ape' || h.tool === 'wolf') { const id = mindAt(w, x, y), g = w.guards[id]; return { k: 'trail', id, x: h.x + x, y: h.y - 1.2 + y, men, what: h.tool, pts: !g ? [] : h.tool === 'wolf' ? path2(g) : flightTo(w, g) ?? [] }; } if (h.tool === 'abduct') return { k: 'lamp', id: mindAt(w, x, y), x: h.x + x, y: h.y - 1.2 + y, men }; if (h.tool === 'web' && !has(w, 'web.burst') && !webMen(w, x, y).length) return { k: 'strand', q: webSpot(w, x, y), x: h.x + x, y: h.y - 1.2 + y, men };
  if (h.tool === 'lunge') { const id = mindAt(w, x, y); if (id < 0) return { k: 'mind', id, x: h.x + x, y: h.y - 1.2 + y, men }; const v = ahead(`lunge${id},${Math.floor(w.tick / 8)}`, () => pounceView(w, x, y)); return v && { k: 'spit', pts: v.pts, out: v.out, dead: v.dead, shot: null, col: 0xffc400, men: men!.filter((i) => !v.out.includes(i) && !v.dead.includes(i)) }; }
  if (h.tool === 'spear') { const s = spearAt(w, x, y), v = ahead(`spear${w.k.rope?.ends.length},${Math.round(Math.atan2(y, x) * 40)},${Math.floor(w.tick / 8)}`, () => spearView(w, x, y)), e = w.k.rope?.ends.slice(-1)[0], g = e && w.guards[e.g]; return { k: 'barb', s, from: g ? [g.x, g.y - 1.2] : e ? [e.x, e.y] : null, pts: v?.pts ?? [], out: v?.out ?? [], dead: v?.dead ?? [], x: s.x2, y: s.y2 }; }
  if (h.tool === 'laugh') return { k: 'smoke', p: { ...smokeSpot(w, x, y), r: GAS.r } }; if (h.tool === 'shunt') { const v = ahead(`shunt${Math.sign(x) || h.f},${Math.floor(w.tick / 20)}`, () => shuntView(w, x)); return v && { k: 'spit', ...v, shot: null, col: 0xffc400 }; }
  if (h.tool === 'chair') { const v = ahead(`chair${Math.sign(x) || h.f},${Math.floor(w.tick / 20)}`, () => chairView(w, x)); return v && { k: 'spit', ...v, shot: null, col: 0xffc400 }; }
  if (h.tool === 'sink') { const id = mindAt(w, x, y); return { k: 'mind', id, x: h.x + x, y: h.y - 1.2 + y, also: id < 0 ? [] : sinkMen(w, id), men }; } if (h.tool === 'blink') return { k: 'shadow', s: blinkSpot(w, x, y) }; if (h.tool === 'coin') return { k: 'smoke', p: { ...smokeSpot(w, x, y), r: 0.3 } }; if (h.tool === 'bang') return { k: 'smoke', p: { ...smokeSpot(w, x, y), r: T.bangReach * (has(w, 'bang.wide') ? 1.8 : 1) } }; if (h.tool === 'rocket') { const s = shotLine(w, x, y); return { k: 'smoke', p: { x: s.x2, y: s.y2, r: has(w, 'rocket.soft') ? T.boomPush : T.boomKill, t: 1 } }; }
  if (h.tool === 'magnet') { const s = shotLine(w, x, y), g = w.guards[s.guard]; return { k: 'blade', s, ids: g && upright(g) ? [g.id] : [] }; } if (h.tool === 'hole') return { k: 'smoke', p: { ...smokeSpot(w, x, y), r: holeSize(w) } }; if (h.tool === 'rang') return { k: 'blade', ...rangMen(w, x, y) };
  if (h.tool === 'hook') return { k: 'hook', l: hookLine(w, x, y) }; if (h.tool === 'smoke') return { k: 'smoke', p: smokeSpot(w, x, y) }; if (h.tool === 'blade') return { k: 'blade', ...bladeMen(w, x, y) }; if (h.tool === 'toss') return { k: 'blade', ...tossMen(w, x, y) }; if (h.tool === 'web' && has(w, 'web.burst')) return { k: 'ice', a: Math.atan2(y, x), R: T.webNear, half: 0.6, ids: webMen(w, x, y), jump: false }; if (men) return { k: 'mind', id: mindAt(w, x, y), x: h.x + x, y: h.y - 1.2 + y, men };
  if (h.tool === 'laser') return { k: 'laser', l: laserLine(w, x, y) }; if (h.tool === 'ice' || h.tool === 'blast') { const k = h.tool, m = Math.hypot(x, y) || 1, c = cone(w, k); return { k, a: Math.atan2(y, x), R: c.R, half: c.half, ids: coneMen(w, k, x, y), jump: k === 'blast' && has(w, 'blast.jump') && (h.st === 'air' || h.st === 'fly' || y / m > 0.6) }; }
  if (h.tool === 'shadow') return { k: 'shadow', s: shadowSpot(w, x, y) }; const X = h.x + x, Y = h.y - 0.9 + y; return { k: 'voice', x: X, y: Y, ids: hearers(w, X, Y + 0.6, voiceReach(w)).filter((g) => g.st === 'calm' || g.st === 'curious' || g.st === 'search').map((g) => g.id) };
}
let note = '', noteT = 0, noteKey = ''; /** How much longer it says there are men on their way: whatever else is going on, you'll want to know. */ let sentT = 0;
const duds = new Set<PowerId>(); let dudT = 0;
function pickSlot(k?: PowerId) { if (mode !== 'play' || !k) return; if (duds.has(k) && !works(w, k)) { const b = document.querySelector<HTMLElement>(`#slots [data-p=${k}]`); if (b) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 350); } } input.cancel(); pend.pick = k; if (POWERS[k].how && !taught.has('p:' + k)) { note = POWERS[k].how; noteKey = 'p:' + k; noteT = 6; } }
const usable = (): Target[] => (mode === 'play' && w.hero.st !== 'pin' ? tut.on ? targets(w).filter((q) => (q.kind !== 'guard' && q.kind !== 'finish' && q.kind !== 'tie') || q.kind === 'guard' && upright(w.guards[q.id])) : targets(w) : []);
function prompts(): Prompt[] {
  if (mode !== 'play' || input.aim || scene.watching || w.bead || w.k.scope || w.k.run || w.k.fall) return []; if (w.hero.st === 'pin') { const g = w.guards[w.hero.g]; return !g || w.hero.tumble > 0 ? [] : [{ key: 'pin', x: w.hero.x, y: w.hero.y - 2.1, label: g.st === 'pinned' ? merciless(w, g) ? 'Kill' : 'Knock out' : g.st === 'ko' ? 'He\u2019s out. Keep hitting to kill' : 'Dead', hot: g.st === 'pinned' }]; }
  if (casting() && input.aim) return [];
  const p: Prompt[] = usable().slice(0, 4).map((t, i) => ({ key: t.kind + ':' + t.id, x: t.x, y: t.y, label: t.label, hot: i === 0 })), s = w.hero.soul || w.hero.seat >= 0 ? { up: false, down: false } : stairsNear(w);
  if (s.up) p.push({ key: 'up', x: w.hero.x + 0.5, y: w.hero.y - 2.5, label: 'Up', hot: false }); if (s.down) p.push({ key: 'down', x: w.hero.x - 0.5, y: w.hero.y - 2.5, label: 'Down', hot: false });
  p.forEach((q, i) => { for (let n = 0; n < 4; n++) { const o = p.slice(0, i).find((r) => Math.abs(r.x - q.x) < 0.95 && Math.abs(r.y - q.y) < 1.2); if (!o) break; q.x = o.x + (q.x >= o.x ? 0.96 : -0.96); } }); return p; // each in its own space
}
let shown: Prompt[] = [];
const near = (x: number, y: number, R: number) => { let b: Prompt | null = null, d = R; for (const p of shown) { const [a, c] = scene.toScreen(p.x, p.y), q = Math.hypot(a - x, c - y); if (q < d) { d = q; b = p; } } return b; };
input.overPrompt = (x, y) => !!near(x, y, 26) || w.hero.st === 'pin'; input.heroAt = () => (w.hero.soul ? scene.toScreen(w.hero.soul.x, w.hero.soul.y) : scene.toScreen(w.hero.x, w.hero.y - 0.8));
input.onLook = (dx, dy) => { const k = scene.world.scale.x * 48; scene.cam.panX = Math.max(-26, Math.min(26, scene.cam.panX - dx / k)); scene.cam.panY = Math.max(-14, Math.min(12, scene.cam.panY - dy / k)); };
let lastPick: PowerId | null = null;
input.claim = (x, y) => mode === 'play' && !w.hero.gun && casting() && (drawing() || (pairing() && !!between(...spot(x, y), tied)));
input.onLeap = (a) => { if (mode === 'play' && lecture(w)) return; if (mode === 'play' && w.bead) { const v = castVec(a), l = targetsFor(w).map((m) => ({ m, d: Math.abs(Math.atan2(Math.sin(Math.atan2(m.y - w.hero.y + 1.2, m.x - w.hero.x) - Math.atan2(v[1], v[0])), Math.cos(Math.atan2(m.y - w.hero.y + 1.2, m.x - w.hero.x) - Math.atan2(v[1], v[0])))) })).sort((p, q) => p.d - q.d)[0]; if (l && l.d < 0.4) queue.push([l.m.x, l.m.y]); return; }
  if (mode === 'play' && casting() && pairing()) { const s = sides(a); if (s.a >= 0) pickOf(s.a, s.b); return; }
  if (mode === 'play' && w.k.scope) { pend.fire = true; return; }
  if (mode === 'play' && casting() && drawing()) { sweep(); pend.sent = drawn(a); return; }
  if (mode === 'play' && casting()) { pend.cast = a; return; } if (mode === 'play' && w.hero.gun) { pend.shoot = a; return; } if (mode === 'play') { pend.leap = a; pend.age = 0; } };
const choose = (p: Prompt | undefined) => { if (!p) return; if (p.key === 'up' || p.key === 'down') { autoMy = p.key === 'up' ? -1 : 1; autoT = 8; return; } const t = usable().find((q) => q.kind + ':' + q.id === p.key); if (t) pend.use = t; };
input.onTap = (x, y) => {
  if (mode === 'replay') return endFilm(); if (mode !== 'play') return; if (lecture(w)) { pend.hit = true; return; } if (w.k.scope) { pend.fire = true; return; } if (w.bead) { const p = spot(x, y); queue.push([w.hero.x + p[0], w.hero.y - 1.2 + p[1]]); return; } if (w.hero.st === 'pin') { pend.hit = true; return; }
  if (casting() && pairing()) { const g = between(...spot(x, y), tied); if (g) { pickOf(...(tied >= 0 ? [tied, g.id] : [g.id, -1]) as [number, number]); return; } }
  if (w.hero.tool === 'chair') { const [a, b] = spot(x, y), t = usable().find((o) => o.kind === 'chair'), q = w.chairs.find((o) => o.id === t?.id); if (t && q && Math.abs(w.hero.x + a - q.x) < 0.7 && Math.abs(w.hero.y - 1.2 + b - q.y + 0.7) < 1) { pend.use = t; return; } }
  const p = near(x, y, 58); if (p) choose(p); else if (input.last === 'touch') choose(shown.find((q) => q.key.startsWith('guard') || q.key.startsWith('tie') || q.key.startsWith('hostage')));
};
input.onKey = (k) => {
  if (mode === 'scene') return void (k === 'hop' || k === 'use' ? tut.tap() : 0); if (tut.on && (k === 'done' || k === 'restart')) return; if (k === 'done') { if (mode === 'plan') go(); else finish(); return; }
  if (k === 'pause') { if (mode === 'play') pause(); else if (mode === 'paused') resume(); else if (mode === 'replay') endFilm(); return; }
  if (k === 'restart') { if (trial) { if (mode === 'play') tryOut(trial); return; } if (!real && (mode === 'play' || mode === 'dead' || mode === 'won')) start(); return; }
  if (mode === 'plan') { if (k === 'hop' || k === 'use') go(); return; } if (mode === 'title') return; if (mode === 'won') { if (k === 'hop') { if (real) next(); else start(); } return; } if (mode === 'dead') { if (over > 0.4 && !real) start(); return; } if (mode === 'replay') return endFilm(); if (mode !== 'play') return; if (lecture(w)) { if (k === 'hop' || k === 'use') pend.hit = true; return; }
  if (k === 'gun') { gun(); return; } if (k === 'p1' || k === 'p2' || k === 'p3') { pickSlot(slotted(w.hero.kit)[+k[1] - 1]); return; }
  if (k === 'cycle') { const l = slotted(w.hero.kit); pickSlot(l[(l.indexOf(w.hero.tool ?? lastPick!) + 1) % l.length]); return; }
  if (k === 'use' && w.bead) { const b = w.bead, l = targetsFor(w).filter((q) => !b.marks.some((r) => r.k === q.k && r.id === q.id)); if (l[0]) queue.push([l[0].x, l[0].y]); return; }
  if (k === 'use') { if (w.hero.st === 'pin') pend.hit = true; else choose(shown[0]); }
  if (k === 'hop') { if (input.aim) return; const d = Math.abs(input.mx) > 0.2 ? Math.sign(input.mx) : 0; pend.leap = { dx: d * 0.75, dy: -1, power: 0.62 }; pend.age = 0; }
};
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, () => snd.unlock(), { passive: true, capture: true });

// ---------------------------------------------------------------- the clock

/** What just happened, the first few times a villain does it. */
const TRICK: Record<string, string> = { rewound: 'He went back. <b>Hit him again</b>', swapped: 'Wrong one. <b>She swapped</b>', pop: 'A fake. <b>Fakes glow in the dark</b>', rise: 'Back on his feet' };
const beat = new Beat(); let thumpAt = 0;
/** Somebody's come down on the floor, or into a wall. */
/** Things they do all day long, which you only hear if you're near. */
const AFAR = new Set(['door', 'slide', 'ringing', 'brewed', 'retch', 'reeled', 'fedthem']);
const heard = (v: number, wall: boolean) => { if (mode === 'title' || mode === 'scene') return; if (performance.now() - thumpAt > 160) snd.play(wall ? 'bodywall' : 'body', v); if (v > 6) { beat.hit(Math.min(0.055, v * 0.0042), 0.6, 0.12); buzz(Math.min(50, v * 3)); } };
/** He hit somebody while everything was stopped, and it's only just got there. */
const landed = (e: { x: number; y: number; name: string; v?: number }) => { if (mode === 'title' || mode === 'scene') return; snd.play(e.name, e.v); beat.hit(e.name === 'punch' ? 0.03 : 0.05, 0.4, 0.12); buzz(45); };
/** The scene, with its ears on. */
/** Two powers have just done something together: both buttons light up, once. */
const duet = (v = -1) => { const u = UPS[PAIRS[v]]; if (u) for (const p of [u.p, u.and]) document.querySelector(`#slots [data-p=${p}]`)?.animate([{ boxShadow: 'inset 0 0 0 3px #2ff3d0, 0 0 0 0 rgba(47,243,208,.95)', transform: 'scale(1)' }, { boxShadow: 'inset 0 0 0 4px #2ff3d0, 0 0 0 8px rgba(47,243,208,.35)', transform: 'scale(1.13)', offset: 0.3 }, { boxShadow: 'inset 0 0 0 2px rgba(47,243,208,.5), 0 0 0 12px rgba(47,243,208,0)', transform: 'scale(1)' }], { duration: 650, easing: 'ease-out' }); };
const listen = () => { scene.heard = heard; scene.landed = landed; scene.play = (n, v) => { if (mode !== 'title' && mode !== 'scene') snd.play(n, v); }; }; listen();
function handle() {
  let hard = false; const h = w.hero; if (w.wail.length && w.tick % 28 === 0) snd.play('wail', (w.tick / 28) % 2);
  for (const e of w.ev) {
    const late = scene.event(w, e); if (e.k === 'glass') snd.play('glass'); if (e.k === 'wreck' && e.done) { const q = things(w.lv).find((o) => o.i === e.i)!; if (q.does === 'music') snd.club = false; if (Math.hypot(e.x - h.x, e.y - h.y) < 14 && q.k !== 'lamp') buzz(12 + q.hp * 6); } if (e.k === 'shot') { snd.play(e.ball ? 'lobbed' : e.zap ? 'zapped' : e.big ? 'bigshot' : 'shot'); if (e.g === -1) buzz(45); }
    if (e.k === 'fx') {
      if (!(AFAR.has(e.name) && Math.hypot(e.x - w.hero.x, (e.y - w.hero.y) * 1.4) > 14)) snd.play(late ? 'dull' : e.name === 'blast' && w.ups.includes('blast.hush') ? 'whump' : e.name, e.v); const n = e.name; if (n === 'pair') duet(e.v);
      const v = e.v ?? 0, near = Math.hypot(e.x - h.x, (e.y - h.y) * 1.4) < 12, stop = (t: number, low?: number, len?: number) => { if (near && !late) beat.hit(t, low, len); }; if (near && ['pounce', 'ko', 'kill', 'crush', 'road', 'shotdead'].includes(n)) hard = true;
      if (n === 'pounce') { const off = (w.guards[e.g ?? -1]?.flung ?? 0) > 0; stop(T.hitstopPounce * clamp(0.6 + v / 14, 0.75, 1.7), off ? 0.28 : 0.42, off ? 0.42 : 0.2); pounces++; buzz(off ? 60 : 35); } if (n === 'kill' || n === 'crush' || n === 'road') { stop(T.hitstopKill, 0.35, 0.3); buzz(60); } if (n === 'punch') { stop(0.045, 0.5, 0.08); buzz(15); } if (n === 'punt' || n === 'boot') { stop(0.07, 0.4, 0.25); buzz(40); } if (n === 'ko') stop(0.08, 0.38, 0.22); if (n === 'clear' && hard) stop(0.13, 0.12, 1.15); if (n === 'sleep' || n === 'tied') quiet++; if (n === 'shotdead') stop(0.07, 0.45, 0.18); if (n === 'smash') { stop(0.08, 0.3, 0.35); buzz(90); } if (n === 'blocked') { stop(h.field > 0 ? 0.03 : 0.1); buzz(h.field > 0 ? 40 : 120); } if (n === 'whiff' && h.roll > 0) { beat.hit(0.05, 0.2, 0.55); buzz(20); } if (n === 'volt') buzz(70); if (n === 'burn' || n === 'shatter') { stop(0.08); buzz(60); } if (n === 'blast' || n === 'slam') { stop(0.07, 0.35, 0.25); buzz(80); } if (n === 'laser') { stop(0.05); buzz(40); }
      if ((ALL_POWERS as string[]).includes(n) || n === 'smash' || n === 'swapped') { const k = 'p:' + (n === 'smash' ? 'force' : n === 'swapped' ? 'swap' : n); if (noteT > 0 && noteKey.split('/')[0] === k) teach(noteKey); if (!['volt', 'speed', 'hide', 'field', 'fly', 'tele', 'soul'].includes(n)) noteT = 0; } if (n === 'boom' || n === 'flash') { beat.hit(0.09, 0.3, 0.4); buzz(150); teach('p:bomb'); } if (n === 'broke') shatter(w.broke[e.v ?? 0]); if (n === 'shielded' || n === 'eye' || n === 'dark') { note = n === 'shielded' ? '<b>Cut the power</b> first' : n === 'eye' ? 'Camera. <b>Change rooms</b>' : 'Lights out. <b>He\u2019s all yours</b>'; noteKey = 'l:' + n; noteT = n === 'eye' ? 1.6 : 4; if (n !== 'eye') { beat.hit(0.12); buzz(120); } } const trick = TRICK[n]; if (trick && lv.goal?.v && (e.g ?? -1) >= 0) { note = trick; noteKey = 'l:' + n; if (!taught.has(noteKey)) noteT = 4; beat.hit(0.09); buzz(80); } if (n === 'rewind' && !e.v) { const t = has(w, 'rewind.self') ? null : tape.play(w.tick - far(w)); if (!t) beat.hit(0.12); buzz(100); if (!has(w, 'rewind.self')) scene.reset(w); if (t) Object.assign(scene.cam, t, { panX: 0, panY: 0 }); } if (n === 'melt' || n === 'quick' || n === 'snagged' || n === 'claw' || n === 'roar' || n === 'parry' || n === 'nerve') { beat.hit(n === 'parry' ? 0.12 : 0.06, 0.3, n === 'parry' ? 0.35 : 0.12); buzz(n === 'roar' ? 140 : 60); } if (n === 'clonk') { stop(0.07, 0.4, 0.15); buzz(50); } if (n === 'item' || n === 'done') buzz(30);
      if (n === 'thrown' && lv.out?.road) { note = '<b>Somebody scoops you up.</b>'; noteKey = 'spill'; noteT = 2; buzz(120); } else if (n === 'thrown') { note = '<b>You hang on.</b> Just'; noteKey = 'hang'; noteT = 2.5; buzz(200); } if (n === 'boarding') { note = '<b>More of them got on.</b>'; noteKey = 'more'; noteT = 3; buzz(80); } if (n === 'crash') { beat.hit(0.08, 0.35, 0.3); buzz(200); } if (n === 'thump') thumpAt = performance.now();
      if (w.siege) {
        const S = lv.siege!, who = lv.goal!.what, Who = who[0].toUpperCase() + who.slice(1), tell = (t: string, k: string, len: number, b = 0) => { note = t; noteKey = k; noteT = len; if (b) buzz(b); };
        if (n === 'raid') { const l = S.waves[v].map((p) => S.ways[p.way]).map((b) => `${b.k === 'door' ? 'door' : b.k === 'ladder' ? 'ladder' : 'roof'} on the ${b.side < 0 ? 'left' : 'right'}`).join(', '); tell(`<b>${v ? v === S.waves.length - 1 ? 'Last of them.' : 'More of them.' : 'They\u2019re here.'}</b> ${l[0].toUpperCase() + l.slice(1)}`, 'raid', 4.5, 90); }
        if (n === 'found') tell(`<b>They\u2019ve found ${who}.</b>`, 'found', 2.5, 120); if (n === 'nicked') { beat.hit(0.1, 0.35, 0.3); tell(`<b>${Who} is hurt.</b> Once more will kill them`, 'nicked', 4, 160); } if (n === 'gotthem') { beat.hit(0.16, 0.25, 0.4); tell(`<b>${Who} is dead.</b>`, 'gotthem', 4, 250); }
        if (n === 'rescued') tell(`<b>The police are here.</b> ${Who} is safe`, 'rescued', 4.5, 120); if (n === 'toppled') { stop(0.06, 0.45, 0.25); buzz(60); } if (n === 'clatter') buzz(20);
      }
      if (w.courier) {
        const what = lv.goal!.what, tell = (t: string, k: string, len: number, b = 0) => { note = t; noteKey = k; noteT = len; if (b) buzz(b); }, way = lv.parcel!.car.f < 0 ? 'left' : 'right';
        if (n === 'scarper') tell(w.courier.ph === 'stuck' ? `<b>He\u2019s running.</b> There\u2019s no car` : w.courier.car.bad ? '<b>He\u2019s running.</b> He doesn\u2019t know about the car' : `<b>He\u2019s running.</b> His car\u2019s on the ${way}`, 'scarper', 4, 120); if (n === 'casedrop') { stop(0.05, 0.5, 0.2); tell('<b>He\u2019s dropped it.</b> Pick it up', 'casedrop', 4, 60); } if (n === 'cardoor') tell('<b>He\u2019s in the car.</b>', 'cardoor', 2, 160);
        if (n === 'stalled') tell('<b>It won\u2019t start.</b>', 'stalled', 4, 120); if (n === 'getaway' && e.g) { beat.hit(0.12, 0.3, 0.4); tell(`<b>He got away</b> with the ${what}`, 'getaway', 5, 250); } else if (n === 'getaway' && !w.items[0]) tell('<b>His car\u2019s gone without him.</b>', 'nocar', 4, 60);
      }
      if (n === 'hitcall') { sentT = 4.5; beat.hit(0.14, 0.3, 0.4); buzz(180); }
      if (n === 'yours' && mode === 'play') { knots(); buzz(60); } if (n === 'trapon') buzz(90); if (n === 'trapend') { beat.hit(0.1, 0.3, 0.35); buzz(220); }
      if (n === 'loose') { note = '<b>They know you\u2019re out.</b>'; noteKey = 'loose'; noteT = 3; buzz(150); }
      if (n === 'palgone') { note = '<b>Your sidekick is dead.</b>'; noteKey = 'pal'; noteT = 3; buzz(150); }
      if (n === 'brink' && noteT <= 0) { note = '<b>Jump off</b> to leave'; noteKey = 'brink'; noteT = 2.2; }
      if (n === 'stay') { note = e.v === 2 ? '<b>The clock\u2019s running.</b> Defuse them first' : e.v === 3 ? `<b>Not yet.</b> They still want ${lv.goal!.what}` : e.v ? '<b>Last chance.</b> Finish the job' : '<b>Everyone goes home.</b> Get them out first'; noteKey = 'stay'; noteT = 2; }
      if (n === 'hole' && !taught.has('spit')) { note = '<b>Drag</b> to fire them out'; noteKey = 'spit'; noteT = 4; } if (n === 'holed') { teach('spit'); if (noteKey === 'spit') noteT = 0; } if (n === 'dying') { beat.hit(0.14, 0.25, 0.5); buzz(200); note = '<b>Somebody\u2019s dying.</b> Get to them'; noteKey = 'dying'; noteT = 4; } if (n === 'mended') { noteT = 0; buzz(30); } if (n === 'bead') { beat.hit(0.05); buzz(40); note = '<b>Tap</b> what you want to shoot'; noteKey = 'bead'; if (!taught.has('bead')) noteT = 6; } if (n === 'mark') { buzz(20); teach('bead'); if (noteKey === 'bead') noteT = 0; } if (n === 'fling') { buzz(50); stop(0.05); } if (n === 'butt') { stop(0.08, 0.35, 0.2); buzz(70); } if (n === 'scoop') { stop(0.07, 0.4, 0.15); buzz(50); } if (n === 'squirt') buzz(60); if (n === 'slammed') { stop(0.04); buzz(50); } if (n === 'phone') { stop(0.05, 0.5, 0.1); buzz(60); } if (n === 'changed') { beat.hit(0.09, 0.3, 0.3); buzz(120); } if (n === 'gobble') { stop(0.09, 0.35, 0.18); buzz(80); } if (n === 'chomp') { stop(0.1, 0.3, 0.35); buzz(150); } if (n === 'stuffed') { stop(0.07, 0.4, 0.2); buzz(60); } if (n === 'photo') { stop(0.06, 0.5, 0.15); buzz(25); } if (n === 'swung') { stop(0.1, 0.25, 0.4); buzz(200); } if (n === 'hurled') { stop(0.06, 0.4, 0.15); buzz(60); } if (n === 'boo') { stop(0.05, 0.5, 0.12); buzz(40); } if (n === 'soulback') { buzz(e.v ? 160 : 30); if (e.v) { note = '<b>They found your body.</b>'; noteKey = 'found'; noteT = 2.2; } else if (noteKey.startsWith('p:soul')) noteT = 0; }
      if (n === 'boxed') { note = `<b>${POWERS[BOX[e.v ?? 0]].name}!</b>`; noteKey = 'box'; noteT = 1.8; }
      if (n === 'draw') teach('draw'); if (n === 'yield') teach('yield'); if (n === 'crush' || n === 'plummet') falls++;
      if (n === 'execute') { beat.hit(0.16, 0.25, 0.4); buzz(160); } if (n === 'freed') buzz(25); if (n === 'wound') { beat.hit(0.12, 0.3, 0.3); buzz(120); } if (n === 'death') { beat.hit(0.2, 0.3, 0.3); buzz(260); } if (n === 'land' && v > 4) { buzz(12); if (v > 7) stop(0.03, 0.55, 0.1); }
    }
  }
}
/** Losing a title should hurt: the world stops, and the name comes apart. */
/** Watches every real call for anything worth seeing again. */
let eyes = new Scout(), reel: Reel = (({ v, ...q }) => (v === VERSION ? { v, ...q } : blank(VERSION)))(mem.get('reel', blank(VERSION)));
let brokeT = 0;
let lostNow: string[] = [];
function shatter(t?: TitleId) { if (!t || (mode !== 'play' && mode !== 'replay')) return; const gone = together([...w.titles, t]).filter((c) => !joined(w.titles, c)).map((c) => COMBOS[c].name); lostNow = [...new Set([...(brokeT > 1.5 ? lostNow : []), ...gone, TITLES[t].name])]; brokeT = 2.6; beat.hit(0.22); buzz(300); const el = $('broke'), n = lostNow.join('<br>'); el.classList.toggle('two', lostNow.length > 1); el.innerHTML = `<div><b class="a">${n}</b><b class="z">${n}</b></div><p>No longer.</p>`; el.hidden = true; void el.offsetWidth; el.hidden = false; }
const buzz = (ms: number) => { if (mode === 'play') try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };
function tick() {
  if (mode === 'reel') { step(w, film[filmI++] ?? { mx: 0, my: 0 }); handle(); return; }
  if (mode === 'replay') { const c = film[filmI++]; if (!c) { if (filmI > film.length + 70) endFilm(); return void step(w, { mx: 0, my: 0 }); } step(w, c); handle(); return; }
  let c: Cmd = mode === 'plan' ? { mx: 0, my: 0, plan: true } : { mx: 0, my: 0 }; if (mode === 'plan') rec.push(c); // watching first is part of the attempt
  if (mode === 'play') {
    c = { mx: input.aim ? 0 : input.mx, my: autoT > 0 ? autoMy : input.my }; if (autoT > 0) { autoT--; if (w.hero.st === 'stairs') autoT = 0; }
    if (w.k.scope) { if (!c.mx && !c.my) { c.mx = glance('x'); c.my = glance('y'); } } else peer.x = peer.y = 0;
    if (pend.leap) { if (canLeap(w.hero)) { const f = look(pend.leap); c.leap = f.vel; pend.leap = undefined; aimF = null; teach('leap'); } else if ((pend.age += DT) > 0.13) pend.leap = undefined; }
    if (pend.draw) { c.draw = true; pend.draw = undefined; } if (pend.shoot) { if (canShoot(w.hero)) { const s = sight(pend.shoot), m = Math.hypot(s.x2 - s.x, s.y2 - s.y) || 1; c.shoot = [(s.x2 - s.x) / m, (s.y2 - s.y) / m]; teach('shoot'); } pend.shoot = undefined; }
    if (queue.length) { const [X, Y] = queue.shift()!; if (w.bead) c.cast = [X - w.hero.x, Y - w.hero.y + 1.2]; }
    if (pend.pick) { c.pick = lastPick = pend.pick; pend.pick = undefined; } if (pend.cast) { if (casting()) c.cast = castVec(pend.cast); pend.cast = undefined; } if (pend.sent) { if (casting()) c.cast = pend.sent as [number, number, number]; pend.sent = undefined; } if (pend.fire) { if (w.k.scope) c.cast = [w.hero.f, 0]; pend.fire = undefined; }
    if (w.hero.tool !== 'link') tied = -1; if (pend.tie) { const g = w.guards[pend.tie[0]]; if (w.hero.tool === 'link' && g) c.cast = [g.x - w.hero.x, g.y - 0.9 - w.hero.y + 1.2, pend.tie[1]]; pend.tie = undefined; }
    if (pend.use) { c.use = [pend.use.kind, pend.use.id]; pend.use = undefined; } if (pend.hit) { c.hit = true; pend.hit = undefined; }
    if (bot) Object.assign(c, bot(w)); c = quantise(c); if (!tut.on && !trial) { rec.push(c); listenUp(); }
  }
  if (mode === 'title' && under) c = under.think(w); const on = mode === 'play' || mode === 'plan'; step(w, c); if (mode === 'title' && under) { for (const e of w.ev) scene.event(w, e); under.mind(w); } if (tut.on) tut.after(w); if (on && real) eyes.see(w, rec.n - 1); if (mode !== 'title') handle(); const th = w.guards.find((g) => g.st === 'threat'), n = th ? Math.ceil(th.t) : 0; if (n !== count) { if (n && count && mode === 'play') snd.play('tick'); count = n; } if (mode === 'plan' && w.stats.spotted) go();
}
let count = 0, liveT = 0; /** How far the sight's still got to go, in metres. */ const peer = { x: 0, y: 0 }; /** As much of that as fits in one tick. */ const glance = (k: 'x' | 'y') => { const M = T.scopeSpeed * DT * (w.hero.st === 'air' ? 6 : 1), v = clamp(peer[k] / M, -1, 1), q = (Math.sign(v) * Math.floor(Math.sqrt(Math.abs(v)) * 20)) / 20; peer[k] -= q * Math.abs(q) * M; return q; };
/** A slow finger's exact, and a quick one gets there. */ const scan = (dx: number, dy: number, v: number) => { const k = clamp(0.35 + v / 700, 0.35, 3.4) / (scene.world.scale.x * 48); peer.x += dx * k; peer.y += dy * k; };
/** Something else at the controls, for testing. */ let bot: ((w: World) => Partial<Cmd>) | null = null;
/** Rain, and how much wall there is between you and it. */
/** You can hear the play from anywhere in the building, a bit. */
const aired = () => { const q = w.lv.show, s = w.show, h = w.hero, on = !!q && !!s?.on && s.black <= 0 && mode !== 'title' && mode !== 'scene' && mode !== 'reel', i = roomAt(w.lv, h.x, h.y - 0.8), st = i < 0 ? '' : w.lv.rooms[i].style, near = st === 'stalls' || st === 'boards' || st === 'flies'; snd.stage(q?.play ?? '', !on ? 0 : near ? 0.4 : i < 0 ? 0.09 : 0.2, near ? 9000 : i < 0 ? 380 : 620); };
const aloft = () => { const q = scene.out.ship, h = w.hero, on = q && mode !== 'title' && mode !== 'scene' && mode !== 'paused'; snd.aloft(on ? q.hum * (roomAt(w.lv, h.x, h.y - 0.8) < 0 ? 1 : 0.7) : 0, on && roomAt(w.lv, h.x, h.y - 0.8) < 0 && !w.air?.down ? 0.07 : 0); };
const soak = () => { aloft(); const on = w.woes.includes('storm') && mode !== 'title' && mode !== 'scene', h = w.hero, out = roomAt(w.lv, h.x, h.y - 0.8) < 0; snd.rain(!on ? 0 : out ? 0.15 : h.y > 0.2 ? 0.035 : 0.075, out ? 7500 : h.y > 0.2 ? 320 : 1500); };
let prev = performance.now(), frames = 0, worst = 0;
function frame(now: number) {
  requestAnimationFrame(frame); const dt = Math.max(0, Math.min(0.05, (now - prev) / 1000)); if (frames++ > 30) worst = Math.max(worst, now - prev); prev = now;
  root.classList.toggle('talk', lecture(w) && (mode === 'play' || mode === 'paused')); input.taps = mode === 'play' && !!w.bead; input.pan = mode === 'play' && w.k.scope ? scan : null; input.enabled = mode === 'play' || mode === 'replay'; input.poll();
  if (mode === 'reel') { soak(); return roll(dt); }
  if (mode === 'scene') { const g = tut.roll(dt); if (mode !== 'scene') return; scene.draw(w, tut.alpha, dt, g, { aim: null, gun: null, cast: null, prompts: [], slow: 0 }); app.renderer.render(app.stage); hud(); hint.hidden = true; snd.music(tut.mood); return; }
  const still = mode === 'paused' || tape.on, live = mode === 'play' && !lecture(w), slow = live && !!input.aim && !w.woes.includes('jitters') && (casting() ? !pend.cast : w.hero.gun ? canShoot(w.hero) && !pend.shoot : canLeap(w.hero) && !pend.leap); let g = 0;
  if (brokeT > 0 && mode !== 'paused' && (brokeT -= dt) <= 0) $('broke').hidden = true;
  scale = slow ? Math.max(T.slowmo, scale - dt * 14) : brokeT > 1.5 && live ? 0.08 : mode === 'dead' ? Math.min(1, scale + dt) : 1; { const f = slow || (live && (w.hero.dread > 0 || !!w.bead)) ? 620 : live && w.hero.stop > 0 ? 300 : live && w.hero.hush > 0 ? 850 : 0; snd.slow(!!f, f); if (live && w.hero.stop > 0) { if ((tickT -= dt) <= 0) { tickT = w.hero.stop < 1.5 ? 0.25 : 0.5; snd.play('tock'); } } else tickT = 0; }
  if (!still) { g = beat.take(dt) * scale; if (!beat.held && (pend.leap || pend.shoot || pend.draw || pend.cast || pend.pick) && acc < DT) acc = DT; acc += g; let n = 0; while (acc >= DT && n++ < 5) { acc -= DT; tick(); if (beat.held) { acc = Math.min(acc, DT * 0.1); break; } } if (n >= 5) acc = 0; const m = beat.reach(acc, DT, dt); acc += m; g += m; }
  if (live) sweep(); const real0 = w; if (live && (input.aim || w.hero.tool)) w = told(w); // nobody's going to tell you what you can't see
  const thrown = live && input.aim && casting() && (w.hero.tool === 'force' || w.hero.grip >= 0) ? throwForecast(w, castVec(input.aim)) : null, out = live && input.aim && w.hero.nook >= 0 && has(w, 'peek.out') ? nookAt(w, input.aim.dx, input.aim.dy) : null, aim = thrown ?? (live && input.aim && !out && !casting() && !w.hero.gun && canLeap(w.hero) ? look(input.aim) : null), shot = live && input.aim && canShoot(w.hero) ? sight(input.aim) : null, spell = (out ? { k: 'out' as const, x: out.x, y: out.y1 - 0.8, q: out } : castView()); w = real0; offish = aim?.end === 'off' && !settled(w); shown = prompts();
  scene.draw(w, Math.min(1, acc / DT), dt, g, { aim, gun: shot, cast: spell, prompts: shown, slow: slow ? 1 : 0 }); app.renderer.render(app.stage); if (live || mode === 'replay') { tape.go(dt); if (w.hero.kit.includes('rewind')) tape.keep(app.canvas, w.tick, far(w) + 15, scene.cam); }
  if (scene.flutter) { scene.flutter = false; snd.play('flutter'); }
  if ((chopT -= dt) <= 0 && scene.chop > 0.02 && mode !== 'paused') { chopT = 0.095; snd.play('chop', scene.chop); }
  { const q = scene.out.walker; if (q && q.stomp > 0) { if (mode !== 'paused') snd.play('tread', q.stomp); q.stomp = 0; } }
  scene.sighted = mode === 'replay'; scene.plan = mode === 'plan'; if (scene.plan) scene.bar = Math.max(104, (panel.querySelector<HTMLElement>('.brief')?.offsetHeight ?? 0) + 16); $('slow').style.opacity = slow || (live && w.bead) ? '1' : '0'; hud(); teachStep(dt);
  if ((liveT += dt) > 4 && real && (mode === 'play' || mode === 'plan')) { liveT = 0; saveLive(); }
  if (under && mode === 'title' && under.done > (w.over === 1 ? 1.8 : 1.2)) { stage.style.opacity = '0'; if (under.done > (w.over === 1 ? 2.3 : 1.7)) raise(); }
  soak(); aired(); if (mode !== 'title') snd.music(w.hero.st === 'dead' ? 0 : w.guards.some((q) => (q.st === 'fight' && !(q.cop && mood(w) >= 0)) || q.st === 'threat') ? 1.6 : w.guards.some((q) => q.st === 'search') ? 1 : w.guards.some((q) => q.st === 'curious') ? 0.6 : 0.2);
  if (live && w.over && w.lv.training) { if (tut.on) tut.again(); else if (trial) tryOut(trial); else practice(); return; }
  if (live && w.over) { over = 0; if (!tut.on) lastRec = rec.save(); mode = w.over === 1 ? 'dead' : 'won'; saveLive(); input.clear(); if (mode === 'dead') { scale = 0.25; hint.hidden = true; scene.blame(w); } }
  else if (mode === 'dead' || mode === 'won') { const b = over; over += dt; { const at = w.place?.crash ? 2.3 : scene.killer?.far ? 2.7 : 0.5; if (mode === 'dead' && b < at && over >= at) showDead(); } const at = w.place?.left ? (w.boom && !w.done && lv.goal?.k === 'stop' ? 5.2 : 3.5) : w.air && w.place?.crash ? 3.2 : w.gone ? 1.8 : 1.5; if (mode === 'won' && b < at && over >= at) showPaper(); }
}

let tickT = 0, hudKey = '', slotKey = '', chopT = 0;
/** Pips on the button: what you've brought, or for a trained hero, the moves in hand. */
const stock = (p: PowerId) => (trial ? 0 : trained(p) ? FOCUS.max : AMMO[p] ? carry(p, w.ups) : 0), gold = (p: PowerId) => w.hero.free && onHouse(p, w.titles, w.ups);
let slotW: World | null = null; // whose uses the pips last showed
/** How long each one takes to come back this time. */ const whole: Partial<Record<PowerId, number>> = {};
function slots() {
  const h = w.hero, l = mode === 'play' ? slotted(h.kit) : [], el = $('slots'), k = l.join() + w.ups.length + l.filter(gold).join() + !!trial; if (k !== slotKey) { slotKey = k; el.innerHTML = l.map((p) => `<button data-p="${p}" aria-label="${POWERS[p].name}${lethalOf(p, w.ups) ? ', lethal' : ''}"><b></b>${ICONS[p]}${lethalOf(p, w.ups) ? '<u></u>' : ''}${stock(p) ? `<em${costs(p) > 1 ? ' class="two"' : ''}>${gold(p) ? '<s></s>' : ''}${'<i></i>'.repeat(stock(p))}</em>` : trial ? '<em class="inf">\u221e</em>' : ''}</button>`).join(''); el.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); pickSlot(b.dataset.p as PowerId); })); }
  const going: Partial<Record<PowerId, number>> = { quick: w.bead && !w.bead.go ? w.bead.t / T.quickTime : 0, speed: h.haste / lasts(w, 'speed'), hide: h.hid / lasts(w, 'hide'), field: h.field / lasts(w, 'field'), phase: h.phase / lasts(w, 'phase'), hush: h.hush / lasts(w, 'hush'), stop: h.stop / lasts(w, 'stop'), sham: h.sham / T.shamTime, soul: h.soul ? h.soul.t / T.soulTime : 0, pan: h.pan / T.panTime, clip: h.clip ? h.guise / (T.clipTime * (has(w, 'clip.long') ? 2 : 1)) : 0, drone: w.drone ? w.drone.t / (T.droneTime * (has(w, 'drone.long') ? 2 : 1)) : 0, crawl: h.crawl / lasts(w, 'crawl'), counter: h.par / lasts(w, 'counter'), guise: h.clip ? 0 : h.guise / lasts(w, 'guise'), glide: h.glide / lasts(w, 'glide'), grow: h.giant / lasts(w, 'grow'), shrink: h.tiny / lasts(w, 'shrink'), bull: h.rush / lasts(w, 'bull'), lunge: h.hunt / T.huntTime, goo: h.goo / T.gooTime, portal: w.k.gates.length > 1 ? w.k.gateT / T.portalTime : 0, hard: w.k.light.length ? Math.max(...w.k.light.map((q) => q.t)) / (T.lightTime * (has(w, 'hard.long') ? 3 : 1)) : 0, behind: w.k.tail ? w.k.tail.t / T.behindTime : 0, haunt: w.haunt ? w.haunt.t / T.hauntTime : 0, peek: h.nook >= 0 ? 1 : 0, crane: w.ball ? 1 : 0 };
  l.forEach((p, i) => { const b = el.children[i] as HTMLElement, wait = Math.max(0, h.wait[p] ?? 0); whole[p] = wait <= 0 || (going[p] ?? 0) > 0 ? 0 : Math.max(whole[p] ?? 0, wait); const n = p === 'side' ? +(w.pal?.st === 'up') : trained(p) ? h.focus : AMMO[p] ? h.ammo[p] ?? 0 : 1, on = p === 'fly' ? h.st === 'fly' : p === 'bomb' ? !!w.charge : p === 'decoy' ? !!w.decoy : p === 'side' ? !!w.pal?.hold : p === 'laugh' ? !!w.k.balloon || h.tool === p : p === 'plank' ? !!w.k.plank?.held : p === 'spear' ? h.tool === p || roped(w) : p === 'recall' ? !!w.mark && wait <= 0 : p === 'chair' ? h.tool === p || h.seat >= 0 : p in going && (p !== 'glide' || h.glide > 0) ? going[p]! > 0 || h.tool === p : h.tool === p, c = (on ? 'on' : '') + ((wait > 0 && !on) || (n < (trained(p) ? costs(p) : 1) && !gold(p) && !on && p !== 'chair' && !owed(w, p)) || duds.has(p) || (!!h.soul && p !== 'soul') || (p === 'fly' && h.fuel < 0.12) ? ' off' : ''), v = (p === 'fly' ? (h.fuel < 0.995 ? h.fuel : 0) : on && p in going ? going[p]! : wait > 0 && whole[p]! > 0.45 ? 1 - wait / whole[p]! : 0).toFixed(2); if (b.className !== c) b.className = c; if (b.dataset.k !== v) { b.dataset.k = v; b.style.setProperty('--k', v); } if (stock(p) && b.dataset.n !== String(n)) { if (slotW === w && n > +(b.dataset.n ?? 9)) { const q = document.createElement('q'); q.textContent = `+${n - +b.dataset.n!}`; q.style.left = `${b.offsetLeft + b.offsetWidth / 2}px`; el.append(q); q.addEventListener('animationend', () => q.remove()); } b.dataset.n = String(n); b.querySelectorAll('em i').forEach((q, j) => q.classList.toggle('x', j >= n)); } });
  slotW = w; if (l.length && --dudT <= 0) { dudT = 9; duds.clear(); for (const p of l) if (!works(w, p)) duds.add(p); }
  $('shield').toggleAttribute('hidden', mode !== 'play' || h.skin <= 0);
}
function objective() {
  const g = lv.goal, el = $('goal'), sg = w.siege, p = w.place; $('bready').hidden = mode !== 'play' || !early(w) || w.over > 0 || w.hero.st === 'dead'; let s = ''; if (mode === 'play' && !lv.training && !tut.on) { if (w.dying && !(w.fuse && !w.done)) s = `<u class="${w.dying.t < 11 ? 'hot' : ''}">${Math.ceil(w.dying.t)}</u><b>Save them</b>`; else if (settled(w)) s = moving(lv) && !w.air?.down ? '<b>Jump off</b>' : '<b>Get out</b>'; else if (g && sg) { s = sg.lost ? `<b class="bad">${g.what[0].toUpperCase() + g.what.slice(1)} is dead</b>` : `${early(w) && sg.t < 90 ? `<u class="${sg.t < 6 ? 'hot' : ''}">${Math.ceil(sg.t)}</u>` : ''}${goalLine(lv)}`; if (!sg.lost && !early(w)) { const n = coming(w); s += `<span class="soon next">${n ? `More in ${Math.max(1, Math.ceil(sg.t))}` : 'No more coming'}</span>`; } } else if (g && w.courier) { const c = w.courier; s = escaped(w) ? '<b class="bad">He got away</b>' : running(w) ? '<b>Catch the courier</b>' : c.by === -1 && !c.set ? `<b>Pick up the ${g.what}</b>` : goalLine(lv); } else if (g) { const n = w.items.length, k = w.items.filter(Boolean).length; s = g.proof !== undefined ? `Find the evidence <b>${w.items.slice(g.proof).filter(Boolean).length}/3</b> or take down ${g.what}` : powered(w) ? `Cut the power <b>${k}/${n}</b>` : `${w.fuse ? `<u class="${w.fuse < 11 ? 'hot' : ''}">${Math.ceil(w.fuse)}</u>` : ''}${g.k === 'stop' ? (p?.crash ? '<b class="bad">Too late</b>' : `${w.air ? 'Gas valves open' : 'Control panels off'} <b>${k}/${n}</b>`) : goalLine(lv)}${g.k === 'bomb' ? ` ${k}/${n}` : ''}`; if (lv.jail && !w.loose && !w.over) s += `<span class="law">${w.checker < 0 ? `Next check ${Math.ceil(w.check)}` : 'Someone\u2019s coming'}</span>`; } const r = lv.out?.rail; if (r && p && !w.over) { const n = tunnelAt(lv, p.t, w.hero.x), q = r.stop - p.t; if (n < 6) s += `<span class="soon${n > 0 && n < 3 ? ' hot' : ''}">Tunnel${n > 0 ? ` ${Math.ceil(n)}` : ''}</span>`; else if (q > 0 && q < 40 && !w.cleared) s += `<span class="soon">Next stop ${Math.ceil(q)}</span>`; } const c = w.cops; if (c && !w.over) { if (c.eta > 0 && !c.here) s += `<span class="law">Police ${Math.ceil(c.eta)}</span>`; else if (c.more > 0) s += `<span class="law">Helicopter ${Math.ceil(c.more)}</span>`; else if (c.in && !c.clear) s += '<span class="law on">Police inside</span>'; } if (hunted(w) && !w.over) s += w.hit!.st === 'called' ? `<span class="law sent">Hit squad ${left(w)}</span>` : '<span class="law sent on">Hit squad here</span>'; } if (el.innerHTML !== s && el.dataset.s !== s) { el.innerHTML = s; el.dataset.s = s; }
}
const mini = new Mini($('mini') as HTMLCanvasElement);
function hud() {
  slots(); objective(); if (mode === 'play' && !tut.on) mini.draw(w);
  const men = tut.on ? tut.men : trial ? [] : crooks(w), more = tut.on || trial ? [] : squad(w), held = tut.on ? tut.held : w.hostages, k = [...men, ...more].map((g) => (g.risen || g.st === 'dead' ? 'd' : g.st === 'ko' ? 'k' : '.')).join('') + (w.dying ? w.dying.k + w.dying.id : '') + w.hostages.map((q) => q.st).join('') + (w.siege?.hits ?? '') + w.hero.wounds + mode + w.cleared + calm(w) + w.hero.gun + w.hero.rounds + [...men, ...more].map((g) => +g.tied).join('') + more.length + (w.stats.spotted > 0); const s = input.stick, kn = $('knob'); kn.hidden = !s; if (s) { kn.style.left = s.x + 'px'; kn.style.top = s.y + 'px'; (kn.firstElementChild as HTMLElement).style.transform = `translate(${Math.max(-48, Math.min(48, s.dx))}px,${Math.max(-48, Math.min(48, s.dy))}px)`; }
  if (k === hudKey) return; hudKey = k; row.innerHTML = [men, more].map((l, i) => (i && l.length ? '<i class="gap"></i>' : '') + l.map((g) => `<i class="${i ? 's ' : ''}${isDying(w, 'guard', g.id) ? 'ko dying' : g.risen || g.st === 'dead' ? 'dead' : g.st === 'ko' ? (g.tied ? 'tied' : 'ko') : ''}"></i>`).join('')).join('') + (held.length ? '<i class="gap"></i>' : '') + held.map((q) => `<i class="h ${isDying(w, 'hostage', q.id) ? 'dying' : q.st === 'dead' ? 'lost' : q.st === 'held' ? '' : w.siege?.hits ? 'free sore' : 'free'}"></i>`).join(''); { const e = $('eye'), seen = w.stats.spotted > 0; e.toggleAttribute('hidden', tut.on || !!trial || !w.guards.length); e.classList.toggle('seen', seen); e.setAttribute('aria-label', seen ? 'You\u2019ve been seen' : 'Nobody has seen you'); } $('bgun').hidden = mode !== 'play' || !has(w, 'p.gun'); $('bgun').classList.toggle('on', w.hero.gun); $('bgun').querySelector('span')!.innerHTML = Array.from({ length: Math.round(T.rounds) }, (_, i) => `<i class="${i < w.hero.rounds ? '' : 'x'}"></i>`).join(''); $('mini').hidden = mode !== 'play' || (!!lv.training && !lv.out?.road) || tut.on; $('bdone').hidden = mode !== 'play' || tut.on || !!trial || !calm(w); $('bback').hidden = mode !== 'play' || !trial; $('wound').hidden = w.hero.wounds !== 1 || mode !== 'play'; $('hud').hidden = mode === 'title' || mode === 'scene' || mode === 'reel'; $('bpause').hidden = mode !== 'play' && mode !== 'replay';
}

// ---------------------------------------------------------------- teaching, a line at a time

let hintT = 0; const teach = (k: string) => { taught.add(k); };
/** He's lining up a leap that ends in the street. */
let offish = false;
/** What to call whoever it's about: only the ones in charge have a name to go by. */
const hers = (s: string, g?: Guard) => (g?.boss && WOMEN.has(lv.goal!.what) ? woman(s) : s);
function teachStep(dt: number) {
  if (tut.on) { const s = mode === 'play' ? tut.tip(dt) : ''; noteT = 0; if (mode !== 'paused') { if (hint.innerHTML !== s) hint.innerHTML = s; hint.hidden = !s; } return; }
  if (mode === 'replay') { hint.hidden = false; hint.innerHTML = 'Watching it back'; return; } if (mode !== 'play') { if (mode !== 'paused') hint.hidden = true; return; } hintT += dt; const g0 = lv.goal?.k, h = w.hero, tch = input.last === 'touch', pad = input.last === 'pad'; let s = '';
  if (Math.abs(h.x - lv.start.x) > 1.5) teach('walk'); if (w.guards.some((g) => g.st === 'ko' || g.st === 'dead')) { teach('hit'); }
  const turned = w.guards.find((g) => g.st === 'calm' && Math.abs(g.y - h.y) < 0.5 && Math.abs(g.x - h.x) < 9 && (h.x - g.x) * g.f < 0);
  if (!taught.has('walk')) s = tch ? '<b>Left thumb</b> to move' : pad ? '<b>Left stick</b> to move' : '<b>A and D</b> to move';
  else if (!taught.has('leap')) s = tch ? '<b>Drag on the right</b> to leap' : pad ? '<b>Right stick</b> to aim, <b>right trigger</b> to leap' : '<b>Hold the mouse</b> to leap';
  else if (h.st === 'pin' && !taught.has('hit')) s = hers(tch ? '<b>Tap</b> to knock him out' : pad ? '<b>X</b> to knock him out' : '<b>Click</b> to knock him out', w.guards.find((g) => g.st === 'pinned'));
  else if (!taught.has('hit') && hintT < 45) s = '<b>Leap into someone</b>. Windows won\u2019t stop you';
  else if (taught.has('hit') && !taught.has('sneak') && hintT < 90 && turned) s = hers('His back is turned. <b>Creep up</b>', turned);
  const th = w.guards.find((g) => g.st === 'threat'), ra = w.guards.some((g) => g.kind === 'look' && g.st === 'fight' && !g.radioed);
  if (noteT <= 0 && h.st === 'ground' && !w.done) for (const k of h.kit) { const q = extras(w, k).find((o) => Math.hypot(o.x - h.x, o.y - h.y + 0.9) < 8 && Math.hypot(o.x - h.x, o.y - h.y + 0.9) > 1.5 && Math.abs(o.y - h.y) < 2 && !taught.has(`e:${k}:${o.kind}`) && sightline(w, h.x, h.y - 1, o.x, o.y)); if (q && (!AMMO[k] || h.ammo[k])) { note = `${POWERS[k].name}: <b>${q.label}</b>`; noteKey = `e:${k}:${q.kind}`; noteT = 5; break; } }
  if (w.bead) s = ''; if (noteKey === 'ropes' && h.st !== 'bound') { noteT = 0; noteKey = ''; } if (noteT > 0) { noteT -= dt; s = note; if (noteT <= 0) teach(noteKey); }
  const yi = w.guards.some((g) => g.st === 'yield'), bat = w.guards.some((g) => g.kind === 'thug' && g.st === 'fight' && g.seen && !g.knows && !g.desperate);
  if (h.st === 'bound') s = w.trap?.st === 'on' && w.trap.k > 0.62 ? '<b>Leap</b> to snap them. Loud' : h.pull < 0 ? 'Wait till he\u2019s <b>not looking</b>' : h.pull > 0 || hintT < 7 ? '<b>Move</b> to work the ropes loose' : '<b>Leap</b> to snap them. Loud';
  { const o = lv.out, p = w.place; if (o?.rail && p && windy(w) && h.y - h.h < o.rail.ceil && h.phase <= 0 && h.tiny <= 0 && tunnelAt(lv, p.t, h.x) < 5.5) s = 'Tunnel. <b>Get off the high roof</b>'; if (o?.road && p && h.y - h.h < o.road.ceil + 0.3 && bridgeAt(lv, p.t, h.x) < LOOM) s = 'Low bridge. <b>Get down</b>'; if (sunk(w)) teach('dive'); if (h.st === 'swim' && !taught.has('dive')) s = tch ? '<b>Pull down</b> to dive. Nobody can see you' : `<b>${pad ? 'Left stick down' : 'S'}</b> to dive. Nobody can see you`; if (p?.load) teach('load'); if (p && !p.load && o?.crane && !taught.has('load') && Math.abs(h.x - o.crane.lever.x) < 4 && h.y > -1) s = 'That lever <b>drops the load</b>'; }
  if (trial && noteT <= 0) { const q = POWERS[trial]; s = h.st === 'pin' || hintT > 14 || w.stats.used > 1 ? '' : `${q.name}: ${q.use === 'keep' ? q.does : q.how || '<b>tap</b> the button'}`; }
  if (h.gun && taught.has('walk') && h.st !== 'pin') s = '';
  if (h.gun && !taught.has('shoot')) s = tch ? '<b>Drag on the right</b> to fire' : pad ? '<b>Right stick</b> to aim, <b>right trigger</b> to fire' : '<b>Hold the mouse</b> to fire';
  if (h.gun && h.rounds <= 0 && h.st !== 'pin' && !w.guards.some((g) => g.knows)) s = 'Empty. <b>They don\u2019t know that</b>';
  if (bat && w.rep <= 0 && has(w, 'p.gun') && !h.gun && !taught.has('yield')) s = tch ? 'He\u2019s only got a bat. <b>Draw your pistol</b>' : `He\u2019s only got a bat. <b>${pad ? 'LB' : 'Q'}</b> to draw your pistol`;
  if (yi && !w.cops?.in) s = hers('<b>Tie him up</b>', w.guards.find((g) => g.st === 'yield'));
  const law = w.cops; if (law && law.eta > 0 && !law.here && !taught.has('called')) { s = `Somebody heard that. <b>Police ${lv.police?.air ? 'helicopter ' : ''}on the way</b>`; if (law.eta < T.police * tempo(w).wait - 5) teach('called'); } if (law && law.cuff > 0.05) s = 'You\u2019re being arrested. <b>Get away</b>';
  if (law && w.siege && law.eta > 0 && !law.here) { s = taught.has('rung') ? '' : 'The police are on their way. <b>Hold out</b>'; if (coming(w) < lv.siege!.waves.length - 1) teach('rung'); }
  if (escaped(w)) s = 'He\u2019s gone. <b>Leave</b>';
  if (g0 === 'bomb' && w.fuse && !w.done && w.fuse > fuse(w) - 4) s = 'They\u2019ve seen you. <b>The clock\u2019s running</b>';
  if (w.dying) s = noteT > 0 && noteKey === 'dying' ? note : ''; else if (w.cleared && !(noteT > 0 && noteKey === 'rescued')) s = law && (law.more > 0 || w.guards.some((g) => g.cop && g.rope)) ? 'More police. <b>By helicopter</b>' : settled(w) && hunted(w) ? '<b>Hit squad</b> still about' : settled(w) ? 'All clear' : `That\u2019s everyone. <b>Now the ${g0 === 'stop' ? (w.air ? 'gas valves' : 'control panels') : 'bombs'}</b>`;
  else if (w.done && !(noteT > 0 && noteKey === 'rescued')) s = w.air?.down ? 'Job done. <b>Get out</b>' : craft(lv) ? 'Job done. <b>Jump off</b>' : moving(lv) ? 'Job done. <b>Jump off the back</b>' : 'Job done. <b>Get out</b>';
  else if (th) s = w.cops?.in && w.guards.some((g) => g.cop && upright(g) && Math.hypot(g.x - th.x, g.y - th.y) < 11) ? 'He\u2019s seen the police. <b>Take him down</b>' : '<b>Take him down</b> or <b>get out of sight</b>';
  else if (ra) s = 'He\u2019s calling for help. <b>Stop him</b>';
  else if (taught.has('leap') && w.hostages.length && !taught.has('free') && w.hostages.some((q) => q.st === 'held' && Math.abs(q.y - h.y) < 0.6 && Math.abs(q.x - h.x) < 5)) s = '<b>Untie them</b>';
  if (sentT > 0) { sentT -= dt; if (!w.dying && w.hit) s = `<b>${whose(w.hit.by)} hit squad</b> is coming`; }
  if (w.hostages.some((q) => q.st === 'free')) teach('free');
  if (h.st === 'cling' && h.y > h.py) teach('slide'); if (h.st === 'cling' && !taught.has('slide') && hintT > 1) s = tch ? '<b>Pull down</b> to slide' : pad ? '<b>Left stick down</b> to slide' : '<b>S</b> to slide';
  if (offish) s = '<b>Off the edge.</b> You\u2019d be leaving'; if (brokeT > 0) s = ''; if (quiet) teach('sneak'); if (hint.innerHTML !== s) hint.innerHTML = s; hint.hidden = !s;
}

// ---------------------------------------------------------------- screens

/** Long names on small cards: take the letters down until they fit. */
function fit() { panel.querySelectorAll<HTMLElement>('.trio .n, .trio i').forEach((q) => { q.style.fontSize = ''; const root = q.matches('.root'), wide = () => (root ? Math.max(...[...q.children].map((c) => (c as HTMLElement).offsetWidth)) + 28 : q.scrollWidth); for (let s = parseFloat(getComputedStyle(q).fontSize); wide() > q.clientWidth && s > 11; ) q.style.fontSize = `${(s -= 1)}px`; }); }
window.addEventListener('resize', fit); void document.fonts?.ready.then(fit);
function show(html: string, shade: boolean, bind: Record<string, () => void> = {}) {
  panel.innerHTML = html; panel.className = 'on' + (shade ? ' shade' : ''); for (const [k, f] of Object.entries(bind)) panel.querySelector<HTMLElement>(`[data-k="${k}"]`)?.addEventListener('click', (e) => { e.stopPropagation(); snd.play('tap'); f(); }); fit();
}
const hide = () => { panel.className = ''; panel.innerHTML = ''; };
/** Somebody else having a go at it behind the menu. When he's dead, or done, or stuck, there's another. */
let fresh: Fresh | null = null, under: Understudy | null = null, lentLast: LookId | null = null; const calmly = matchMedia('(prefers-reduced-motion:reduce)').matches, stage = $('stage');
function raise() { use(venue()); w = newWorld(lv, bag(), [], [], 0, [], 1); scene.reset(w); scene.title = scene.demo = true; { const l = ALL_LOOKS.filter((q) => (q === 'rags' || prog.looks.includes(q)) && q !== lentLast); scene.lent = lentLast = l.length ? l[Math.floor(Math.random() * l.length)] : 'rags'; } scene.snap(w); acc = 0; under = new Understudy(); stage.style.opacity = ''; }
function begin(m: Mode, g = gear()) { under = null; scene.demo = false; scene.lent = null; stage.style.opacity = ''; noteT = sentT = 0; brokeT = 0; $('broke').hidden = true; snd.club = !!lv.music && m !== 'title' && !silenced(w); w = newWorld(lv, ...g); scene.reset(w); scene.snap(w); acc = 0; scale = 1; beat.clear(); tape.clear(); pend = { age: 0 }; autoT = 0; pounces = quiet = falls = 0; aimF = null; over = 0; mode = m; input.clear(); hide(); scene.title = m === 'title'; if (m === 'title') queueMicrotask(newer); }
function start() { if (realTune) { Object.assign(T, realTune); realTune = null; } booked = false; { const [k, u, c, r, n, h, q, t] = gear(); rec = new Recorder(lv.id, k, u, c, which.endsWith('+'), r, n, h, bent, q, t); } hintT = 0; eyes = new Scout(); begin('play'); }
/** There's a new version. Only asks from a menu, and not with a call half done: it's saved as your moves, and a new version might play them differently. */
function newer() {
  const q = $('fresh'); if (!fresh?.ready || !q.hidden || mode !== 'title' || !$('reel').hidden || (run.on && mem.get('live', { s: '' }).s)) return;
  q.hidden = false; $('fyes').onclick = () => location.reload(); $('fno').onclick = () => { snd.play('tap'); fresh?.later(); q.hidden = true; };
}
/** Look the whole building over first, with everyone going about their business. */
function enter() { if (!real && !tut.on) use(lv.id, false, tried(bent)); start(); mode = 'plan'; brief(); }
/** Practice. */
function job(id: string, tw: Twist[] = []) { real = false; tw = tried(tw); use(id, false, tw); if (lv.jail) wake(id, tw); else enter(); }
/** As hard as you've set it to for Practice. */
const tried = (tw: Twist[]): Twist[] => { const e = easeOf(night.diff); return [...(e ? [e] : []), ...tw.filter((t) => !isEase(t))]; };

// ---------------------------------------------------------------- the week

/** Answer a call for real. */
function answer(id: string) { real = true; use(id, false, twists(run)); enter(); }
/** You come round. No looking the place over first: you've never seen it before. */
function wake(id: string, tw: Twist[] = []) { use(id, false, tw); start(); if (!w.trap) knots(); }
/** What to do about the ropes. */
function knots() { hintT = 0; note = input.last === 'touch' ? '<b>Left thumb</b> to work the ropes loose' : '<b>Move</b> to work the ropes loose'; const k = slotted(w.hero.kit).find((q) => SLIPS[q] && SLIPS[q] !== 'help'); const no = slotted(w.hero.kit).find((q) => SLIPS[q]); if (k) note += `, or use <b>${POWERS[k].name}</b>`; else if (no) note += `. <b>${POWERS[no].name}</b> still works`; noteKey = 'ropes'; noteT = 9; }
/** Half-way through a call, saved as every move you've made so far. Closing the game mid-leap puts you back mid-leap. */
const saveLive = () => { if (real && !booked && (mode === 'play' || mode === 'plan' || mode === 'paused' || mode === 'dead' || mode === 'won')) mem.set('live', { s: rec.save() }); }, dropLive = () => mem.set('live', { s: '' });
/** So the next one isn't the same again. */
function spots(ids: string[]) { const l = (prog.sights ??= []), n = ids.map(looksLike).filter((q) => !l.includes(q)); if (n.length) { prog.sights = [...l, ...n].slice(-60); keepProg(); } return ids; }
const another = (sort: Parameters<typeof newPlace>[0], step = Math.floor(Math.random() * 6)) => spots([newPlace(sort, step, Math.random, prog.sights ?? [])])[0];
function rejoin(s: string) {
  const d = load(s); real = true; use(d.lv, d.again, d.twist); begin('paused', [d.kit, d.ups, d.city, d.rep, d.titles, d.wounds, d.woes, d.heard]); booked = false; rec = Recorder.from(s); snd.off = true; eyes = new Scout(); let n = 0;
  for (const c of d.cmds) { step(w, c); eyes.see(w, n++); handle(); if (w.over) break; } snd.off = false; beat.clear(); noteT = 0; scene.reset(w); scene.snap(w); if (w.over) mode = 'play'; else pause();
}
const killsBy = (k: PowerId, ups: string[]) => { const l = lethalOf(k, ups); return l ? `<u class="lethal">${l}</u>` : ''; };
const uses = (n: number) => (n === 1 ? 'One use' : `${['', '', 'Two', 'Three', 'Four'][n]} uses`);
/** One choice: a new power, or something one you have can grow into. */
/** After a funeral, it isn't the same Sidekick. */
const called = (k: PowerId) => (k === 'side' && run.lostPal ? 'New Sidekick' : POWERS[k].name);
/** There'd be an upgrade to be had with something you've already got. Only that there would: you've still to be offered it. */
const bond = (k: PowerId) => { const l = [...new Set(pairsWith(k, run.kit, run.ups).map((u) => partner(u, k)))].map((q) => `<span>${ICONS[q]}${called(q)}</span>`); return l.length ? `<strong class="fit">Possible upgrade${l.length > 1 ? 's' : ''} with ${l.length > 1 ? `${l.slice(0, -1).join(', ')} and ` : ''}${l[l.length - 1]}</strong>` : ''; };
/** And which of yours it would be. */
const fits = () => new Set(run.offer.flatMap((k) => (k in POWERS ? pairsWith(k as PowerId, run.kit, run.ups).map((u) => partner(u, k as PowerId)) : UPS[k]?.and ? [UPS[k].p!, UPS[k].and!] : [])));
function card(k: string): string {
  if (isBoon(k)) return `<button data-k="${k}" class="boon"><i>One-off</i><span class="n">${BOON_ICONS[k]}${BOONS[k].name}</span><span>${BOONS[k].does}</span><em>${BOONS[k].tag}</em></button>`;
  if (k in POWERS) { const p = POWERS[k as PowerId], again = k === 'side' && run.lostPal; return `<button data-k="${k}" class="o ${p.from}${wild(run, k) ? ' wild' : ''}">${SIGILS[p.from]}${wild(run, k) ? '<i>Wildcard</i>' : run.kit.length ? '<i>New power</i>' : teacher(k) ? `<i>Learned from ${FOES[teacher(k)!].what}</i>` : mileOf(k) ? '<i>Earned</i>' : ''}<span class="n">${ICONS[k as PowerId]}${called(k as PowerId)}</span><span>${p.does}</span>${again ? '<em>Doesn\u2019t ask what happened to the last one.</em>' : ''}${AMMO[k as PowerId] || trained(k as PowerId) || p.catch ? `<em>${[AMMO[k as PowerId] ? uses(AMMO[k as PowerId]!) : trained(k as PowerId) ? `${uses(FOCUS.start)}${costs(k as PowerId) > 1 ? ', and this takes both' : ''}. An unseen takedown wins one back` : '', p.catch].filter(Boolean).join('. ')}</em>` : ''}${killsBy(k as PowerId, [])}${bond(k as PowerId)}</button>`; }
  const u = UPS[k], o = fromOf(k), tag = u.p ? `<i class="root"><span>${ICONS[u.p]}${POWERS[u.p].name}</span>${u.and ? `<span>${ICONS[u.and]}${POWERS[u.and].name}</span>` : ''}</i>` : '<i>Skill</i>', after = u.lethal ? `<u class="lethal">${u.lethal}</u>` : k === 'laser.melt' || k === 'ice.hold' ? '<u>Non-lethal</u>' : '';
  return `<button data-k="${k}" class="${o ? `o ${o}` : ''}${u.and ? ' both' : ''}">${o ? SIGILS[o] : ''}${tag}<span class="n">${u.p ? '<s>+</s>' : ''}${u.name}</span><span>${u.does}</span>${u.not ? `<em>Rules out ${UPS[u.not].name}</em>` : ''}${after}</button>`;
}
/** What you've become so far: each power and what it has grown. */
const mine = (lit?: Set<PowerId>) => (run.kit.length || run.luck ? `<div class="mine">${run.kit.map((k) => `<span${lit?.has(k) ? ' class="fits"' : ''}>${ICONS[k]}<b>${called(k)}</b>${wild(run, k) ? '<em>Wildcard</em>' : ''}${run.ups.filter((u) => UPS[u].p === k).map((u) => `+ ${UPS[u].name}`).join(' ')}</span>`).join('')}${run.ups.filter((u) => !UPS[u].p).map((u) => `<span><b>${UPS[u].name}</b></span>`).join('')}${run.luck ? `<span>${BOON_ICONS.luck}<b>${BOONS.luck.name}</b></span>` : ''}</div>` : '');
const TINT: Record<string, string> = { arch: '#a9745c', loft: '#b98c5e', lobby: '#c98a48', store: '#8b8069', bay: '#8f9b88', office: '#d2a868', gallery: '#dcc197', bed: '#b06a80', pent: '#d18a52', marble: '#d8ccb4', great: '#5a8793', steel: '#8292a8', kitchen: '#d6c594', tile: '#8fbcbe', cold: '#7fa3bf', server: '#3d6aa8', panel: '#96603e', dining: '#a8404e', library: '#4f8064', cave: '#7a6458', nursery: '#c9a7c4', sand: '#d9b778', club: '#a03fa8', ward: '#b4d8ce', raw: '#7c86a0', deck: '#5a76ac', yard: '#5a76ac', midway: '#8a6cc0', wagon: '#5a76ac', coach: '#a8674f', brick: '#b0604a', gym: '#7a8cb0', diner: '#e8a88e', jungle: '#4f9a6a', deep: '#3f7fb8', jazz: '#8a4a5e', casino: '#b83a46', rave: '#4a6a72', retro: '#9a4fb0', white: '#dfe3ea', chapel: '#9a94bc', container: '#5c9482', tent: '#c8505c' };
/** A little cutaway of the building, for its card: what's lit, and where the hostages are. */
function sketch(l: Level): string {
  const B = l.building, m = l.out?.mech, a = l.out?.blimp, x0 = Math.min(B.x0 - 3.4, ...(a?.skins ?? []).map((s) => s.x0 - 1)), y0 = B.y0 - 2, w = Math.max(B.x1 + 3.4, ...(a?.skins ?? []).map((s) => s.x1 + 1)) - x0, h = (m ? m.street : a ? 1.6 : l.deep) - y0 + 0.4, q = (a: number, b: number, c: number, d: number, f: string) => `<rect x="${a.toFixed(1)}" y="${b.toFixed(1)}" width="${(c - a).toFixed(1)}" height="${(d - b).toFixed(1)}" fill="${f}"/>`;
  return `<svg class="cut" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" aria-hidden="true">${a ? (a.body === 'long' ? q(Math.min(...a.skins.map((s) => s.cx)), a.skins[0].cy - a.skins[0].b, Math.max(...a.skins.map((s) => s.cx)), a.skins[0].cy + a.skins[0].b, '#33457c') : '') + a.skins.map((s) => `<ellipse cx="${s.cx.toFixed(1)}" cy="${s.cy.toFixed(1)}" rx="${s.a.toFixed(1)}" ry="${s.b.toFixed(1)}" fill="#33457c"/>`).join('') : ''}${m ? m.legs.map((x, i) => { const u = (i % 2 ? 1 : -1) * m.f, bend = m.body === 'house' ? -m.f : m.body === 'titan' ? m.f : x < B.x1 / 2 ? -1 : 1; return `<path d="M${x} 0L${(x + bend * 1.6 + u * 0.6).toFixed(1)} ${(m.street * 0.5).toFixed(1)}L${(x + u * 1.6).toFixed(1)} ${m.street}" fill="none" stroke="${i % 2 ? '#3c5190' : '#5d76b8'}" stroke-width="1.1" stroke-linejoin="round"/>`; }).join('') : ''}${l.rooms.map((o) => q(o.x0, o.y0, o.x1, o.y1, o.on ? TINT[o.style] : '#1c2648')).join('')}${l.solids.filter((s) => s.k === 'slab' || s.k === 'hut').map((s) => q(s.x0, s.y0, s.x1, s.y1, '#5d76b8')).join('')}${l.solids.filter((s) => s.k === 'hull' || s.k === 'engine').map((s) => q(s.x0, s.y0, s.x1, s.y1, s.k === 'hull' && !m ? '#9c3f48' : '#5d76b8')).join('')}${l.out?.crane ? q(l.out.crane.x - 1.2, l.out.crane.y - 1.3, l.out.crane.x + 1.2, l.out.crane.y, '#ffc24a') : ''}${l.out?.wheel ? `<circle cx="${l.out.wheel.x}" cy="${l.out.wheel.y}" r="${l.out.wheel.r}" fill="none" stroke="#ffd34d" stroke-width=".5"/>` : ''}${l.hostages.map((o) => `<circle cx="${o.x}" cy="${o.y - 0.9}" r=".8" fill="#2ff3d0" stroke="#070b18" stroke-width=".3"/>`).join('')}${(l.items ?? []).concat(l.goal?.boss === undefined ? [] : l.guards.filter((g, i) => g.fake || i === l.goal!.boss || i === l.goal!.two)).map((o) => `<path transform="translate(${o.x} ${o.y - 1.1})" d="M0-1.300L1.100 0 0 1.300-1.100 0z" fill="#ffd34d" stroke="#070b18" stroke-width=".3"/>`).join('')}</svg>`;
}
/** Start the week, or pick it up where you left off. */
function tonight() {
  real = true; const live = mem.get('live', { s: '' }).s; if (live) { if (run.on) return rejoin(live); dropLive(); } if (!run.on) { run = newRun(); reel = blank(VERSION); mem.set('reel', reel); run.on = true; run.foe = prog.foe = prog.grudge ? 'lord' : boss(prog.beat, prog.foe, Math.random); prog.grudge = false; run.knows = learned(prog); keepProg(); saveRun(); } if (run.cell) return wake(run.cell.id, rack(run)); begin('title');
  if (!run.origin) return run.diff ? pickOrigin() : howMuch(); if (fogged()) run.offer = []; else if (!run.kit.length && !run.offer.length) run.offer = firsts(run.origin, Math.random, run.knows, run.knows.filter((k) => !prog.tried.includes(k)), woes());
  if (run.names.won.length) return earned(); const mud = run.names.news.find(([t, on]) => on && TITLES[t].bad); if (mud) return branded(mud[0]); { const now = together(carried(run.names)); run.both = (run.both ?? []).filter((c) => now.includes(c)); const c = now.find((q) => !run.both!.includes(q)); if (c) return merged(c); } if (finished(run)) return ending(false); if (fogged() && run.woke !== run.done.length) return woke(); if (band(run.rep) !== run.told || (run.seen && band(run.rep) === 0 && !run.mixed)) return known(); if (run.offer.length) return pickOne();
  run.hit ??= standby(Math.random);
  const ids = spots(scout(run, Math.random, prog.sights)), n = run.done.length, last = n >= CALLS - 1, shut = run.names.bad.includes('quitter') && !last ? 1 : -1, tw = band(run.rep) > 0 ? 'bait' : band(run.rep) < 0 ? 'hunt' : undefined; saveRun();
  const card = (id: string, i: number) => { const l = site(run, id), q = run.asks[i], no = skipOf(levelOf(id), run.cost).line; return `<button data-k="${id}" ${i === shut ? 'disabled' : ''}>${sketch(l)}<b>${l.name}</b><strong>${goalLine(l)}</strong><span>${last ? l.call : l.brief}${!last && l.goal?.secs ? ` ${l.goal.secs} seconds.` : ''}</span>${i === shut ? '<em class="ask">Won\u2019t have a Quitter</em>' : q ? `<em class="ask"><i>Optional</i>${ASKS[q].says} <i>${ASKS[q].rep > 0 ? 'More Loved' : 'More Feared'}</i></em>` : ''}${no ? `<u>If you don\u2019t: ${no[0].toLowerCase() + no.slice(1)}</u>` : ''}</button>`; }, r = FOES[run.foe].news[Math.min(n, 6)];
  show(`<div class="offer week"><div class="top"><h2>${DAYS[n]}</h2>${run.hurt ? `<small class="of bleed">Wounded</small>${last || run.names.bad.includes('last') ? '' : `<button class="b q rest" data-k="rest">Rest today<small>${run.names.quits ? 'Last Chance' : 'You\u2019ll be a Quitter'}</small></button>`}` : `<small class="of">${n + 1} of ${CALLS}</small>`}<button class="who" data-k="who" aria-label="Your reputation: ${standing(run.rep, run.seen).name}">${scale5(run.rep, run.rep, false)}<b>${standing(run.rep, run.seen).name}</b>${tags()}</button><button class="b q" data-k="back">Menu</button></div><div class="line">${mine()}${run.city.length ? `<div class="mine foe">${run.city.map((k) => `<span><b>${CITY[k].name}</b></span>`).join('')}</div>` : ''}${ails()}</div><div class="jobs town${last ? ' last' : ''}">${card(ids[0], 0)}${map(run)}${ids[1] ? card(ids[1], 1) : ''}</div><div class="foot"><p>${tw && n >= 4 ? `<b>${last && tw === 'bait' ? 'They\u2019ve taken two hostages, just for you' : last ? 'They\u2019ve hired every shotgun in town, just for you' : READY[tw]}</b>` : `<b>${r[0]}</b> ${r[1]}${/[.?!]$/.test(r[1]) ? '' : '.'}`}</p></div></div>`, true, { back: title, rest, who: () => known(true), ...Object.fromEntries(ids.filter((_, i) => i !== shut).map((id) => [id, () => answer(id)])) });
}
/** There's room for one name on the call sheet, so the rest are a number. Tap for the lot. */
/** Everything they call you: what two names have become stands in for the two. */
const names = (l: TitleId[]) => { const c = together(l), used = c.flatMap((q) => COMBOS[q].of); return [...c.map((q) => COMBOS[q]), ...l.filter((t) => !used.includes(t)).sort((a, b) => +!!TITLES[b].bad - +!!TITLES[a].bad).map((t) => TITLES[t])]; };
const tags = () => { const l = names(carried(run.names)), t = l[0]; return t ? `<em class="${t.bad ? 'bad' : ''}">${t.name}</em>${l.length > 1 ? `<em>+${l.length - 1}</em>` : ''}` : ''; };
/** The scale itself, with you on it. */
const scale5 = (rep: number, from = rep, ends = true) => `<span class="scale">${ends ? '<small>Feared</small>' : ''}<i><s style="left:${50 + Math.min(rep, from) / 2}%;width:${Math.abs(rep - from) / 2}%"></s><u style="left:${50 + rep / 2}%"></u></i>${ends ? '<small>Loved</small>' : ''}</span>`;
/** How hard it is, if it isn't Normal, and what's wrong with you, small. */
const level = () => (run.diff && run.diff !== 'normal' ? howHard(run.diff, woes().length) : ''), ails = () => (level() || woes().length ? `<div class="mine ails">${level() ? `<span class="as"><b>${level()}</b></span>` : ''}${woes().map((k) => `<span role="img" aria-label="${WOES[k].name}">${WOE_ICONS[k]}</span>`).join('')}</div>` : '');
/** What the city thinks of you, and what that does. Shown whenever it changes its mind. */
function known(asked = false) {
  const k = band(run.rep), B = standing(run.rep, run.seen), list = [...B.good.map((q) => `<li class="good">${q}</li>`), ...B.bad.map((q) => `<li class="bad">${q}</li>`), `<li class="law">${B.police}</li>`].join('');
  show(`<div class="card known" style="max-width:600px"><div class="head"><div><p>${asked ? 'The city calls you' : 'You are now'}</p><h2>${B.name}</h2></div><button class="b" data-k="known">Carry on</button></div>${scale5(run.rep)}<p>${B.line}</p>${list ? `<ul>${list}</ul>` : ''}${asked && (level() || woes().length) ? `<div class="city">${level() ? `<span><b>${level()}.</b> ${CHOICE[run.diff === 'easy' ? 'easy' : 'hard'].does.join('. ')}.</span>` : ''}${woes().map((k) => `<span><b>${WOES[k].name}.</b> ${WOES[k].does}</span>`).join('')}</div>` : ''}${asked && run.city.length ? `<div class="city">${run.city.map((k) => `<span><b>${CITY[k].name}.</b> ${CITY[k].does}</span>`).join('')}</div>` : ''}${asked ? `<div class="called">${together(carried(run.names)).map((c) => `<div><h3>${COMBOS[c].name}</h3><ul><li class="good">${COMBOS[c].does}</li></ul><p class="ends">${both(c)}</p></div>`).join('')}${carried(run.names).map((t) => `<div><h3>${TITLES[t].name}</h3>${effects(t)}<p class="ends">${TITLES[t].ends}.</p></div>`).join('')}</div>` : ''}</div>`, true, { known: () => { run.told = k; if (!k && run.seen) run.mixed = true; saveRun(); tonight(); } });
}
const effects = (t: TitleId) => `<ul>${TITLES[t].good.map((q) => `<li class="good">${q}</li>`).join('')}${TITLES[t].cost.map((q) => `<li class="bad">${q}</li>`).join('')}</ul>`;
/** A few good calls in a row and they start calling you something. */
function earned() {
  const t = run.names.won[0], d = TITLES[t]; snd.play('title'); buzzNow(200);
  show(`<div class="earned"><p class="call">The papers have a name for you</p><h2>${d.name}</h2><p class="say">\u201c${d.news[0]}\u201d</p>${effects(t)}${adds(t)}<p class="ends">${d.ends}.</p><div class="row"><button class="b" data-k="yes">Live up to it</button><button class="b q" data-k="no">Ignore them</button></div></div>`, true, Object.fromEntries([['yes', true], ['no', false]].map(([k, y]) => [k, () => { run.names = wear(run.names, y as boolean); saveRun(); tonight(); }])));
}
/** The two names it's made of. */
const both = (c: ComboId, l = carried(run.names)) => COMBOS[c].of.filter((t) => l.includes(t)).map((t) => TITLES[t].name).join(' + ');
/** What taking this one would make, with what you've got. */
const adds = (t: TitleId) => { const l = carried(run.names), c = together([...l, t]).find((q) => !joined(l, q)); return c ? `<p class="makes">With ${COMBOS[c].of.filter((q) => l.includes(q)).map((q) => TITLES[q].name)[0]}: <b>${COMBOS[c].name}</b></p>` : ''; };
/** Two names have turned into one. */
function merged(c: ComboId) {
  const d = COMBOS[c]; snd.play(d.bad ? 'broke' : 'title'); buzzNow(200);
  show(`<div class="earned merged${d.bad ? ' bad' : ''}"><p class="call">${both(c)}</p><h2>${d.name}</h2><p class="say">${d.line}</p><ul><li class="good">${d.does}</li></ul><p class="ends">Until you lose either name.</p><div class="row"><button class="b" data-k="ok">${d.bad ? 'Excellent' : 'Suits you'}</button></div></div>`, true, { ok: () => { run.both = [...(run.both ?? []), c]; saveRun(); tonight(); } });
}
/** And some names you don't get a say in. */
function branded(t: TitleId) {
  const d = TITLES[t]; snd.play('broke'); buzzNow(200);
  show(`<div class="earned bad"><p class="call">They\u2019re calling you</p><h2>${d.name}</h2><p class="say">${d.line}</p>${effects(t)}<p class="ends">${d.ends}.</p><div class="row"><button class="b" data-k="ok">Fine</button></div></div>`, true, { ok: () => { run.names = { ...run.names, news: run.names.news.filter(([q]) => q !== t) }; saveRun(); tonight(); } });
}
const buzzNow = (ms: number) => { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };
/** How hard would you like it? */
let asking: WoeId[] = [];
const DONE = '<i aria-label="Done"></i>', through = (d: Diff) => prog.diffs?.includes(d) || (d === 'normal' && prog.beat.length > 0), begun = (d: Diff, l: WoeId[]) => { run.diff = d; run.woes = l; saveRun(); tonight(); };
function howMuch() {
  show(`<div class="offer"><div class="top"><h2>Difficulty</h2><button class="b q" data-k="back">Menu</button></div><div class="trio four hard">${DIFFS.map((d) => `<button data-k="${d}" class="${d}"><span class="n">${CHOICE[d].name}${through(d) ? DONE : ''}</span>${CHOICE[d].does.map((q) => `<span>${q}</span>`).join('')}</button>`).join('')}</div></div>`, true, { back: title, easy: () => begun('easy', []), normal: () => begun('normal', []), hard: () => begun('hard', []), custom: () => trouble() });
}
/** Hard, and what else? Every one of them makes it sound worse. */
function trouble(pop = false) {
  const l = asking, n = l.length, on = (k: WoeId) => l.includes(k), q = n / ALL_WOES.length, mix = [244, 236, 216].map((v, i) => Math.round(v + ([255, 74, 92][i] - v) * q)).join(); show(`<div class="offer worse" style="--q:${q.toFixed(2)}"><div class="top"><h2${pop ? ' class="pop"' : ''} style="color:rgb(${mix})">${howHard('custom', n)}</h2><em>${n ? `${n} of ${ALL_WOES.length}` : 'Pick at least one'}</em><button class="b" data-k="go" ${n ? '' : 'disabled'}>Carry on</button><button class="b q" data-k="back">Back</button></div><div class="grid nine">${ALL_WOES.map((k) => `<button data-k="${k}" class="${on(k) ? 'on' : ''}">${WOE_ICONS[k]}<span><b>${WOES[k].name}${prog.woes?.includes(k) ? DONE : ''}</b>${WOES[k].does}</span></button>`).join('')}</div></div>`, true, { back: howMuch, go: () => { if (asking.length) begun('custom', asking.slice()); }, ...Object.fromEntries(ALL_WOES.map((k) => [k, () => { asking = on(k) ? l.filter((o) => o !== k) : [...l, k]; trouble(true); }])) });
}
/** Amnesia: whatever you've got today. */
const FOG = ['You don\u2019t remember where you got this', 'This isn\u2019t what you had yesterday', 'It was in your other coat', 'You\u2019ve written it on your arm', 'There\u2019s a note on the fridge', 'Your neighbour says you\u2019ve always done this', 'You found the receipt'];
function woke() {
  const k = forget(run, Math.random), p = POWERS[k]; if (!prog.tried.includes(k)) { prog.tried.push(k); keepProg(); } saveRun(); snd.play('title');
  show(`<div class="earned lesson fog"><p class="call">${FOG[run.done.length % FOG.length]}</p><h2>${called(k)}</h2><div class="prizes"><div class="big"><i class="t ${p.from}">${ICONS[k]}</i><span>${p.does}</span></div>${run.ups.length ? `<div class="grown">${run.ups.map((u) => `<p><b>${UPS[u].name}</b>${UPS[u].does}</p>`).join('')}</div>` : ''}</div><div class="row"><button class="b" data-k="ok">Carry on</button></div></div>`, true, { ok: tonight });
}
/** Who are you, then? */
function pickOrigin() {
  if (prog.four.length !== 4 || !prog.four.every((o) => open(prog, o))) { prog.four = choices(prog, Math.random); keepProg(); }
  show(`<div class="offer"><div class="top"><h2>Where did it come from?</h2><button class="b q" data-k="back">Back</button></div><div class="trio four">${prog.four.map((o) => `<button data-k="${o}" class="o ${o}">${SIGILS[o]}<span class="n">${ORIGINS[o].name}</span><span>${ORIGINS[o].line}</span><span class="ic">${o === 'any' ? SETS.map((q) => `<i class="t ${q}">${SIGILS[q]}</i>`).join('') : ALL_POWERS.filter((k) => POWERS[k].from === o).map((k) => (learned(prog).includes(k) || !secret(k) ? ICONS[k] : ICONS[k].replace('<svg', '<svg class="no"'))).join('')}</span><em>${ORIGINS[o].limit}</em></button>`).join('')}</div></div>`, true, { back: () => { const was = run.diff; asking = woes(); run.diff = undefined; run.woes = []; saveRun(); if (was === 'custom') trouble(); else howMuch(); }, ...Object.fromEntries(prog.four.map((o) => [o, () => { run.origin = o; if (!prog.used.includes(o)) prog.used.push(o); prog.four = []; keepProg(); run.offer = fogged() ? [] : firsts(o, Math.random, run.knows, undefined, woes()); saveRun(); tonight(); }])) });
}
function pickOne() {
  const a = !run.kit.length; show(`<div class="offer"><div class="top"><h2>${a ? 'Choose a power' : 'Choose a reward'}</h2><button class="b q" data-k="back">Menu</button></div>${mine(fits())}<div class="trio">${run.offer.map(card).join('')}${run.offer.map((k, i) => (k in POWERS ? `<button class="try" data-k="try-${k}" style="grid-column:${i + 1}">Test it</button>` : '')).join('')}</div></div>`, true, { back: title, ...Object.fromEntries(run.offer.filter((k) => k in POWERS).map((k) => [`try-${k}`, () => tryOut(k as PowerId)])), ...Object.fromEntries(run.offer.map((k) => [k, () => { if (k in POWERS && !prog.tried.includes(k as PowerId)) { prog.tried.push(k as PowerId); keepProg(); } take(run, k); saveRun(); tonight(); }])) });
}
/** They did most of it, so they get most of the thanks. */
let judged: [string, number][] = [];
const hogged = (t: ReturnType<typeof tally>) => !t.left && t.police + t.arrests >= t.men / 2;
/** Put a finished call in the books, once: the reward, and what the city makes of it. */
function book(t: ReturnType<typeof tally>, a: string, b: string) {
  if (booked) return; booked = true; dropLive(); develop(); const at = run.next.indexOf(t.id), other = at < 0 ? [] : run.next.filter((c) => c !== t.id), word = kept(run.asks[at], t); judged = verdict(t); if (word) { const q = ASKS[run.asks[at] as keyof typeof ASKS]; judged.push([q.line, q.rep]); }
  run.done.push({ bill: t.bill, id: t.id, a, b, dead: t.dead, saved: t.saved, lost: t.lost, left: t.left && t.bag !== 'gone', at: Math.max(0, at), ...(t.goal === 'lord' ? { boss: t.boss } : {}), miss: missed(other) }); judged.push(...skip(run, other)); wasRep = run.rep; run.rep = moved(run.rep, judged); run.seen ||= band(run.rep) !== 0 || run.done.length >= 3; run.hurt = w.hero.wounds > 0 && band(run.rep) !== 2; run.names = judge(run.names, t, band(run.rep) === -2); if (w.pal?.st === 'dead') bury(run);
  if (run.done.length < CALLS) { adapt(run, { glass: t.windows, dark: (t.spotted ? 0 : 1) + (w.lights.some((l, i) => lv.rooms[i].on && !l) ? 1 : 0), dead: t.dead, hard: Math.max(t.brawl, t.rammed) }); run.offer = t.left || fogged() ? [] : rewards(run, Math.random, word).slice(0, hogged(t) ? -1 : undefined); run.next = []; } saveRun();
}
/** The papers' version of whatever you didn't go to. */
const missed = (ids: string[]) => { const used = run.done.flatMap((d) => (d.miss ?? []).flat()); return ids.map((c, i): [string, string, string] => { const l = levelOf(c), q = skipOf(l, run.cost); return [...meanwhile(l, used, run.done.length * 3 + i), q.t ? q.line : '']; }); };
const across = (d: Run['done'][0], ids = d.miss ?? []) => ids.map(([a, b, c], i) => `<div class="also away"><i>${i ? '' : 'Meanwhile, across town'}</i><b>${a}</b> ${b}.${c ? ` <em>${c}.</em>` : ''}</div>`).join('');
/** Stay in, get stitched up, and let both of them happen. */
function rest() {
  const ids = run.next.slice(), [a, b] = rested(run), was = run.rep; run.done.push({ id: 'rest', a, b, dead: 0, saved: 0, lost: 0, left: false, rest: true, miss: missed(ids) }); judged = skip(run, ids); run.rep = moved(run.rep, judged); run.seen ||= band(run.rep) !== 0 || run.done.length >= 3; run.hurt = false; run.next = []; run.offer = []; run.news = ''; run.names = desert({ ...run.names, news: [] }); if (band(run.rep) === -2) run.names = shun(run.names); saveRun();
  show(`<div class="paper"><div class="mast"><b>The Morning Ledger</b><span>${DAYS[run.done.length - 1]}, late edition</span></div><h2>${a}</h2><p>${b}</p>${across(run.done[run.done.length - 1])}<div class="judged"><b>${standing(run.rep, run.seen).name}</b>${scale5(run.rep, was, false)}<span>${judged.map(([q, v]) => `${q} <b>\u2212${Math.abs(v)}</b>`).join(', ')}</span></div>${stripped()}<div class="row"><button class="b" data-k="next">${DAYS[run.done.length]}</button></div></div>`, true, { next });
}
/** Titles you've just lost, as the paper has it. */
const stripped = () => { const l = run.names.news.filter(([, on]) => !on).map(([q]) => q); const [a, b] = run.names.news.some(([t, on]) => on && (t === 'quitter' || t === 'last')) ? ['Hero hands back his titles', 'Some had barely been worn'] : TITLES[l[0] ?? 'swift'].lost; return l.length ? `<div class="also"><b>${a}</b> ${b} ${l.map((q) => `<s>${TITLES[q].name}</s>`).join(' ')}</div>` : ''; };
const next = () => { run.names = { ...run.names, news: run.names.news.filter(([t, on]) => on && TITLES[t].bad) }; saveRun(); tonight(); };
/** The last page: who you were, going by the whole week. */
let last: { run: Run; dead: boolean; page: [string, string]; won: Won } | null = null;
function why(): Cause { return w.trap?.got ? 'trap' : w.tail?.did ? 'tail' : w.place?.by ? w.place.by : w.boom ? (w.place?.crash ? 'crash' : 'bomb') : w.cops?.shot ? 'police' : w.hit?.shot ? 'squad' : w.hero.wounds < 2 ? 'fall' : w.lv.goal?.v ? 'foe' : 'shot'; }
let shown0 = 0, bonus: MileId[] = [];
const did = (how: string) => how.replace(/^(\w+)/, (v) => ({ Win: 'You won', Beat: 'You beat', Finish: 'You finished', Put: 'You put', Send: 'You sent', Get: 'You got', Take: 'You took', Feed: 'You fed', Drop: 'You dropped' })[v] ?? v);
/** On from the paper, by way of anything you've just earned. */
const onward = () => { if (shown0 < bonus.length) return prize(bonus, onward); bonus = []; shown0 = 0; next(); };
/** Everything you've just unlocked, one page each: what you did, what you can wear, and what might turn up from next week. */
function prize(l: MileId[], then: () => void) {
  const m = l[shown0++], q = MILES[m], k = q.power, p = k && POWERS[k], v = k && teacher(k); snd.play('title'); buzzNow(200);
  show(`<div class="earned lesson"><p class="call">${v ? `You worked out how ${FOES[v].what} did it` : did(q.how)}${l.length > 1 ? ` <u>${shown0} of ${l.length}</u>` : ''}</p><h2>${q.name}</h2><div class="prizes"><div>${figure(q.look as LookId)}<b>${LOOKS[q.look as LookId].name}</b><span>New costume</span></div>${p ? `<div class="big"><i class="t ${p.from}">${ICONS[k]}</i><b>${p.name}</b><span>${p.does}</span></div>` : ''}</div><div class="row"><button class="b" data-k="ok">${shown0 < l.length ? 'Next' : 'Carry on'}</button></div></div>`, true, { ok: then });
}
function ending(dead: boolean) {
  if (last?.run !== run || last.dead !== dead) { const page = dead ? obituary(run, died.why, prog.obits) : sunday(run), [p, won] = unlock(prog, run, !dead); if (dead) p.obits = [...p.obits, page[0]].slice(-8); prog = p; keepProg(); shown0 = 0; last = { run, dead, page, won }; }
  const gifts = [...last.won.miles].sort((x, y) => +!!teacher(MILES[y].power ?? '') - +!!teacher(MILES[x].power ?? '')); if (shown0 < gifts.length) return prize(gifts, () => ending(dead)); const { page: [a, b], won } = last, [n, line] = renown(run), s = (f: (d: Run['done'][0]) => number) => run.done.reduce((q, d) => q + f(d), 0); real = true;
  const html = `<div class="paper"><div class="mast"><b>The Morning Ledger</b><span>${dead ? 'Obituaries' : 'Monday edition'}</span></div><h2${a.length > 36 ? ' class="long"' : ''}>${a}</h2><p>${b}${/[.?!\u201d]$/.test(b) ? '' : '.'}${dead ? ` ${survivedBy(run)}` : ''}</p><div class="also"><b>${n}</b> ${line}</div>${won.origins.length ? `<div class="won">${won.origins.map((o) => `<span>New origin <b>${ORIGINS[o as keyof typeof ORIGINS].name}</b></span>`).join('')}</div>` : ''}<div class="facts"><span><b>${run.done.filter((d) => !d.rest).length}</b> of ${CALLS} calls answered</span><span><b>${s((d) => d.saved)}</b> people saved</span><span><b>${s((d) => d.lost)}</b> lost</span><span><b>${s((d) => d.dead)}</b> killed</span>${s((d) => d.bill ?? 0) ? `<span><b>${pounds(s((d) => d.bill ?? 0))}</b> of damage</span>` : ''}<span><b>${standing(run.rep, run.seen).name}</b></span>${names(carried(run.names)).map((t) => `<span><b>${t.name}</b></span>`).join('')}${run.diff ? `<span>on <b>${howHard(run.diff, woes().length)}</b></span>` : ''}${woes().length ? `<span>with ${woes().map((k) => `<b>${WOES[k].name}</b>`).join(', ').replace(/, ([^,]*)$/, ' and $1')}</span>` : ''}</div>${run.done.length ? `<ol class="clips">${run.done.map((d) => `<li>${d.a}</li>`).join('')}</ol>` : ''}<div class="row">${pick(reel).length ? '<button class="b" data-k="reel">Highlights</button>' : ''}<button class="b${pick(reel).length ? ' q' : ''}" data-k="again">New week</button>${dead ? '<button class="b q" data-k="film">Watch it back</button>' : ''}<button class="b q" data-k="out">Main menu</button></div></div>`;
  run.on = false; saveRun(); show(html, true, { reel: () => premiere(() => ending(dead)), again: tonight, out: title, film: () => play(lastRec, 'dead') });
}
/** The ones that mean anything in one call. */
const LAB = ALL_WOES.filter((k) => k !== 'amnesia' && k !== 'monday'), LEVELLED = ['easy', 'normal', 'hard'] as const;
/** Practice: any powers you like, grown any way you like. */
/** Unknown and Divisive are the same distance from loved, but he'll talk to you differently. */ const REPS = [-2, -1, 0, 0.5, 1, 2];
function powers(back: () => void) {
  const mates = (k: PowerId) => { const l = night.kit.includes(k) ? [] : pairsWith(k, night.kit).map((u) => partner(u, k)); return l.length ? `<i class="fits" aria-label="Goes with ${l.map((q) => POWERS[q].name).join(' and ')}">+${l.map((q) => ICONS[q]).join('')}</i>` : ''; };
  const n = slotted(night.kit).length, rows = Object.keys(UPS).sort((a, b) => +!!UPS[b].and - +!!UPS[a].and).filter((u) => !UPS[u].p || (night.kit.includes(UPS[u].p!) && (!UPS[u].and || night.kit.includes(UPS[u].and!))));
  const again = (f: () => void) => () => { const y = panel.querySelector('.card')!.scrollTop; f(); keep(); powers(back); panel.querySelector('.card')!.scrollTop = y; };
  show(`<div class="card" style="max-width:760px"><div class="head"><h2>Powers</h2><button class="b" data-k="ok">Done</button></div><p style="margin:0 0 10px;font-size:18px;color:#cdd6ee">Choose up to three.</p>${SETS.map((o) => `<h3>${ORIGINS[o].name}</h3><div class="grid">${ALL_POWERS.filter((k) => POWERS[k].from === o).map((k) => `<button data-k="${k}" class="t ${o} ${night.kit.includes(k) ? 'on' : ''}">${ICONS[k]}<span><b>${POWERS[k].name}${mates(k)}</b>${POWERS[k].does}${killsBy(k, night.ups)}</span></button>`).join('')}</div>`).join('')}<h3>Reputation</h3><div class="grid reps">${REPS.map((k) => `<button data-k="rep${k}" class="${night.rep === k ? 'on' : ''}"><span><b>${k === 0.5 ? MIXED.name : BANDS[k as Band].name}</b></span></button>`).join('')}</div><h3>Names</h3><div class="grid">${ALL_COMBOS.map((c) => `<button data-k="c:${c}" class="${joined(night.titles, c) ? 'on' : ''}"><span><b>${COMBOS[c].name}</b>${COMBOS[c].does.replace(/\.?$/, '.')}</span></button>`).join('')}${ALL_TITLES.map((t) => `<button data-k="t:${t}" class="${night.titles.includes(t) ? 'on' : ''}"><span><b>${TITLES[t].name}</b>${[...TITLES[t].good, ...TITLES[t].cost].join('. ')}.</span></button>`).join('')}</div><h3>Difficulty</h3><div class="grid reps">${LEVELLED.map((d) => `<button data-k="d:${d}" class="${(night.diff ?? 'normal') === d ? 'on' : ''}"><span><b>${CHOICE[d].name}</b></span></button>`).join('')}</div><h3>Complications</h3><div class="grid">${LAB.map((k) => `<button data-k="w:${k}" class="${night.woes.includes(k) ? 'on' : ''}">${WOE_ICONS[k]}<span><b>${WOES[k].name}</b>${WOES[k].does}</span></button>`).join('')}</div><h3>Upgrades</h3><div class="grid ups">${rows.map((u) => `<button data-k="${u}" class="${night.ups.includes(u) ? 'on' : ''}${UPS[u].and ? ' pairup' : ''}">${UPS[u].p ? ICONS[UPS[u].p!] : ''}${UPS[u].and ? ICONS[UPS[u].and!] : ''}<span><b>${UPS[u].p ? `${POWERS[UPS[u].p!].name}${UPS[u].and ? ` + ${POWERS[UPS[u].and!].name}` : ''}: ` : ''}${UPS[u].name}</b>${UPS[u].does}</span></button>`).join('')}</div></div>`, true, {
    ok: back, ...Object.fromEntries(ALL_COMBOS.map((c) => [`c:${c}`, again(() => { const on = joined(night.titles, c), l = COMBOS[c].of; night.titles = night.titles.filter((q) => !l.includes(q) && (on || !l.slice(0, 2).some((t) => clash(q, t)))); if (!on) night.titles.push(...l.slice(0, 2)); })])), ...Object.fromEntries(REPS.map((k) => [`rep${k}`, again(() => { night.rep = k; })])), ...Object.fromEntries(ALL_TITLES.map((t) => [`t:${t}`, again(() => { const on = night.titles.includes(t); night.titles = night.titles.filter((q) => q !== t && !clash(q, t)); if (!on) night.titles.push(t); })])),
    ...Object.fromEntries(LEVELLED.map((d) => [`d:${d}`, again(() => { night.diff = d; })])),
    ...Object.fromEntries(LAB.map((k) => [`w:${k}`, again(() => { night.woes = night.woes.includes(k) ? night.woes.filter((q) => q !== k) : [...night.woes, k]; })])),
    ...Object.fromEntries(ALL_POWERS.map((k) => [k, again(() => { const i = night.kit.indexOf(k); if (i >= 0) night.kit.splice(i, 1); else if (POWERS[k].use === 'keep' || n < SLOTS) night.kit.push(k); else night.kit[night.kit.indexOf(slotted(night.kit)[0])] = k; })])),
    ...Object.fromEntries(rows.map((u) => [u, again(() => { if (night.ups.includes(u)) night.ups = night.ups.filter((q) => q !== u && UPS[q].needs !== u); else { night.ups = night.ups.filter((q) => q !== UPS[u].not && (!UPS[u].not || UPS[q].needs !== UPS[u].not)); const need = UPS[u].needs; if (need && !night.ups.includes(need)) night.ups = [...night.ups.filter((q) => q !== UPS[need].not && UPS[q].needs !== UPS[need].not), need]; night.ups = [...night.ups, u]; } })])),
  });
}
function brief() { show(`<div class="brief"><div><h2>${lv.name}</h2><p>${lv.call}</p></div>${lv.goal ? `<strong>${goalLine(lv)}</strong>` : ''}${!real ? '<button class="b q" data-k="pow">Choose powers</button>' : ''}<button class="b" data-k="go">${lv.siege ? 'Start' : 'Go in'}</button></div>`, false, { go, pow: () => powers(enter) }); panel.classList.add('plan'); }
function go() { hide(); mode = 'play'; }
function finish() { if (mode === 'play' && calm(w)) pend.use = { kind: 'exit', id: -1, x: 0, y: 0, label: '' }; }
const men = (id: string) => { const l = levelOf(id, easeOf(night.diff)), f = featsFor(l.hostages.length), n = f.filter(([k]) => feats[`${id}.${k}`]).length; return `<button data-k="${id}"><b>${l.name}</b>${l.brief}<i>${n ? `${n} of ${f.length} done` : 'New'}</i></button>`; };
function title() {
  real = false; if (mode !== 'title' || !under) { begin('title'); if (!calmly) raise(); } const n = run.on ? run.done.length : 0;
  show(`<div class="title"><h1>Collateral</h1><p>${run.on && run.kit.length ? `${DAYS[Math.min(n, CALLS - 1)]}. Call ${Math.min(n + 1, CALLS)} of ${CALLS}${level() ? `. ${level()}` : ''}` : 'Be the Hero. Die Trying.'}</p><div class="row main"><button class="b" data-k="night">${run.on && run.kit.length ? 'Carry on' : 'Start the week'}</button><button class="b q" data-k="prac">Practice</button><button class="b q" data-k="book">Powers</button><button class="b q" data-k="tut">Tutorial</button><button class="b q" data-k="miles">Milestones</button><button class="b q" data-k="wear">Costumes</button><button class="b q" data-k="set">Settings</button></div><small>Prototype ${VERSION}: Wildcard</small></div>`, false, { night: tonight, prac: practice, tut: () => tut.start(), book: () => den('book'), miles: () => den('miles'), wear: () => den('wear'), set: () => settings(title) });
}
/** What you've done, what you can wear and what you could be. */
const den = (t: Tab) => locker({ show: (h, b) => { show(h, true, b); return panel; }, prog: () => prog, wear: (l) => { worn.id = l; mem.set('worn', { id: l }); }, back: title, tap: () => snd.play('tap'), test: (k) => tryOut(k, true) }, t);
function practice() {
  real = false; begin('title'); show(`<div class="offer"><div class="top"><h2>Practice</h2><button class="b q" data-k="back">Back</button></div><p>${night.kit.length ? 'With ' + night.kit.map((k) => POWERS[k].name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' : ''}</p><div class="jobs">${JOBS.map(men).join('')}</div><div class="row more"><button class="b q" data-k="any">New building</button><button class="b q" data-k="outs">Other places</button><button class="b q" data-k="foes">Villains</button><button class="b q" data-k="keep">Witness</button><button class="b q" data-k="bag">Courier</button><button class="b q" data-k="halt">Stop the mech</button><button class="b q" data-k="sink">Bring down a blimp</button><button class="b q" data-k="sent">Hit squad</button><button class="b q" data-k="jail">Break out</button><button class="b q" data-k="rack">Death trap</button><button class="b q" data-k="code">Enter a code</button><button class="b q" data-k="roof">Training roof</button><button class="b q" data-k="pow">Choose powers</button></div></div>`, true, { back: title, pow: () => powers(practice), any: () => job(another(PLACES[Math.floor(Math.random() * PLACES.length)])), code: enterCode, foes: rogues, outs: outdoors, keep: () => { for (let i = 0; i < 4000; i++) { const c = newCode(SORTS[Math.floor(Math.random() * SORTS.length)], 1 + Math.floor(Math.random() * 5), Math.random); if (wanted(c) && levelOf(c).siege) return job(c); } }, bag: () => { for (let i = 0; i < 4000; i++) { const c = newCode(PLACES[Math.floor(Math.random() * PLACES.length)], 1 + Math.floor(Math.random() * 5), Math.random); if (!wanted(c) && handed(c) && levelOf(c).parcel) return job(c); } }, halt: () => stopping('mech'), sink: () => stopping('blimp'), sent: manhunt, rack: ordeal, jail: () => { real = false; which = ''; wake(another(JAILS[Math.floor(Math.random() * 2)]), tried([])); }, ...Object.fromEntries(Object.keys(LEVELS).map((k) => [k, () => job(k)])) });
}
/** Somebody else's men, standing by for the first loud noise. */
/** Whoever it is, he's got a chair ready. */
function ordeal() { job(another('den'), [`trap-${ALL_FOES[Math.floor(Math.random() * ALL_FOES.length)]}`]); }
function manhunt() { const f = ALL_FOES[Math.floor(Math.random() * ALL_FOES.length)]; for (let i = 0; i < 400; i++) { const c = another(PLACES[Math.floor(Math.random() * PLACES.length)]), l = levelOf(c); if (!l.siege && !l.jail && !l.show) { job(c, [`hit-${f}`]); note = '<b>Make a noise</b> and they\u2019ll come'; noteKey = 'hunt'; noteT = 6; return; } } }
/** One that wants stopping. */
const stopping = (k: 'mech' | 'blimp') => { for (let i = 0; i < 400; i++) { const c = another(k); if (levelOf(c).goal?.k === 'stop') return job(c); } };
const OUT: Record<Outside, [string, string]> = { train: ['On a train', 'Roofs, wind and tunnels. Two more get on at the next stop.'], site: ['Building site', 'No walls, long drops and a ton of bricks on a crane.'], docks: ['Docks', 'A ship, and water to hide in.'], fair: ['Funfair', 'A big wheel, a ghost house and a bouncy castle.'], road: ['Motorway', 'Moving lorries, buses to climb, and low bridges.'], theatre: ['Theatre', 'An audience, trapdoors, and scenery on ropes.'], mech: ['Walking mech', 'Rooms inside, decks outside. Jump off and you\u2019ve left.'], zoo: ['Zoo', 'Lions, tigers and other long drops. There\u2019s a goat.'], blimp: ['Blimp', 'A long way up, and all of it held up by gas.'], prison: ['Prison', 'Gates that come down when the alarm goes, and cells with people in them.'] };
const ELSE = OUTSIDE;
/** Everywhere that isn't an ordinary building. */
function outdoors() {
  show(`<div class="offer"><div class="top"><h2>Other places</h2><button class="b q" data-k="back">Back</button></div><div class="jobs rogues five">${ELSE.map((k) => `<button data-k="${k}"><b>${OUT[k][0]}</b>${OUT[k][1]}</button>`).join('')}</div></div>`, true, { back: practice, ...Object.fromEntries(ELSE.map((k) => [k, () => job(another(k))])) });
}
/** Any villain you like, in a new building every time. */
function rogues() {
  show(`<div class="offer"><div class="top"><h2>Villains</h2><button class="b q" data-k="back">Back</button></div><div class="jobs rogues">${ALL_FOES.map((f) => `<button data-k="${f}"><b>${FOES[f].name}</b>${FOES[f].tip}${FOES[f].power ? `<i>${ICONS[FOES[f].power!]}${POWERS[FOES[f].power!].name}</i>` : ''}${prog.beat.includes(f) ? '<u>Beaten</u>' : ''}</button>`).join('')}</div></div>`, true, { back: practice, ...Object.fromEntries(ALL_FOES.map((f) => [f, () => job(another(f, 5))])) });
}
/** Every building has a code, so a good or a broken one can be found again. */
function enterCode() {
  show('<div class="card" style="max-width:460px"><h2>Building code</h2><input id="code" class="code" placeholder="bank-7k3f-2" autocapitalize="none" autocomplete="off" spellcheck="false" aria-label="Building code"><p id="nocode" style="font-size:18px;margin:8px 0 12px;color:#cdd6ee"></p><div class="row"><button class="b" data-k="ok">Go there</button><button class="b q" data-k="back">Back</button></div></div>', true, { back: practice, ok: () => { const c = $<HTMLInputElement>('code').value.trim().toLowerCase(); if (isCode(c)) job(c); else $('nocode').textContent = 'No such building'; } });
}
function copyCode() { const b = panel.querySelector('[data-k=copy]')!; void navigator.clipboard?.writeText(lv.id).then(() => (b.textContent = 'Copied ' + lv.id), () => { /* it's on the button anyway */ }); }
/** A go with one of them: your own place, and robots that can't hurt you. From the menu it isn't anybody's week, so it's the place of whoever would have it. */
function tryOut(k: PowerId, menu = false) {
  home ??= { lv, which, bent, menu }; const whose = !home.menu && run.origin && run.origin !== 'any' ? run.origin : POWERS[k].from; trial = k; real = false; which = 'lab'; bent = []; lv = lockup(k, whose === 'any' ? 'none' : whose); scene.destroy(); scene = new Scene(app, lv); listen(); hintT = 0; begin('play'); layout();
}
/** Back to where you were. */
function decide() { const q = home!; trial = null; home = null; if (q.menu && !calmly) { title(); return den('book'); } /* somewhere new goes up behind the menu anyway */ lv = q.lv; which = q.which; bent = q.bent; scene.destroy(); scene = new Scene(app, lv); listen(); begin('title'); layout(); if (!q.menu) return tonight(); title(); den('book'); }
function pause() { mode = 'paused'; input.clear(); snd.slow(false); show('<div class="card" style="max-width:380px"><h2>Paused</h2><div class="row" style="flex-direction:column;align-items:stretch"><button class="b" data-k="on">Carry on</button>' + (tut.on ? '<button class="b q" data-k="re">From the top</button><button class="b q" data-k="bye">Skip tutorial</button>' : trial ? '<button class="b q" data-k="re">From the top</button><button class="b q" data-k="done">' + (home?.menu ? 'Back to powers' : 'Back to your choice') + '</button>' : real ? '' : '<button class="b q" data-k="re">Start again</button>' + '<button class="b q" data-k="pow">Change powers</button>' + '<button class="b q" data-k="out">Other buildings</button>') + (isCode(lv.id) ? `<button class="b q" data-k="copy">Copy code ${lv.id}</button>` : '') + '<button class="b q" data-k="set">Settings</button>' + (real ? '<button class="b q" data-k="quit">Give up the week</button>' : '') + '</div></div>', true, { on: resume, pow: () => powers(enter), bye: () => tut.skip(), done: decide, re: () => { if (trial) return tryOut(trial); if (!tut.on) return start(); resume(); tut.again(); }, out: practice, set: () => settings(pause), copy: copyCode, quit: giveUp }); }
function giveUp() { show('<div class="card" style="max-width:420px"><h2>Give up the week?</h2><p style="font-size:19px;margin:0 0 14px">You\u2019ll lose everything.</p><div class="row"><button class="b" data-k="no">Keep going</button><button class="b q" data-k="yes">Give up</button></div></div>', true, { no: pause, yes: () => { develop(); run.on = false; dropLive(); saveRun(); const bye = () => { run = newRun(); saveRun(); title(); }, seen = () => show('<div class="died"><h2>You gave up</h2><p>Probably for the best.</p><div class="row"><button class="b" data-k="reel">Highlights</button><button class="b q" data-k="out">Main menu</button></div></div>', false, { reel: () => premiere(seen), out: bye }); if (pick(reel).length) seen(); else bye(); } }); }
function resume() { hide(); mode = 'play'; }
/** How it ended, noted at the time: the highlights reuse the stage. */
let died: { run: Run | null; why: Cause; line: string } = { run: null, why: 'shot', line: '' };
/** Not dead: taken. A roll of the dice, once a week, or a Lucky Break. */
const by = (): Jail | '' => w.trap?.got ? '' : lv.jail ?? (w.over === 3 || w.cops?.shot ? 'cells' : w.boom || w.hero.wounds < 2 ? '' : 'den'), fate = () => (real && run.on && !run.cell !== !!lv.jail && !booked ? seized(run, by(), ((w.tick * 7919 + run.done.length * 31) % 1000) / 1000, w.over === 3) : '');
function taken(where: Jail) {
  const t = tally(w, pounces, quiet, falls), dead = w.over === 1, lucky = dead && !!run.luck, was = run.cell; booked = true; dropLive(); develop(); if (w.pal?.st === 'dead') bury(run);
  run.names = judge(run.names, { ...t, left: true, nicked: true }, band(run.rep) === -2); lock(run, where, w.hero.wounds, dead, { dead: t.dead + t.copKill + (was?.dead ?? 0), saved: t.saved + (was?.saved ?? 0), lost: t.lost + (was?.lost ?? 0), judged: [...(was?.judged ?? []), ...verdict({ ...t, left: true })] }, Math.random, prog.sights); saveRun(); jailed(lucky);
}
const jailed = (lucky = false) => { const c = run.cell!.id.startsWith('cells'); snd.play('title'); show(`<div class="died"><h2>Captured</h2><p>${lucky ? 'Lucky Break. ' : ''}${c ? 'The police want a word with you.' : run.cell!.trap ? `${FOES[run.foe].what[0].toUpperCase() + FOES[run.foe].what.slice(1)} would like a word.` : 'They\u2019d rather have you alive.'}</p><div class="row"><button class="b" data-k="wake">Wake up</button></div></div>`, false, { wake: tonight }); };
/** Out. The day's gone, and so are both calls, but you get another go at Sunday. */
function fled() {
  const c = run.cell; if (!c || booked) return tonight(); const t = tally(w, pounces, quiet, falls), sat = run.done.length >= CALLS - 1, ids = sat ? [] : run.next.slice(), [a, b] = headline(t, run.done.map((d): [string, string] => [d.a, d.b])), had = run.names.news; booked = true; dropLive(); develop();
  wasRep = run.rep; judged = [...c.judged, ...verdict(t)]; if (!sat) { run.done.push({ id: 'rest', a, b, dead: c.dead + t.dead + t.copKill, saved: c.saved, lost: c.lost, left: false, rest: true, miss: missed(ids) }); judged.push(...skip(run, ids)); }
  run.rep = moved(run.rep, judged); run.seen ||= band(run.rep) !== 0 || run.done.length >= 3; run.names = judge(run.names, t, band(run.rep) === -2); run.names.news = [...had.filter(([q]) => !run.names.news.some(([o]) => o === q)), ...run.names.news]; run.hurt = w.hero.wounds > 0 && band(run.rep) !== 2; run.cell = null; run.next = []; run.offer = []; run.news = ''; if (w.pal?.st === 'dead') bury(run); saveRun();
  show(`<div class="paper"><div class="mast"><b>The Morning Ledger</b><span>${DAYS[sat ? CALLS - 1 : run.done.length - 1]}, late edition</span></div><h2${a.length > 36 ? ' class="long"' : ''}>${a}</h2><p>${b}</p>${sat ? '' : across(run.done[run.done.length - 1])}<div class="judged"><b>${standing(run.rep, run.seen).name}</b>${scale5(run.rep, wasRep, false)}<span>${judged.map(([q, v]) => `${q} <b>${v > 0 ? '+' : '\u2212'}${Math.abs(v)}</b>`).join(', ')}</span></div>${stripped()}<div class="row"><button class="b" data-k="next">${sat ? 'Go back for him' : DAYS[run.done.length]}</button></div></div>`, true, { next });
}
function showDead() {
  if (tut.on) return tut.dead();
  if (real && run.on && run.cell && booked) return jailed(); const f = fate(); if (f) return taken(f);
  const l = real && died.run === run ? died.line : w.trap?.got ? 'Nobody stayed to watch.' : w.place?.crash && !w.air ? 'It arrived on time.' : w.tail?.did ? 'You were being followed.' : w.cops?.shot ? 'Resisting arrest, says the report.' : w.hit?.shot ? 'They were sent to find you. They did.' : ['He saw you coming.', 'Capes are not bulletproof.', 'Somebody heard that.', 'Next time, from behind.', 'There’ll be a small plaque.'][w.tick % 5];
  if (real) { if (run.on || died.run !== run) { if (run.on) develop(); died = { run, why: why(), line: l }; } run.on = false; dropLive(); saveRun(); return show(`<div class="died"><h2>Dead</h2><p>${l}</p><div class="row"><button class="b" data-k="obit">Obituary</button>${pick(reel).length ? '<button class="b q" data-k="reel">Highlights</button>' : ''}<button class="b q" data-k="film">Watch it back</button></div></div>`, false, { obit: () => ending(true), reel: () => premiere(() => { real = true; showDead(); }), film: () => play(lastRec, 'dead') }); }
  show(`<div class="died"><h2>Dead</h2><p>${l}</p><div class="row"><button class="b" data-k="re">Again</button><button class="b q" data-k="film">Watch it back</button><button class="b q" data-k="out">Other buildings</button></div></div>`, false, { re: start, out: practice, film: () => play(lastRec, 'dead') });
}
function showPaper() {
  if (real && lv.jail) return fled(); if (real && w.over === 3 && w.cops?.nicked) { if (run.cell && booked) return jailed(); const f = fate(); if (f) return taken(f); }
  const t = tally(w, pounces, quiet, falls), mine = real && booked ? run.done[run.done.length - 1] : null, [a, b] = mine ? [mine.a, mine.b] : headline(t, real ? run.done.map((d): [string, string] => [d.a, d.b]) : []), list = featsFor(t.hostages, t.goal), id = (k: string) => `${t.id}.${k}`, got = t.left ? [] : list.filter(([, , f]) => f(t)).map(([k]) => id(k)), fresh = got.filter((k) => !feats[k]); if (!isCode(t.id)) { got.forEach((k) => (feats[k] = true)); mem.set('feats', feats); } if (real) book(t, a, b); if (real && !t.left && !t.boom) { const [p, l] = showOff(prog, t); if (l.length) { prog = p; keepProg(); bonus = l; shown0 = 0; } } const s = Math.round(t.time);
  show(`<div class="paper"><div class="mast"><b>The Morning Ledger</b><span>${real ? `${DAYS[run.done.length - 1]}, late edition` : 'Late city edition'}</span></div><h2${a.length > 36 ? ' class="long"' : ''}>${a}</h2><p>${b}</p><div class="facts"><span><b>${t.ko}</b> knocked out</span>${t.tied ? `<span><b>${t.tied}</b> tied up</span>` : ''}<span><b>${t.dead}</b> killed</span>${t.copLost + t.copKill ? `<span><b>${t.copLost + t.copKill}</b> ${t.copLost + t.copKill === 1 ? 'officer' : 'officers'} lost</span>` : ''}${t.goal === 'keep' ? `<span>${t.what[0].toUpperCase() + t.what.slice(1)} <b>${t.lost ? 'dead' : 'alive'}</b></span>` : t.bag ? `<span>${t.what[0].toUpperCase() + t.what.slice(1)} <b>${t.bag === 'gone' ? 'gone' : 'recovered'}</b></span>` : t.hostages ? `<span><b>${t.saved} of ${t.hostages}</b> hostages saved</span>` : ''}${t.bill ? `<span><b>${pounds(t.bill)}</b> of damage${t.most ? `, mostly ${t.most}` : ''}</span>` : ''}<span>Spotted <b>${t.spotted}</b> ${t.spotted === 1 ? 'time' : 'times'}</span><span><b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></span></div>${real ? `<div class="judged"><b>${standing(run.rep, run.seen).name}</b>${scale5(run.rep, wasRep, false)}<span>${judged.map(([q, v]) => `${q} <b>${v > 0 ? '+' : '\u2212'}${Math.abs(v)}</b>`).join(', ')}</span></div>${run.news ? `<div class="also"><b>${CITY[run.news].news}</b> ${CITY[run.news].sub}</div>` : ''}${stripped()}${across(run.done[run.done.length - 1])}${t.left ? '<p class="earn">No reward.</p>' : hogged(t) ? '<p class="earn">Police took the credit. One fewer reward.</p>' : ''}` : ''}<div class="feats">${(real ? run.names.won : []).map((q) => `<span class="streak got">${TITLES[q].name} <b>${streak(q)} of ${streak(q)}</b></span>`).join('')}${(real ? GOOD.filter((q) => !run.names.worn.includes(q) && !run.names.won.includes(q) && !run.names.worn.some((o) => clash(o, q)) && (run.names.run[q] ?? 0) > 0 && run.names.run[q]! < streak(q)).sort((a, b) => run.names.run[b]! - run.names.run[a]!).slice(0, 3) : []).map((q) => `<span class="streak">${TITLES[q].name} <b>${run.names.run[q]} of ${streak(q)}</b></span>`).join('')}${(real ? [] : list).map(([k, n]) => `<span class="${fresh.includes(id(k)) ? 'new' : feats[id(k)] ? 'had' : ''}">${n}</span>`).join('')}</div><div class="row">${real ? `<button class="b" data-k="next">${run.done.length >= CALLS ? 'Sunday' : t.left ? 'Next call' : 'Choose a reward'}</button>` : '<button class="b" data-k="re">Again</button>'}<button class="b q" data-k="film">Watch it back</button>${real ? '' : '<button class="b q" data-k="out">Other buildings</button>'}</div></div>`, true, { re: start, next: onward, out: practice, film: () => play(lastRec, 'won') });
}
function play(s: string, back: Mode) { const d = load(s); use(d.lv, d.again, d.twist); realTune ??= { ...T }; Object.assign(T, DEFAULTS, d.tune); film = d.cmds; filmI = 0; after = back; begin('replay', [d.kit, d.ups, d.city, d.rep, d.titles, d.wounds, d.woes, d.heard]); while (filmI < film.length - 1) { const c = film[filmI]; if (c.mx || c.my || c.leap || c.use) break; step(w, c); filmI++; } scene.snap(w); } // skip the watching
function endFilm() { if (realTune) { Object.assign(T, realTune); realTune = null; } if (after === 'title') return title(); const back = after; mode = back; over = 9; hint.hidden = true; if (back === 'dead') showDead(); else { filmToEnd(); showPaper(); } }
// ---------------------------------------------------------------- the highlights

/** Put this call's best moments by, with the recording they come from. */
function develop() {
  const at = reel.calls.length, clips = eyes.cut(at); reel.calls.push({ day: run.done.length, name: lv.place ?? lv.name, s: clips.length ? rec.save() : '' }); reel.clips.push(...clips); const s = JSON.stringify(reel); if (s.length < 2.5e6) mem.set('reel', reel);
}
interface Show { l: Clip[]; i: number; t: number; hit: boolean; card: boolean; loaded: number; back: () => void; /** The ones worth seeing twice, how things stood just before, and whether this is the second time. */ best: number[]; keep: { w: World; n: number } | null; again: boolean; rise: boolean }
let on: Show | null = null; const rl = $('reel'), cardEl = $('card'), lineEl = $('line');
const flick = (el: HTMLElement, c = 'on') => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
function title2(html: string, c = '') { cardEl.className = `on ${c}`; cardEl.innerHTML = html; }
function premiere(back: () => void) {
  const l = pick(reel); if (!l.length) return back(); hide(); realTune ??= { ...T }; mode = 'reel'; rl.hidden = false; $('hud').hidden = hint.hidden = true; lineEl.className = ''; $('when').textContent = ''; const best = l.map((c, i) => [c.kind === 'death' ? 0 : c.v, i]).filter((q) => q[0] >= 62).sort((a, b) => b[0] - a[0]).slice(0, 2).map((q) => q[1]); on = { l, i: -1, t: 0, hit: false, card: true, loaded: -1, back, best, keep: null, again: false, rise: false }; title2('<h2>The highlights</h2>', 'first'); snd.play('title');
}
/** On to the next shot: a card with the day on it, while the film is wound to the right place behind it. */
function reelNext() {
  const o = on!, was = o.l[o.i]; o.i++; o.t = 0; o.hit = o.again = o.rise = false; o.keep = null; o.card = true; lineEl.className = ''; snd.slow(false); if (o.i > o.l.length) return wrap();
  if (o.i === o.l.length) { const [n] = renown(run); title2(`${figure(worn.id)}<h2>${n}</h2>`, 'end'); $('when').textContent = ''; snd.play('title'); return; }
  const c = o.l[o.i], k = reel.calls[c.call]; if (o.loaded !== c.call || filmI > c.from) { const d = load(k.s); use(d.lv, d.again, d.twist); Object.assign(T, DEFAULTS, d.tune); film = d.cmds; filmI = 0; begin('reel', [d.kit, d.ups, d.city, d.rep, d.titles, d.wounds, d.woes, d.heard]); o.loaded = c.call; }
  const same = was?.call === c.call; title2(same ? '' : `<h2>${DAYS[k.day]}</h2><p>${k.name}</p>`); if (same) o.t = 0.85; $('when').textContent = `${DAYS[k.day]}. ${k.name}`; snd.play('shutter'); // same place, straight on
}
function wrap() { const b = on!.back; on = null; rl.hidden = true; scene.cine = null; app.canvas.classList.remove('stark'); snd.slow(false); if (realTune) { Object.assign(T, realTune); realTune = null; } mode = 'won'; over = 9; b(); }
/** The camera, for wherever the film's got to: `n` in ticks and bits of them, `k` how far between two of them. */
function shoot(c: Clip, n: number, k: number, again: boolean) {
  const at = (q: { x: number; y: number; px: number; py: number }) => ({ x: q.px + (q.x - q.px) * k, y: q.py + (q.y - q.py) * k }), s = framed(c, n, at(w.hero), (i) => { const g = w.guards[i]; return g && g.st !== 'away' && g.gone <= 0 ? at(g) : null; }, scene.w / scene.h, again); if (calmly) s.tilt = 0; return s;
}
/** Contact. */
function smack(c: Clip, o: Show) {
  const big = c.v >= 55, first = !!o.keep && !o.again; o.hit = true; beat.hit(first ? 0.14 : big ? 0.36 : 0.2); if (first) o.t = 0; else { lineEl.textContent = c.line; flick(lineEl); snd.play('sting'); }
  if (!calmly && big) { app.canvas.style.setProperty('--lift', { lit: '1.1', dim: '2.1', dark: '2.2' }[lightAt(w, c.x, c.y + 0.8)]); app.canvas.classList.add('stark'); setTimeout(() => { app.canvas.classList.remove('stark'); if (on === o && !first) flick($('white')); }, 80); } else flick($('white'));
}
function roll(dt: number) {
  const o = on!; o.t += dt; const c = o.l[o.i]; if (!c) { snd.music(0.6); if (o.t > (o.i < 0 ? 1.7 : 3.6)) reelNext(); return; }
  const at = () => filmI - 2 + acc / DT;
  if (o.card) {
    snd.music(1); const t0 = performance.now(); while (filmI < c.from && performance.now() - t0 < 12) step(w, film[filmI++] ?? { mx: 0, my: 0 }); if (filmI < c.from || o.t < 1.05) return;
    o.card = false; acc = 0; beat.clear(); scene.reset(w); scene.cutTo(shoot(c, at(), 0, false)); if (cardEl.innerHTML) for (const b of rl.querySelectorAll<HTMLElement>('.bar')) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } cardEl.className = '';
  }
  const n = at(), v = pace(c, n, o.again); snd.slow(v < 0.45 && !(n > c.n - 2 && n < c.n + 9)); snd.music(1.6 - Math.min(1, (1 - v) * 1.6)); if (!o.rise && n > c.n - 30 && c.v >= 55) { o.rise = true; snd.play('riser', until(c, n)); }
  let g = beat.take(dt) * v; acc += g;
  while (acc >= DT) {
    if (!o.keep && o.best.includes(o.i) && filmI >= (c.twice ?? c.n - 9)) o.keep = { w: cloneWorld(w), n: filmI };
    acc -= DT; tick(); if (filmI > c.n && !o.hit) smack(c, o); if (beat.held) { acc = Math.min(acc, DT * 0.1); break; }
  }
  const m = beat.reach(acc, DT, dt); acc += m; g += m;
  scene.cine = shoot(c, at(), Math.min(1, acc / DT), o.again); rl.style.setProperty('--k', (1 - v).toFixed(2)); scene.draw(w, Math.min(1, acc / DT), dt, g, { aim: null, gun: null, cast: null, prompts: [], slow: 0 }); app.renderer.render(app.stage);
  // and that again, from closer
  if (o.keep && o.hit && !o.again && !beat.held) { ({ w, n: filmI } = o.keep); o.again = true; o.hit = false; acc = 0; beat.clear(); scene.reset(w, true); scene.cutTo(shoot(c, at(), 0, true)); }
  else if (at() >= c.to) reelNext();
}
rl.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!on) return; if ((e.target as HTMLElement).id === 'bcut') wrap(); else if (on.t > 0.25) reelNext(); });
function filmToEnd() { while (filmI < film.length) { step(w, film[filmI++]); handle(); } beat.clear(); }

const NAMES: Partial<Record<keyof Tuning, [string, number, number]>> = {
  leapMax: ['Leap strength', 9, 18], gravity: ['Gravity', 12, 36], slowmo: ['Speed while aiming', 0, 0.3], run: ['Run speed', 4, 10], walk: ['Walk speed', 1.5, 5], slide: ['Slide grip', 10, 80], hitstopPounce: ['Pounce freeze', 0, 0.2], hitstopKill: ['Kill freeze', 0, 0.3], shake: ['Camera shake', 0, 2],
  rounds: ['Pistol rounds', 0, 30], holdUp: ['Distance to hold a man up from', 1, 6], threat: ['Hostage countdown', 2, 12], deadlyFall: ['Fall that kills a man, metres', 1.5, 8], noticeNear: ['Notice time, near', 0.1, 1.5], noticeFar: ['Notice time, far', 0.2, 2.5], aimSteady: ['Gunman aim time', 0.15, 1.2], reload: ['Gunman reload', 0.3, 2], seeLit: ['Sight in the light', 5, 16], seeDim: ['Sight outdoors', 2, 10], guardRun: ['Gunman run speed', 2, 6],
};
function settings(back: () => void) {
  const rows = (Object.entries(NAMES) as [keyof Tuning, [string, number, number]][]).map(([k, [n, a, b]]) => `<label class="set"><span>${n}</span><input type="range" data-t="${k}" min="${a}" max="${b}" step="${k === 'rounds' ? 1 : (b - a) / 100}" value="${T[k]}"><output>${+T[k].toFixed(2)}</output></label>`).join('');
  show(`<div class="card"><div class="head"><h2>Settings</h2><button class="b" data-k="ok">Done</button></div>
<label class="set"><span>Sound</span><input type="range" id="svol" min="0" max="1" step="0.05" value="${opts.vol}"></label>
<label class="set"><span>Aim assist</span><input type="checkbox" id="sas" ${opts.assist ? 'checked' : ''}></label>
<label class="set"><span>Pull back to aim</span><input type="checkbox" id="ssl" ${opts.sling ? 'checked' : ''}></label>
<details><summary>Controls</summary><div class="keys"><b>Touch</b> Left thumb moves, right thumb aims, two fingers look around<br><b>Keyboard</b> A/D walk, Shift run, W/S climb, mouse leap, E use, Space hop, Q pistol, 1\u20133 powers, Enter finish, R restart, Esc pause<br><b>Controller</b> Sticks move and aim, RT leap, X use, A hop, LB pistol, LT power, D-pad up finish</div></details>
<details><summary>Tuning</summary>${rows}<div class="row"><button class="b q" data-k="def">Put it all back</button></div></details>
<details><summary>Replays</summary><div class="row"><button class="b q" data-k="share" ${lastRec ? '' : 'disabled'}>Share last attempt</button></div></details></div>`, true, {
    ok: back, def: () => { Object.assign(T, DEFAULTS); mem.set('tune', {}); settings(back); }, share: () => void share(),
  });
  panel.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) d.scrollIntoView({ block: 'nearest' }); }));
  panel.querySelectorAll<HTMLInputElement>('[data-t]').forEach((i) => i.addEventListener('input', () => { const k = i.dataset.t as keyof Tuning; T[k] = +i.value; (i.nextElementSibling as HTMLElement).textContent = String(+T[k].toFixed(2)); const d: Partial<Tuning> = {}; for (const q of Object.keys(DEFAULTS) as (keyof Tuning)[]) if (T[q] !== DEFAULTS[q]) d[q] = T[q]; mem.set('tune', d); }));
  $<HTMLInputElement>('svol').oninput = (e) => { opts.vol = +(e.target as HTMLInputElement).value; snd.setVol(opts.vol); mem.set('opts', opts); }; $<HTMLInputElement>('sas').onchange = (e) => { opts.assist = (e.target as HTMLInputElement).checked; mem.set('opts', opts); }; $<HTMLInputElement>('ssl').onchange = (e) => { opts.sling = (e.target as HTMLInputElement).checked; mem.set('opts', opts); };
}
async function share() {
  if (!lastRec) return; const f = new File([lastRec], 'collateral-replay.json', { type: 'application/json' });
  try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: 'Collateral replay' }); return; } } catch (e) { if ((e as Error).name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function gun() { if (mode === 'play' && has(w, 'p.gun')) { input.cancel(); pend.draw = !pend.draw; } }
$('bgun').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); gun(); });
$('bdone').addEventListener('click', finish); $('bback').addEventListener('click', () => { if (trial && mode === 'play') { snd.play('tap'); decide(); } }); $('bready').addEventListener('click', () => { if (mode === 'play' && early(w)) { snd.play('tap'); pend.use = { kind: 'ready', id: -1, x: 0, y: 0, label: '' }; } });
$('bpause').addEventListener('click', () => (mode === 'replay' ? endFilm() : pause()));
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') pause(); saveLive(); snd.hush(true); } else { snd.hush(false); prev = performance.now(); } });
// on a turned screen the browser would scroll along the wrong axis, so do it by hand
// Held upright the game is on its side, so the browser would scroll the wrong way: do it by hand, for whatever scrolls under your finger
let drag: { el: HTMLElement; y: number; y0: number; id: number; v: number; t: number } | null = null, fling = 0, slid = 0; const ly = (e: PointerEvent) => window.innerWidth - e.clientX;
const scroller = (q: HTMLElement | null): HTMLElement | null => { for (; q && q !== panel.parentElement; q = q.parentElement) if (q.scrollHeight > q.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(q).overflowY)) return q; return null; };
panel.addEventListener('pointerdown', (e) => { cancelAnimationFrame(fling); slid = 0; if (!input.rotated || (e.target as HTMLElement).closest('input')) return; const el = scroller(e.target as HTMLElement) ?? scroller(panel.querySelector<HTMLElement>('.card,.paper,.offer,.earned')); if (el) drag = { el, y: ly(e), y0: ly(e), id: e.pointerId, v: 0, t: e.timeStamp }; });
window.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const d = ly(e) - drag.y; drag.el.scrollTop -= d; drag.v = drag.v * 0.6 + (d / Math.max(4, e.timeStamp - drag.t)) * 0.4; drag.t = e.timeStamp; drag.y = ly(e); if (Math.abs(drag.y - drag.y0) > 10) slid = 1; });
for (const k of ['pointerup', 'pointercancel'] as const) window.addEventListener(k, (e) => { if (!drag || e.pointerId !== drag.id) return; const { el } = drag; let v = e.timeStamp - drag.t < 80 ? drag.v * 16 : 0; drag = null; const go = () => { if (Math.abs(v) < 0.4) return; el.scrollTop -= v; v *= 0.95; fling = requestAnimationFrame(go); }; go(); });
panel.addEventListener('click', (e) => { if (slid) { slid = 0; e.stopPropagation(); e.preventDefault(); } }, true); // a drag isn't a tap
// no zooming the page: pinch, double tap or trackpad
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });
$('stage').addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
window.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });

window.addEventListener('pagehide', saveLive);
/** The first time anybody opens the game, and whenever they ask again. */
let tutKit: PowerId[] = [];
const tut = new Tutor({
  w: () => w, scene: () => scene, snd, by: () => input.last, busy: () => run.on, mode: (m) => { mode = m; prev = performance.now(); input.clear(); }, show, hide,
  load: (l, kit) => { real = false; tutKit = kit; which = 'tut'; bent = []; lv = l; scene.destroy(); scene = new Scene(app, lv); listen(); hintT = 0; begin('scene'); layout(); },
  put: (q) => { w = q; w.ghost = false; w.ev = []; acc = 0; pend = { age: 0 }; input.clear(); scene.reset(w); scene.snap(w); },
  step: (c) => { step(w, c); handle(); }, over: (go) => { for (const k of ['walk', 'leap', 'hit', 'sneak', 'free']) taught.add(k); seenTut(); if (!run.on && !prog.beat.includes('lord')) { prog.grudge = true; keepProg(); } use('mercer'); if (go) tonight(); else title(); },
});
const seenTut = () => mem.set('tut', { seen: true });
function welcome() { begin('title'); if (!calmly) raise(); show('<div class="first"><h2>First night?</h2><div class="row"><button class="b" data-k="tut">Play tutorial</button><button class="b q" data-k="skip">Skip</button></div></div>', false, { tut: () => tut.start(), skip: () => { seenTut(); title(); } }); }
if (!localStorageHas('tut') && !run.on && !prog.far && !prog.weeks && !Object.keys(feats).length) welcome(); else title(); fresh = new Fresh(newer); requestAnimationFrame(frame);
Object.assign(window, { __game: { tut, tryOut, tape, targets, under: () => { const u = new Understudy(); return (q: World) => { const c = u.think(q); u.mind(q); return c; }; }, set bot(f: typeof bot) { bot = f; }, cards: [...Object.keys(POWERS), ...Object.keys(UPS), ...Object.keys(BOONS)], get w() { return w; }, get mode() { return mode; }, get worst() { const v = worst; worst = 0; return v; }, get frames() { return frames; }, get scene() { return scene; }, input, snd, job, night, get run() { return run; }, saveRun, tonight, answer, ending, looks: ALL_LOOKS, wear: (l: LookId) => { worn.id = l; }, enter, pickSlot, T, play: (s: string) => play(s, 'title'), rec: () => rec.save(), get reel() { return reel; }, premiere, showing: () => on?.l ?? [], get film() { return on && { i: on.i, card: on.card, n: filmI, hit: on.hit, again: on.again, best: on.best }; }, eyes: () => eyes, forecast, leapVel } });
