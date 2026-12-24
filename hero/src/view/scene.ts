import { Application, Container, Graphics, Sprite, Text } from 'pixi.js';
import type { Kind, Level } from '../sim/level';
import { clamp, lerp } from '../sim/geom';
import { T } from '../sim/tuning';
import { CONE, down, lightAt, reach, covered, sightRange, type Ev, type Forecast, type Grab, type Guard, type Hostage, type Laser, type Step, type Shot, type World } from '../sim/sim';
import { C, S, glowTex, props, rooms, shell, sky, stairs, type RoomArt } from './art';
import { drawFigure, easePose, pose, walkPose, type Pose, type Skin } from './figure';

interface Bit { k: 'glass' | 'dust' | 'drop' | 'spark' | 'wood'; x: number; y: number; vx: number; vy: number; t: number; max: number; s: number; r: number; vr: number; floor: number }
interface Ring { x: number; y: number; r: number; t: number; what: string }
export interface Prompt { key: string; x: number; y: number; label: string; hot: boolean }
interface Rig { p: Pose; ph: number; cone: number; tilt: number }

const mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t)) << s; return f(16) | f(8) | f(0); };

type Look = { skin: Skin; hat?: [number, number][]; hatCol: number; coat?: number };
const sk = (near: number, far: number, body: number, head: number, bulk: number): Skin => ({ near, far, body, head, bulk, hero: false });
/** Each kind reads from its outline alone. */
const LOOKS: Record<Kind, Look> = {
  gun: { skin: sk(0x2a2236, 0x1c1728, 0x352a42, 0xd9a07c, 1.12), hat: [[-0.15, 0.02], [-0.13, 0.13], [0.05, 0.16], [0.13, 0.06], [0.24, 0.03], [0.24, 0]], hatCol: 0x18131f, coat: 0.26 },
  thug: { skin: sk(0x3d3f52, 0x292b3a, 0x8b8fa3, 0xc98f6d, 1.42), hatCol: 0 },
  shot: { skin: sk(0x1d2a2a, 0x141d1e, 0x24383a, 0xd9a07c, 1.32), hat: [[-0.3, 0.05], [-0.13, 0.07], [-0.11, 0.22], [0.12, 0.22], [0.14, 0.07], [0.32, 0.05], [0.3, 0.01], [-0.28, 0.01]], hatCol: 0x10191a, coat: 0.58 },
  look: { skin: sk(0x24314f, 0x182138, 0x2f4169, 0xd9a07c, 0.94), hat: [[-0.14, 0], [-0.13, 0.12], [-0.02, 0.2], [0.1, 0.14], [0.14, 0.03]], hatCol: 0x55699c },
  taker: { skin: sk(0xcdbf9f, 0xa3967a, 0xe2d5b6, 0xe6b48f, 1.1), hat: [[-0.15, -0.1], [-0.15, 0.1], [-0.02, 0.17], [0.12, 0.1], [0.05, 0.05], [-0.06, 0.0], [-0.08, -0.12]], hatCol: 0x3a2119, coat: 0.5 },
};
/** What the chosen power is about to do. */
export type CastView = { k: 'shadow'; s: Step } | { k: 'voice'; x: number; y: number; ids: number[] } | { k: 'tele'; all: Grab[]; on: Grab | null } | { k: 'laser'; l: Laser } | { k: 'ice'; a: number; R: number; half: number; ids: number[]; jump: boolean } | { k: 'blast'; a: number; R: number; half: number; ids: number[]; jump: boolean };
/** A few seconds from now. */
export interface Ahead { guards: Guard[]; hostages: Hostage[]; trail: [number, number][][] }
export const KINDS: Record<Kind, string> = { gun: 'Gunman', thug: 'Thug', shot: 'Shotgun', look: 'Lookout', taker: 'Hostage-taker' };

export class Scene {
  world = new Container(); ui = new Container();
  private far; private mid; private roomArt: RoomArt[]; private stains = new Graphics(); private fixtures = new Graphics(); private cones = new Graphics(); private guardsG = new Graphics();
  private heroG = new Graphics(); private fxG = new Graphics(); private aimG = new Graphics(); private uiG = new Graphics(); private flash: Sprite;
  private bits: Bit[] = []; private rings: Ring[] = []; private shots: { x: number; y: number; x2: number; y2: number; t: number }[] = []; private stars: { x: number; y: number; t: number; big: number }[] = [];
  private says = new Map<number, { t: number; txt: Text }>(); private texts: Text[] = [];
  private shellG = new Graphics(); private ghostG = new Graphics(); private trailG = new Graphics(); private trail: { x: number; y: number; f: number; p: Pose; t: number }[] = []; private trailT = 0; private beams: { x: number; y: number; x2: number; y2: number; t: number; what: string }[] = []; private waves: { x: number; y: number; a: number; t: number; what: string }[] = []; private rigs: Rig[] = []; private folk: Rig[] = []; plan = false; private planG = new Graphics(); private tags: Text[] = []; private gswing = new Map<number, number>(); private hero: Rig = { p: pose(), ph: 0, cone: 0, tilt: 0 }; private cape: { x: number; y: number; ox: number; oy: number }[] = []; private capeAcc = 0; private heroLight = 0.5; private punch = 0; private squash = 0;
  cam = { x: 0, y: 0, z: 1, panX: 0, panY: 0, sx: 0, sy: 0 }; private lastHero = [0, 0]; w = 100; h = 100; private flashLife = 0; private time = 0;

  constructor(private app: Application, private lv: Level) {
    const s = sky(lv), r = rooms(lv); this.far = s.far; this.mid = s.mid; this.roomArt = r.list;
    this.flash = new Sprite(glowTex()); this.flash.anchor.set(0.5); this.flash.blendMode = 'add'; this.flash.alpha = 0;
    this.world.addChild(s.root, r.back, props(lv), stairs(lv), r.glow, this.cones, shell(lv, [], this.shellG), this.fixtures, this.stains, this.guardsG, r.dark, this.ghostG, this.trailG, this.heroG, this.fxG, this.flash, this.planG, this.aimG);
    this.ui.addChild(this.uiG); app.stage.addChild(this.world, this.ui);
  }
  destroy() { this.world.destroy({ children: true }); this.ui.destroy({ children: true }); }
  reset(w: World) {
    this.folk = w.hostages.map(() => ({ p: pose(), ph: 0, cone: 0, tilt: 0 })); this.gswing.clear();
    this.bits = []; this.rings = []; this.shots = []; this.stars = []; this.beams = []; this.waves = []; this.trail = []; this.stains.clear(); for (const s of this.says.values()) s.txt.destroy(); this.says.clear();
    this.rigs = w.guards.map(() => ({ p: pose(), ph: 0, cone: 1, tilt: 0 })); this.hero = { p: pose(), ph: 0, cone: 0, tilt: 0 }; this.cape = [];
    for (let i = 0; i < 9; i++) this.cape.push({ x: w.hero.x - i * 0.08, y: w.hero.y - 1.4 + i * 0.12, ox: w.hero.x - i * 0.08, oy: w.hero.y - 1.4 + i * 0.12 });
    this.lastHero = [w.hero.x, w.hero.y]; this.cam.panX = this.cam.panY = 0; w.lv.rooms.forEach((r, i) => (this.roomArt[i].level = r.on ? 1 : 0)); void this.lv;
  }
  snap(w: World) { this.cam.x = w.hero.x + (w.hero.x < (this.lv.building.x0 + this.lv.building.x1) / 2 ? 6 : -6); this.cam.y = w.hero.y - 0.5; }
  title = false;
  toScreen(x: number, y: number): [number, number] { const k = this.world.scale.x * S; return [x * k + this.world.x, y * k + this.world.y]; }

  private burst(k: Bit['k'], n: number, x: number, y: number, vx: number, vy: number, spread: number, size: number, life: number, floor: number) {
    for (let i = 0; i < n && this.bits.length < 260; i++) this.bits.push({ k, x, y, vx: vx * (0.3 + Math.random() * 0.8) + (Math.random() - 0.5) * spread, vy: vy * (0.3 + Math.random() * 0.7) + (Math.random() - 0.7) * spread, t: 0, max: life * (0.6 + Math.random() * 0.7), s: size * (0.5 + Math.random()), r: Math.random() * 6, vr: (Math.random() - 0.5) * 16, floor });
  }
  private floorUnder(x: number, y: number) { let f = 0; for (const s of this.lv.solids) if (x > s.x0 && x < s.x1 && s.y0 >= y - 0.05 && s.y0 < f) f = s.y0; return f; }
  shake(x: number, y: number) { this.cam.sx += x * T.shake; this.cam.sy += y * T.shake; }

  event(w: World, e: Ev) {
    if (e.k === 'noise') { if (e.r < 40) this.rings.push({ x: e.x, y: e.y, r: e.r, t: 0, what: e.what }); else this.rings.push({ x: e.x, y: e.y - 1.4, r: 26, t: 0, what: 'shot' }); }
    else if (e.k === 'glass') {
      const p = this.lv.panes[e.id];
      for (let i = 0; i < 46; i++) { const x = p.flat ? lerp(p.x0, p.x1, Math.random()) : p.x0, y = p.flat ? p.y0 : lerp(p.y0, p.y1, Math.random()), near = Math.exp(-Math.hypot(x - e.x, y - e.y)); this.bits.push({ k: 'glass', x, y, vx: e.vx * (0.15 + near * Math.random() * 0.9) + (Math.random() - 0.5) * 3, vy: e.vy * 0.4 * near + (Math.random() - 0.6) * 3, t: 0, max: 1.6 + Math.random(), s: 0.05 + Math.random() * 0.12, r: Math.random() * 6, vr: (Math.random() - 0.5) * 18, floor: this.floorUnder(x + Math.sign(e.vx) * 0.6, p.flat ? p.y1 : y) }); }
      this.shake(Math.sign(e.vx) * 0.12, 0.04);
    } else if (e.k === 'shot') { if (e.g < 0) { this.recoil = 1; const m = Math.hypot(e.x2 - e.x, e.y2 - e.y) || 1; this.lastShot = [(e.x2 - e.x) / m, (e.y2 - e.y) / m]; } this.shots.push({ x: e.x, y: e.y, x2: e.x2, y2: e.y2, t: 0 }); this.flash.position.set(e.x * S, e.y * S); this.flash.tint = 0xffe0a0; this.flash.scale.set(3.4); this.flashLife = 1; this.burst('spark', 6, e.x2, e.y2, Math.sign(e.x - e.x2) * 3, -1, 3, 0.05, 0.3, this.floorUnder(e.x2, e.y2)); this.shake(Math.sign(e.x2 - e.x) * 0.1, 0); }
    else if (e.k === 'beam') { this.beams.push({ x: e.x, y: e.y, x2: e.x2, y2: e.y2, t: 0, what: e.what }); if (e.what === 'laser') { this.burst('spark', 26, e.x2, e.y2, Math.sign(e.x - e.x2) * 4, -2, 6, 0.06, 0.6, this.floorUnder(e.x2, e.y2)); this.shake(0.12, 0.05); } }
    else if (e.k === 'say') { this.says.get(e.g)?.txt.destroy(); const txt = new Text({ text: e.text, style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 17, fill: 0x141a2c }, resolution: 3 }); txt.anchor.set(0.5, 0.5); this.ui.addChild(txt); this.says.set(e.g, { t: 0, txt }); }
    else {
      const f = this.floorUnder(e.x, e.y), v = e.v ?? 0;
      if (e.name === 'land') { this.squash = Math.min(1, 0.35 + v * 0.1); this.burst('dust', 5 + Math.round(v * 2), e.x, e.y - 0.05, 0, -0.4, 2.6, 0.1, 0.4, f); this.shake(0, Math.min(0.16, v * 0.018)); }
      if (e.name === 'blast' || e.name === 'ice') { this.waves.push({ x: e.x, y: e.y, a: v, t: 0, what: e.name }); const c = Math.cos(v), s = Math.sin(v); if (e.name === 'blast') { this.burst('dust', 30, e.x + c, e.y + s, c * 14, s * 14, 7, 0.22, 0.6, f); this.shake(c * 0.4, s * 0.4); } else for (let i = 0; i < 4; i++) this.burst('dust', 12, e.x + c * i * 1.3, e.y + s * i * 1.3, c * 9, s * 9, 3, 0.2, 0.8, f); }
      if (e.name === 'blast2') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.7 }); this.shake(0.12, 0.06); }
      if (e.name === 'slam') { this.burst('dust', 40, e.x, e.y - 0.05, 0, -1, 9, 0.2, 0.7, f); this.rings.push({ x: e.x, y: e.y, r: 3, t: 0, what: 'slam' }); this.shake(0.1, 0.4); }
      if (e.name === 'shatter') { this.burst('glass', 34, e.x, e.y - 0.4, 0, -2, 7, 0.13, 1.2, f); this.stars.push({ x: e.x, y: e.y - 0.5, t: 0, big: 0.8 }); this.shake(0.14, 0.1); }
      if (e.name === 'burn') { this.burst('spark', 20, e.x, e.y - 0.7, 0, -2, 4, 0.06, 0.8, f); this.burst('dust', 10, e.x, e.y - 0.7, 0, -1.5, 1.5, 0.2, 1, f); }
      if (e.name === 'speed' || e.name === 'field' || e.name === 'hide' || e.name === 'unhide') this.burst('dust', 12, e.x, e.y, 0, 0, 4, 0.13, 0.4, f);
      if (e.name === 'smash') { this.burst('wood', 26, e.x, e.y, w.hero.vx * 0.6, -1.5, 6, 0.13, 1.2, v ? e.y + 3 : this.floorUnder(e.x, e.y)); this.burst('dust', 16, e.x, e.y, 0, -0.5, 5, 0.24, 0.7, f); this.shake(0.24, 0.24); }
      if (e.name === 'shadow') this.burst('dust', 18, e.x, e.y, 0, -0.6, 3, 0.2, 0.5, f); if (e.name === 'fly') this.burst('dust', 10, e.x, e.y + 0.5, 0, 1, 3, 0.12, 0.4, f);
      if (e.name === 'volt') { this.burst('spark', 34, e.x, e.y, 0, -1, 9, 0.06, 0.5, f); this.shake(0.1, 0.06); } if (e.name === 'zapped') this.burst('spark', 14, e.x, e.y, 0, -1, 4, 0.05, 0.6, f); if (e.name === 'tele') this.burst('spark', 8, e.x, e.y, 0, -0.5, 2.5, 0.05, 0.4, f);
      if (e.name === 'blocked') { this.stars.push({ x: e.x + v * -0.3, y: e.y, t: 0, big: 0.9 }); this.burst('spark', 16, e.x, e.y, -v * 4, -1, 4, 0.06, 0.5, f); this.shake(v * 0.12, 0); } if (e.name === 'voice') this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.4 });
      if (e.name === 'leap') this.burst('dust', 7, e.x, e.y - 0.05, 0, -0.3, 2.4, 0.1, 0.35, f);
      if (e.name === 'pounce') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 1 }); this.shake(Math.sign(w.hero.vx) * 0.22, 0.06); }
      if (e.name === 'punch') { this.punch = 1; this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.42 }); this.shake(0.05, 0.05); if (v > 1) this.burst('drop', 3 + v, e.x, e.y, 0, -1.5, 3, 0.045, 0.7, f); }
      if (e.name === 'kill' || e.name === 'crush' || e.name === 'shotdead') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.8 }); this.burst('drop', 16, e.x, e.y, 0, -2.5, 5, 0.055, 0.9, f); this.shake(0.12, 0.14); this.pool(e.x, f, 0.55); }
      if (e.name === 'blood') { this.burst('drop', 9, e.x, e.y, v * 4, -1, 2.5, 0.05, 0.8, f); }
      if (e.name === 'thump') { this.burst('dust', 8, e.x, e.y, 0, -0.5, 3, 0.12, 0.45, f); this.shake(0.05, 0.14); }
      if (e.name === 'burst') { this.burst('wood', 14, e.x, e.y, v * 7, -1, 4, 0.09, 1, f); this.shake(v * 0.16, 0.04); }
      if (e.name === 'swing') this.punch = 1; if (e.name === 'gswing') this.shake(0.04, 0);
      if (e.name === 'hostagedead') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.6 }); this.burst('drop', 12, e.x, e.y, 0, -2, 4, 0.05, 0.9, f); this.shake(0.12, 0.1); this.pool(e.x, f, 0.5); }
    }
  }
  private pool(x: number, y: number, r: number) { this.stains.ellipse(x * S, (y + 0.02) * S, r * S, 0.045 * S).fill({ color: 0x5a0f1c, alpha: 0.9 }); }

  private bodyPose(w: World, g: Guard, r: Rig): Pose {
    const near = w.hero.g === g.id && w.hero.st === 'pin';
    if (g.st === 'pinned' || (near && down(g))) { const j = near ? this.punch * 0.12 : 0; return pose({ rot: 1.5, neck: [0.03, 1.4], head: [0.1 + j, 1.6 - j], hl: [0.35, 1.5], hr: [0.42, 1.15], fl: [0.18, 0.12], fr: [0.3, 0.3] }); }
    if (g.st === 'ko' && g.tied) return pose({ hip: [-0.12, 0.34], neck: [0.02, 0.82], head: [0.12, 0.96], hl: [-0.28, 0.42], hr: [-0.26, 0.38], fl: [-0.42, 0], fr: [-0.38, 0.02] });
    if (g.st === 'yield') { const s = Math.sin(this.time * 11) * 0.01; return pose({ neck: [-0.04, 1.4], head: [-0.03, 1.6], hl: [-0.3, 1.86 + s], hr: [0.28, 1.88 - s], fl: [-0.18, 0], fr: [0.16, 0] }); }
    if (g.st === 'ko') return pose({ rot: 1.52, hl: [0.05, 0.85], hr: [0.24, 1.75], fl: [0.02, 0.05], fr: [0.2, 0.16], head: [0.08, 1.6] });
    if (g.st === 'dead') return pose({ rot: 1.56, hl: [-0.04, 1.8], hr: [0.12, 1.0], fl: [0, 0], fr: [0.06, 0.12], head: [-0.02, 1.62] });
    if (g.st === 'held') return pose({ hip: [-0.08, 0.76], neck: [-0.16, 1.26], head: [-0.1, 1.44], hl: [0.02, 1.36], hr: [0.08, 1.38], fl: [0.16, 0], fr: [0.3, 0.04] });
    if (g.ice > 0) return r.p;
    if (g.st === 'lift') { const q = Math.sin(this.time * 13), z = Math.cos(this.time * 11); return pose({ hip: [0, 0.88], neck: [-0.06, 1.4], head: [-0.1, 1.6], hl: [-0.42, 1.45 + q * 0.2], hr: [0.42, 1.4 + z * 0.2], fl: [-0.22 + z * 0.14, 0.12], fr: [0.2 + q * 0.16, 0.2] }); }
    if (g.st === 'stun') return pose({ hip: [-0.12, 0.8], neck: [-0.3, 1.28], head: [-0.36, 1.46], hl: [0.08, 1.25], hr: [0.06, 1.05], fl: [-0.3, 0], fr: [0.2, 0.05] });
    if (g.st === 'threat') return pose({ neck: [0.05, 1.42], hr: [0.44, 0.98], hl: [0.36, 0.74], fl: [-0.2, 0], fr: [0.22, 0] });
    if (g.kind === 'thug' && g.st === 'fight' && g.aimT > 0) { const k = clamp(g.aimT / T.thugSwing, 0, 1); return pose({ hip: [0, 0.8], neck: [0.12 - k * 0.2, 1.32], head: [0.16 - k * 0.2, 1.52], hr: k < 0.8 ? [-0.3, 1.62] : [0.7, 1.05], hl: k < 0.8 ? [-0.2, 1.55] : [0.6, 1.0], fl: [-0.34, 0], fr: [0.36, 0] }); }
    if (g.kind === 'look' && g.st === 'fight' && !g.radioed) return pose({ hr: [0.16, 1.55], hl: [0.4, 1.2] });
    const v = Math.abs(g.vx), run = clamp((v - 1.6) / 1.6, 0, 1), p = g.moving || g.stair >= 0 ? walkPose(r.ph, run) : pose({ neck: [0.02, 1.41 + Math.sin(this.time * 1.9 + g.id) * 0.008] });
    if (g.kind === 'thug') { p.hr = [p.hr[0] + 0.05, p.hr[1] + 0.1]; return p; }
    if (g.st === 'fight') { const a = clamp(g.aimT / T.aimRaise, 0, 1), k = Math.max(a, g.cd > 0 ? 0.75 : 0.35), up = g.ady; p.hr = [lerp(0.34, 0.6, k), lerp(1.0, 1.36 - up * 0.45, k)]; p.hl = [lerp(0.2, 0.42, k), lerp(0.95, 1.28 - up * 0.32, k)]; }
    else if (g.st === 'search') { p.hr = [0.42, 1.12]; p.hl = [0.3, 1.08]; }
    if (g.kind === 'shot' && g.st === 'calm') { p.hr = [0.3, 0.98]; p.hl = [0.12, 1.2]; }
    return p;
  }
  private folkPose(q: Hostage, r: Rig): Pose {
    if (q.st === 'dead') return pose({ rot: 1.56, hl: [-0.04, 1.8], hr: [0.12, 1.0] });
    if (q.st === 'held') { const t = Math.sin(this.time * 9 + q.id * 2) * 0.008; return pose({ hip: [-0.12, 0.34], neck: [-0.02 + t, 0.84], head: [0.05 + t, 1.0], hl: [-0.26, 0.42], hr: [-0.24, 0.38], fl: [-0.42, 0], fr: [-0.38, 0.02] }); }
    if (q.hide) return pose({ hip: [-0.1, 0.4], neck: [0.12, 0.8], head: [0.2, 0.92], hl: [0.26, 1.0], hr: [0.2, 1.06], fl: [-0.2, 0], fr: [0.18, 0] });
    return q.moving ? walkPose(r.ph, 1) : pose();
  }
  /** Which way the drawn pistol points: where you're aiming, else at whoever you're holding up, else ahead and low. */
  private gunDir(w: World, gun: Shot | null): [number, number] | null {
    const h = w.hero; if (!h.gun || !['ground', 'air', 'cling', 'pin', 'stairs', 'fly'].includes(h.st)) return null; let x = h.f, y = 0.55;
    if (gun) { x = gun.x2 - gun.x; y = gun.y2 - gun.y; } else { const g = w.guards.find((q) => (q.st === 'yield' || (q.kind === 'thug' && q.st === 'fight' && !q.knows && !q.desperate)) && covered(w, q)); if (g && Math.abs(g.x - h.x) > 0.3) { x = g.x - h.x; y = g.y - 1.1 - (h.y - h.h * 0.8); } else if (this.recoil > 0.02) { [x, y] = this.lastShot; } }
    const m = Math.hypot(x, y) || 1; return [x / m, y / m];
  }
  private recoil = 0; private lastShot: [number, number] = [1, 0];
  private heroPose(w: World, aim: Forecast | null): Pose {
    const h = w.hero, t = this.time, r = this.hero;
    switch (h.st) {
      case 'air': {
        const a = Math.atan2(-h.vy, Math.abs(h.vx) + 0.01), v = Math.hypot(h.vx, h.vy);
        if (h.leapt && v > 4) { const k = clamp(a, -0.9, 1.25); return pose({ hip: [-0.1, 0.62], neck: [0.2, 1.08], head: [0.38, 1.22], hr: [0.76, 1.3], hl: [0.1, 0.72], fl: [-0.62, 0.32], fr: [-0.24, 0.24], rot: (k - 0.35) * 0.62 }); }
        return pose({ hip: [0, 0.72], neck: [0.06, 1.22], head: [0.12, 1.42], hl: [-0.38, 1.42], hr: [0.42, 1.5], fl: [-0.24, 0.2], fr: [0.26, 0.34] });
      }
      case 'fly': { const v = Math.hypot(h.vx, h.vy), b = Math.sin(t * 5) * 0.02; if (Math.abs(h.vx) > 2.2) return pose({ hip: [-0.12, 0.7 + b], neck: [0.26, 1.06 + b], head: [0.44, 1.2 + b], hr: [0.86, 1.26], hl: [0.02, 0.78], fl: [-0.66, 0.42], fr: [-0.42, 0.34] }); return pose({ hip: [0, 0.84 + b], neck: [0.03, 1.38 + b], head: [0.06, 1.58 + b], hl: [-0.36, 0.98 + b], hr: [0.38, v > 2 && h.vy < 0 ? 1.7 : 1.0 + b], fl: [-0.1, 0.06], fr: [0.12, 0.2] }); }
      case 'cling': return pose({ hip: [-0.12, 0.62], neck: [-0.02, 1.13], head: [0, 1.33], hr: [0.27, 1.5], hl: [0.27, 1.12], fl: [0.24, 0.12], fr: [0.24, 0.42] });
      case 'climb': { const a = Math.sin(h.y * 4.2); return pose({ hip: [-0.16, 0.7], neck: [-0.04, 1.22], head: [0, 1.42], hr: [0.17, 1.4 + a * 0.22], hl: [0.17, 1.4 - a * 0.22], fl: [0.15, 0.25 + a * 0.18], fr: [0.15, 0.25 - a * 0.18] }); }
      case 'mantle': return pose({ hip: [0, 0.6], neck: [0.2, 1.02], head: [0.3, 1.2], hr: [0.42, 0.62], hl: [0.36, 0.56], fl: [-0.2, 0.05], fr: [0.3, 0.3] });
      case 'pin': { const q = this.punch; return pose({ hip: [-0.02, 0.5], neck: [0.18 + q * 0.1, 0.98 - q * 0.08], head: [0.28 + q * 0.12, 1.16 - q * 0.1], hr: q > 0.45 ? [0.52, 0.34] : [-0.05, 1.28], hl: [0.42, 0.42], fl: [-0.34, 0.02], fr: [0.3, 0.05] }); }
      case 'strike': return pose({ hip: [0.08, 0.8], neck: [0.26, 1.3], head: [0.32, 1.5], hr: this.punch > 0.4 ? [0.78, 1.42] : [0.1, 1.2], hl: [0.16, 1.16], fl: [-0.34, 0], fr: [0.36, 0] });
      case 'choke': return pose({ hip: [-0.06, 0.82], neck: [0.03, 1.34], head: [0.0, 1.55], hr: [0.46, 1.36], hl: [0.36, 1.26], fl: [-0.28, 0], fr: [0.12, 0] });
      case 'tie': case 'untie': return pose({ hip: [-0.1, 0.42], neck: [0.12, 0.9], head: [0.22, 1.08], hr: [0.42, 0.45 + Math.sin(t * 22) * 0.04], hl: [0.4, 0.5 - Math.sin(t * 22) * 0.04], fl: [-0.36, 0], fr: [0.24, 0] });
      case 'dead': return pose({ rot: 1.55, hl: [0.1, 1.75], hr: [0.2, 0.8], fl: [0, 0], fr: [0.16, 0.2] });
    }
    const v = Math.abs(h.vx);
    if (h.leapt && v > 1) return pose({ hip: [-0.18, 0.42], neck: [-0.12, 0.92], head: [0, 1.1], hl: [-0.42, 0.22], hr: [0.2, 0.98], fl: [0.1, 0.02], fr: [0.52, 0.04] });
    if (aim) { const u = Math.sign(aim.vel[0]) * h.f || 1; return pose({ hip: [-0.1 * u, 0.55], neck: [0.14 * u, 0.98], head: [0.24 * u, 1.16], hl: [-0.4 * u, 0.7], hr: [0.3 * u, 0.24], fl: [-0.32, 0], fr: [0.28, 0] }); }
    if (v > 0.2 || h.st === 'stairs') return walkPose(r.ph, clamp((v - 2.4) / 3.2, 0, 1), h.wounds ? 0.1 : 0.02);
    const b = Math.sin(t * 2.2) * 0.012, k = h.wounds ? 0.1 : 0; return pose({ hip: [0, 0.87 - this.squash * 0.35 - k * 0.4], neck: [0.03 + k + this.squash * 0.12, 1.41 + b - this.squash * 0.42 - k], head: [0.07 + k * 1.3 + this.squash * 0.18, 1.61 + b - this.squash * 0.48 - k], hr: k ? [0.13, 0.95] : [0.17, 0.84 - this.squash * 0.4], fl: [-0.16 - this.squash * 0.1, 0], fr: [0.15 + this.squash * 0.1, 0] });
  }

  draw(w: World, al: number, dt: number, gdt: number, o: { aim: Forecast | null; gun?: Shot | null; cast?: CastView | null; ahead?: Ahead | null; prompts: Prompt[]; slow: number }) {
    this.time += gdt + dt * 0.05; const h = w.hero, hx = lerp(h.px, h.x, al), hy = lerp(h.py, h.y, al); this.punch = Math.max(0, this.punch - gdt * 7); this.squash = Math.max(0, this.squash - gdt * 5);
    { const c = o.cast, at = c?.k === 'shadow' ? c.s : c?.k === 'voice' ? c : c?.k === 'tele' ? c.on : null; if (at) { const k = Math.exp(-dt * 7); this.cam.panX *= k; this.cam.panY *= k; } this.camera(w, hx, hy, dt, o.aim ?? (at && { x: at.x, y: at.y + (c!.k === 'shadow' ? 0 : 0.9) })); }
    const ease = 1 - Math.exp(-(gdt * 20 + dt * 1.2)), light = lightAt(w, hx, hy);
    this.heroLight = lerp(this.heroLight, light === 'lit' ? 1 : light === 'dim' ? 0.5 : 0, 1 - Math.exp(-dt * 9));
    // rooms fade between lit and dark
    this.roomArt.forEach((r, i) => { r.level = lerp(r.level, w.lights[i] ? 1 : 0, 1 - Math.exp(-dt * 16)); r.lit.alpha = r.bulb.alpha = r.level; r.dark.alpha = (1 - r.level) * 0.8; for (const s of r.spill) s.alpha = r.level * 0.24; });
    this.drawFixtures(w); this.drawGuards(w, al, gdt, dt, ease); this.drawHero(w, hx, hy, gdt, dt, ease, o.aim, o.gun ?? null); this.drawFx(gdt); this.drawAim(w, o); if (o.gun) this.drawShot(w, o.gun); if (o.cast) this.drawCast(w, o.cast); this.drawAhead(w, o.ahead ?? null);
    if (w.lv !== this.lv) { this.lv = w.lv; shell(w.lv, w.holes, this.shellG); } this.drawUi(w, al, dt, o.prompts); this.drawPlan(w);
    this.flashLife = Math.max(0, this.flashLife - gdt * 14 - dt * 2); this.flash.alpha = this.flashLife;
  }

  private camera(w: World, hx: number, hy: number, dt: number, aim: { x: number; y: number } | null) {
    const c = this.cam, h = w.hero, moved = Math.hypot(hx - this.lastHero[0], hy - this.lastHero[1]); this.lastHero = [hx, hy];
    if (moved > 0.01 && !aim) { const k = Math.exp(-dt * 4); c.panX *= k; c.panY *= k; }
    let tx = hx + h.f * 1.6 + h.vx * 0.12, ty = hy - 1.4 + clamp(h.vy, -8, 14) * 0.08, z = 1;
    if (aim) { tx = lerp(hx, aim.x, 0.5); ty = lerp(hy - 1.2, aim.y - 1, 0.45); z = clamp(Math.hypot(aim.x - hx, (aim.y - hy) * 1.6) / 11, 1, 1.35); }
    const B = this.lv.building, bar = 84, fit = Math.max(((B.y1 + this.lv.deep - B.y0 + 5) * this.h) / (this.h - bar), ((B.x1 - B.x0 + 7) * this.h) / this.w); // the briefing sits along the bottom
    const vh = this.plan ? fit : this.title ? Math.max(15.6, B.y1 + this.lv.deep - B.y0 + 2) : 9.2 * z, k = this.h / (vh * S), vw = this.w / (k * S), b = this.lv.bounds;
    tx += c.panX; ty += c.panY; if (this.title) { tx = c.x = -1.5; ty = c.y = (B.y0 + this.lv.deep) / 2 + 0.6; } if (this.plan) { tx = (B.x0 + B.x1) / 2; ty = this.lv.deep + 0.5 + (bar / this.h) * fit - fit / 2; } const e = 1 - Math.exp(-dt * (aim ? 6 : 7));
    c.x = lerp(c.x, tx, e); c.y = lerp(c.y, ty, e); c.z = lerp(c.z || k, k, 1 - Math.exp(-dt * 8));
    c.x = vw > b.x1 - b.x0 ? (b.x0 + b.x1) / 2 : clamp(c.x, b.x0 + vw / 2, b.x1 - vw / 2); c.y = this.plan ? c.y : Math.min(c.y, this.lv.deep + 2.3 - vh / 2);
    const d = Math.exp(-dt * 16); c.sx *= -d; c.sy *= -d;
    this.world.scale.set(c.z); this.world.position.set(this.w / 2 - (c.x + c.sx) * S * c.z, this.h / 2 - (c.y + c.sy) * S * c.z);
    this.far.x = (c.x - 10) * S * 0.78; this.far.y = (c.y + 8) * S * 0.6; this.mid.x = (c.x - 10) * S * 0.5; this.mid.y = (c.y + 8) * S * 0.35;
  }

  private drawFixtures(w: World) {
    const g = this.fixtures.clear(), R = (x: number, y: number, a: number, b: number, col: number, al = 1) => g.rect(x * S, y * S, a * S, b * S).fill({ color: col, alpha: al });
    w.lv.panes.forEach((p, i) => {
      const s = w.panes[i].st, L = p.x1 - p.x0, H = p.y1 - p.y0;
      if (p.flat) { R(p.x0, p.y0 + 0.12, L, 0.08, 0x24345c, s === 2 ? 0.4 : 1); if (s === 0) { R(p.x0, p.y0, L, 0.12, 0xa9d4ff, 0.5); R(p.x0 + L * 0.2, p.y0, L * 0.2, 0.04, 0xffffff, 0.8); } if (s === 1) R(p.x0, p.y0, L * 0.12, 0.12, 0xa9d4ff, 0.6); return; }
      R(p.x0 - 0.1, p.y0 - 0.05, 0.3, 0.06, 0x3a4b7c); R(p.x0 - 0.16, p.y1, 0.42, 0.07, 0x5a70ac);
      if (s === 0) { R(p.x0, p.y0, L, H, 0xa9d4ff, 0.42); R(p.x0 + 0.02, p.y0 + 0.2, 0.03, H * 0.4, 0xffffff, 0.75); R(p.x0 - 0.03, p.y0 + H / 2, 0.16, 0.05, 0x3a4b7c); }
      if (s === 1) { R(p.x0, p.y0, L, H * 0.2, 0xa9d4ff, 0.6); }
      if (s === 2) for (const [a, b, c] of [[0, 0.25, 0], [0.04, 0.14, 0], [0, 0.18, 1], [0.05, 0.3, 1]]) g.poly([(p.x0 + a) * S, (c ? p.y1 : p.y0) * S, (p.x1) * S, (c ? p.y1 : p.y0) * S, (p.x0 + 0.05) * S, (c ? p.y1 - b : p.y0 + b) * S]).fill({ color: 0xcfe8ff, alpha: 0.75 });
    });
    w.lv.doors.forEach((d, i) => {
      const s = w.doors[i], y = d.y - d.h;
      if (!s.open) { R(d.x - 0.15, y, 0.3, d.h, 0x0d1426); R(d.x - 0.08, y, 0.16, d.h, 0x8a5434); R(d.x - 0.08, y, 0.04, d.h, 0xb4754a); R(d.x - 0.13, d.y - 1.08, 0.26, 0.07, 0xe9c476); }
      else { const a = d.x + s.dir * 0.08, b = d.x + s.dir * 0.78; g.poly([a * S, y * S, b * S, (y + 0.1) * S, b * S, (d.y + 0.03) * S, a * S, d.y * S]).fill({ color: 0x7a4a30, alpha: 0.92 }).stroke({ width: 2, color: 0x4a2c1f }); g.circle((b - s.dir * 0.12) * S, (d.y - 1.04) * S, 0.05 * S).fill(0xe9c476); }
    });
    w.lv.rooms.forEach((r, i) => { R(r.sw - 0.07, r.y1 - 1.42, 0.14, 0.2, 0xe9e2d0); R(r.sw - 0.025, r.y1 - (w.lights[i] ? 1.4 : 1.33), 0.05, 0.08, w.lights[i] ? 0xffb43a : 0x4a5674); });
  }

  private drawGuards(w: World, al: number, gdt: number, dt: number, ease: number) {
    if (w.hero.haste > 0) { const n = Math.round(T.speedSlow); al = ((w.tick % n) + al) / n; gdt /= n; ease /= n; } // they get one step in six, so spread it out
    const g = this.guardsG.clear(), cg = this.cones.clear();
    for (const q of w.hostages) {
      if (q.st === 'safe') continue; const r = this.folk[q.id], x = lerp(q.px, q.x, al), y = lerp(q.py, q.y, al); r.ph += Math.abs(q.x - q.px) * gdt * 60 * 2.9; easePose(r.p, this.folkPose(q, r), ease);
      const col = [0xc4d6f2, 0xf0c9c0, 0xd6e8c4, 0xe8dcb8][q.id % 4], d = drawFigure(g, x + q.f * 0.75 * Math.sin(r.p.rot), y, q.f, r.p, { near: mix(col, 0x3a4468, 0.45), far: mix(col, 0x2a3252, 0.65), body: col, head: 0xe2ad88, hero: false, bulk: 0.92 }, S);
      const c = Math.cos(r.p.rot), s = Math.sin(r.p.rot), at = (a: number, b: number) => [d.head[0] + (a * c - b * s) * q.f * S, d.head[1] - (a * s + b * c) * S]; g.poly([at(-0.15, -0.08), at(-0.15, 0.08), at(-0.04, 0.16), at(0.11, 0.1), at(0.04, 0.05), at(-0.07, 0)].flat()).fill([0x4a2c1f, 0x1f1a22, 0x8a5a30, 0x6b6470][q.id % 4]);
      if (q.st === 'held') g.moveTo(d.hip[0] - q.f * 0.2 * S, d.hip[1] - 0.12 * S).lineTo(d.hip[0] - q.f * 0.08 * S, d.hip[1] - 0.02 * S).stroke({ width: 5, color: 0xf1ead9 });
    }
    for (const e of w.guards) {
      const r = this.rigs[e.id], x = lerp(e.px, e.x, al), y = lerp(e.py, e.y, al); r.ph += (Math.abs(e.x - e.px) * (gdt * 60)) * (Math.abs(e.vx) > 2 ? 3.1 : 4.2);
      easePose(r.p, this.bodyPose(w, e, r), down(e) || e.st === 'pinned' ? 1 - Math.exp(-(gdt * 16 + dt * 0.4)) : ease);
      const awake = !down(e) && e.st !== 'pinned' && e.st !== 'held' && e.st !== 'lift' && e.st !== 'stun' && e.st !== 'yield' && w.hero.hid <= 0;
      r.cone = lerp(r.cone, awake ? (e.st === 'fight' ? 1.45 : 1) : 0, 1 - Math.exp(-dt * 7));
      if (r.cone > 0.05 && w.hero.st !== 'dead') {
        const ex = x + e.f * 0.1, ey = y - 1.55, pts = [ex * S, ey * S], n = 15, a0 = e.st === 'fight' || e.st === 'search' ? 0.83 : 0.61;
        for (let i = 0; i < n; i++) { const a = lerp(-a0, a0, i / (n - 1)), ux = Math.cos(a) * e.f, uy = Math.sin(a), max = (e.kind === 'look' ? 11 : T.seeLit) * r.cone, t = reach(w, ex, ey, ux * max, uy * max) * max; let d = 0; while (d < t && d < sightRange(lightAt(w, ex + ux * d, ey + uy * d + 0.8), e.kind) * r.cone) d += 0.25; d = Math.min(d, t); pts.push((ex + ux * d) * S, (ey + uy * d) * S); } // where he could really see you, given the light there
        const col = e.st === 'fight' || e.st === 'threat' ? C.danger : e.st === 'calm' ? 0xfff4d6 : C.warn; cg.poly(pts).fill({ color: col, alpha: e.st === 'calm' ? 0.11 : 0.2 }).stroke({ width: 1.5, color: col, alpha: 0.28 });
      }
      const K = LOOKS[e.look], d = drawFigure(g, x + e.f * 0.75 * Math.sin(r.p.rot), y, e.f, r.p, e.ice > 0 ? { ...K.skin, near: 0x8fd0f5, far: 0x5d9fd0, body: 0x79c0ee, head: 0xc4ebff } : K.skin, S), lie = Math.abs(r.p.rot) > 0.7, c = Math.cos(r.p.rot), s = Math.sin(r.p.rot);
      const at = (ax: number, ay: number): [number, number] => [d.head[0] + (ax * c - ay * s) * e.f * S, d.head[1] - (ax * s + ay * c) * S];
      if (K.hat) g.poly(K.hat.flatMap(([a, b]) => at(a, b))).fill(K.hatCol);
      if (K.coat && !lie) { const h = K.coat; g.poly([d.hip[0] - 0.17 * S, d.hip[1] - 0.12 * S, d.hip[0] + 0.17 * S, d.hip[1] - 0.12 * S, d.hip[0] + 0.22 * S - e.vx * 1.2, d.hip[1] + h * S, d.hip[0] - 0.22 * S - e.vx * 1.2, d.hip[1] + h * S]).fill(K.skin.body); }
      if (e.look === 'look' && !lie) { g.moveTo(d.hip[0] - e.f * 0.16 * S, d.hip[1] - 0.05 * S).lineTo(d.hip[0] - e.f * 0.2 * S, d.hip[1] - 0.75 * S).stroke({ width: 2, color: 0xaebbd9 }); if (e.st === 'calm' && !e.moving) g.rect(d.head[0] + (e.f > 0 ? 0.08 : -0.26) * S, d.head[1] - 0.06 * S, 0.18 * S, 0.09 * S).fill(0x0b0d14); }
      if (e.ice > 0) { const j = e.ice < 1.5 ? Math.sin(this.time * 60) * 0.02 : 0, P = (a: number, b: number) => [(x + a + j) * S, (y - b) * S]; g.poly([P(-0.42, 0), P(-0.5, 0.6), P(-0.36, 1.3), P(-0.2, 1.86), P(0.16, 1.92), P(0.4, 1.4), P(0.52, 0.7), P(0.4, 0)].flat()).fill({ color: 0xbfe8ff, alpha: 0.4 }).stroke({ width: 3, color: 0xffffff, alpha: 0.75 }); g.moveTo((x - 0.2 + j) * S, (y - 1.4) * S).lineTo((x - 0.3 + j) * S, (y - 0.6) * S).stroke({ width: 4, color: 0xffffff, alpha: 0.7 }); }
      if (e.st === 'lift') { g.ellipse(x * S, (y - 0.9) * S, (0.62 + Math.sin(this.time * 8) * 0.04) * S, 1.12 * S).fill({ color: 0x7fd4ff, alpha: 0.13 }).stroke({ width: 3, color: 0x7fd4ff, alpha: 0.8 }); }
      if (e.st === 'yield' && !e.bare) g.moveTo((x + e.f * 0.45) * S, (y - 0.05) * S).lineTo((x + e.f * 1.05) * S, (y - 0.05) * S).stroke({ width: 0.1 * S, color: 0xc08a52, cap: 'round' });
      if (e.st === 'ko' && e.tied) g.moveTo(d.hip[0] - e.f * 0.22 * S, d.hip[1] - 0.12 * S).lineTo(d.hip[0] - e.f * 0.08 * S, d.hip[1] - 0.02 * S).stroke({ width: 5, color: C.mint });
      if (!down(e) && e.st !== 'pinned' && e.st !== 'held' && e.st !== 'lift' && e.ice <= 0 && e.st !== 'yield' && !e.bare) {
        const aiming = e.st === 'fight' && e.aimT > 0.05 && e.kind !== 'thug' && !(e.kind === 'look' && !e.radioed), ready = e.st === 'fight' || e.st === 'search' || e.st === 'threat', X = d.hand[0], Y = d.hand[1];
        let ux = aiming ? e.adx : ready ? e.f : e.f * 0.3, uy = aiming ? e.ady : ready ? 0.15 : 0.95;
        if (e.kind === 'thug') { const k = e.st === 'fight' && e.aimT > 0 ? e.aimT / T.thugSwing : -1; ux = k < 0 ? e.f * 0.35 : k < 0.8 ? -e.f * 0.5 : e.f; uy = k < 0 ? 0.9 : k < 0.8 ? -0.85 : 0.3; }
        if (e.kind === 'shot' && e.st === 'calm') { ux = e.f * 0.75; uy = -0.66; }
        const m = Math.hypot(ux, uy) || 1, L = e.kind === 'thug' ? 0.62 : e.kind === 'shot' ? 0.62 : 0.27, bk = e.kind === 'shot' ? 0.32 : 0.05; ux /= m; uy /= m;
        g.moveTo(X - ux * bk * S, Y - uy * bk * S).lineTo(X + ux * L * S, Y + uy * L * S).stroke({ width: (e.kind === 'thug' ? 0.1 : 0.085) * S, color: e.kind === 'thug' ? 0xc08a52 : 0x0b0d14, cap: e.kind === 'thug' ? 'round' : 'butt' });
        if (e.kind !== 'thug') g.moveTo(X, Y).lineTo(X - ux * 0.05 * S, Y + 0.12 * S).stroke({ width: 0.07 * S, color: 0x0b0d14 });
      }
      if (e.kind === 'shot' && e.st === 'fight' && e.aimT > 0.02) { // the whole spread, so you know what to get out of
        const ox = x + e.adx * 0.55, oy = y - 1.4 + e.ady * 0.55, k = clamp(e.aimT / (T.aimRaise + T.shotSteady), 0, 1), p = [ox * S, oy * S]; for (const a of [-0.13, -0.065, 0, 0.065, 0.13]) { const ca = Math.cos(a), sa = Math.sin(a), qx = (e.adx * ca - e.ady * sa) * T.shotRange, qy = (e.adx * sa + e.ady * ca) * T.shotRange, q = reach(w, ox, oy, qx, qy); p.push((ox + qx * q) * S, (oy + qy * q) * S); }
        cg.poly(p).fill({ color: e.aimT > T.aimRaise + T.shotSteady - T.aimLock ? 0xffffff : C.danger, alpha: 0.12 + k * 0.45 }); continue;
      }
      if (e.kind === 'thug' || (e.kind === 'look' && !e.radioed)) continue;
      if (e.st === 'fight' && e.aimT > 0.02) {
        const ox = x + e.adx * 0.55, oy = y - 1.4 + e.ady * 0.55, t = reach(w, ox, oy, e.adx * 30, e.ady * 30), k = clamp(e.aimT / (T.aimRaise + T.aimSteady), 0, 1), lock = e.aimT > T.aimRaise + T.aimSteady - T.aimLock;
        cg.moveTo(ox * S, oy * S).lineTo((ox + e.adx * 30 * t) * S, (oy + e.ady * 30 * t) * S).stroke({ width: lock ? 5 : 1 + k * 2.5, color: lock ? 0xffffff : C.danger, alpha: 0.3 + k * 0.7 });
      }
    }
  }

  private drawHero(w: World, x: number, y: number, gdt: number, dt: number, ease: number, aim: Forecast | null, gun: Shot | null) {
    const g = this.heroG.clear(), h = w.hero, r = this.hero, L = this.heroLight; r.ph += Math.abs(h.x - h.px) * (gdt * 60) * (Math.abs(h.vx) > 4 ? 2.55 : 3.7);
    const gd = this.gunDir(w, gun), side = gd && Math.abs(gd[0]) > 0.15 ? Math.sign(gd[0]) : h.f; let target = this.heroPose(w, aim); this.recoil = Math.max(0, this.recoil - gdt * 5);
    if (gd) { if (h.st === 'air') target = pose({ hip: [0, 0.66], neck: [0.04, 1.18], head: [0.1, 1.38], hl: [-0.36, 1.0], fl: [-0.26, 0.12], fr: [0.3, 0.34] }); const k = 0.54 - this.recoil * 0.14; target = { ...target, hr: [target.neck[0] + Math.abs(gd[0]) * k * (Math.sign(gd[0]) === side ? 1 : -1), target.neck[1] - 0.07 - gd[1] * k + this.recoil * 0.08] }; if (gun || this.recoil > 0) r.p.hr = [...target.hr]; }
    easePose(r.p, target, h.st === 'pin' || h.st === 'strike' ? 1 - Math.exp(-(gdt * 38 + dt)) : h.st === 'air' ? 1 - Math.exp(-(gdt * 26 + dt)) : aim ? 1 - Math.exp(-dt * 16) : ease);
    const f = gd && h.st !== 'cling' ? side : h.f, cape = mix(0x0f6a5d, C.mint, L), shade = mix(0x0a4a42, 0x18b79d, L);
    const dead = h.st === 'dead', c0 = Math.cos(r.p.rot), s0 = Math.sin(r.p.rot), nx = r.p.neck[0] - 0.05, ny = r.p.neck[1] - 0.02 - 0.12, ax = x + (nx * c0 - ny * s0) * f, ay = y - (0.12 + nx * s0 + ny * c0);
    // the cape is a chain that trails from the shoulders
    this.capeAcc += gdt + dt * 0.05; const pts = this.cape, floor = h.st === 'ground' || h.st === 'pin' || dead ? y - 0.02 : 1e9;
    for (let n = 0; this.capeAcc > 1 / 90 && n < 8; n++) {
      this.capeAcc -= 1 / 90; const wind = -0.5 - Math.sin(this.time * 1.7) * 0.8;
      pts.forEach((p, i) => { if (!i) return; const vx = (p.x - p.ox) * 0.955, vy = (p.y - p.oy) * 0.955; p.ox = p.x; p.oy = p.y; p.x += vx + (wind + Math.sin(this.time * 5 + i) * 0.8 - f * 1.2) / 8100; p.y += vy + 13 / 8100; });
      pts[0].x = ax; pts[0].y = ay;
      for (let it = 0; it < 4; it++) for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, q = (d - 0.135) / d; if (i === 1) { b.x -= dx * q; b.y -= dy * q; } else { a.x += dx * q * 0.5; a.y += dy * q * 0.5; b.x -= dx * q * 0.5; b.y -= dy * q * 0.5; } if (b.y > floor) b.y = floor; if (h.st !== 'air' && (b.x - ax) * f > -0.06 && !dead) b.x = lerp(b.x, ax - f * 0.06, 0.5); }
    }
    const ox = ax - pts[0].x, oy = ay - pts[0].y, l: number[] = [], q: number[] = [], mid: number[] = [];
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1, wd = 0.07 + i * 0.03 + Math.sin(this.time * 6 - i * 0.9) * 0.012 * i * 0.6, k = 1 - i / pts.length, X = (p.x + ox * k) * S, Y = (p.y + oy * k) * S; l.push(X + (dy / m) * wd * S, Y - (dx / m) * wd * S); q.unshift(X - (dy / m) * wd * S, Y + (dx / m) * wd * S); mid.push(X, Y); });
    g.poly([...l, ...q]).fill(cape).stroke({ width: 2, color: cape, join: 'round' });
    g.moveTo(mid[0], mid[1]); for (let i = 2; i < mid.length; i += 2) g.lineTo(mid[i], mid[i + 1]); g.stroke({ width: 0.07 * S, color: shade, alpha: 0.7, join: 'round' });
    const blink = h.inv > 0 && Math.floor(this.time * 18) % 2 === 0 && !dead, base = blink ? 0xffffff : mix(0x18244a, 0x2b3c70, L);
    const d = drawFigure(g, x, y, f, r.p, { near: base, far: mix(0x0a1126, 0x1b2850, L), body: blink ? 0xffffff : mix(0x1c2a56, 0x324781, L), head: base, hero: true, bulk: 1 }, S);
    if (gd) { const [X, Y] = d.hand, [ux, uy] = gd, col = 0x05070e, s = ux < 0 ? -1 : 1; g.moveTo(X - ux * 0.05 * S, Y - uy * 0.05 * S).lineTo(X + ux * 0.27 * S, Y + uy * 0.27 * S).stroke({ width: 0.1 * S, color: 0x9fb0d8 }).moveTo(X, Y).lineTo(X - ux * 0.03 * S - uy * 0.13 * S * s, Y - uy * 0.03 * S + ux * 0.13 * S * s).stroke({ width: 0.08 * S, color: col }); g.moveTo(X - ux * 0.03 * S, Y - uy * 0.03 * S).lineTo(X + ux * 0.25 * S, Y + uy * 0.25 * S).stroke({ width: 0.05 * S, color: col }); }
    // what the powers look like on him
    this.heroG.alpha = lerp(this.heroG.alpha, h.hid > 0 && !dead ? (h.hid < 1 ? 0.45 + Math.sin(this.time * 25) * 0.2 : 0.3) : 1, 1 - Math.exp(-dt * 12));
    const T2 = this.trailG.clear(), quick = !dead && h.hid <= 0 && (h.haste > 0 || Math.hypot(h.vx, h.vy) > 8.5); this.trailT += gdt; if (quick && this.trailT > 0.028) { this.trailT = 0; this.trail.push({ x, y, f, t: 0, p: { hip: [...r.p.hip], neck: [...r.p.neck], head: [...r.p.head], hl: [...r.p.hl], hr: [...r.p.hr], fl: [...r.p.fl], fr: [...r.p.fr], rot: r.p.rot } }); }
    for (const q of this.trail) { q.t += gdt * 4; if (q.t < 1 && Math.hypot(q.x - x, q.y - y) > 0.25) { const c = mix(0x14506a, h.haste > 0 ? 0xffd34d : C.mint, 1 - q.t); drawFigure(T2, q.x, q.y, q.f, q.p, { near: c, far: c, body: c, head: c, hero: true, bulk: 1 - q.t * 0.6 }, S); } } this.trail = this.trail.filter((q) => q.t < 1); T2.alpha = 0.4;
    if (h.field > 0 && !dead) { const k = h.field < 1 ? 0.6 + Math.sin(this.time * 25) * 0.4 : 1, cy = y - h.h * 0.5; g.circle(x * S, cy * S, 1.15 * S).fill({ color: 0x59b8ff, alpha: 0.16 * k }).stroke({ width: 4, color: 0xa8dcff, alpha: 0.9 * k }); for (let i = 0; i < 3; i++) { const a = this.time * 2 + i * 2.1; g.moveTo((x + Math.cos(a) * 1.02) * S, (cy + Math.sin(a) * 1.02) * S).arc(x * S, cy * S, 1.02 * S, a, a + 0.7).stroke({ width: 3, color: 0xffffff, alpha: 0.6 * k }); } }
    if (h.tool === 'force' && !h.gun && !dead) g.circle(d.hand[0], d.hand[1], (0.12 + Math.sin(this.time * 7) * 0.015) * S).fill({ color: 0xffb43a, alpha: 0.55 });
    if (h.grip >= 0 && w.guards[h.grip]) { const e = w.guards[h.grip]; g.moveTo(d.hand[0], d.hand[1]).quadraticCurveTo(((x + e.x) / 2) * S, (Math.min(y, e.y) - 2.4 + Math.sin(this.time * 6) * 0.15) * S, e.x * S, (e.y - 0.9) * S).stroke({ width: 4, color: 0x7fd4ff, alpha: 0.7 }); }
    // cowl and eye
    const at = (ax2: number, ay2: number): [number, number] => [d.head[0] + (ax2 * c0 - ay2 * s0) * f * S, d.head[1] - (ax2 * s0 + ay2 * c0) * S], e0 = at(0.03, 0.03), e1 = at(0.12, 0.045);
    if (!dead) g.moveTo(...e0).lineTo(...e1).stroke({ width: (h.tool === 'laser' && !h.gun ? 0.075 : 0.045) * S, color: h.tool === 'laser' && !h.gun ? 0xff3b30 : mix(0xaefcee, 0xffffff, L), cap: 'round' });
    g.poly([...at(-0.12, 0.05), ...at(-0.15, 0.24), ...at(-0.02, 0.12)]).fill(base);
    // belt line in the cape's colour
    const b0 = [d.hip[0] - 0.1 * S, d.hip[1] - 0.06 * S], b1 = [d.hip[0] + 0.1 * S, d.hip[1] - 0.06 * S]; if (Math.abs(r.p.rot) < 0.6) g.moveTo(b0[0], b0[1]).lineTo(b1[0], b1[1]).stroke({ width: 0.05 * S, color: cape });
    if (h.wounds && !dead && Math.random() < gdt * 1.6) this.burst('drop', 1, x, y - 0.9, 0, 0, 0.6, 0.045, 0.9, this.floorUnder(x, y));
  }

  private drawFx(dt: number) {
    const g = this.fxG.clear();
    for (const b of this.bits) {
      b.t += dt; b.vy += (b.k === 'dust' ? 1 : 20) * dt; if (b.k === 'dust') { b.vx *= Math.exp(-dt * 6); b.vy *= Math.exp(-dt * 6); } b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      if (b.y > b.floor - 0.02 && b.k !== 'dust') { b.y = b.floor - 0.02; if (b.k === 'drop') { b.t = b.max; this.stains.ellipse(b.x * S, (b.floor + 0.015) * S, b.s * 2 * S, b.s * 0.5 * S).fill({ color: 0x5a0f1c, alpha: 0.8 }); continue; } b.vy *= -0.32; b.vx *= 0.55; b.vr *= 0.4; }
      const k = 1 - b.t / b.max; if (k <= 0) continue; const X = b.x * S, Y = b.y * S, s = b.s * S;
      if (b.k === 'dust') g.circle(X, Y, s * (1.6 - k * 0.7)).fill({ color: 0xb9c3dc, alpha: k * 0.35 });
      else if (b.k === 'drop') g.circle(X, Y, s).fill(0x7a1526);
      else if (b.k === 'spark') g.moveTo(X, Y).lineTo(X - b.vx * 0.02 * S, Y - b.vy * 0.02 * S).stroke({ width: 2, color: 0xffd98a, alpha: k });
      else { const c = Math.cos(b.r) * s, n = Math.sin(b.r) * s; g.poly([X + c, Y + n, X - n * 0.7, Y + c * 0.7, X - c * 0.6, Y - n * 0.6]).fill({ color: b.k === 'wood' ? 0x9a6340 : Math.sin(b.r * 2) > 0.5 ? 0xffffff : 0xa9d4ff, alpha: Math.min(1, k * 2) * 0.9 }); }
    }
    this.bits = this.bits.filter((b) => b.t < b.max);
    for (const r of this.rings) { r.t += dt * (r.r > 20 ? 1.7 : 2.4); const k = 1 - Math.pow(1 - Math.min(1, r.t), 3), loud = r.r >= 9; if (r.t < 1) g.circle(r.x * S, r.y * S, r.r * k * S).stroke({ width: loud ? 4 : 2, color: r.what === 'shot' ? C.danger : loud ? C.warn : 0xcfe0ff, alpha: (1 - r.t) * (loud ? 0.75 : 0.45) }); }
    this.rings = this.rings.filter((r) => r.t < 1);
    for (const s of this.shots) { s.t += dt * 7; const k = 1 - s.t; if (k > 0) { const q = clamp(s.t * 1.6, 0, 0.9); g.moveTo(lerp(s.x, s.x2, q) * S, lerp(s.y, s.y2, q) * S).lineTo(s.x2 * S, s.y2 * S).stroke({ width: 6 * k, color: 0xffedc2, alpha: k }); } }
    this.shots = this.shots.filter((s) => s.t < 1);
    for (const b of this.beams) { b.t += dt * (b.what === 'laser' ? 2.6 : 2.2); const k = 1 - b.t; if (k <= 0) continue;
      if (b.what === 'laser') { for (const [wd, col, a] of [[26, 0xff2a1c, 0.35], [13, 0xff5a3c, 0.8], [5, 0xffffff, 1]]) g.moveTo(b.x * S, b.y * S).lineTo(b.x2 * S, b.y2 * S).stroke({ width: wd * Math.sqrt(k), color: col, alpha: a * k, cap: 'round' }); g.circle(b.x2 * S, b.y2 * S, 16 * k).fill({ color: 0xffb070, alpha: k }); }
      else { const dx = b.x2 - b.x, dy = b.y2 - b.y, m = Math.hypot(dx, dy) || 1, n = Math.max(4, Math.round(m / 0.35)); for (const [wd, col, a] of [[9, 0x4aa8ff, 0.45], [3, 0xffffff, 1]]) { g.moveTo(b.x * S, b.y * S); for (let i = 1; i <= n; i++) { const j = i === n ? 0 : Math.sin(i * 12.9 + Math.floor(b.t * 9) * 7.7) * 0.24; g.lineTo((b.x + (dx * i) / n - (dy / m) * j) * S, (b.y + (dy * i) / n + (dx / m) * j) * S); } g.stroke({ width: wd, color: col, alpha: a * Math.min(1, k * 1.6), join: 'round' }); } }
    } this.beams = this.beams.filter((b) => b.t < 1);
    for (const v of this.waves) { v.t += dt * (v.what === 'ice' ? 1.6 : 2.8); const k = 1 - v.t; if (k <= 0) continue; const R = v.what === 'ice' ? T.iceReach : T.blastReach, half = CONE[v.what as 'ice'], q = 1 - Math.pow(k, 3), col = v.what === 'ice' ? 0xbfe8ff : 0xffd34d; g.moveTo(v.x * S, v.y * S).arc(v.x * S, v.y * S, R * q * S, v.a - half, v.a + half).closePath().fill({ color: col, alpha: k * 0.4 }); for (let i = 0; i < 3; i++) { const r = R * q * (1 - i * 0.18) * S; g.moveTo(v.x * S + Math.cos(v.a - half) * r, v.y * S + Math.sin(v.a - half) * r).arc(v.x * S, v.y * S, r, v.a - half, v.a + half).stroke({ width: 9 - i * 2, color: i ? col : 0xffffff, alpha: k }); } }
    this.waves = this.waves.filter((v) => v.t < 1);
    for (const s of this.stars) { // a comic-book impact star, held through the freeze
      const n = 11, k = 1 - s.t, R = s.big * (1.05 + s.t * 0.6), p: number[] = [], p2: number[] = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.283 + s.x, q = i % 2 ? 0.42 : 1 - ((i * 7) % 5) * 0.09; p.push((s.x + Math.cos(a) * R * q) * S, (s.y + Math.sin(a) * R * q) * S); p2.push((s.x + Math.cos(a) * R * q * 0.6) * S, (s.y + Math.sin(a) * R * q * 0.6) * S); }
      g.poly(p).fill({ color: 0xffffff, alpha: k * 0.95 }).poly(p2).fill({ color: C.mint, alpha: k }); s.t += dt * 8; }
    this.stars = this.stars.filter((s) => s.t < 1);
  }

  private drawCast(w: World, c: CastView) {
    const g = this.aimG, hx = w.hero.x, hy = w.hero.y - w.hero.h * 0.6, dash = (x: number, y: number, col: number) => { const dx = x - hx, dy = y - hy, L = Math.hypot(dx, dy) || 1; for (let d = 0.6; d < L - 0.3; d += 0.5) g.moveTo((hx + (dx / L) * d) * S, (hy + (dy / L) * d) * S).lineTo((hx + (dx / L) * (d + 0.2)) * S, (hy + (dy / L) * (d + 0.2)) * S); g.stroke({ width: 3, color: col, alpha: 0.8 }); };
    if (c.k === 'laser') {
      const l = c.l; g.moveTo(l.x * S, l.y * S).lineTo(l.x2 * S, l.y2 * S).stroke({ width: 10, color: 0xff3b30, alpha: 0.25 }).moveTo(l.x * S, l.y * S).lineTo(l.x2 * S, l.y2 * S).stroke({ width: 3, color: 0xff6a55 }); g.circle(l.x2 * S, l.y2 * S, 7).fill(0xff6a55);
      for (const i of l.guards) { const e = w.guards[i], lie = down(e) || e.st === 'pinned'; g.circle(e.x * S, (e.y - (lie ? 0.25 : 0.9)) * S, (lie ? 0.7 : 1.05) * S).stroke({ width: 5, color: 0xff6a55 }); } for (const i of l.hostages) { const q = w.hostages[i], X = q.x * S, Y = (q.y - 0.8) * S; g.circle(X, Y, 0.95 * S).stroke({ width: 5, color: 0xffffff }).moveTo(X - 18, Y - 18).lineTo(X + 18, Y + 18).moveTo(X + 18, Y - 18).lineTo(X - 18, Y + 18).stroke({ width: 5, color: C.danger }); }
    } else if (c.k === 'ice' || c.k === 'blast') {
      const col = c.k === 'ice' ? 0xbfe8ff : 0xffd34d; g.moveTo(hx * S, hy * S).arc(hx * S, hy * S, c.R * S, c.a - c.half, c.a + c.half).closePath().fill({ color: col, alpha: 0.16 }).stroke({ width: 3, color: col, alpha: 0.8 });
      for (const i of c.ids) { const e = w.guards[i]; g.circle(e.x * S, (e.y - 0.9) * S, 1.05 * S).stroke({ width: 5, color: col }); if (c.k === 'blast') { const X = (e.x + Math.cos(c.a) * 1.3) * S, Y = (e.y - 0.9 + Math.sin(c.a) * 1.3) * S, u = Math.cos(c.a), v = Math.sin(c.a); g.moveTo(X, Y).lineTo(X + u * 34, Y + v * 34).stroke({ width: 5, color: col }).poly([X + u * 48, Y + v * 48, X + u * 32 - v * 10, Y + v * 32 + u * 10, X + u * 32 + v * 10, Y + v * 32 - u * 10]).fill(col); } }
      if (c.jump) { const u = -Math.cos(c.a), v = -Math.sin(c.a); for (let i = 1; i < 4; i++) { const X = (hx + u * (0.6 + i * 0.45)) * S, Y = (hy + v * (0.6 + i * 0.45)) * S; g.moveTo(X - u * 10 - v * 14, Y - v * 10 + u * 14).lineTo(X, Y).lineTo(X - u * 10 + v * 14, Y - v * 10 - u * 14).stroke({ width: 5, color: C.mint, alpha: 1 - i * 0.2, join: 'round' }); } }
    } else if (c.k === 'shadow') {
      const col = c.s.ok ? 0xb9a5ff : C.danger; dash(c.s.x, c.s.y - 0.8, col); if (c.s.ok) { drawFigure(g, c.s.x, c.s.y, w.hero.f, pose(), { near: 0xb9a5ff, far: 0x8d78dc, body: 0xb9a5ff, head: 0xb9a5ff, hero: true, bulk: 1 }, S); g.ellipse(c.s.x * S, c.s.y * S, 0.5 * S, 0.1 * S).stroke({ width: 4, color: col }); }
      else { const x = c.s.x * S, y = (c.s.y - 0.9) * S; g.moveTo(x - 14, y - 14).lineTo(x + 14, y + 14).moveTo(x + 14, y - 14).lineTo(x - 14, y + 14).stroke({ width: 5, color: col, cap: 'round' }); }
    } else if (c.k === 'voice') {
      dash(c.x, c.y, C.warn); g.circle(c.x * S, (c.y + 0) * S, T.voiceLoud * S).fill({ color: C.warn, alpha: 0.05 }).stroke({ width: 2.5, color: C.warn, alpha: 0.5 }); g.circle(c.x * S, c.y * S, 0.16 * S).fill(C.warn); for (let i = 1; i < 4; i++) g.moveTo((c.x + Math.cos(-0.7) * i * 0.2) * S, (c.y + Math.sin(-0.7) * i * 0.2) * S).arc(c.x * S, c.y * S, i * 0.2 * S, -0.7, 0.7); g.stroke({ width: 3, color: C.warn });
      for (const i of c.ids) { const e = w.guards[i]; g.circle(e.x * S, (e.y - 0.9) * S, 1.15 * S).stroke({ width: 5, color: C.warn }); }
    } else {
      for (const q of c.all) { const on = c.on && c.on.kind === q.kind && c.on.id === q.id; g.circle(q.x * S, q.y * S, (on ? 0.42 : 0.24) * S).stroke({ width: on ? 5 : 3, color: on ? 0xffffff : 0x7fd4ff, alpha: on ? 1 : 0.75 }); } if (c.on) dash(c.on.x, c.on.y, 0xffffff);
    }
  }
  /** Pale figures standing where everyone will be. */
  private drawAhead(w: World, a: Ahead | null) {
    const g = this.ghostG.clear(); if (!a) return; const col = 0xd9ccff, sk1: Skin = { near: col, far: 0xa795e6, body: col, head: col, hero: true, bulk: 1.1 };
    a.trail.forEach((t, i) => { if (down(w.guards[i])) return; for (const [x, y] of t) g.circle(x * S, (y - 0.12) * S, 3).fill(col); });
    a.guards.forEach((e) => { if (down(w.guards[e.id])) return; const lie = down(e) || e.st === 'pinned'; drawFigure(g, e.x + (lie ? e.f * 0.75 : 0), e.y, e.f, lie ? pose({ rot: 1.52, hr: [0.24, 1.75] }) : e.moving ? walkPose(e.x * 2.9, Math.abs(e.vx) > 2.4 ? 1 : 0) : pose(), sk1, S); if (!lie) { const x = (e.x + e.f * 0.5) * S, y = (e.y - 1.55) * S; g.poly([x, y - 7, x, y + 7, x + e.f * 11, y]).fill(col); } });
    for (const q of a.hostages) { const n = w.hostages[q.id]; if (n.st === 'free' && Math.hypot(n.x - q.x, n.y - q.y) > 0.5 && q.st !== 'safe') drawFigure(g, q.x, q.y, q.f, walkPose(q.x * 2.9, 1), sk1, S); }
    g.alpha = 0.55 + Math.sin(this.time * 3) * 0.06;
  }
  private drawShot(w: World, s: Shot) {
    const g = this.aimG, dx = s.x2 - s.x, dy = s.y2 - s.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, bad = s.hostage >= 0, col = bad ? C.danger : s.guard >= 0 ? 0xffffff : C.mint;
    for (let d = 0.95; d < L; d += 0.42) { const e = Math.min(L, d + 0.24); g.moveTo((s.x + ux * d) * S, (s.y + uy * d) * S).lineTo((s.x + ux * e) * S, (s.y + uy * e) * S); } g.stroke({ width: 3.5, color: col, alpha: 0.9 });
    for (const [a, b] of s.glass) for (let i = 0; i < 6; i++) { const q = i * 1.047 + 0.3; g.moveTo((a + Math.cos(q) * 0.09) * S, (b + Math.sin(q) * 0.09) * S).lineTo((a + Math.cos(q) * 0.3) * S, (b + Math.sin(q) * 0.3) * S); } if (s.glass.length) g.stroke({ width: 3, color: 0xbfe9ff }); // glass it will go through
    const X = s.x2 * S, Y = s.y2 * S; if (s.guard < 0 && !bad) { g.circle(X, Y, 5).fill(col); return; }
    g.circle(X, Y, 15).stroke({ width: 4, color: col }); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.moveTo(X + a * 9, Y + b * 9).lineTo(X + a * 22, Y + b * 22); g.stroke({ width: 4, color: col });
    if (bad) { const q = w.hostages[s.hostage]; g.circle(q.x * S, (q.y - 0.55) * S, 0.85 * S).stroke({ width: 5, color: C.danger }); }
  }
  private drawAim(w: World, o: { aim: Forecast | null; slow: number }) {
    const g = this.aimG.clear(), a = o.aim; if (!a) return; const col = a.end === 'dead' ? C.danger : C.mint;
    let acc = 0; const n = a.pts.length;
    for (let i = 1; i < n; i++) { const [x0, y0] = a.pts[i - 1], [x1, y1] = a.pts[i]; acc += Math.hypot(x1 - x0, y1 - y0); if (acc > 0.34) { acc = 0; const k = 1 - (i / n) * 0.45; g.circle(x1 * S, y1 * S, 0.075 * S * k + 1).fill({ color: 0x061512, alpha: 0.55 }).circle(x1 * S, y1 * S, 0.06 * S * k + 0.6).fill(col); } }
    for (const r of a.noises) if (r.r > 1) { g.circle(r.x * S, r.y * S, r.r * S).fill({ color: C.warn, alpha: 0.045 }).stroke({ width: 2.5, color: C.warn, alpha: 0.55 }); }
    if (a.end === 'pin' && a.guard >= 0) { const X = a.x * S, Y = (a.y - 0.75) * S, R = 0.95 * S, q = Math.sin(performance.now() / 90) * 3; for (let i = 0; i < 4; i++) { const t = i * 1.571 + 0.785; g.moveTo(X + Math.cos(t - 0.45) * (R + q), Y + Math.sin(t - 0.45) * (R + q)).arc(X, Y, R + q, t - 0.45, t + 0.45).stroke({ width: 5, color: C.mint }); } }
    else if (a.end === 'cling' || a.end === 'mantle') g.circle(a.x * S, (a.y - 0.7) * S, 0.24 * S).stroke({ width: 4, color: col });
    else if (a.end === 'land') g.ellipse(a.x * S, a.y * S, 0.42 * S, 0.09 * S).stroke({ width: 4, color: col });
    void w;
  }

  private label(i: number): Text { while (this.texts.length <= i) { const t = new Text({ text: '', style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 15, fill: 0xffffff, stroke: { color: 0x070b18, width: 4, join: 'round' } }, resolution: 3 }); t.anchor.set(0.5, 0); this.texts.push(t); this.ui.addChild(t); } return this.texts[i]; }
  private tag(i: number): Text { while (this.tags.length <= i) { const t = new Text({ text: '', style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 17, fill: 0xffffff, stroke: { color: 0x070b18, width: 3, join: 'round' } }, resolution: 3 }); t.anchor.set(0.5); this.tags.push(t); this.ui.addChild(t); } return this.tags[i]; }
  /** Everything at once, frozen: who is where, and the ground each of them covers. */
  private drawPlan(w: World) {
    const g = this.planG.clear(); if (!this.plan) return; let i = 10;
    for (const e of w.guards) {
      if (down(e)) continue; const a = w.lv.guards[e.id], still = e.st === 'calm'; void a;
      if (still) { for (let x = Math.min(e.a, e.b); x < Math.max(e.a, e.b) - 0.1; x += 0.6) g.rect(x * S, (e.homeY - 0.16) * S, 0.35 * S, 0.1 * S).fill({ color: C.warn, alpha: 0.9 }); for (const x of [e.a, e.b]) g.circle(x * S, (e.homeY - 0.11) * S, 0.14 * S).fill(C.warn); }
      const t = this.tag(i++), [sx, sy] = this.toScreen(e.x, e.y - 2.3); t.visible = true; t.alpha = 1; t.text = e.bare ? 'Unarmed' : KINDS[e.kind]; t.position.set(sx, sy);
    }
    for (const q of w.hostages) if (q.st === 'held') { g.circle(q.x * S, (q.y - 0.55) * S, 0.8 * S).fill({ color: C.mint, alpha: 0.18 }).stroke({ width: 5, color: C.mint }); }
    g.circle(w.hero.x * S, (w.hero.y - 0.8) * S, 1.1 * S).stroke({ width: 6, color: 0xffffff });
  }
  private drawUi(w: World, al: number, dt: number, prompts: Prompt[]) {
    const g = this.uiG.clear(); for (const t of this.tags) t.visible = false;
    w.lv.exits.forEach((q) => { if (this.title) return; const [x, y] = this.toScreen(q.x, q.y - 0.1), k = w.cleared ? 1 : 0.45; g.poly([x - 26, y - 34, x + 14, y - 34, x + 26, y - 23, x + 14, y - 12, x - 26, y - 12]).fill({ color: 0x0f6a5d, alpha: k }); const t = this.tag(4 + w.lv.exits.indexOf(q)); t.visible = true; t.alpha = Math.min(1, k + 0.2); t.text = 'OUT'; t.position.set(x - 2, y - 23); });
    for (const e of w.guards) {
      if (down(e) || e.st === 'pinned' || e.st === 'held') continue; const [x, y] = this.toScreen(lerp(e.px, e.x, al), lerp(e.py, e.y, al) - 2.05);
      if (e.st === 'yield') { const k = 1 - clamp(e.quietT / T.nerve, 0, 1); if (k < 1) g.circle(x, y - 14, 13).fill({ color: 0x070b18, alpha: 0.85 }).moveTo(x, y - 24).arc(x, y - 14, 10, -1.571, -1.571 + k * 6.283).stroke({ width: 4, color: C.warn }); continue; }
      if (e.st === 'threat') { const k = clamp(e.t / T.threat, 0, 1), R = 17 + (k < 0.4 ? Math.sin(performance.now() / 70) * 2 : 0); g.circle(x, y - 14, R + 3).fill({ color: 0x070b18, alpha: 0.85 }).moveTo(x, y - 14 - R).arc(x, y - 14, R, -1.571, -1.571 + k * 6.283).stroke({ width: 5, color: C.danger }); const t = this.tag(0); t.visible = true; t.text = String(Math.ceil(e.t)); t.position.set(x, y - 14); continue; }
      if (e.kind === 'look' && e.st === 'fight' && !e.radioed) { const k = clamp(e.aimT / T.radio, 0, 1); g.roundRect(x - 22, y - 16, 44, 9, 4).fill({ color: 0x070b18, alpha: 0.85 }).roundRect(x - 20, y - 14, 40 * k, 5, 2).fill(C.danger); for (let i = 1; i < 4; i++) g.moveTo(x + Math.cos(-0.9) * i * 5 + 14, y - 22 + Math.sin(-0.9) * i * 5).arc(x + 14, y - 22, i * 5, -0.9, 0.3).stroke({ width: 2, color: C.danger, alpha: k * 3 > i - 1 ? 1 : 0.3 }); continue; }
      if (e.st === 'fight') { g.poly([x - 5, y - 22, x + 5, y - 22, x + 2.5, y - 7, x - 2.5, y - 7]).fill(C.danger).circle(x, y - 1, 3).fill(C.danger); }
      else if (e.aware > 0.03) { g.circle(x, y - 10, 10).fill({ color: 0x070b18, alpha: 0.75 }); const a = clamp(e.aware, 0, 1); g.moveTo(x, y - 10).arc(x, y - 10, 9, -1.571, -1.571 + a * 6.283).lineTo(x, y - 10).fill(a > 0.6 ? C.danger : C.warn); }
    }
    for (const [id, s] of this.says) {
      s.t += dt; const e = w.guards[id]; if (s.t > 1.7 || (down(e) && s.t > 0.2)) { s.txt.destroy(); this.says.delete(id); continue; }
      const [x0, y0] = this.toScreen(lerp(e.px, e.x, al), lerp(e.py, e.y, al) - 2.05), W = s.txt.width / 2 + 9, x = clamp(x0, W + 4, this.w - W - 4), y = Math.max(20, y0 - 44), k = Math.min(1, s.t * 12); s.txt.position.set(x, y); s.txt.scale.set(k);
      g.roundRect(x - W * k, y - 13 * k, W * 2 * k, 26 * k, 7).fill(C.paper).poly([x0 - 6, y + 12 * k, x0 + 6, y + 12 * k, x0, y + 21 * k]).fill(C.paper);
    }
    for (const t of this.texts) t.visible = false;
    prompts.forEach((p, i) => {
      const [x, y] = this.toScreen(p.x, p.y), t = this.label(i), r = p.hot ? 17 : 13; g.circle(x, y, r + 2).fill({ color: 0x070b18, alpha: 0.7 }).circle(x, y, r).stroke({ width: 3, color: C.mint });
      if (p.key === 'up' || p.key === 'down') { const s = p.key === 'up' ? -1 : 1; g.poly([x - 7, y - 4 * s, x + 7, y - 4 * s, x, y + 6 * s]).fill(C.mint); } else g.circle(x, y, p.hot ? 7 : 4.5).fill(C.mint);
      t.visible = true; t.text = p.label; t.position.set(x, y + r + 2);
    });
  }
  resize(w: number, h: number) { this.w = w; this.h = h; this.app.renderer.resize(w, h); this.cam.z = 0; }
}
