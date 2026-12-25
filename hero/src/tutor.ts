import type { Graphics } from 'pixi.js';
import type { Sound } from './audio';
import { worn, type LookId } from './looks';
import type { PowerId } from './sim/powers';
import { cloneWorld, down, DT, upright, type Cmd, type World } from './sim/sim';
import { amble, BOSS, doom, ENDS, flat, GANG, HOME, hush, JUMP, marks, RIFLES, SLIPS, sky, splendid, spring, STAGES, street, TRAP, type Slip, type Tip } from './sim/tutor';
import type { Level } from './sim/level';
import { pose, type Pose } from './view/figure';
import type { Scene } from './view/scene';

export interface Host {
  w(): World; scene(): Scene; snd: Sound; by(): 'touch' | 'pad' | 'mouse'; /** A week's already under way. */ busy(): boolean;
  load(l: Level, kit: PowerId[]): void; /** Back to how things were. */ put(w: World): void; mode(m: 'play' | 'scene'): void; step(c: Cmd): void;
  show(html: string, shade: boolean, bind: Record<string, () => void>): void; hide(): void; /** All over. Straight into the week, or back to the menu? */ over(go: boolean): void;
}
const $ = (id: string) => document.getElementById(id)!, N: Cmd = { mx: 0, my: 0 }, lerp = (a: number, b: number, k: number) => a + (b - a) * k, clamp = (v: number) => Math.max(0, Math.min(1, v)), soft = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const mix = (a: Pose, b: Pose, k: number): Pose => { const m = (p: [number, number], q: [number, number]): [number, number] => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; return { hip: m(a.hip, b.hip), neck: m(a.neck, b.neck), head: m(a.head, b.head), hl: m(a.hl, b.hl), hr: m(a.hr, b.hr), fl: m(a.fl, b.fl), fr: m(a.fr, b.fr), rot: lerp(a.rot, b.rot, k) }; };
/** On the way down, and then down. It's his first night. */
const FALL = pose({ hip: [0, 0.8], neck: [0.12, 1.3], head: [0.2, 1.48], hl: [-0.34, 1.5], hr: [0.5, 1.5], fl: [-0.3, 0.3], fr: [0.2, 0.1] }), FLAT = pose({ rot: -1.53, hip: [-0.05, 0.88], neck: [-0.05, 1.4], head: [-0.02, 1.62], hl: [-0.08, 1.95], hr: [0, 1.12], fl: [-0.08, -0.04], fr: [-0.03, 0.02] });
type Phase = '' | 'play' | 'redo' | 'trap' | 'doomed' | 'paper' | 'home' | 'leap' | 'name';
type Walk = { a: Parameters<typeof amble>[0]; to: number; v: number; wait: number; then?: () => void };
/** What he falls back on when it goes wrong. */
type Save = { w: World; i: number };

/** One night as the city's greatest hero, and then somebody else's. */
export class Tutor {
  on = false; private phase: Phase = ''; private i = 0; private n = 0; private t = 0; private saidT = 0; private won = 0; private line = -1; private walks: Walk[] = []; private was: LookId = 'rags'; private sprung = 0; private shut = 0; private acc = 0; private wail = 0; private v = 1;
  private save: Save | null = null; private back = false; private slipT = 0; private told = new Map<Slip, number>(); private still = 0; private leapY = 0; private flying = false; private watch = new Map<number, string>(); private shotT = 0; private shotN = 0; private left = 3; private last = ''; private rear = -99; private flatout = false; private laid = 0;
  constructor(private h: Host) {
    $('cut').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if ((e.target as HTMLElement).id === 'cskip') this.skip(); else if (!(e.target as HTMLElement).closest('button')) this.tap(); });
  }
  /** What the hero's wearing isn't up to you tonight. */
  start() { this.was = worn.id; this.on = true; worn.id = 'splendid'; this.h.load(street(), []); this.save = null; this.told.clear(); this.cut('open'); this.enter(0); this.phase = 'play'; this.h.mode('play'); this.rear = -99; this.keep(); }
  skip() { this.end(false); }
  get scripted() { return this.phase === 'trap' || this.phase === 'home' || this.phase === 'leap' || this.phase === 'name'; }
  /** How far between one tick and the next to draw it. Slowed right down, there's a long way between them. */
  get alpha() { return this.phase === 'leap' || this.phase === 'name' ? clamp(this.acc / DT) : this.scripted ? 1 : 0; }
  private end(go: boolean) { this.on = false; this.phase = ''; worn.id = this.was; this.say(''); this.cut(''); this.h.scene().act = null; this.h.snd.slow(false); this.h.over(go); }
  private cut(c: string, html = '') { $('cut').hidden = !c; $('cut').className = ''; if (c) void $('cut').offsetWidth; $('cut').className = c; $('cutc').innerHTML = html; }
  private say(s: string, who = 'me', wait = false) {
    const el = $('say'); el.hidden = !s; el.className = `${who}${wait ? ' wait' : ''}`; void el.offsetWidth; el.classList.add('on'); el.innerHTML = s && who !== 'me' ? `<b>${who === 'lord' ? 'The Landlord' : 'Hostage'}</b>${s}` : s; this.saidT = wait ? Infinity : Math.max(3.4, s.split(' ').length * 0.42);
  }
  // ---------------------------------------------------------------- the street
  /** The next bit of it. Nothing stops, nothing loads. */
  private enter(i: number) {
    const S = STAGES[i], w = this.h.w(), h = w.hero; this.i = i; this.n = 0; this.won = 0; this.still = 0; this.watch.clear(); h.kit = S.kit.slice(); if (h.tool && !h.kit.includes(h.tool)) h.tool = null; if (!h.kit.includes('field')) h.field = 0; w.ups = h.kit.includes('laser') ? ['laser.pierce'] : []; splendid(w); hush(w, i); this.speak(); this.back = true;
  }
  /** Remember it like this. */
  private keep() { this.save = { w: cloneWorld(this.h.w()), i: this.i }; this.back = false; }
  /** Let me tell that bit again. */
  again(why: Slip = 'dead') { if (!this.save || this.phase !== 'play') return; this.phase = 'redo'; this.t = 0; this.h.mode('scene'); this.cut('wink'); this.quip(why, true); }
  private restore() { const s = this.save!, i = s.i; this.h.put(cloneWorld(s.w)); this.rear = -99; this.i = i; this.n = 0; this.won = 0; this.still = 0; this.watch.clear(); }
  private quip(k: Slip, now = false) { if (!now && (this.slipT > 0 || (this.saidT > 0 && this.saidT !== Infinity && this.saidT > 1.6))) return; const n = this.told.get(k) ?? 0, l = SLIPS[k]; this.told.set(k, n + 1); this.say(l[n % l.length]); this.slipT = 6; }
  /** Anywhere on the screen, or any button that would normally do something. */
  tap() { if (this.t < 0.35) return; if (this.phase === 'trap' && this.line >= 0 && TRAP[this.line].s) this.next(); }
  private speak() { const s = STAGES[this.i].steps[this.n]?.say; if (s) this.say(s); }
  private word(t: Tip) { return typeof t === 'string' ? t : t[this.h.by() === 'touch' ? 0 : this.h.by() === 'pad' ? 1 : 2]; }
  /** Every frame you're in charge: what the line at the top should say. */
  tip(dt: number): string {
    const w = this.h.w(), S = STAGES[this.i]; if ((this.saidT -= dt) <= 0) this.say(''); this.slipT -= dt; if (this.phase !== 'play') return '';
    if ($('cut').className === 'open' && (this.t += dt) > 1.2) this.cut('');
    if (w.hostages.some((q) => q.st === 'dead')) { if ((this.won += dt) > 0.9) this.again('lost'); return ''; }
    if (this.back && ['ground', 'fly'].includes(w.hero.st)) this.keep();
    while (this.n < S.steps.length && S.steps[this.n].done(w)) { this.n++; this.still = 0; if (this.n < S.steps.length) this.speak(); else if (S.id === 'alley') { this.trap(); return ''; } else this.say(S.out); }
    if (this.n >= S.steps.length) { this.won += dt; if (this.won > 2.4 && STAGES[this.i + 1].from(w)) this.enter(this.i + 1); else return this.won > 0.8 && S.go ? this.word(S.go) : ''; return ''; }
    const h = w.hero; this.still = h.st === 'ground' && Math.abs(h.vx) < 0.1 && !h.tool ? this.still + dt : 0; if (this.still > 13) { this.still = 0; this.quip('idle'); }
    if (h.st === 'strike' && this.last) return this.last; const q = S.steps[this.n].tip; return (this.last = this.word(typeof q === 'function' ? q(w) : q));
  }
  /** After every tick of it. He never tires, and he always has something to say for himself; then his luck runs out. */
  after(w: World) {
    if (this.phase === 'doomed') return doom(w, (w.tick - this.sprung) * DT); if (this.phase !== 'play') return; const S = STAGES[this.i], h = w.hero, over = this.n >= S.steps.length, gate = over ? STAGES[this.i + 1]?.gate ?? 1e9 : S.gate; splendid(w); hush(w, this.i); this.h.scene().view = S.id === 'eyes' && !over && h.x > 100.5 && h.y < -12 ? { x: 111.6, y: -12.2, z: 1.6 } : null;
    if (h.x > gate && h.st !== 'pin') { h.x = gate; h.vx = Math.min(0, h.vx); if (h.st === 'air' || h.st === 'fly' || Math.abs(h.x - h.px) < 0.02) this.quip('gate'); }
    this.rear = Math.max(this.rear, Math.min(S.back ?? -99, h.x)); if (h.x < this.rear && h.st !== 'pin') { h.x = this.rear; h.vx = Math.max(0, h.vx); this.quip('back'); }
    const top = sky(h.x); if (h.y < top && (h.st === 'fly' || h.st === 'air')) { h.y = Math.min(top, h.y + 6 * DT); h.vy = Math.max(0, h.vy); this.quip('sky'); } if (w.ev.some((e) => e.k === 'fx' && e.name === 'flyend')) this.quip('spent', true);
    for (const i of S.men) { const g = w.guards[i], was = this.watch.get(i); if (was !== undefined && was !== g.st) { if (g.st === 'threat') this.quip('threat', true); else if (g.st === 'fight' && was !== 'stun' && (S.id === 'quiet' || S.id === 'held')) this.quip('seen', true); } this.watch.set(i, g.st); }
    for (const e of w.ev) if (e.k === 'fx' && e.name === 'blocked' && h.field <= 0) this.quip('hurt');
    if (h.st === 'air') { if (!this.flying) { this.flying = true; this.leapY = h.y; } this.leapY = Math.min(this.leapY, h.y); } else if (this.flying) {
      this.flying = false; if (h.st === 'ground' && h.y - this.leapY > 4 && h.y > -0.3) this.quip('fell', true); else if (h.st === 'ground' && h.leapt && !over && S.men.some((i) => upright(w.guards[i]) && Math.abs(w.guards[i].y - h.y) < 0.6 && Math.abs(w.guards[i].x - h.x) < 5) && this.n > 0) this.quip('missed'); }
    if (S.id === 'eyes') { const up = S.men.filter((i) => !down(w.guards[i])).length; if (w.ev.some((e) => e.k === 'fx' && e.name === 'laser')) { this.shotT = 0.7; this.shotN = this.left; } else if (this.shotT > 0 && (this.shotT -= DT) <= 0 && up === this.shotN && up) this.quip('wide', true); this.left = up; }
  }

  // ---------------------------------------------------------------- the trap
  private trap() {
    const w = this.h.w(), h = w.hero; this.phase = 'trap'; this.h.scene().view = null; this.t = 0; this.line = -1; this.walks = []; this.say(''); this.h.mode('scene'); this.cut('film'); Object.assign(h, { st: 'ground', tool: null, vx: 0, vy: 0, y: 0, py: 0, px: h.x, field: 0, kit: [], ammo: {} }); h.f = Math.sign(w.hostages[1].x - h.x) || 1; w.smoke = []; this.next();
  }
  private next() {
    const w = this.h.w(), h = w.hero, sc = this.h.scene(), snd = this.h.snd, L = TRAP[++this.line], M = ENDS.mid; this.t = 0;
    if (!L) { this.phase = 'doomed'; sc.act = null; this.say(''); this.cut(''); this.walks = []; spring(w); this.sprung = w.tick; sc.bare = true; this.h.mode('play'); return; }
    const cam = (x: number, y: number, z: number) => { sc.act = { cam: { x, y, z } }; }, doors = (s: number) => { snd.play('burst'); w.doors.forEach((d, i) => { const x = w.lv.doors[i].x; if (Math.abs(x - M) < 12 && Math.sign(x - M) === s) d.open = true; }); };
    const out = (l: number[]) => { for (const m of marks().filter((q) => l.includes(q.id - GANG))) { const g = w.guards[m.id], d = w.lv.guards[m.id]; Object.assign(g, { st: 'fight', x: d.x, px: d.x, y: d.y, py: d.y, top: d.y, vx: 0, seen: true, wary: 1, f: d.f, cd: 99, aimT: 0 }); this.walks.push({ a: g, to: m.x, v: g.id === BOSS ? 1.9 : 4.4, wait: 0.14 * (m.id % 5), then: () => { g.f = Math.sign(h.x - g.x) || 1; } }); } };
    if (L.at === 'wide') cam(M, -2.2, 1.2);
    if (L.at === 'face') cam(w.guards[BOSS].x - 0.7, -1.45, 0.56);
    if (L.at === 'run') { const q = w.hostages[1]; q.st = 'free'; cam((q.x + h.x) / 2 + 1, -1.5, 0.72); this.walks.push({ a: q, to: ENDS.r + 1.6, v: 4.2, wait: 1.5, then: () => { q.st = 'safe'; q.out = 99; } }); w.doors.forEach((d, i) => { if (Math.abs(w.lv.doors[i].x - ENDS.r) < 0.5 && w.lv.doors[i].y > -1) d.open = true; }); }
    if (L.at === 'left') { cam(M - 6.4, -2.7, 0.98); doors(-1); out([0, 1, 2, 3, 4]); h.f = -1; }
    if (L.at === 'right') { cam(M + 6.4, -2.7, 0.98); doors(1); out([5, 6, 7, 8, 9]); h.f = 1; }
    if (L.at === 'lord') { cam(ENDS.r - 1.8, -1.5, 0.66); out([10]); snd.play('sting'); h.f = 1; }
    if (L.at === 'up') { cam(M, ENDS.top + 0.4, 1.3); out([11, 12]); snd.play('click'); const eye = (g: Graphics, S: number) => { const k = soft((this.t - 0.5) / 0.7); if (k > 0) for (const i of RIFLES) { const e = w.guards[i], x = e.x + e.f * 0.75, y = e.y - 1.4; g.moveTo(x * S, y * S).lineTo(lerp(x, h.x, k) * S, lerp(y, -1, k) * S).stroke({ width: 3, color: 0xff3b4e, alpha: 0.75 }); } }; sc.act!.draw = (g, _q, S) => eye(g, S); }
    if (L.at === 'cut') { cam(h.x, -1.3, 0.55); snd.play('dark'); snd.play('flyend'); sc.act!.draw = (g, _hand, S) => { const k = clamp(this.t / 1.1), a = k < 0.7 ? 0.5 + Math.sin(this.t * 34) * 0.4 : (1 - k) * 2; if (k < 1) g.circle(h.x * S, (h.y - 0.9) * S, (1.5 - k * 1.2) * S).stroke({ width: 7 * (1 - k) + 1, color: 0xffd34d, alpha: a }).circle(h.x * S, (h.y - 0.9) * S, (1.2 - k) * S).fill({ color: 0xffd34d, alpha: a * 0.18 }); }; }
    if (L.s) this.say(L.s, L.w || 'me', true); else this.say('');
  }
  /** A frame with nobody at the controls. Gives back how much time went by. */
  roll(dt: number): number {
    this.t += dt; const w = this.h.w(); this.walks = this.walks.filter((q) => { if ((q.wait -= dt) > 0) return true; if (!amble(q.a, q.to, q.v, dt)) return true; q.a.px = q.a.x; q.a.vx = 0; q.then?.(); return false; });
    if (this.phase === 'redo') { if ((this.saidT -= dt) <= 0) this.say(''); if (this.t > 0.42 && this.t - dt <= 0.42) this.restore(); if (this.t > 0.85) { this.phase = 'play'; this.cut(''); this.h.mode('play'); } return this.t < 0.42 ? dt * 0.2 : 0; }
    if (this.phase === 'trap' && !TRAP[this.line].s && this.t > (TRAP[this.line].at === 'up' ? 1.9 : 1.1) && (!this.walks.length || this.t > 3.4)) this.next(); if (this.phase === 'home') return this.home(w, dt); if (this.phase === 'leap' || this.phase === 'name') return this.out(w, dt); return dt;
  }
  /** Who counts, at the top of the screen. Nobody gives the ending away. */
  get men() { const w = this.h.w(); return this.phase === 'doomed' || this.phase === 'paper' ? w.guards.filter((g) => g.id >= GANG && g.st !== 'away') : this.phase === 'play' || this.phase === 'redo' ? STAGES[this.i].men.map((k) => w.guards[k]) : []; }
  get held() { const w = this.h.w(), k = STAGES[this.i]?.id === 'held' ? 0 : STAGES[this.i]?.id === 'alley' ? 1 : -1; return (this.phase !== 'play' && this.phase !== 'redo') || k < 0 ? [] : [w.hostages[k]]; }
  get mood() { return this.phase === 'trap' && this.line > 1 ? 1.6 : 0.2; }

  // ---------------------------------------------------------------- what the city makes of it
  dead() {
    const w = this.h.w(), l = w.guards.filter((g) => g.id >= GANG), ko = l.filter(down).length; this.phase = 'paper'; this.say(''); this.h.snd.play('title');
    this.h.show(`<div class="paper"><div class="mast"><b>The Morning Ledger</b><span>Black edition</span></div><h2>Captain Splendid is dead</h2><p>Shot in Tallow Alley. He had told this paper it couldn\u2019t happen.</p><div class="facts"><span><b>${l.length}</b> gunmen</span><span><b>${ko}</b> knocked out</span><span><b>1</b> cape, folded</span></div><div class="also"><b>The city has no hero</b>Who will step up to take his place?</div><div class="row"><button class="b" data-k="next">Meanwhile\u2026</button></div></div>`, true, { next: () => this.flat() });
  }
  /** The same front page, in somebody else's hands. */
  private flat() {
    const card = document.querySelector<HTMLElement>('#card .paper, .paper')?.cloneNode(true) as HTMLElement | undefined; this.h.hide(); this.say(''); worn.id = 'rags'; this.h.load(flat(), []); this.phase = 'home'; this.t = 0; this.shut = 0; this.laid = 0; this.v = 1; this.flatout = false; this.wail = 1.2; const h = this.h.w().hero; h.f = 1; this.h.mode('scene'); this.cut('film quiet');
    if (card) { card.querySelector('.row')?.remove(); const box = document.createElement('div'); box.className = 'fold'; box.append(card); $('cutc').append(box); setTimeout(() => box.remove(), 1000); }
  }
  /** Reads it, looks up, gets up, leaves it on the table as he goes by, and stops at the window. Then he doesn't stop. */
  private home(w: World, dt: number) {
    const h = w.hero, t = this.t, sc = this.h.scene(), y = h.y, SIT = pose({ hip: [-0.06, 0.52], neck: [-0.02, 1.03], head: [0.07, 1.21], hr: [0.36, 0.92], hl: [0.33, 0.86], fl: [0.3, 0], fr: [0.4, 0] }), LOOK = pose({ ...SIT, neck: [0, 1.05], head: [0.12, 1.25], hr: [0.38, 0.78], hl: [0.3, 0.74] }), RISE = pose({ hip: [0.12, 0.7], neck: [0.34, 1.16], head: [0.46, 1.32], hr: [0.6, 0.86], hl: [0.4, 0.72], fl: [0.24, 0], fr: [0.38, 0] }), STAND = pose({ hip: [0.2, 0.88], neck: [0.24, 1.42], head: [0.28, 1.62], hr: [0.48, 0.92], hl: [0.1, 0.8], fl: [0.16, 0], fr: [0.38, 0] });
    if ((this.wail -= dt) <= 0 && t < 8) { this.wail = 3.5; this.h.snd.play('faraway'); }
    let p: Pose | undefined; const UP = 3.7, WALK = UP + 0.95, stop = HOME.sill - 1;
    if (t < 2.9) p = { ...SIT, head: [0.07 + Math.sin(t * 0.9) * 0.01, 1.2] }; else if (t < UP) p = mix(SIT, LOOK, soft((t - 2.9) / 0.4)); else if (t < UP + 0.5) p = mix(LOOK, RISE, soft((t - UP) / 0.5)); else if (t < WALK) { p = mix(RISE, STAND, soft((t - UP - 0.5) / 0.45)); if (t + dt >= WALK) { h.x = h.px = h.x + 0.24; p = undefined; } }
    else if (!this.shut) { if (amble(h, stop, 1.9 * Math.min(1, 0.35 + (t - WALK) * 1.6) * Math.min(1, 0.25 + (stop - h.x) * 1.4), dt) || stop - h.x < 0.03) { h.vx = 0; h.px = h.x; this.shut = t; } }
    else if (t < this.shut + 1.7) { h.vx = 0; h.px = h.x; p = mix(pose({}), pose({ neck: [0.05, 1.41], head: [0.12, 1.61], hl: [-0.1, 0.82], hr: [0.16, 0.84] }), soft((t - this.shut) / 0.5)); if (t > this.shut + 1.3) p = mix(p, pose({ hip: [-0.06, 0.74], neck: [0.14, 1.22], head: [0.24, 1.4], hl: [-0.3, 0.84], hr: [0.3, 0.8], fl: [-0.26, 0], fr: [0.16, 0] }), soft((t - this.shut - 1.3) / 0.4)); }
    else if (h.x < HOME.sill - 0.05) amble(h, HOME.sill, Math.min(5.6, 2.4 + (t - this.shut - 1.7) * 12), dt);
    else { this.phase = 'leap'; this.t = 0; this.acc = 0; this.v = 1; sc.act = { cam: sc.act?.cam, back: sc.act?.back, glow: (g, S) => this.beams(g, S, y), draw: (g, _hand, S) => this.cars(g, S) }; this.h.step({ ...N, leap: JUMP }); return dt; }
    const lay = (this.laid = Math.max(this.laid, t < WALK ? 0 : soft((h.x - (HOME.table - 0.55)) / 0.5))); if (lay > 0 && lay < 1) p = undefined;
    const e = soft(t / 4.4), o = soft((t - WALK) / 3.6), near = this.shut ? soft((t - this.shut) / 1.6) : 0; sc.act = { cam: { x: lerp(lerp(HOME.chair + 0.35, HOME.chair + 1.5, e), HOME.sill - 0.2, o) + near * 0.5, y: y - lerp(1.05, 1.5, e), z: lerp(0.34, 0.74, e) + near * 0.06 }, pose: p,
      back: (g, S) => { const x = HOME.chair - 0.08, B = (a: number, b: number, c: number, d: number, col: number) => g.rect((x + a) * S, (y - d) * S, (c - a) * S, (d - b) * S).fill(col); B(-0.24, 0, -0.18, 0.44, 0x4a3324); B(0.18, 0, 0.24, 0.44, 0x4a3324); B(-0.26, 0.42, 0.26, 0.5, 0x6b4a2c); B(-0.28, 0.48, -0.2, 1.1, 0x6b4a2c); if (lay > 0.85) this.sheet(g, S, lay, [0, 0], y); },
      glow: (g, S) => this.beams(g, S, y), draw: (g, hand, S) => { this.cars(g, S); if (lay <= 0.85) this.sheet(g, S, lay, hand, y); /* once it's down, he walks past in front of it */ } };
    return dt;
  }
  /** The front page, held up, then left on the table on the way past. `lay` is how far down it's got. */
  private sheet(g: Graphics, S: number, lay: number, hand: [number, number], y: number) {
    const k = lay, tx = HOME.table + 0.3, ty = y - 0.79, X = lerp(hand[0] / S, tx, k), Y = lerp(hand[1] / S, ty, k) - Math.sin(k * Math.PI) * 0.06, a = -0.28 * (1 - k), flat = lerp(1, 0.07, k), c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number) => { const V = v * flat, U = u - k * v * 0.12; return [(X + U * c - V * s) * S, (Y + U * s + V * c) * S]; }, R = (u0: number, v0: number, u1: number, v1: number, col: number) => g.poly([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)].flat()).fill(col);
    R(-0.04, -0.44, 0.36, 0.1, 0xf2ead8); if (k > 0.96) return; R(-0.01, -0.41, 0.33, -0.385, 0x16130f); R(-0.01, -0.36, 0.33, -0.29, 0x16130f); R(-0.01, -0.27, 0.24, -0.2, 0x16130f); R(-0.01, -0.17, 0.15, 0.06, 0x8a93a8); R(0.05, -0.12, 0.1, 0.06, 0x2f4fb0); R(0.03, -0.09, 0.05, 0.05, 0xffd34d); if (k < 0.1) g.circle(...(P(0.075, -0.135) as [number, number]), 0.02 * S).fill(0xe2ad88); for (let i = 0; i < 6; i++) R(0.18, -0.165 + i * 0.038, i === 5 ? 0.26 : 0.33, -0.15 + i * 0.038, 0x9a9282);
  }
  private clock() { return this.phase === 'home' ? this.t : this.beat; } private beat = 0;
  /** Two of them, lights turning. Red comes round, then blue. */
  private lamp(i: number, red: boolean) { const a = this.clock() * 5.2 + i * 1.9 + (red ? 0 : Math.PI); return { a, k: Math.max(0, Math.cos(a)) ** 3 }; }
  private at(i: number) { const come = this.phase === 'home' ? 1 - soft((this.t - 1.4 - i * 0.9) / 2.6) : 0; return 17 + i * 11 + come * 30; }
  /** The cars, down in the street. */
  private cars(g: Graphics, S: number) {
    for (const i of [0, 1]) { const x = this.at(i), R = (a: number, b: number, c: number, d: number, col: number, al = 1) => g.rect((x + a) * S, -d * S, (c - a) * S, (d - b) * S).fill({ color: col, alpha: al }); R(-2.1, 0.32, 2.1, 0.95, 0xe9eef8); R(-2.1, 0.5, 2.1, 0.72, 0x2456c8); g.poly([x - 1.3, -0.95, x - 0.8, -1.5, x + 0.7, -1.5, x + 1.3, -0.95].map((v) => v * S)).fill(0x18233f); for (const u of [-1.3, 1.3]) g.circle((x + u) * S, -0.33 * S, 0.34 * S).fill(0x0b0f1f).circle((x + u) * S, -0.33 * S, 0.16 * S).fill(0x5a6172); R(-0.45, 1.5, 0, 1.64, 0xff3b4e); R(0, 1.5, 0.45, 1.64, 0x3f7bff); }
  }
  /** What the lights do: hot at the car, sweeping up the houses, and round the walls of the room through the glass. */
  private beams(g: Graphics, S: number, y: number) {
    const on = this.phase === 'home' ? soft((this.t - 1.6) / 2.4) : 1, X = HOME.pane; if (on <= 0) return;
    for (const i of [0, 1]) for (const red of [true, false]) {
      const { a, k } = this.lamp(i, red), col = red ? 0xff2338 : 0x2a62ff, x = this.at(i) + (red ? -0.22 : 0.22), near = clamp(1 - (x - 18) / 26); for (const [r, q] of [[0.3, 0.9], [1.1, 0.3], [3, 0.12]]) g.circle(x * S, -1.57 * S, r * S).fill({ color: col, alpha: q * k });
      const sw = Math.sin(a), reach = 11, dir = -Math.PI / 2 + sw * 1.25; g.poly([x, -1.57, x + Math.cos(dir - 0.13) * reach, -1.57 + Math.sin(dir - 0.13) * reach, x + Math.cos(dir + 0.13) * reach, -1.57 + Math.sin(dir + 0.13) * reach].map((v) => v * S)).fill({ color: col, alpha: 0.13 * k * on });
      if (i) continue; // one's enough to light the room
      const f = k * on * near, slide = (1 - sw) / 2, far = lerp(X - 1.4, 1.2, slide), wide = 2.6; // a window's worth of light, going round the walls and over the ceiling
      g.poly([far - wide * 0.5, y - 3.08, far + wide * 0.5, y - 3.08, far + wide * 0.5 + 0.5, y - 0.5, far - wide * 0.5 + 0.5, y - 0.5].map((v) => v * S)).fill({ color: col, alpha: 0.42 * f }); g.poly([X, y - 2.6, X, y - 0.7, far + wide * 0.5 + 0.5, y - 0.5, far - wide * 0.5, y - 3.08].map((v) => v * S)).fill({ color: col, alpha: 0.1 * f });
      g.rect(0.3 * S, (y - 3.1) * S, (X - 0.3) * S, 3.1 * S).fill({ color: col, alpha: 0.12 * f }); g.rect((X - 0.1) * S, (y - 3) * S, 0.2 * S, 2.6 * S).fill({ color: col, alpha: 0.9 * f });
    }
  }
  /** Through it. */
  private out(w: World, dt: number) {
    const broke = w.panes.some((p) => p.st !== 0), sc = this.h.scene(), name = this.phase === 'name' /* he comes down beside the buttons, where you can see him */, fall = this.flatout || (name && this.t > 2.2), h = w.hero, want = this.flatout ? 1 : name ? (this.t > 2.2 ? 0.17 : 0.05) : broke ? 0.2 : 1; this.v += (want - this.v) * (1 - Math.exp(-dt * (broke && !name ? 14 : 2.4))); if (!broke) this.t = 0; this.h.snd.slow(broke && !name); this.beat = (this.beat || this.shut + 2.2) + dt * Math.max(0.25, this.v);
    this.acc += dt * this.v; while (this.acc >= DT) { this.acc -= DT; if (this.flatout) { h.px = h.x; h.vx = h.vx < 0.05 ? 0 : h.vx * 0.86; h.x += h.vx * DT; continue; } this.h.step(N); if (broke && h.st !== 'air') { this.flatout = true; h.vx = 3.2; h.vy = 0; h.y = h.py = 0; h.f = 1; h.inv = 0; sc.shake(0.1, 0.32); this.h.snd.slow(false); this.h.snd.play('bump'); this.h.snd.play('ko'); } } const k = this.acc / DT, x = lerp(w.hero.px, w.hero.x, k), y = lerp(w.hero.py, w.hero.y, k), was = sc.act?.cam ?? { x, y: y - 0.9, z: 0.8 }, e = 1 - Math.exp(-dt * 5); sc.act = { ...sc.act, pose: this.flatout ? FLAT : broke && h.vy > 0 && y > -4.6 ? mix(FALL, { ...FLAT, hr: [0.3, 1.7], hl: [0.2, 1.8] }, soft((y + 4.6) / 4.6)) : undefined, cam: { x: lerp(was.x, x + 0.9 - (fall ? 0.33 * 9.2 * (sc.w / sc.h || 2) : 0), e), y: lerp(was.y, fall ? -2.7 : y + (broke ? 0.7 : -0.7), e * (broke ? 0.35 : 1)), z: lerp(was.z, broke ? 1 : 0.8, e * (broke ? 0.35 : 1)) } };
    if (!name && broke && this.t > 1.25) { this.phase = 'name'; this.t = 0; this.h.snd.slow(false); this.h.snd.play('sting'); this.cut('name', `<h1>Collateral</h1><div class="row"><button class="b" data-k="go">${this.h.busy() ? 'Carry on' : 'Start the week'}</button><button class="b q" data-k="menu">Main menu</button></div>`); for (const [q, go] of [['go', true], ['menu', false]] as const) $('cutc').querySelector(`[data-k=${q}]`)!.addEventListener('click', () => { this.h.snd.play('tap'); this.end(go); }); }
    return dt * this.v;
  }
  /** For testing: straight to a stage, or to the end. */
  jump(i: number | 'home') {
    if (!this.on) this.start(); if (i === 'home') return this.flat(); const w = this.h.w(), h = w.hero, X = [-13, 24.6, 45.4, 63.4, 89, 104, 129.5, ENDS.mid - 3][i], Y = [-6.8, -3.4, -3.4, -6.8, -13.6, -13.6, -6.8, 0][i]; STAGES.slice(0, i).forEach((q) => q.men.forEach((k) => Object.assign(w.guards[k], { st: 'ko', found: true }))); if (i > 2) w.hostages[0].st = 'safe'; Object.assign(h, { x: X, px: X, y: Y, py: Y, peak: Y, vx: 0, vy: 0, st: 'ground' }); this.h.scene().snap(w); this.enter(i);
  }
}
