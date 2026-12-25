import type { Graphics } from 'pixi.js';
import type { Sound } from './audio';
import { figure, worn, type LookId } from './looks';
import type { PowerId } from './sim/powers';
import { AMMO } from './sim/powers';
import { DT, type Cmd, type World } from './sim/sim';
import { amble, doom, ENDS, flat, HOME, JUMP, marks, spring, STAGES, tireless, TRAP, type Tip } from './sim/tutor';
import type { Level } from './sim/level';
import { carry } from './sim/ups';
import { pose, type Pose } from './view/figure';
import type { Scene } from './view/scene';

export interface Host {
  w(): World; scene(): Scene; snd: Sound; by(): 'touch' | 'pad' | 'mouse'; /** A week's already under way. */ busy(): boolean;
  load(l: Level, kit: PowerId[]): void; mode(m: 'play' | 'scene'): void; step(c: Cmd): void;
  show(html: string, shade: boolean, bind: Record<string, () => void>): void; hide(): void; /** All over. Straight into the week, or back to the menu? */ over(go: boolean): void;
}
const $ = (id: string) => document.getElementById(id)!, N: Cmd = { mx: 0, my: 0 }, lerp = (a: number, b: number, k: number) => a + (b - a) * k, clamp = (v: number) => Math.max(0, Math.min(1, v));
type Phase = '' | 'card' | 'play' | 'trap' | 'doomed' | 'paper' | 'home' | 'leap' | 'name';
type Walk = { a: Parameters<typeof amble>[0]; to: number; v: number; wait: number; then?: () => void };

/** One night as the city's greatest hero, and then somebody else's. */
export class Tutor {
  on = false; private phase: Phase = ''; private i = 0; private n = 0; private t = 0; private saidT = 0; private idle = 0; private won = 0; private line = -1; private walks: Walk[] = []; private was: LookId = 'rags'; private sprung = 0; private shut = 0; private seen = false; private acc = 0; private wail = 0;
  constructor(private h: Host) {
    $('cut').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if ((e.target as HTMLElement).id === 'cskip') this.skip(); else if (!(e.target as HTMLElement).closest('button')) this.tap(); });
  }
  /** What the hero's wearing isn't up to you tonight. */
  start() { this.was = worn.id; this.on = true; worn.id = 'splendid'; this.stage(0); }
  skip() { this.end(false); }
  again() { this.stage(this.i, true); }
  get scripted() { return this.phase === 'trap' || this.phase === 'home' || this.phase === 'leap' || this.phase === 'name'; }
  private end(go: boolean) { this.on = false; this.phase = ''; worn.id = this.was; this.say(''); this.cut(''); this.h.scene().act = null; this.h.snd.slow(false); this.h.over(go); }
  private cut(c: string, html = '') { $('cut').hidden = !c; $('cut').className = c; $('cutc').innerHTML = html; }
  private say(s: string, who = 'me', wait = false) {
    const el = $('say'); el.hidden = !s; el.className = `${who}${wait ? ' wait' : ''}`; void el.offsetWidth; el.classList.add('on'); el.innerHTML = s && who !== 'me' ? `<b>${who === 'lord' ? 'The Landlord' : 'Hostage'}</b>${s}` : s; this.saidT = wait ? Infinity : Math.max(3.4, s.split(' ').length * 0.42);
  }
  private stage(i: number, again = false) {
    const S = STAGES[i]; this.i = i; this.n = 0; this.won = 0; this.idle = 0; this.line = -1; this.walks = []; this.sprung = 0; this.h.load(S.level(), S.kit); const w = this.h.w(); if (S.id === 'alley') for (const g of w.guards) g.st = 'away';
    this.phase = 'card'; this.t = 0; this.say(''); this.h.mode('scene'); this.cut('dark', `<div class="cap">${figure('splendid')}<p>${again ? 'That didn\u2019t happen. From the top.' : S.card}</p></div>`); this.h.snd.play('shutter');
  }
  /** Anywhere on the screen, or any button that would normally do something. */
  tap() {
    if (this.t < 0.35) return; if (this.phase === 'card') { this.phase = 'play'; this.cut(''); this.h.mode('play'); this.h.snd.play('tap'); this.speak(); } else if (this.phase === 'trap' && this.line >= 0 && TRAP[this.line].s) this.next();
  }
  private speak() { const s = STAGES[this.i].steps[this.n]?.say; if (s) this.say(s); }
  /** Every frame you're in charge: what the line at the top should say. */
  tip(dt: number): string {
    const w = this.h.w(), S = STAGES[this.i]; if ((this.saidT -= dt) <= 0) this.say(''); if (this.phase !== 'play') return '';
    if (S.id !== 'alley' && w.hostages.some((q) => q.st === 'dead')) { if ((this.won += dt) > 1.4) this.again(); return ''; }
    while (this.n < S.steps.length && S.steps[this.n].done(w)) { this.n++; this.idle = 0; if (this.n < S.steps.length) this.speak(); else if (S.id === 'alley') { this.trap(); return ''; } else this.say(S.out); }
    if (this.n >= S.steps.length) { if ((this.won += dt) > Math.max(2.4, S.out.split(' ').length * 0.36)) this.stage(this.i + 1); return ''; }
    this.idle = w.hero.kit.some((k) => AMMO[k] && !w.hero.ammo[k]) && w.hero.st === 'ground' ? this.idle + dt : 0; if (this.idle > 1.6) for (const k of S.kit) if (AMMO[k]) w.hero.ammo[k] = carry(k, []);
    const q = S.steps[this.n].tip, t: Tip = typeof q === 'function' ? q(w) : q; return typeof t === 'string' ? t : t[this.h.by() === 'touch' ? 0 : this.h.by() === 'pad' ? 1 : 2];
  }
  /** After every tick of it: his luck runs out. */
  after(w: World) { tireless(w); if (this.phase === 'doomed') doom(w, (w.tick - this.sprung) * DT); }

  // ---------------------------------------------------------------- the trap
  private trap() {
    const w = this.h.w(), h = w.hero; this.phase = 'trap'; this.say(''); this.h.mode('scene'); this.cut('film'); Object.assign(h, { st: 'ground', tool: null, vx: 0, vy: 0, y: 0, py: 0, px: h.x, field: 0, kit: [], ammo: {} }); h.f = Math.sign(w.hostages[0].x - h.x) || 1; w.smoke = []; this.next();
  }
  private next() {
    const w = this.h.w(), h = w.hero, sc = this.h.scene(), snd = this.h.snd, L = TRAP[++this.line]; this.t = 0;
    if (!L) { this.phase = 'doomed'; sc.act = null; this.say(''); this.cut(''); for (const q of this.walks) q.a.x = q.a.px = q.to; this.walks = []; spring(w); this.sprung = w.tick; sc.bare = true; this.h.mode('play'); return; }
    const cam = (x: number, y: number, z: number) => { sc.act = { cam: { x, y, z } }; }, out = (ids: number[]) => { for (const m of marks().filter((q) => ids.includes(q.id))) { const g = w.guards[m.id], d = w.lv.guards[m.id]; Object.assign(g, { st: 'fight', x: d.x, px: d.x, y: d.y, py: d.y, top: d.y, vx: 0, seen: true, wary: 1, f: d.f, cd: 99, aimT: 0 }); this.walks.push({ a: g, to: m.x, v: g.boss ? 1.9 : 4.4, wait: 0.12 * (m.id % 5), then: () => { g.f = Math.sign(h.x - g.x) || 1; } }); } };
    if (L.at === 'wide') cam(0, -2.2, 1.2);
    if (L.at === 'run') { const q = w.hostages[0]; q.st = 'free'; cam((q.x + h.x) / 2 + 1, -1.5, 0.72); this.walks.push({ a: q, to: ENDS.r + 1.6, v: 4.2, wait: 1.5, then: () => { q.st = 'safe'; q.out = 99; } }); w.doors[2].open = true; }
    if (L.at === 'left') { cam(-6.4, -2.7, 0.98); w.doors[0].open = w.doors[1].open = true; snd.play('burst'); out([0, 1, 2, 3, 4]); h.f = -1; }
    if (L.at === 'right') { cam(6.4, -2.7, 0.98); w.doors[2].open = w.doors[3].open = true; snd.play('burst'); out([5, 6, 7, 8, 9]); h.f = 1; }
    if (L.at === 'lord') { cam(ENDS.r - 1.8, -1.5, 0.66); out([10]); snd.play('sting'); }
    if (L.at === 'cut') { cam(h.x, -1.3, 0.55); snd.play('dark'); snd.play('flyend'); sc.act!.draw = (g, _hand, S) => { const k = clamp(this.t / 1.1), a = k < 0.7 ? 0.5 + Math.sin(this.t * 34) * 0.4 : (1 - k) * 2; if (k < 1) g.circle(h.x * S, (h.y - 0.9) * S, (1.5 - k * 1.2) * S).stroke({ width: 7 * (1 - k) + 1, color: 0xffd34d, alpha: a }).circle(h.x * S, (h.y - 0.9) * S, (1.2 - k) * S).fill({ color: 0xffd34d, alpha: a * 0.18 }); }; }
    if (L.s) this.say(L.s, L.w || 'me', true); else this.say('');
  }
  /** A frame with nobody at the controls. Gives back how much time went by. */
  roll(dt: number): number {
    this.t += dt; const w = this.h.w(); this.walks = this.walks.filter((q) => { if ((q.wait -= dt) > 0) return true; if (!amble(q.a, q.to, q.v, dt)) return true; q.a.px = q.a.x; q.a.vx = 0; q.then?.(); return false; });
    if (this.phase === 'trap' && !TRAP[this.line].s && this.t > 1.5) this.next(); if (this.phase === 'home') return this.home(w, dt); if (this.phase === 'leap' || this.phase === 'name') return this.out(w, dt); return dt;
  }
  get mood() { return this.phase === 'trap' && this.line > 1 ? 1.6 : 0.2; }

  // ---------------------------------------------------------------- what the city makes of it
  dead() {
    const w = this.h.w(), ko = w.guards.filter((g) => g.st === 'ko' || g.st === 'dead').length; this.phase = 'paper'; this.say(''); this.h.snd.play('title');
    this.h.show(`<div class="paper"><div class="mast"><b>The Morning Ledger</b><span>Black edition</span></div><h2>Captain Splendid is dead</h2><p>Shot in Tallow Alley. He had told this paper it couldn\u2019t happen.</p><div class="facts"><span><b>${w.guards.length}</b> gunmen</span><span><b>${ko}</b> knocked out</span><span><b>1</b> cape, folded</span></div><div class="also"><b>The city has no hero</b>Who will step up to take his place?</div><div class="row"><button class="b" data-k="next">Meanwhile\u2026</button></div></div>`, true, { next: () => this.flat() });
  }
  private flat() { this.h.hide(); worn.id = 'rags'; this.h.load(flat(), []); this.phase = 'home'; this.t = 0; this.seen = false; this.wail = 2.2; this.h.w().hero.f = 1; this.h.mode('scene'); this.cut('film quiet'); }
  /** Reads it, puts it down, goes to the window. */
  private home(w: World, dt: number) {
    const h = w.hero, t = this.t, sc = this.h.scene(), rest = h.y, SIT = pose({ hip: [-0.06, 0.52], neck: [-0.02, 1.03], head: [0.07, 1.21], hr: [0.36, 0.9], hl: [0.34, 0.86], fl: [0.3, 0], fr: [0.4, 0] });
    if ((this.wail -= dt) <= 0 && !this.seen) { this.wail = 3.5; this.h.snd.play('faraway'); }
    let p: Pose | undefined; const lay = clamp((t - 4.2) / 0.7), up = t > 5.6;
    if (t < 4.2) p = { ...SIT, head: [0.07 + Math.sin(t * 0.9) * 0.01, 1.2] }; else if (!up) p = pose({ ...SIT, neck: [0.06, 1.0], head: [0.17, 1.17], hr: [0.36 + lay * 0.42, 0.9 - lay * 0.02], hl: [0.2, 0.7] });
    else if (t < 6.3) p = pose({}); else if (!this.seen) { if (amble(h, HOME.pane - 0.62, 2.1, dt)) { this.seen = true; this.shut = t; } }
    else if (t < this.shut + 2) { h.vx = 0; h.px = h.x; p = pose({ hr: [0.4, 1.36], neck: [0.06, 1.4], head: [0.14, 1.6] }); }
    else if (h.x > HOME.sill + 0.02) { amble(h, HOME.sill, 1.7, dt); h.f = 1; this.shut = t - 2; }
    else if (t < this.shut + 2.6) p = pose({ hip: [-0.14, 0.52], neck: [0.16, 0.96], head: [0.27, 1.13], hl: [-0.42, 0.72], hr: [0.3, 0.22], fl: [-0.34, 0], fr: [0.28, 0] });
    else { this.phase = 'leap'; this.t = 0; this.acc = 0; sc.act = { back: sc.act?.back, draw: (g, _q, S) => { this.lights(g, S, rest); this.sheet(g, S, 1, _q, rest); } }; this.h.step({ ...N, leap: JUMP }); return dt; }
    const k = clamp(t / 4.2), e = k * k * (3 - 2 * k), out = clamp((t - 6) / 3.5); sc.act = { cam: { x: lerp(lerp(h.x + 0.35, h.x + 1.4, e), h.x + 0.2, out), y: rest - lerp(1.05, 1.5, e), z: lerp(0.34, 0.72, e) }, pose: p,
      back: (g, S) => { const x = HOME.chair - 0.08, B = (a: number, b: number, c: number, d: number, col: number) => g.rect((x + a) * S, (rest - d) * S, (c - a) * S, (d - b) * S).fill(col); B(-0.24, 0, -0.18, 0.44, 0x4a3324); B(0.18, 0, 0.24, 0.44, 0x4a3324); B(-0.26, 0.42, 0.26, 0.5, 0x6b4a2c); B(-0.28, 0.48, -0.2, 1.1, 0x6b4a2c); },
      draw: (g, hand, S) => { this.lights(g, S, rest); this.sheet(g, S, lay, hand, rest); } };
    return dt;
  }
  /** The front page, held up and then not. */
  private sheet(g: Graphics, S: number, lay: number, hand: [number, number], y: number) {
    if (lay >= 1) { const x = HOME.table + 0.15; g.poly([x, y - 0.8, x + 0.62, y - 0.8, x + 0.66, y - 0.765, x - 0.04, y - 0.765].map((v) => v * S)).fill(0xf2ead8); return; }
    const [X, Y] = hand, a = -0.28 - lay * 1.1, c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number) => [X + (u * c - v * s) * S, Y + (u * s + v * c) * S], R = (u0: number, v0: number, u1: number, v1: number, col: number) => g.poly([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)].flat()).fill(col);
    R(-0.04, -0.44, 0.36, 0.1, 0xf2ead8); R(-0.01, -0.41, 0.33, -0.385, 0x16130f); R(-0.01, -0.36, 0.33, -0.29, 0x16130f); R(-0.01, -0.27, 0.24, -0.2, 0x16130f); R(-0.01, -0.17, 0.15, 0.06, 0x8a93a8); R(0.05, -0.12, 0.1, 0.06, 0x2f4fb0); R(0.03, -0.09, 0.05, 0.05, 0xffd34d); g.circle(...(P(0.075, -0.135) as [number, number]), 0.02 * S).fill(0xe2ad88); for (let i = 0; i < 6; i++) R(0.18, -0.165 + i * 0.038, i === 5 ? 0.26 : 0.33, -0.15 + i * 0.038, 0x9a9282);
  }
  /** Something's going on outside. Slow, and soft. */
  private lights(g: Graphics, S: number, y: number) {
    const on = this.phase === 'home' ? clamp((this.t - 1.6) / 3) : 1, k = 0.5 + 0.5 * Math.sin(performance.now() / 620); for (const [col, a] of [[0xff3b4e, k], [0x3f7bff, 1 - k]] as const) g.poly([HOME.pane, y - 3.1, HOME.pane, y - 0.1, 2.4, y, 2.4, y - 1.6].map((v) => v * S)).fill({ color: col, alpha: 0.13 * a * on }).rect((HOME.pane - 0.12) * S, (y - 3.1) * S, 0.1 * S, 3 * S).fill({ color: col, alpha: 0.6 * a * on });
  }
  /** Through it. */
  private out(w: World, dt: number) {
    const broke = w.panes.some((p) => p.st !== 0), sc = this.h.scene(), v = this.phase === 'name' ? 0.035 : broke ? 0.16 : 1; if (!broke) this.t = 0; this.h.snd.slow(broke && this.phase === 'leap');
    sc.act = { ...sc.act, cam: { x: w.hero.x + (this.phase === 'name' ? 0.4 : 0.8), y: w.hero.y - 0.9, z: broke ? 0.62 : 0.8 } }; this.acc += dt * v; while (this.acc >= DT) { this.acc -= DT; this.h.step(N); }
    if (this.phase === 'leap' && broke && this.t > 1.05) { this.phase = 'name'; this.t = 0; this.h.snd.slow(false); this.h.snd.play('sting'); this.cut('name', `<h1>Collateral</h1><div class="row"><button class="b" data-k="go">${this.h.busy() ? 'Carry on' : 'Start the week'}</button><button class="b q" data-k="menu">Main menu</button></div>`); for (const [k, go] of [['go', true], ['menu', false]] as const) $('cutc').querySelector(`[data-k=${k}]`)!.addEventListener('click', () => { this.h.snd.play('tap'); this.end(go); }); }
    return dt * v;
  }
  /** For testing: straight to a stage, or to the end. */
  jump(i: number | 'home') { if (!this.on) this.start(); if (i === 'home') this.flat(); else { this.stage(i); this.t = 1; } }
}
