import './style.css';
import { Application } from 'pixi.js';
import { JOBS, LEVELS, regroup, type Level } from './sim/level';
import { POWERS, ALL_POWERS, slotted, SLOTS, type PowerId } from './sim/powers';
import { fallsOf, FULL, isUp, lethalOf, UPS } from './sim/ups';
import { isCode, levelOf, newCode, SORTS } from './sim/gen';
import { adapt, CALLS, scout, CITY, newRun, origins, renown, rewards, take, type City, type Run } from './sim/run';
import { ICONS } from './icons';
import { cone, coneMen, has, lasts, voiceReach, laserLine, canCast, canLeap, canShoot, forecast, grabAt, grabs, hearers, ready, shadowSpot, throwForecast, leapVel, newWorld, shotLine, stairsNear, step, targets, DT, type Cmd, type Forecast, type Shot, type Target, type World } from './sim/sim';
import { DEFAULTS, T, type Tuning } from './sim/tuning';
import { load, quantise, Recorder } from './sim/replay';
import { Scene, type CastView, type Prompt } from './view/scene';
import { Input, type Aim } from './input';
import { Sound } from './audio';
import { featsFor, headline, tally } from './headline';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
const mem = { get<X>(k: string, d: X): X { try { const v = localStorage.getItem('collateral.' + k); return v ? { ...d, ...JSON.parse(v) } : d; } catch { return d; } }, set(k: string, v: unknown) { try { localStorage.setItem('collateral.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
const opts = mem.get('opts', { sling: false, assist: true, vol: 0.8 }), feats = mem.get<Record<string, boolean>>('feats', {});
for (const k of Object.keys(feats)) if (!k.includes('.')) { feats['mercer.' + k] = true; delete feats[k]; } // from when there was one building
Object.assign(T, mem.get<Partial<Tuning>>('tune', {}));
/** Practice: any powers you like, everything grown, nothing at stake. */
const night = mem.get<{ kit: PowerId[]; ups: string[] }>('night', { kit: [], ups: FULL }), keep = () => mem.set('night', night); night.kit = night.kit.filter((k) => k in POWERS); night.ups = night.ups.filter(isUp);
/** The real thing, saved after every call. */
let run: Run = mem.get<Run>('run', newRun()), real = false, booked = false; run.kit = run.kit.filter((k) => k in POWERS); run.ups = run.ups.filter(isUp); run.offer = run.offer.filter((k) => k in POWERS || isUp(k)); run.city = run.city.filter((c) => c in CITY); run.next = run.next.filter(isCode);
const saveRun = () => mem.set('run', run), gear = (): [PowerId[], string[], City[]] => (real ? [run.kit.slice(), run.ups.slice(), run.city.slice()] : [night.kit.slice(), night.ups.slice(), []]);
const VERSION = '0.6.0';

type Mode = 'title' | 'plan' | 'play' | 'paused' | 'dead' | 'won' | 'replay';
let lv: Level = LEVELS.mercer(); const root = $('app'), panel = $('panel'), hint = $('hint'), row = $('men'), snd = new Sound(); snd.vol = opts.vol;
let w: World = newWorld(lv), mode: Mode = 'title', rec = new Recorder(), first = true, lastRec = '', film: Cmd[] = [], filmI = 0, after: Mode = 'title', realTune: Tuning | null = null;
let acc = 0, scale = 1, freeze = 0, pend: { cast?: Aim; pick?: PowerId; shoot?: Aim; draw?: boolean; leap?: Aim; age: number; use?: Target; hit?: boolean } = { age: 0 }, autoMy = 0, autoT = 0, over = 0, pounces = 0, quiet = 0, falls = 0, taught = new Set<string>(), aimKey = '', aimF: Forecast | null = null;

const app = new Application();
await app.init({ background: 0x070b18, antialias: true, resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true, preference: 'webgl', autoStart: false, powerPreference: 'high-performance' });
await Promise.all(['400 20px Anton', '700 20px "Barlow Condensed"', '500 20px "Barlow Condensed"'].map((f) => document.fonts.load(f))).catch(() => {});
$('stage').appendChild(app.canvas);
let scene = new Scene(app, lv); const input = new Input($('stage'), opts); scene.reset(w);

let which = 'mercer';
function use(id: string, again = false) { const key = id + (again ? '+' : ''); if (which === key) return; which = key; lv = again ? regroup(levelOf(id)) : levelOf(id); scene.destroy(); scene = new Scene(app, lv); w = newWorld(lv); scene.reset(w); layout(); }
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

/** Does the next drag use a power, rather than leap or shoot? */
const casting = () => { const h = w.hero; return !!h.tool && !h.gun && (h.tool !== 'force' || h.st === 'pin') && canCast(h) && ready(h, h.tool); };
function castVec(a: Aim): [number, number] {
  const m = Math.hypot(a.dx, a.dy) || 1, k = w.hero.tool; const thr = k === 'force' || (k === 'tele' && w.hero.grip >= 0), L = thr ? 5 + a.power * (T.throwMax - 5) : k === 'tele' || k === 'laser' || k === 'ice' || k === 'blast' ? 5 : input.last === 'mouse' ? Math.min(T.reachFar * 1.4, m / (scene.world.scale.x * 48)) : 1 + a.power * (T.reachFar - 1); return [(a.dx / m) * L, (a.dy / m) * L - (thr ? 2.5 : 0)]; // a throw always has some lift, enough to clear a window sill
}
function castView(): CastView | null {
  const h = w.hero; if (mode !== 'play' || !casting() || h.tool === 'force' || h.grip >= 0) return null; const a = input.aim; if (h.tool === 'tele') { const v = a && castVec(a); return { k: 'tele', all: grabs(w), on: v ? grabAt(w, v[0], v[1]) : null }; } if (!a) return null; const [x, y] = castVec(a);
  if (h.tool === 'laser') return { k: 'laser', l: laserLine(w, x, y) }; if (h.tool === 'ice' || h.tool === 'blast') { const k = h.tool, m = Math.hypot(x, y) || 1, c = cone(w, k); return { k, a: Math.atan2(y, x), R: c.R, half: c.half, ids: coneMen(w, k, x, y), jump: k === 'blast' && has(w, 'blast.jump') && (h.st === 'air' || h.st === 'fly' || y / m > 0.6) }; }
  if (h.tool === 'shadow') return { k: 'shadow', s: shadowSpot(w, x, y) }; const X = h.x + x, Y = h.y - 0.9 + y; return { k: 'voice', x: X, y: Y, ids: hearers(w, X, Y + 0.6, voiceReach(w)).filter((g) => g.st === 'calm' || g.st === 'curious' || g.st === 'search').map((g) => g.id) };
}
let note = '', noteT = 0, noteKey = '';
function pickSlot(k?: PowerId) { if (mode !== 'play' || !k) return; input.cancel(); pend.pick = k; const u = w.ups.filter((q) => UPS[q].p === k).pop(), key = `p:${k}${u && real ? '/' + u : ''}`; if (POWERS[k].how && !taught.has(key)) { note = u && real ? `<b>${UPS[u].name}.</b> ${UPS[u].does}` : POWERS[k].how; noteKey = key; noteT = 6; } }
const usable = (): Target[] => (mode === 'play' && w.hero.st !== 'pin' ? targets(w) : []);
function prompts(): Prompt[] {
  if (mode !== 'play' || input.aim) return []; if (w.hero.st === 'pin') { const g = w.guards[w.hero.g]; return !g ? [] : [{ key: 'pin', x: w.hero.x, y: w.hero.y - 2.1, label: g.st === 'pinned' ? 'Knock out' : g.st === 'ko' ? 'He\u2019s out. Keep hitting to kill' : 'Dead', hot: g.st === 'pinned' }]; }
  if (casting() && input.aim) return [];
  const p: Prompt[] = usable().slice(0, 4).map((t, i) => ({ key: t.kind + ':' + t.id, x: t.x, y: t.y, label: t.label, hot: i === 0 })), s = stairsNear(w);
  if (s.up) p.push({ key: 'up', x: w.hero.x + 0.5, y: w.hero.y - 2.5, label: 'Up', hot: false }); if (s.down) p.push({ key: 'down', x: w.hero.x - 0.5, y: w.hero.y - 2.5, label: 'Down', hot: false }); return p;
}
let shown: Prompt[] = [];
const near = (x: number, y: number, R: number) => { let b: Prompt | null = null, d = R; for (const p of shown) { const [a, c] = scene.toScreen(p.x, p.y), q = Math.hypot(a - x, c - y); if (q < d) { d = q; b = p; } } return b; };
input.overPrompt = (x, y) => !!near(x, y, 26) || w.hero.st === 'pin'; input.heroAt = () => scene.toScreen(w.hero.x, w.hero.y - 0.8);
input.onLook = (dx, dy) => { const k = scene.world.scale.x * 48; scene.cam.panX = Math.max(-26, Math.min(26, scene.cam.panX - dx / k)); scene.cam.panY = Math.max(-14, Math.min(12, scene.cam.panY - dy / k)); };
let lastPick: PowerId | null = null;
input.onLeap = (a) => { if (mode === 'play' && casting()) { pend.cast = a; return; } if (mode === 'play' && w.hero.gun) { pend.shoot = a; return; } if (mode === 'play') { pend.leap = a; pend.age = 0; } };
const choose = (p: Prompt | undefined) => { if (!p) return; if (p.key === 'up' || p.key === 'down') { autoMy = p.key === 'up' ? -1 : 1; autoT = 8; return; } const t = usable().find((q) => q.kind + ':' + q.id === p.key); if (t) pend.use = t; };
input.onTap = (x, y) => {
  if (mode === 'replay') return endFilm(); if (mode !== 'play') return; if (w.hero.st === 'pin') { pend.hit = true; return; }
  const p = near(x, y, 58); if (p) choose(p); else if (input.last === 'touch') choose(shown.find((q) => q.key.startsWith('guard') || q.key.startsWith('tie') || q.key.startsWith('hostage')));
};
input.onKey = (k) => {
  if (k === 'plan') { if (mode === 'play') plan(); else if (mode === 'plan') go(); return; } if (k === 'done') { if (mode === 'plan') go(); else finish(); return; }
  if (k === 'pause') { if (mode === 'play') pause(); else if (mode === 'paused') resume(); else if (mode === 'replay') endFilm(); return; }
  if (k === 'restart') { if (!real && (mode === 'play' || mode === 'dead' || mode === 'won')) start(); return; }
  if (mode === 'plan') { if (k === 'hop' || k === 'use') go(); return; } if (mode === 'title') return; if (mode === 'won') { if (k === 'hop') { if (real) next(); else start(); } return; } if (mode === 'dead') { if (over > 0.4 && !real) start(); return; } if (mode === 'replay') return endFilm(); if (mode !== 'play') return;
  if (k === 'gun') { gun(); return; } if (k === 'p1' || k === 'p2' || k === 'p3') { pickSlot(slotted(w.hero.kit)[+k[1] - 1]); return; }
  if (k === 'cycle') { const l = slotted(w.hero.kit); pickSlot(l[(l.indexOf(w.hero.tool ?? lastPick!) + 1) % l.length]); return; }
  if (k === 'use') { if (w.hero.st === 'pin') pend.hit = true; else choose(shown[0]); }
  if (k === 'hop') { if (input.aim) return; const d = Math.abs(input.mx) > 0.2 ? Math.sign(input.mx) : 0; pend.leap = { dx: d * 0.75, dy: -1, power: 0.62 }; pend.age = 0; }
};
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, () => snd.unlock(), { passive: true, capture: true });

// ---------------------------------------------------------------- the clock

function handle() {
  for (const e of w.ev) {
    scene.event(w, e); if (e.k === 'glass') snd.play('glass'); if (e.k === 'shot') { snd.play('shot'); if (e.g < 0) buzz(45); }
    if (e.k === 'fx') {
      snd.play(e.name, e.v); const n = e.name;
      if (n === 'pounce') { freeze = T.hitstopPounce; pounces++; buzz(35); } if (n === 'kill' || n === 'crush') { freeze = T.hitstopKill; buzz(60); } if (n === 'punch') { freeze = Math.max(freeze, 0.035); buzz(15); } if (n === 'sleep' || n === 'tied') quiet++; if (n === 'shotdead') freeze = Math.max(freeze, 0.06); if (n === 'smash') { freeze = 0.07; buzz(90); } if (n === 'blocked') { freeze = 0.1; buzz(120); } if (n === 'volt') buzz(70); if (n === 'burn' || n === 'shatter') { freeze = Math.max(freeze, 0.08); buzz(60); } if (n === 'blast' || n === 'slam') { freeze = Math.max(freeze, 0.05); buzz(80); } if (n === 'laser') { freeze = Math.max(freeze, 0.05); buzz(40); }
      if ((ALL_POWERS as string[]).includes(n) || n === 'smash') { const k = 'p:' + (n === 'smash' ? 'force' : n); if (noteT > 0 && noteKey.split('/')[0] === k) teach(noteKey); if (!['volt', 'speed', 'hide', 'field', 'fly', 'tele'].includes(n)) noteT = 0; } if (n === 'draw') teach('draw'); if (n === 'yield') teach('yield'); if (n === 'crush') falls++;
      if (n === 'execute') { freeze = 0.16; buzz(160); } if (n === 'freed') buzz(25); if (n === 'wound') { freeze = 0.12; buzz(120); } if (n === 'death') { freeze = 0.2; buzz(260); } if (n === 'land' && (e.v ?? 0) > 4) buzz(12);
    }
  }
}
const buzz = (ms: number) => { if (mode === 'play') try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };
function tick() {
  if (mode === 'replay') { const c = film[filmI++]; if (!c) { if (filmI > film.length + 70) endFilm(); return void step(w, { mx: 0, my: 0 }); } step(w, c); handle(); return; }
  let c: Cmd = { mx: 0, my: 0 }; if (mode === 'plan') rec.push(c); // watching first is part of the attempt
  if (mode === 'play') {
    c = { mx: input.aim ? 0 : input.mx, my: autoT > 0 ? autoMy : input.my }; if (autoT > 0) { autoT--; if (w.hero.st === 'stairs') autoT = 0; }
    if (pend.leap) { if (canLeap(w.hero)) { const f = look(pend.leap); c.leap = f.vel; pend.leap = undefined; aimF = null; teach('leap'); } else if ((pend.age += DT) > 0.13) pend.leap = undefined; }
    if (pend.draw) { c.draw = true; pend.draw = undefined; } if (pend.shoot) { if (canShoot(w.hero)) { const s = sight(pend.shoot), m = Math.hypot(s.x2 - s.x, s.y2 - s.y) || 1; c.shoot = [(s.x2 - s.x) / m, (s.y2 - s.y) / m]; teach('shoot'); } pend.shoot = undefined; }
    if (pend.pick) { c.pick = lastPick = pend.pick; pend.pick = undefined; } if (pend.cast) { if (casting()) c.cast = castVec(pend.cast); pend.cast = undefined; }
    if (pend.use) { c.use = [pend.use.kind, pend.use.id]; pend.use = undefined; } if (pend.hit) { c.hit = true; pend.hit = undefined; }
    c = quantise(c); rec.push(c);
  }
  step(w, c); if (mode !== 'title') handle(); const th = w.guards.find((g) => g.st === 'threat'), n = th ? Math.ceil(th.t) : 0; if (n !== count) { if (n && count && mode === 'play') snd.play('tick'); count = n; } if (mode === 'plan' && w.stats.spotted) go();
}
let count = 0;
let prev = performance.now(), frames = 0, worst = 0;
function frame(now: number) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - prev) / 1000); if (frames++ > 30) worst = Math.max(worst, now - prev); prev = now;
  input.enabled = mode === 'play' || mode === 'replay'; input.poll();
  const still = mode === 'paused' || (mode === 'plan' && !first), live = mode === 'play', slow = live && !!input.aim && (casting() ? !pend.cast : w.hero.gun ? canShoot(w.hero) && !pend.shoot : canLeap(w.hero) && !pend.leap); let g = 0;
  scale = slow ? Math.max(T.slowmo, scale - dt * 14) : mode === 'dead' ? Math.min(1, scale + dt) : 1; snd.slow(slow);
  if (freeze > 0) freeze -= dt;
  else if (!still) { g = dt * scale; if ((pend.leap || pend.shoot || pend.draw || pend.cast || pend.pick) && acc < DT) acc = DT; acc += g; let n = 0; while (acc >= DT && n++ < 5) { acc -= DT; tick(); if (freeze > 0) { acc = 0; break; } } if (n >= 5) acc = 0; }
  const thrown = live && input.aim && casting() && (w.hero.tool === 'force' || w.hero.grip >= 0) ? throwForecast(w, castVec(input.aim)) : null, aim = thrown ?? (live && input.aim && !casting() && !w.hero.gun && canLeap(w.hero) ? look(input.aim) : null), shot = live && input.aim && canShoot(w.hero) ? sight(input.aim) : null; shown = prompts();
  scene.draw(w, freeze > 0 ? 1 : Math.min(1, acc / DT), dt, g, { aim, gun: shot, cast: castView(), prompts: shown, slow: slow ? 1 : 0 }); app.renderer.render(app.stage);
  scene.plan = mode === 'plan'; $('slow').style.opacity = slow ? '1' : '0'; hud(); teachStep(dt);
  if (mode !== 'title') snd.music(w.hero.st === 'dead' ? 0 : w.guards.some((q) => q.st === 'fight' || q.st === 'threat') ? 1.6 : w.guards.some((q) => q.st === 'search') ? 1 : w.guards.some((q) => q.st === 'curious') ? 0.6 : 0.2);
  if (live && w.over && lv.training) { practice(); return; }
  if (live && w.over) { over = 0; lastRec = rec.save(); mode = w.over === 1 ? 'dead' : 'won'; input.clear(); if (mode === 'dead') { scale = 0.25; hint.hidden = true; } }
  else if (mode === 'dead' || mode === 'won') { const b = over; over += dt; if (mode === 'dead' && b < 0.5 && over >= 0.5) showDead(); if (mode === 'won' && b < 1.5 && over >= 1.5) showPaper(); }
}

let hudKey = '', slotKey = '';
function slots() {
  const h = w.hero, l = mode === 'play' ? slotted(h.kit) : [], el = $('slots'), k = l.join() + w.ups.length; if (k !== slotKey) { slotKey = k; el.innerHTML = l.map((p) => `<button data-p="${p}" aria-label="${POWERS[p].name}${lethalOf(p, w.ups) ? ', lethal' : ''}"><b></b>${ICONS[p]}${lethalOf(p, w.ups) ? '<u></u>' : ''}</button>`).join(''); el.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); pickSlot(b.dataset.p as PowerId); })); }
  const full: Partial<Record<PowerId, number>> = { shadow: T.shadowWait, voice: T.voiceWait, tele: T.teleWait, volt: T.voltWait, laser: T.laserWait, ice: T.iceWait, blast: T.blastWait, speed: T.speedWait, hide: T.hideWait, field: T.fieldWait }, going: Partial<Record<PowerId, number>> = { speed: h.haste / lasts(w, 'speed'), hide: h.hid / lasts(w, 'hide'), field: h.field / lasts(w, 'field') };
  l.forEach((p, i) => { const b = el.children[i] as HTMLElement, wait = Math.max(0, h.wait[p] ?? 0), on = p === 'fly' ? h.st === 'fly' : p in going ? going[p]! > 0 : h.tool === p, c = (on ? 'on' : '') + ((wait > 0 && !on) || (p === 'fly' && h.fuel < 0.12) ? ' off' : ''), v = (p === 'fly' ? (h.fuel < 0.995 ? h.fuel : 0) : on && p in going ? going[p]! : full[p] && wait > 0 ? 1 - wait / full[p]! : 0).toFixed(2); if (b.className !== c) b.className = c; if (b.dataset.k !== v) { b.dataset.k = v; b.style.setProperty('--k', v); } });
  $('shield').toggleAttribute('hidden', mode !== 'play' || h.skin <= 0);
}
function hud() {
  slots();
  const k = w.guards.map((g) => (g.st === 'ko' ? 'k' : g.st === 'dead' ? 'd' : '.')).join('') + w.hostages.map((q) => q.st).join('') + w.hero.wounds + mode + w.cleared + w.hero.gun + w.hero.rounds + w.guards.map((g) => +g.tied).join(''); const s = input.stick, kn = $('knob'); kn.hidden = !s; if (s) { kn.style.left = s.x + 'px'; kn.style.top = s.y + 'px'; (kn.firstElementChild as HTMLElement).style.transform = `translate(${Math.max(-48, Math.min(48, s.dx))}px,${Math.max(-48, Math.min(48, s.dy))}px)`; }
  if (k === hudKey) return; hudKey = k; row.innerHTML = w.guards.map((g) => `<i class="${g.st === 'ko' ? (g.tied ? 'tied' : 'ko') : g.st === 'dead' ? 'dead' : ''}"></i>`).join('') + (w.hostages.length ? '<i class="gap"></i>' : '') + w.hostages.map((q) => `<i class="h ${q.st === 'dead' ? 'lost' : q.st === 'held' ? '' : 'free'}"></i>`).join(''); $('bgun').hidden = mode !== 'play' || !has(w, 'p.gun'); $('bgun').classList.toggle('on', w.hero.gun); $('bgun').querySelector('span')!.innerHTML = Array.from({ length: Math.round(T.rounds) }, (_, i) => `<i class="${i < w.hero.rounds ? '' : 'x'}"></i>`).join(''); $('bplan').hidden = mode !== 'play'; $('bdone').hidden = mode !== 'play' || !w.cleared; $('wound').hidden = w.hero.wounds !== 1 || mode !== 'play'; $('hud').hidden = mode === 'title'; $('bpause').hidden = mode !== 'play' && mode !== 'replay';
}

// ---------------------------------------------------------------- teaching, a line at a time

let hintT = 0; const teach = (k: string) => { taught.add(k); };
function teachStep(dt: number) {
  if (mode === 'replay') { hint.hidden = false; hint.innerHTML = 'Replay. Tap to stop'; return; } if (mode !== 'play') { if (mode !== 'paused') hint.hidden = true; return; } hintT += dt; const h = w.hero, tch = input.last === 'touch', pad = input.last === 'pad'; let s = '';
  if (Math.abs(h.x - lv.start.x) > 1.5) teach('walk'); if (w.guards.some((g) => g.st === 'ko' || g.st === 'dead')) { teach('hit'); }
  if (!taught.has('walk')) s = tch ? '<b>Slide your left thumb</b> to walk. Further to run' : pad ? '<b>Left stick</b> to move' : '<b>A and D</b> to walk. Hold Shift to run';
  else if (!taught.has('leap')) s = tch ? '<b>Drag on the right</b> to aim a leap. Let go to jump, or drag back to cancel' : pad ? '<b>Right stick</b> to aim, <b>right trigger</b> to leap' : '<b>Hold the mouse button</b> to aim a leap. Let go to jump';
  else if (h.st === 'pin' && !taught.has('hit')) s = tch ? '<b>Tap</b> to knock him out' : pad ? '<b>X</b> to knock him out' : '<b>Click</b> to knock him out';
  else if (!taught.has('hit') && hintT < 45) s = 'Leap <b>into a man</b> to flatten him. Windows won\u2019t stop you';
  else if (taught.has('hit') && !taught.has('sneak') && hintT < 90 && w.guards.some((g) => g.st === 'calm' && Math.abs(g.y - h.y) < 0.5 && Math.abs(g.x - h.x) < 9 && (h.x - g.x) * g.f < 0)) s = 'His back is turned. <b>Walk up quietly</b> and take him down';
  const th = w.guards.find((g) => g.st === 'threat'), ra = w.guards.some((g) => g.kind === 'look' && g.st === 'fight' && !g.radioed);
  if (noteT > 0) { noteT -= dt; s = note; if (noteT <= 0) teach(noteKey); }
  const yi = w.guards.some((g) => g.st === 'yield'), bat = w.guards.some((g) => g.kind === 'thug' && g.st === 'fight' && g.seen && !g.knows && !g.desperate);
  if (h.gun && taught.has('walk') && h.st !== 'pin') s = '';
  if (h.gun && !taught.has('shoot')) s = tch ? '<b>Drag on the right</b> to aim the pistol, let go to fire. The <b>whole building</b> will hear it' : pad ? '<b>Right stick</b> to aim, <b>right trigger</b> to fire. The <b>whole building</b> will hear it' : '<b>Hold the mouse button</b> to aim the pistol, let go to fire. The <b>whole building</b> will hear it';
  if (h.gun && h.rounds <= 0 && h.st !== 'pin' && !w.guards.some((g) => g.knows)) s = 'Empty. They don\u2019t know that yet, so <b>don\u2019t pull the trigger</b> in front of anyone';
  if (bat && has(w, 'p.gun') && !h.gun && !taught.has('yield')) s = tch ? 'He\u2019s only got a bat. <b>Draw your pistol</b> before he reaches you' : `He\u2019s only got a bat. <b>${pad ? 'LB' : 'Q'}</b> to draw your pistol before he reaches you`;
  if (yi) s = 'He\u2019s given up. Walk over and <b>tie him up</b>. Fire the pistol and he\u2019ll fight instead';
  if (w.cleared) s = w.guards.some((g) => g.st === 'ko') ? `All clear. <b>Finish</b> when you\u2019re ready. Anyone still breathing is at your mercy` : 'All clear. <b>Finish</b> when you\u2019re ready';
  else if (th) s = 'He\u2019ll shoot when it runs out. <b>Take him down</b>, or <b>get out of sight</b> and he\u2019ll calm down';
  else if (ra) s = 'He\u2019s calling it in. <b>Stop him</b> before he finishes';
  else if (taught.has('leap') && w.hostages.length && !taught.has('free') && w.hostages.some((q) => q.st === 'held' && Math.abs(q.y - h.y) < 0.6 && Math.abs(q.x - h.x) < 5)) s = '<b>Untie them</b> and they\u2019ll run for it, if the way out is clear';
  if (w.hostages.some((q) => q.st === 'free')) teach('free');
  if (h.st === 'cling' && h.y > h.py) teach('slide'); if (h.st === 'cling' && !taught.has('slide') && hintT > 1) s = tch ? 'You\u2019ll hold on here. <b>Pull down</b> to slide, or leap away' : pad ? 'You\u2019ll hold on here. <b>Left stick down</b> to slide' : 'You\u2019ll hold on here. <b>S</b> to slide down';
  if (quiet) teach('sneak'); if (hint.innerHTML !== s) hint.innerHTML = s; hint.hidden = !s;
}

// ---------------------------------------------------------------- screens

function show(html: string, shade: boolean, bind: Record<string, () => void> = {}) {
  panel.innerHTML = html; panel.className = 'on' + (shade ? ' shade' : ''); for (const [k, f] of Object.entries(bind)) panel.querySelector<HTMLElement>(`[data-k="${k}"]`)?.addEventListener('click', (e) => { e.stopPropagation(); snd.play('tap'); f(); });
}
const hide = () => { panel.className = ''; panel.innerHTML = ''; };
function begin(m: Mode, g = gear()) { noteT = 0; first = true; w = newWorld(lv, ...g); scene.reset(w); scene.snap(w); acc = 0; scale = 1; freeze = 0; pend = { age: 0 }; autoT = 0; pounces = quiet = falls = 0; aimF = null; over = 0; mode = m; input.clear(); hide(); scene.title = m === 'title'; }
function start() { if (realTune) { Object.assign(T, realTune); realTune = null; } booked = false; rec = new Recorder(lv.id, ...gear(), which.endsWith('+')); hintT = 0; begin('play'); }
/** Look the whole building over first, with everyone going about their business. */
function enter() { start(); mode = 'plan'; brief(); }
/** Practice. */
function job(id: string) { real = false; use(id); enter(); }

// ---------------------------------------------------------------- the night

/** Answer a call for real. */
function answer(id: string) { real = true; use(id); enter(); }
const killsBy = (k: PowerId, ups: string[]) => { const l = lethalOf(k, ups); return l ? `<u class="lethal">${l}</u>` : fallsOf(k, ups) ? '<u>Only falls kill</u>' : ''; };
/** One choice: a new power, or something one you have can grow into. */
function card(k: string): string {
  if (k in POWERS) { const p = POWERS[k as PowerId]; return `<button data-k="${k}"><i>New power</i><span class="n">${ICONS[k as PowerId]}${p.name}</span><span>${p.does}</span><em>${p.catch}</em>${killsBy(k as PowerId, [])}</button>`; }
  const u = UPS[k], icon = u.p ? ICONS[u.p] + (u.and ? ICONS[u.and] : '') : '', tag = u.and ? `${POWERS[u.p!].name} and ${POWERS[u.and].name.toLowerCase()} together` : u.p ? `Grows ${POWERS[u.p].name.toLowerCase()}` : 'New trick', after = u.lethal ? `<u class="lethal">${u.lethal}</u>` : k === 'laser.melt' || k === 'ice.hold' ? '<u>No longer lethal</u>' : '';
  return `<button data-k="${k}"${u.and ? ' class="both"' : ''}><i>${tag}</i><span class="n">${icon}${u.name}</span><span>${u.does}</span>${u.not ? `<em>Rules out ${UPS[u.not].name}</em>` : ''}${after}</button>`;
}
/** What you've become so far: each power and what it has grown. */
const mine = () => (run.kit.length ? `<div class="mine">${run.kit.map((k) => `<span>${ICONS[k]}<b>${POWERS[k].name}</b>${run.ups.filter((u) => UPS[u].p === k).map((u) => UPS[u].name).join(', ')}</span>`).join('')}${run.ups.filter((u) => !UPS[u].p).map((u) => `<span><b>${UPS[u].name}</b></span>`).join('')}</div>` : '');
const TINT: Record<string, string> = { lobby: '#c98a48', store: '#8b8069', bay: '#8f9b88', office: '#d2a868', gallery: '#dcc197', bed: '#b06a80', pent: '#d18a52' };
/** A little cutaway of the building, for its card: what's lit, and where the hostages are. */
function sketch(l: Level): string {
  const B = l.building, x0 = B.x0 - 3.4, y0 = B.y0 - 2, w = B.x1 - B.x0 + 6.8, h = l.deep - y0 + 0.4, q = (a: number, b: number, c: number, d: number, f: string) => `<rect x="${a.toFixed(1)}" y="${b.toFixed(1)}" width="${(c - a).toFixed(1)}" height="${(d - b).toFixed(1)}" fill="${f}"/>`;
  return `<svg class="cut" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" aria-hidden="true">${l.rooms.map((o) => q(o.x0, o.y0, o.x1, o.y1, o.on ? TINT[o.style] : '#1c2648')).join('')}${l.solids.filter((s) => s.k === 'slab' || s.k === 'hut').map((s) => q(s.x0, s.y0, s.x1, s.y1, '#5d76b8')).join('')}${l.hostages.map((o) => `<circle cx="${o.x}" cy="${o.y - 0.9}" r=".8" fill="#2ff3d0" stroke="#070b18" stroke-width=".3"/>`).join('')}</svg>`;
}
/** Start the night, or pick it up where you left off. */
function tonight() {
  real = true; if (!run.on) { run = newRun(); run.on = true; run.offer = origins(Math.random); saveRun(); } begin('title');
  if (run.done.length >= CALLS) return ending(false); if (run.offer.length) return pickOne();
  const ids = scout(run, Math.random), n = run.done.length + 1; saveRun();
  show(`<div class="offer"><div class="top"><h2>Call ${n} of ${CALLS}</h2><button class="b q" data-k="back">Stop for now</button></div><p${run.city.length > 1 ? ' hidden' : ''}>${n === 1 ? 'Three calls at once. You can only answer one.' : n === CALLS ? 'Last one before dawn. Which?' : 'You can only answer one of these.'}</p>${mine()}${run.city.length ? `<div class="city">${run.city.map((k) => `<span><b>${CITY[k].name}.</b> ${CITY[k].does}</span>`).join('')}</div>` : ''}<div class="jobs${run.city.length > 1 ? ' tight' : ''}">${ids.map((id) => { const l = levelOf(id); return `<button data-k="${id}">${sketch(l)}<b>${l.name}</b>${l.brief}</button>`; }).join('')}</div></div>`, true, { back: title, ...Object.fromEntries(ids.map((id) => [id, () => answer(id)])) });
}
function pickOne() {
  const a = !run.kit.length; show(`<div class="offer"><div class="top"><h2>${a ? 'What can you do?' : 'You\u2019ve earned this. Choose one'}</h2><button class="b q" data-k="back">Stop for now</button></div>${a ? '<p>It starts small. It won\u2019t stay that way.</p>' : mine()}<div class="trio">${run.offer.map(card).join('')}</div></div>`, true, { back: title, ...Object.fromEntries(run.offer.map((k) => [k, () => { take(run, k); saveRun(); tonight(); }])) });
}
/** Put a finished call in the books, once: the reward, and what the city makes of it. */
function book(t: ReturnType<typeof tally>, a: string, b: string) {
  if (booked) return; booked = true; run.done.push({ id: t.id, a, b, dead: t.dead, saved: t.saved, lost: t.lost, left: t.left });
  if (run.done.length < CALLS) { adapt(run, { glass: t.windows, dark: (t.spotted ? 0 : 1) + (w.lights.some((l, i) => lv.rooms[i].on && !l) ? 1 : 0), dead: t.dead, hard: Math.max(0, t.ko - quiet) + t.rammed }); run.offer = t.left ? [] : rewards(run, Math.random); run.next = []; } saveRun();
}
const next = () => tonight();
function ending(dead: boolean) {
  const [n, line] = renown(run), s = (f: (d: Run['done'][0]) => number) => run.done.reduce((a, d) => a + f(d), 0); real = true;
  const html = `<div class="paper"><div class="mast"><b>The Morning Ledger</b><span>${dead ? 'Obituaries' : 'Dawn edition'}</span></div><h2>${dead ? `${n} is dead` : `City wakes up to ${n}`}</h2><p>${line}</p><div class="facts"><span><b>${run.done.length}</b> of ${CALLS} calls answered</span><span><b>${s((d) => d.saved)}</b> hostages saved</span><span><b>${s((d) => d.lost)}</b> lost</span><span><b>${s((d) => d.dead)}</b> killed</span></div>${run.done.length ? `<ol class="clips">${run.done.map((d) => `<li>${d.a}</li>`).join('')}</ol>` : ''}<div class="row"><button class="b" data-k="again">New night</button>${dead ? '<button class="b q" data-k="film">See what happened</button>' : ''}<button class="b q" data-k="out">Main menu</button></div></div>`;
  run.on = false; saveRun(); show(html, true, { again: tonight, out: title, film: () => play(lastRec, 'dead') });
}
/** Practice: any powers you like, grown any way you like. */
function powers(back: () => void) {
  const n = slotted(night.kit).length, rows = Object.keys(UPS).filter((u) => !UPS[u].p || (night.kit.includes(UPS[u].p!) && (!UPS[u].and || night.kit.includes(UPS[u].and!))));
  const again = (f: () => void) => () => { const y = panel.querySelector('.card')!.scrollTop; f(); keep(); powers(back); panel.querySelector('.card')!.scrollTop = y; };
  show(`<div class="card" style="max-width:760px"><div class="head"><h2>Powers</h2><button class="b" data-k="ok">Done</button></div><p style="margin:0 0 10px;font-size:18px;color:#cdd6ee">Practice with any three. What they can grow into is underneath.</p><div class="grid">${ALL_POWERS.map((k) => `<button data-k="${k}" class="${night.kit.includes(k) ? 'on' : ''}">${ICONS[k]}<span><b>${POWERS[k].name}</b>${POWERS[k].does}${killsBy(k, night.ups)}</span></button>`).join('')}</div><h3>Grown</h3><div class="grid ups">${rows.map((u) => `<button data-k="${u}" class="${night.ups.includes(u) ? 'on' : ''}">${UPS[u].p ? ICONS[UPS[u].p!] : ''}<span><b>${UPS[u].name}</b>${UPS[u].does}</span></button>`).join('')}</div></div>`, true, {
    ok: back,
    ...Object.fromEntries(ALL_POWERS.map((k) => [k, again(() => { const i = night.kit.indexOf(k); if (i >= 0) night.kit.splice(i, 1); else if (POWERS[k].use === 'keep' || n < SLOTS) night.kit.push(k); else night.kit[night.kit.indexOf(slotted(night.kit)[0])] = k; })])),
    ...Object.fromEntries(rows.map((u) => [u, again(() => { if (night.ups.includes(u)) night.ups = night.ups.filter((q) => q !== u && UPS[q].needs !== u); else { night.ups = night.ups.filter((q) => q !== UPS[u].not && (!UPS[u].not || UPS[q].needs !== UPS[u].not)); const need = UPS[u].needs; if (need && !night.ups.includes(need)) night.ups = [...night.ups.filter((q) => q !== UPS[need].not && UPS[q].needs !== UPS[need].not), need]; night.ups = [...night.ups, u]; } })])),
  });
}
function plan() { first = false; input.clear(); mode = 'plan'; brief(); }
function brief() { show(`<div class="brief"><div><h2>${lv.name}</h2><p>${first ? lv.call : `Everything has stopped. Yellow lines are where each man walks${lv.hostages.length ? ', green rings are hostages' : ''}.`}</p></div>${!real && first ? '<button class="b q" data-k="pow">Choose powers</button>' : ''}<button class="b" data-k="go">${first ? 'Go in' : 'Back to it'}</button></div>`, false, { go, pow: () => powers(enter) }); panel.classList.add('plan'); }
function go() { hide(); mode = 'play'; }
function finish() { if (mode === 'play' && w.cleared && !w.over) pend.use = { kind: 'exit', id: -1, x: 0, y: 0, label: '' }; }
const men = (id: string) => { const l = LEVELS[id](), f = featsFor(l.hostages.length), n = f.filter(([k]) => feats[`${id}.${k}`]).length; return `<button data-k="${id}"><b>${l.name}</b>${l.brief}<i>${n ? `${n} of ${f.length} done` : 'New'}</i></button>`; };
function title() {
  real = false; begin('title'); const n = run.on ? run.done.length : 0;
  show(`<div class="title"><h1>Collateral</h1><p>${run.on && run.kit.length ? `You\u2019re ${n ? `${n} ${n === 1 ? 'call' : 'calls'} into` : 'at the start of'} the night, with ${run.kit.map((k) => POWERS[k].name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : 'Six calls between dusk and dawn. You start with one small power. The city notices how you use it.'}</p><div class="row main"><button class="b" data-k="night">${run.on && run.kit.length ? 'Carry on' : 'Start the night'}</button><button class="b q" data-k="prac">Practice</button><button class="b q" data-k="set">Settings</button></div><small>Prototype ${VERSION}: buildings that build themselves</small></div>`, false, { night: tonight, prac: practice, set: () => settings(title) });
}
function practice() {
  real = false; begin('title'); show(`<div class="offer"><div class="top"><h2>Practice</h2><button class="b q" data-k="back">Back</button></div><p>${night.kit.length ? 'With ' + night.kit.map((k) => POWERS[k].name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' : 'Any building, any powers. Nothing here counts towards a night.'}</p><div class="jobs">${JOBS.map(men).join('')}</div><div class="row" style="margin-top:12px"><button class="b q" data-k="any">New building</button><button class="b q" data-k="code">Enter a code</button><button class="b q" data-k="roof">Training roof</button><button class="b q" data-k="pow">Choose powers</button></div></div>`, true, { back: title, pow: () => powers(practice), any: () => job(newCode(SORTS[Math.floor(Math.random() * SORTS.length)], Math.floor(Math.random() * 6), Math.random)), code: enterCode, ...Object.fromEntries(Object.keys(LEVELS).map((k) => [k, () => job(k)])) });
}
/** Every building has a code, so a good or a broken one can be found again. */
function enterCode() {
  show('<div class="card" style="max-width:460px"><h2>Enter a building\u2019s code</h2><input id="code" class="code" placeholder="bank-7k3f-2" autocapitalize="none" autocomplete="off" spellcheck="false" aria-label="Building code"><p id="nocode" style="font-size:18px;margin:8px 0 12px;color:#cdd6ee">You\u2019ll find it on the pause screen.</p><div class="row"><button class="b" data-k="ok">Go there</button><button class="b q" data-k="back">Back</button></div></div>', true, { back: practice, ok: () => { const c = $<HTMLInputElement>('code').value.trim().toLowerCase(); if (isCode(c)) job(c); else $('nocode').textContent = 'That isn\u2019t a building\u2019s code. They look like bank-7k3f-2.'; } });
}
function copyCode() { const b = panel.querySelector('[data-k=copy]')!; void navigator.clipboard?.writeText(lv.id).then(() => (b.textContent = 'Copied ' + lv.id), () => { /* it's on the button anyway */ }); }
function pause() { mode = 'paused'; input.clear(); snd.slow(false); show('<div class="card" style="max-width:380px"><h2>Paused</h2><div class="row" style="flex-direction:column;align-items:stretch"><button class="b" data-k="on">Carry on</button>' + (real ? '' : '<button class="b q" data-k="re">Start again</button><button class="b q" data-k="pow">Change powers</button><button class="b q" data-k="out">Other buildings</button>') + (isCode(lv.id) ? `<button class="b q" data-k="copy">Copy code ${lv.id}</button>` : '') + '<button class="b q" data-k="set">Settings</button>' + (real ? '<button class="b q" data-k="quit">Give up the night</button>' : '') + '</div></div>', true, { on: resume, pow: () => powers(enter), re: start, out: practice, set: () => settings(pause), copy: copyCode, quit: giveUp }); }
function giveUp() { show('<div class="card" style="max-width:420px"><h2>Give up the night?</h2><p style="font-size:19px;margin:0 0 14px">You\u2019ll lose your powers and start again from the first call.</p><div class="row"><button class="b" data-k="no">Keep going</button><button class="b q" data-k="yes">Give up</button></div></div>', true, { no: pause, yes: () => { run = newRun(); saveRun(); title(); } }); }
function resume() { hide(); mode = 'play'; }
function showDead() {
  const l = ['He saw you coming.', 'Capes are not bulletproof.', 'Somebody heard that.', 'Next time, from behind.', 'The city will need another one.'][w.tick % 5];
  if (real) { run.on = false; saveRun(); return show(`<div class="died"><h2>Dead</h2><p>${l}</p><div class="row"><button class="b" data-k="obit">Read the obituary</button><button class="b q" data-k="film">See what happened</button></div></div>`, false, { obit: () => ending(true), film: () => play(lastRec, 'dead') }); }
  show(`<div class="died"><h2>Dead</h2><p>${l}</p><div class="row"><button class="b" data-k="re">Again</button><button class="b q" data-k="film">See what happened</button><button class="b q" data-k="out">Other buildings</button></div></div>`, false, { re: start, out: practice, film: () => play(lastRec, 'dead') });
}
function showPaper() {
  const t = tally(w, pounces, quiet, falls), [a, b] = headline(t), list = featsFor(t.hostages), id = (k: string) => `${t.id}.${k}`, got = t.left ? [] : list.filter(([, , f]) => f(t)).map(([k]) => id(k)), fresh = got.filter((k) => !feats[k]); if (!isCode(t.id)) { got.forEach((k) => (feats[k] = true)); mem.set('feats', feats); } if (real) book(t, a, b); const s = Math.round(t.time);
  show(`<div class="paper"><div class="mast"><b>The Morning Ledger</b><span>Late city edition</span></div><h2>${a}</h2><p>${b}</p><div class="facts"><span><b>${t.ko}</b> knocked out</span>${t.tied ? `<span><b>${t.tied}</b> tied up</span>` : ''}<span><b>${t.dead}</b> killed</span>${t.hostages ? `<span><b>${t.saved} of ${t.hostages}</b> hostages saved</span>` : ''}<span><b>${t.windows}</b> ${t.windows === 1 ? 'window' : 'windows'}</span><span>Spotted <b>${t.spotted}</b> ${t.spotted === 1 ? 'time' : 'times'}</span><span><b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></span></div>${real ? `${run.news ? `<div class="also"><b>${CITY[run.news].news}</b> ${CITY[run.news].sub}</div>` : ''}${t.left ? '<p class="earn">You left before it was finished, so there\u2019s nothing to show for it.</p>' : ''}` : ''}<div class="feats">${(real ? [] : list).map(([k, n]) => `<span class="${fresh.includes(id(k)) ? 'new' : feats[id(k)] ? 'had' : ''}">${n}</span>`).join('')}</div><div class="row">${real ? `<button class="b" data-k="next">${run.done.length >= CALLS ? 'Dawn' : t.left ? 'Next call' : 'Choose your reward'}</button>` : '<button class="b" data-k="re">Again</button>'}<button class="b q" data-k="film">Watch it back</button>${real ? '' : '<button class="b q" data-k="out">Other buildings</button>'}</div></div>`, true, { re: start, next, out: practice, film: () => play(lastRec, 'won') });
}
function play(s: string, back: Mode) { const d = load(s); use(d.lv, d.again); realTune ??= { ...T }; Object.assign(T, DEFAULTS, d.tune); film = d.cmds; filmI = 0; after = back; begin('replay', [d.kit, d.ups, d.city]); while (filmI < film.length - 1) { const c = film[filmI]; if (c.mx || c.my || c.leap || c.use) break; step(w, c); filmI++; } scene.snap(w); } // skip the watching
function endFilm() { if (realTune) { Object.assign(T, realTune); realTune = null; } if (after === 'title') return title(); const back = after; mode = back; over = 9; hint.hidden = true; if (back === 'dead') showDead(); else { filmToEnd(); showPaper(); } }
function filmToEnd() { while (filmI < film.length) { step(w, film[filmI++]); handle(); } freeze = 0; }

const NAMES: Partial<Record<keyof Tuning, [string, number, number]>> = {
  leapMax: ['Leap strength', 9, 18], gravity: ['Gravity', 12, 36], slowmo: ['Speed while aiming', 0, 0.3], run: ['Run speed', 4, 10], walk: ['Walk speed', 1.5, 5], slide: ['Slide grip', 10, 80], hitstopPounce: ['Pounce freeze', 0, 0.2], hitstopKill: ['Kill freeze', 0, 0.3], shake: ['Camera shake', 0, 2],
  rounds: ['Pistol rounds (from the next attempt)', 0, 30], holdUp: ['Distance to hold a man up from', 1, 6], threat: ['Hostage countdown', 2, 12], deadlyFall: ['Fall that kills a man, metres', 1.5, 8], noticeNear: ['Notice time, near', 0.1, 1.5], noticeFar: ['Notice time, far', 0.2, 2.5], aimSteady: ['Gunman aim time', 0.15, 1.2], reload: ['Gunman reload', 0.3, 2], seeLit: ['Sight in the light', 5, 16], seeDim: ['Sight outdoors', 2, 10], guardRun: ['Gunman run speed', 2, 6],
};
function settings(back: () => void) {
  const rows = (Object.entries(NAMES) as [keyof Tuning, [string, number, number]][]).map(([k, [n, a, b]]) => `<label class="set"><span>${n}</span><input type="range" data-t="${k}" min="${a}" max="${b}" step="${k === 'rounds' ? 1 : (b - a) / 100}" value="${T[k]}"><output>${+T[k].toFixed(2)}</output></label>`).join('');
  show(`<div class="card"><div class="head"><h2>Settings</h2><button class="b" data-k="ok">Done</button></div>
<label class="set"><span>Sound</span><input type="range" id="svol" min="0" max="1" step="0.05" value="${opts.vol}"></label>
<label class="set"><span>Aim help (nudges near misses on to gunmen)</span><input type="checkbox" id="sas" ${opts.assist ? 'checked' : ''}></label>
<label class="set"><span>Slingshot aiming (drag backwards)</span><input type="checkbox" id="ssl" ${opts.sling ? 'checked' : ''}></label>
<details><summary>Controls</summary><div class="keys">Touch: left thumb moves, right thumb drags to aim, tap to use. The pistol button draws it, then drag to aim and let go to fire. Powers sit beside it: some work at a tap, the rest change what the next drag does. Two fingers on the right side look around. On a wall, pull down to slide.<br>Keyboard and mouse: A/D walk, Shift run, W/S stairs and drainpipes, S slide down a wall, hold and release the mouse to leap, E use or hit, Space hop, Q pistol, 1 to 3 powers, M plan, Enter finish, R restart, Esc pause.<br>Controller: left stick moves, right stick aims, right trigger leaps, X use or hit, A hop, LB pistol, LT next power, Y plan, D-pad up finish.</div></details>
<details><summary>Tuning: change how it feels</summary>${rows}<div class="row"><button class="b q" data-k="def">Put it all back</button></div></details>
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
$('bplan').addEventListener('click', plan); $('bdone').addEventListener('click', finish);
$('bpause').addEventListener('click', () => (mode === 'replay' ? endFilm() : pause()));
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') pause(); snd.hush(true); } else { snd.hush(false); prev = performance.now(); } });
// on a turned screen the browser would scroll along the wrong axis, so do it by hand
let drag: { el: HTMLElement; y: number; id: number } | null = null; const ly = (e: PointerEvent) => window.innerWidth - e.clientX;
panel.addEventListener('pointerdown', (e) => { const el = (e.target as HTMLElement).closest<HTMLElement>('.card,.paper,.offer'); if (input.rotated && el && !(e.target as HTMLElement).closest('input')) drag = { el, y: ly(e), id: e.pointerId }; });
window.addEventListener('pointermove', (e) => { if (drag && e.pointerId === drag.id) { drag.el.scrollTop -= ly(e) - drag.y; drag.y = ly(e); } });
for (const k of ['pointerup', 'pointercancel']) window.addEventListener(k, () => (drag = null));
// no zooming the page: pinch, double tap or trackpad
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });
$('stage').addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
window.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });

title(); requestAnimationFrame(frame);
Object.assign(window, { __game: { get w() { return w; }, get mode() { return mode; }, get worst() { const v = worst; worst = 0; return v; }, get frames() { return frames; }, get scene() { return scene; }, input, snd, job, night, get run() { return run; }, saveRun, tonight, answer, enter, pickSlot, T, play: (s: string) => play(s, 'title'), rec: () => rec.save(), forecast, leapVel } });
