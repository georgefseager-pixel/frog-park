import { Outside } from './outdoors';
import type { FoeId } from '../sim/foes';
import { lordly, shielded, watched } from '../sim/lord';
import { FACE, HATS, LOOKS as COSTUMES, worn, type LookId, type Look as Costume, type Shape } from '../looks';
import { steady, threatTime } from '../sim/rep';
import { Application, Container, Graphics, Sprite, Text } from 'pixi.js';
import type { Kind, Level } from '../sim/level';
import { clamp, lerp } from '../sim/geom';
import { T } from '../sim/tuning';
import { POWERS, type PowerId } from '../sim/powers';
import { heading } from '../sim/place';
import { rearOf } from '../sim/road';
import { lasts, upright, raisable, boarded, boomSize, cone, torches, voiceReach, down, lightAt, merciless, reach, covered, law, sightRange, looksUp, type Ev, type Forecast, type Grab, type Guard, type Hostage, type Laser, type Line, type Puff, type Step, type Shot, type World } from '../sim/sim';
import { mood } from '../sim/police';
import type { Pal } from '../sim/pal';
import type { Extra } from '../sim/extras';
import { C, S, glowTex, props, rooms, shell, sign, sky, stairs, type RoomArt } from './art';
import { drawFigure, pose, type Pose, type Skin, onSlope } from './figure';
import { BALL, body, cadence, climbPose, drive, fallPose, getUp, hangPose, jolt, leapPose, mantlePose, mixPose, pace, poundPose, skidPose, strikePose, tumble, walkPose, type Body } from './motion';

interface Bit { k: 'wet' | 'glass' | 'dust' | 'drop' | 'spark' | 'wood' | 'helm' | 'arm' | 'carton'; x: number; y: number; vx: number; vy: number; t: number; max: number; s: number; r: number; vr: number; floor: number }
interface Ring { x: number; y: number; r: number; t: number; what: string }
export interface Prompt { key: string; x: number; y: number; label: string; hot: boolean }
const ARMOUR = { cape: [0x3a4458, 0x7d8aa6], shade: [0x2a3242, 0x5a6680], suit: [0x4a566e, 0xaab6cf], body: [0x566480, 0xc3cee4], top: 'visor', short: 0.5 } as Costume;
interface Rig { p: Pose; b: Body; /** His speed, evened out. */ v: number; was?: string; flat?: boolean; /** Which way up he ended, how he's turning in the air, and how long since. */ lie?: number; spin?: number; ph: number; cone: number; tilt: number; /** How far up he's looking. */ up: number; /** Which way he's facing, on its way there: nobody turns round in no time. */ f?: number }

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
  snipe: { skin: sk(0x2f3a2c, 0x212a20, 0x3b4936, 0xd9a07c, 1), hat: [[-0.2, -0.12], [-0.17, 0.1], [-0.04, 0.2], [0.09, 0.15], [0.14, 0.05], [0.02, 0.02], [-0.04, -0.12]], hatCol: 0x2a3527, coat: 0.72 },
};
/** The one you came for. White suit, so there's no mistaking them. */
const BOSS: Look = { skin: sk(0xe9e4d8, 0xb9b2a4, 0xfaf6ec, 0xe0ab88, 1.3), hat: [[-0.27, 0.05], [-0.13, 0.07], [-0.12, 0.2], [0, 0.17], [0.12, 0.21], [0.14, 0.07], [0.28, 0.05], [0.26, 0], [-0.25, 0]], hatCol: 0xfaf6ec, coat: 0.34 };
const LORD: typeof BOSS = { ...BOSS, skin: { ...BOSS.skin, body: 0x2a2433, near: 0x1f1a28, far: 0x15121c }, hat: [[-0.25, 0.07], [-0.15, 0.09], [-0.15, 0.42], [0.16, 0.42], [0.15, 0.09], [0.26, 0.07], [0.26, 0.03], [-0.25, 0.03]], hatCol: 0x1f1a28 };
/** Police: dark blue, checked cap, bright vest. Nobody else in the building wears yellow. */
/** How each of them dresses. */
const VILE: Record<FoeId, Look> = {
  lord: LORD, twins: { ...BOSS, skin: { ...BOSS.skin, body: 0xc23a2e, near: 0xa02c22, far: 0x6e1c15 }, hatCol: 0xc23a2e }, surgeon: { ...BOSS, skin: sk(0xf2fbfa, 0xbfe0db, 0xffffff, 0xd9a07c, 1), hat: [[-0.18, 0.05], [-0.16, 0.2], [0.14, 0.2], [0.18, 0.05]], hatCol: 0x3fb8a6, coat: 0.5 },
  major: { ...BOSS, skin: sk(0xb58a4a, 0x8f6b36, 0xc99d5a, 0xe0ab88, 1.35), hat: [[-0.3, 0.04], [-0.17, 0.08], [-0.12, 0.23], [0.12, 0.23], [0.17, 0.08], [0.3, 0.04], [0.28, 0], [-0.28, 0]], hatCol: 0xc99d5a, coat: 0.2 }, overtime: { ...BOSS, skin: sk(0x8a5a2a, 0x5f3d1b, 0x3c2712, 0xe0ab88, 1.1), hat: [[-0.24, 0.06], [-0.18, 0.09], [-0.15, 0.22], [0.15, 0.22], [0.18, 0.09], [0.24, 0.06]], hatCol: 0x3c2712, coat: 0.4 },
  switch: { ...BOSS, skin: sk(0xff8a2a, 0x2b3147, 0xff8a2a, 0xc98a62, 1), hat: [[-0.17, 0.03], [-0.17, 0.16], [0.05, 0.2], [0.16, 0.12], [0.3, 0.06], [0.16, 0.04]], hatCol: 0x2b3147 }, everyman: { ...BOSS, skin: sk(0x7d8799, 0x667084, 0x8f99ab, 0xe0ab88, 1.05), hat: [[-0.25, 0.04], [-0.16, 0.08], [-0.13, 0.2], [0.13, 0.2], [0.16, 0.08], [0.25, 0.04]], hatCol: 0x667084, coat: 0.2 },
  hush: { ...BOSS, skin: sk(0x3a2a5c, 0x2b1f46, 0x4a3672, 0xe9d9e6, 0.95), hat: [[-0.2, -0.1], [-0.2, 0.12], [-0.08, 0.25], [0.12, 0.23], [0.17, 0.08], [0.08, 0.14], [-0.06, 0.08], [-0.1, -0.1]], hatCol: 0x4a3672, coat: 0.5 },
};
const COP: Look = { skin: sk(0x1f3a78, 0x162a58, 0x24468f, 0xd9a07c, 1.2), hat: [[-0.17, 0.03], [-0.18, 0.13], [0.02, 0.2], [0.17, 0.12], [0.15, 0.04], [0.27, 0.0], [0.13, 0.01]], hatCol: 0x101c3c };
/** Paint jobs: shell, shade, stripe. */
const HELMS = [[0xd8392b, 0x8f1f1a, 0xffffff], [0x2f6fd8, 0x1b4391, 0xffd34d], [0xf0b429, 0xa87413, 0x16181f], [0x2b2f3a, 0x14161d, 0xff5a3c], [0xe8ecf2, 0x9aa6b8, 0xd8392b]];
/** A full-face motorbike helmet, drawn around a head at the origin: x forward, y up, in metres. */
function helmet(g: Graphics, at: (x: number, y: number) => [number, number], id: number) {
  const [c, d, s] = HELMS[id % HELMS.length], P = (l: number[], col: number, a = 1) => g.poly(l.reduce<number[]>((o, _, i) => (i % 2 ? o : [...o, ...at(l[i], l[i + 1])]), [])).fill({ color: col, alpha: a });
  P([-0.2, 0.0, -0.21, 0.1, -0.16, 0.2, -0.06, 0.255, 0.06, 0.25, 0.16, 0.19, 0.215, 0.1, 0.22, 0.03, 0.27, -0.05, 0.255, -0.15, 0.16, -0.19, 0, -0.185, -0.13, -0.17, -0.19, -0.1], 0x0c0f1a); // outline
  P([-0.18, 0.0, -0.19, 0.1, -0.145, 0.185, -0.055, 0.232, 0.055, 0.228, 0.145, 0.175, 0.195, 0.095, 0.2, 0.02, 0.245, -0.055, 0.232, -0.135, 0.15, -0.168, 0, -0.163, -0.12, -0.15, -0.17, -0.09], c);
  P([-0.18, 0.0, -0.17, -0.09, -0.12, -0.15, 0, -0.163, 0.15, -0.168, 0.232, -0.135, 0.24, -0.1, 0.02, -0.09, -0.06, -0.02], d); // chin, in shadow
  P([-0.19, 0.1, -0.145, 0.185, -0.055, 0.232, 0.0, 0.231, -0.08, 0.16, -0.115, 0.07, -0.185, 0.05], s); // stripe over the back
  P([0.0, 0.115, 0.2, 0.105, 0.215, 0.02, 0.235, -0.045, 0.06, -0.045, -0.01, 0.0], 0x0b1020); // visor
  P([0.03, 0.095, 0.12, 0.09, 0.075, 0.005, 0.02, 0.01], 0x6fb7e8, 0.85); P([0.145, 0.088, 0.17, 0.087, 0.14, -0.01, 0.115, 0], 0xffffff, 0.85);
  P([0.15, -0.095, 0.235, -0.09, 0.232, -0.11, 0.15, -0.115], 0x0c0f1a); g.circle(...at(-0.02, 0.055), 2).fill(0xdfe6f2);
}
/** What the chosen power is about to do. */
export type CastView = { k: 'breath'; x: number; y: number; ids: number[] } | { k: 'hook'; l: Line } | { k: 'smoke'; p: Puff } | { k: 'blade'; s: Shot; ids: number[] } | { k: 'mind'; id: number; x: number; y: number; also?: number[] } | { k: 'shadow'; s: Step } | { k: 'voice'; x: number; y: number; ids: number[] } | { k: 'tele'; all: Grab[]; on: Grab | null } | { k: 'laser'; l: Laser } | { k: 'ice'; a: number; R: number; half: number; ids: number[]; jump: boolean } | { k: 'blast'; a: number; R: number; half: number; ids: number[]; jump: boolean }; export type Marks = { /** Things, not men, that this would do something to. */ plus?: Extra[] };
export const KINDS: Record<Kind, string> = { gun: 'Gunman', thug: 'Thug', shot: 'Shotgun', look: 'Lookout', taker: 'Hostage-taker', snipe: 'Sniper' };

const rig = (cone = 0, up = 0): Rig => { const p = pose(); return { p, b: body(p), v: 0, ph: 0, cone, tilt: 0, up }; };
export class Scene {
  world = new Container(); ui = new Container();
  private far; private mid; private roomArt: RoomArt[]; private stains = new Graphics(); private fixtures = new Graphics(); private cones = new Graphics(); private guardsG = new Graphics();
  private heroG = new Graphics(); private fxG = new Graphics(); private aimG = new Graphics(); private uiG = new Graphics(); private flash: Sprite;
  private bits: Bit[] = []; private rings: Ring[] = []; private shots: { x: number; y: number; x2: number; y2: number; t: number }[] = []; private stars: { x: number; y: number; t: number; big: number; col?: number }[] = [];
  private says = new Map<number, { t: number; txt: Text }>(); private texts: Text[] = [];
  private shellG = new Graphics(); private trailG = new Graphics(); private decoyG = new Graphics(); private palG = new Graphics(); private trail: { x: number; y: number; f: number; p: Pose; t: number }[] = []; private trailT = 0; private beams: { x: number; y: number; x2: number; y2: number; t: number; what: string }[] = []; private waves: { x: number; y: number; a: number; t: number; what: string; R: number; half: number }[] = []; private rigs: Rig[] = []; private folk: Rig[] = []; plan = false; private planG = new Graphics(); private tags: Text[] = []; private gswing = new Map<number, number>(); private hero: Rig = rig(); private big = 1; private cape: { x: number; y: number; ox: number; oy: number }[] = []; private capeAcc = 0; private stood = 0; private heroLight = 0.5; private dip = 0; private dipV = 0; private slam = 0; private rest = 0; private swung = 9; private blow = 9; private fist = 0; private al = 1;
  cam = { x: 0, y: 0, z: 1, panX: 0, panY: 0, sx: 0, sy: 0 }; private lastHero = [0, 0]; w = 100; h = 100; private flashLife = 0; private time = 0;

  out: Outside;
  private dread = 0;
  /** Whoever got you, if you never saw him. */ killer: { x: number; y: number; g: number; t: number; far: boolean } | null = null; private hit: { x: number; y: number; g: number; tick: number } | null = null;
  constructor(private app: Application, private lv: Level) {
    this.out = new Outside(lv);
    const s = sky(lv), r = rooms(lv); this.far = s.far; this.mid = s.mid; this.roomArt = r.list;
    this.flash = new Sprite(glowTex()); this.flash.anchor.set(0.5); this.flash.blendMode = 'add'; this.actL.blendMode = 'add'; this.flash.alpha = 0;
    this.world.addChild(s.root, this.out.back, r.back, this.out.win, props(lv), stairs(lv), r.glow, this.cones, sign(lv), shell(lv, [], this.shellG), this.out.mid, this.fixtures, this.stains, this.guardsG, r.dark, this.trailG, this.decoyG, this.palG, this.actB, this.heroG, this.actG, this.actL, this.out.front, this.fxG, this.flash, this.planG, this.aimG);
    this.ui.addChild(this.uiG); app.stage.addChild(this.world, this.ui);
  }
  destroy() { this.world.destroy({ children: true }); this.ui.destroy({ children: true }); }
  /** Did that come from somewhere you couldn't see? Then have a look at him. */
  blame(w: World) { const q = this.hit; if (!q || q.tick !== w.tick) return; const [x, y] = this.toScreen(q.x, q.y); this.killer = { x: q.x, y: q.y, g: q.g, t: 0, far: x < 30 || x > this.w - 30 || y < 20 || y > this.h - 20 }; }
  reset(w: World) {
    this.killer = this.hit = null;
    this.folk = w.hostages.map(() => rig()); this.gswing.clear();
    this.bits = []; this.rings = []; this.shots = []; this.stars = []; this.beams = []; this.waves = []; this.trail = []; this.stains.clear(); for (const s of this.says.values()) s.txt.destroy(); this.says.clear();
    this.helmed = new Set(w.guards.filter((q) => q.helm && !q.boss).map((q) => q.id)); this.rigs = w.guards.map(() => rig(1, 0.1)); this.hero = rig(); this.dip = this.dipV = this.slam = this.rest = 0; this.swung = this.blow = 9; this.act2 = null; this.cape = [];
    for (let i = 0; i < 9; i++) this.cape.push({ x: w.hero.x - i * 0.08, y: w.hero.y - 1.4 + i * 0.12, ox: w.hero.x - i * 0.08, oy: w.hero.y - 1.4 + i * 0.12 });
    this.lastHero = [w.hero.x, w.hero.y]; this.cam.panX = this.cam.panY = this.scan = 0; w.lv.rooms.forEach((r, i) => (this.roomArt[i].level = r.on ? 1 : 0)); void this.lv;
  }
  snap(w: World) { if (this.demo) { const vw = (12.5 * this.w) / this.h; this.cam.x = w.hero.x - vw * 0.27; this.cam.y = w.hero.y - 1 + 12.5 * 0.17; return; } this.cam.x = this.lv.training ? w.hero.x + 1.5 : w.hero.x + (w.hero.x < (this.lv.building.x0 + this.lv.building.x1) / 2 ? 6 : -6); this.cam.y = w.hero.y - 0.5; }
  /** The film crew: look here, this closely, 0 to 1. */
  cine: { x: number; y: number; k: number } | null = null;
  /** Straight to the next shot. */
  cutTo(x: number, y: number) { this.cam.x = x; this.cam.y = y; this.cam.z = 0; }
  /** Somebody else is directing: where to look, how he's standing, and anything extra to draw behind and in front of him. */
  act: { cam?: { x: number; y: number; z: number }; pose?: Pose; back?: (g: Graphics, S: number) => void; draw?: (g: Graphics, hand: [number, number], S: number) => void; /** Light, laid over everything. */ glow?: (g: Graphics, S: number) => void } | null = null; private actB = new Graphics(); private actG = new Graphics(); private actL = new Graphics();
  /** Nobody needs telling they can see you. */ bare = false; /** Something worth getting in the picture. */ view: { x: number; y: number; z: number } | null = null;
  /** How far along the road you've been shown. */ private scan = 0; title = false; /** Behind the menu, somebody's playing. */ demo = false; /** What he's got on. */ lent: LookId | null = null; private helmed = new Set<number>();
  toScreen(x: number, y: number): [number, number] { const k = this.world.scale.x * S; return [x * k + this.world.x, y * k + this.world.y]; }

  private burst(k: Bit['k'], n: number, x: number, y: number, vx: number, vy: number, spread: number, size: number, life: number, floor: number) {
    for (let i = 0; i < n && this.bits.length < 260; i++) this.bits.push({ k, x, y, vx: vx * (0.3 + Math.random() * 0.8) + (Math.random() - 0.5) * spread, vy: vy * (0.3 + Math.random() * 0.7) + (Math.random() - 0.7) * spread, t: 0, max: life * (0.6 + Math.random() * 0.7), s: size * (0.5 + Math.random()), r: Math.random() * 6, vr: (Math.random() - 0.5) * 16, floor });
  }
  private floorUnder(x: number, y: number) { let f = y > 0.05 ? Infinity : 0; for (const s of this.lv.solids) if (x > s.x0 && x < s.x1 && s.y0 >= y - 0.05 && s.y0 < f) f = s.y0; return f < Infinity ? f : y; }
  shake(x: number, y: number) { this.cam.sx += x * T.shake; this.cam.sy += y * T.shake; }

  event(w: World, e: Ev) {
    if (e.k === 'noise') { if (e.r < 40) this.rings.push({ x: e.x, y: e.y, r: e.r, t: 0, what: e.what }); else this.rings.push({ x: e.x, y: e.y - 1.4, r: 26, t: 0, what: 'shot' }); }
    else if (e.k === 'glass') {
      const p = this.lv.panes[e.id];
      for (let i = 0; i < 46; i++) { const x = p.flat ? lerp(p.x0, p.x1, Math.random()) : p.x0, y = p.flat ? p.y0 : lerp(p.y0, p.y1, Math.random()), near = Math.exp(-Math.hypot(x - e.x, y - e.y)); this.bits.push({ k: 'glass', x, y, vx: e.vx * (0.15 + near * Math.random() * 0.9) + (Math.random() - 0.5) * 3, vy: e.vy * 0.4 * near + (Math.random() - 0.6) * 3, t: 0, max: 1.6 + Math.random(), s: 0.05 + Math.random() * 0.12, r: Math.random() * 6, vr: (Math.random() - 0.5) * 18, floor: this.floorUnder(x + Math.sign(e.vx) * 0.6, p.flat ? p.y1 : y) }); }
      this.shake(Math.sign(e.vx) * 0.12, 0.04);
    } else if (e.k === 'shot') { const o = this.rigs[e.g]; if (o) { jolt(o.b, 'hr', -7, 5); jolt(o.b, 'hl', -6, 3); jolt(o.b, 'neck', -3, 0); jolt(o.b, 'head', -3, 0); } if (e.g >= 0 && e.hit) this.hit = { x: e.x, y: e.y, g: e.g, tick: w.tick }; if (e.g === -1) { this.recoil = 1; const m = Math.hypot(e.x2 - e.x, e.y2 - e.y) || 1; this.lastShot = [(e.x2 - e.x) / m, (e.y2 - e.y) / m]; } this.shots.push({ x: e.x, y: e.y, x2: e.x2, y2: e.y2, t: 0 }); this.flash.position.set(e.x * S, e.y * S); this.flash.tint = 0xffe0a0; this.flash.scale.set(3.4); this.flashLife = 1; this.burst('spark', 6, e.x2, e.y2, Math.sign(e.x - e.x2) * 3, -1, 3, 0.05, 0.3, this.floorUnder(e.x2, e.y2)); this.shake(Math.sign(e.x2 - e.x) * 0.1, 0); }
    else if (e.k === 'beam') { this.beams.push({ x: e.x, y: e.y, x2: e.x2, y2: e.y2, t: 0, what: e.what }); if (e.what === 'line') this.burst('spark', 6, e.x2, e.y2, 0, -1, 3, 0.05, 0.3, this.floorUnder(e.x2, e.y2)); if (e.what === 'laser') { this.burst('spark', 26, e.x2, e.y2, Math.sign(e.x - e.x2) * 4, -2, 6, 0.06, 0.6, this.floorUnder(e.x2, e.y2)); this.shake(0.12, 0.05); } }
    else if (e.k === 'say') { this.says.get(e.g)?.txt.destroy(); const txt = new Text({ text: e.text, style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 17, fill: 0x141a2c }, resolution: 3 }); txt.anchor.set(0.5, 0.5); this.ui.addChild(txt); this.says.set(e.g, { t: 0, txt }); }
    else {
      const f = this.floorUnder(e.x, e.y), v = e.v ?? 0;
      if (e.name === 'land') { this.dipV += Math.min(34, 9 + v * 6); this.slam = v > 3.6 && Math.abs(w.hero.vx) < 3 ? 0.62 : 0; this.burst('dust', 5 + Math.round(v * 2), e.x, e.y - 0.05, 0, -0.4, 2.6, 0.1, 0.4, f); this.shake(0, Math.min(0.16, v * 0.018)); }
      if (e.name === 'boom' || e.name === 'flash') { const big = e.name === 'boom'; this.flash.position.set(e.x * S, e.y * S); this.flash.tint = big ? 0xffb060 : 0xffffff; this.flash.scale.set(big ? 9 : 14); this.flashLife = big ? 1.6 : 2.4; this.stars.push({ x: e.x, y: e.y, t: 0, big: big ? v * 0.55 : 1.4, col: big ? 0xff8a2a : 0xffffff }); if (big) { this.burst('spark', 50, e.x, e.y, 0, -3, 16, 0.08, 0.9, f); this.burst('dust', 50, e.x, e.y, 0, -1, 12, 0.4, 1.2, f); this.burst('wood', 26, e.x, e.y, 0, -4, 13, 0.14, 1.4, f); this.shake(0.5, 0.5); } }
      if (e.name === 'smoke') this.burst('dust', 30, e.x, e.y, 0, 0, 9, 0.35, 0.8, f); if (e.name === 'phase') this.burst('spark', 16, e.x, e.y, 0, 0, 5, 0.05, 0.4, f); if (e.name === 'mind') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.5 }); this.burst('dust', 10, e.x, e.y, 0, 0, 3, 0.14, 0.5, f); } if (e.name === 'item') this.burst('spark', 16, e.x, e.y, 0, -2, 4, 0.05, 0.6, f);
      if (e.name === 'siren') { this.shake(0.08, 0.04); this.burst('dust', 14, e.x, e.y - 0.1, 0, -0.5, 4, 0.18, 0.6, f); } if (e.name === 'cuffed') this.burst('spark', 6, e.x, e.y, 0, -1, 2, 0.04, 0.4, f); if (e.name === 'mood') this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.45, col: v > 0 ? C.mint : v < 0 ? C.danger : 0xffc46b });
      if (e.name === 'broke') { this.shake(0.4, 0.3); this.burst('glass', 60, e.x, e.y, 0, -3, 12, 0.12, 1.4, f); }
      if (e.name === 'blast' || e.name === 'ice') { this.waves.push({ x: e.x, y: e.y, a: v, t: 0, what: e.name, R: cone(w, e.name).R, half: Math.min(Math.PI, cone(w, e.name).half) }); const c = Math.cos(v), s = Math.sin(v); if (e.name === 'blast') { this.burst('dust', 30, e.x + c, e.y + s, c * 14, s * 14, 7, 0.22, 0.6, f); this.shake(c * 0.4, s * 0.4); } else for (let i = 0; i < 4; i++) this.burst('dust', 12, e.x + c * i * 1.3, e.y + s * i * 1.3, c * 9, s * 9, 3, 0.2, 0.8, f); }
      if (e.name === 'blast2') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.7 }); this.shake(0.12, 0.06); }
      if (e.name === 'slam') { this.burst('dust', 40, e.x, e.y - 0.05, 0, -1, 9, 0.2, 0.7, f); this.rings.push({ x: e.x, y: e.y, r: 3, t: 0, what: 'slam' }); this.shake(0.1, 0.4); }
      if (e.name === 'shatter') { this.burst('glass', 34, e.x, e.y - 0.4, 0, -2, 7, 0.13, 1.2, f); this.stars.push({ x: e.x, y: e.y - 0.5, t: 0, big: 0.8 }); this.shake(0.14, 0.1); }
      if (e.name === 'drown') this.burst('spark', 18, e.x, e.y, 0, -2, 3, 0.07, 1.1, e.y - 0.4);
      if (e.name === 'burn') { this.burst('spark', 20, e.x, e.y - 0.7, 0, -2, 4, 0.06, 0.8, f); this.burst('dust', 10, e.x, e.y - 0.7, 0, -1.5, 1.5, 0.2, 1, f); }
      if (e.name === 'speed' || e.name === 'field' || e.name === 'hide' || e.name === 'hush' || e.name === 'decoy' || e.name === 'unhide') this.burst('dust', 12, e.x, e.y, 0, 0, 4, 0.13, 0.4, f);
      if (e.name === 'rewind' || e.name === 'rewound' || e.name === 'swapped') { const col = e.name === 'swapped' ? 0xff8a2a : 0xffd34d; this.stars.push({ x: e.x, y: e.y, t: 0, big: 1, col }); this.rings.push({ x: e.x, y: e.y, r: 2.4, t: 0, what: 'slam' }); this.burst('spark', 30, e.x, e.y, 0, 0, 8, 0.06, 0.6, f); this.shake(0.12, 0.08); }
      if (e.name === 'claw') { for (let i = -1; i < 2; i++) this.beams.push({ x: e.x - v * 0.5, y: e.y - 0.7 + i * 0.22, x2: e.x + v * 0.7, y2: e.y + 0.4 + i * 0.22, t: 0, what: 'claw' }); this.shake(v * 0.12, 0.06); }
      if (e.name === 'roar') { this.rings.push({ x: e.x, y: e.y, r: v, t: 0, what: 'slam' }, { x: e.x, y: e.y, r: v * 0.65, t: 0, what: 'slam' }); this.burst('dust', 34, e.x, e.y, 0, 0, 11, 0.2, 0.6, f); this.shake(0.3, 0.2); }
      if (e.name === 'parry') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.8 }); this.burst('spark', 18, e.x, e.y, v * 4, -1, 6, 0.06, 0.4, f); this.shake(v * 0.12, 0.05); } if (e.name === 'back') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.45, col: C.mint }); this.burst('spark', 10, e.x, e.y, 0, -2, 3, 0.05, 0.6, f); } if (e.name === 'nerve' || e.name === 'earn') this.stars.push({ x: e.x, y: e.y, t: 0, big: e.name === 'nerve' ? 0.6 : 0.3, col: 0xe9eef8 });
      if (e.name === 'coin') this.burst('spark', 5, e.x, e.y, 0, 0, 3, 0.05, 0.35, f); if (e.name === 'palhit' || e.name === 'droned') this.burst('dust', 5, e.x, e.y, 0, 0, 3, 0.1, 0.3, f); if (e.name === 'drill') this.shake(0.05, 0.05); if (e.name === 'trip') this.burst('spark', 14, e.x, e.y, 0, 0, 5, 0.05, 0.5, f);
      if (e.name === 'box') this.burst('dust', 8, e.x, e.y + 0.4, 0, 0, 2.5, 0.12, 0.35, f); if (e.name === 'unbox') { this.bits.push({ k: 'carton', x: e.x, y: e.y + 0.4, vx: -v * 1.6, vy: -5.5, t: 0, max: 3.5, s: 1, r: 0, vr: -v * 3.2, floor: f }); this.burst('dust', 6, e.x, e.y, 0, 0, 3, 0.12, 0.35, f); }
      if (e.name === 'sham') this.burst('dust', 10, e.x, e.y, 0, 0, 3, 0.13, 0.4, f); if (e.name === 'unsham') this.rings.push({ x: e.x, y: e.y, r: v, t: 0, what: 'slam' });
      if (e.name === 'stop' || e.name === 'unstop') this.rings.push({ x: e.x, y: e.y, r: e.name === 'stop' ? 16 : 7, t: 0, what: 'slam' });
      if (e.name === 'forget') { this.rings.push({ x: e.x, y: e.y, r: T.forgetReach, t: 0, what: 'slam' }); this.stars.push({ x: e.x, y: e.y, t: 0, big: 1.3, col: 0xb9a6ff }); } if (e.name === 'forgot') this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.4, col: 0xb9a6ff });
      if (e.name === 'dread') { this.dread = 1; this.shake(0.06, 0.06); }
      if (e.name === 'huff') for (let i = 0; i < 46; i++) this.burst('dust', 1, e.x + v * i * 0.22, e.y + (Math.random() - 0.5) * 1.6, v * (13 + Math.random() * 9), 0, 1.5, 0.1 + Math.random() * 0.12, 0.7, f);
      if (e.name === 'pact') { this.rings.push({ x: e.x, y: e.y, r: v, t: 0, what: 'slam' }); this.stars.push({ x: e.x, y: e.y, t: 0, big: 1.6, col: 0xff3048 }); this.shake(0.12, 0.12); } if (e.name === 'taken') this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.7, col: 0xff3048 });
      if (e.name === 'holed') { this.rings.push({ x: e.x, y: e.y, r: 5, t: 0, what: 'slam' }); this.shake(0.25, 0.2); this.burst('spark', 24, e.x, e.y, 0, 0, 9, 0.08, 0.6, f); } if (e.name === 'herd') this.shake(0.3, 0.2);
      if (e.name === 'crawl' || e.name === 'counter' || e.name === 'guise' || e.name === 'roll' || e.name === 'lunge' || e.name === 'web') this.burst('dust', 10, e.x, e.y, 0, 0, 4, 0.13, 0.4, f);
      if (e.name === 'melt') { this.flash.position.set(e.x * S, e.y * S); this.flash.tint = 0xb8ff3a; this.flash.scale.set(13); this.flashLife = 2.2; this.stars.push({ x: e.x, y: e.y, t: 0, big: v * 0.6, col: 0xb8ff3a }); this.rings.push({ x: e.x, y: e.y, r: v, t: 0, what: 'slam' }); this.shake(0.35, 0.3); } if (e.name === 'magnet' || e.name === 'lift') { this.rings.push({ x: e.x, y: e.y, r: v, t: 0, what: 'slam' }); this.shake(0.1, 0.1); }
      if (e.name === 'stomp' || e.name === 'grow') { this.burst('dust', 14, e.x, e.y, 0, 0, 5, 0.16, 0.5, f); this.shake(e.name === 'grow' ? 0.25 : 0.12, 0.18); }
      if (e.name === 'hexed') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 1, col: 0x8ee05a }); this.burst('dust', 16, e.x, e.y, 0, 0, 5, 0.18, 0.5, f); }
      if (e.name === 'armour' || e.name === 'shrink' || e.name === 'raise' || e.name === 'returned2') this.burst(e.name === 'armour' ? 'spark' : 'dust', 16, e.x, e.y, 0, 0, 5, 0.13, 0.5, f);
      if (e.name === 'pop') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.8, col: 0x9dffb0 }); this.burst('dust', 26, e.x, e.y, 0, 0, 6, 0.2, 0.6, f); } if (e.name === 'rise') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.6, col: 0x3fe0c0 }); this.burst('spark', 16, e.x, e.y, 0, -3, 4, 0.05, 0.6, f); }
      if (e.name === 'track') this.stars.push({ x: e.x, y: e.y - 0.9, t: 0, big: 0.35, col: C.danger });
      if (e.name === 'shielded') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 1.1, col: 0xffd34d }); this.burst('spark', 26, e.x, e.y, v * 5, -1, 6, 0.06, 0.6, f); this.shake(v * 0.2, 0.1); } if (e.name === 'cut' || e.name === 'dark') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.9, col: 0xffd34d }); this.burst('spark', 40, e.x, e.y, 0, -1, 8, 0.06, 0.8, f); this.shake(0.2, 0.14); } if (e.name === 'caught') this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.7, col: C.danger });
      if (e.name === 'clonk') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.7 }); this.burst('spark', 14, e.x, e.y, 0, -1, 5, 0.05, 0.4, f); this.shake(0.12, 0.1); const m = w.guards[e.g ?? -1]; if (m && this.helmed.delete(m.id)) this.bits.push({ k: 'helm', x: m.x, y: m.y - 1.8, vx: -m.f * 3 + w.hero.vx * 0.4, vy: -7, t: 0, max: 5, s: m.id, r: 0, vr: 9 * -m.f, floor: this.floorUnder(m.x, m.y - 1) }); }
      if (e.name === 'solid') { this.burst('spark', 14, e.x, e.y, 0, 0, 4, 0.05, 0.4, f); this.shake(0, 0.14); }
      if (e.name === 'splash') { this.burst('wet', 26, e.x, e.y, 0, -3 - v * 0.25, 3.4, 0.09, 1, e.y + 0.1); this.rings.push({ x: e.x, y: e.y, r: 2, t: 0, what: 'slam' }); } if (e.name === 'ripple' || e.name === 'drip') this.burst('wet', e.name === 'drip' ? 14 : 4, e.x, e.y, 0, -1.4, 1.6, 0.06, 0.6, e.y + 0.1); if (e.name === 'frozen') this.burst('glass', 22, e.x, e.y, 0, -2, 5, 0.1, 0.9, e.y);
      if (e.name === 'crash') { this.burst('wood', 40, e.x, e.y, 0, -4, 9, 0.16, 1.4, e.y); this.burst('dust', 46, e.x, e.y - 0.2, 0, -1.5, 9, 0.34, 1.1, e.y); this.shake(0.4, 0.6); } if (e.name === 'cable') this.burst('spark', 24, e.x, e.y, 0, -2, 6, 0.06, 0.5, f); if (e.name === 'tunnelhit') { this.shake(0.5, 0.25); this.burst('dust', 22, e.x, e.y, -8, -1, 6, 0.2, 0.6, f); } if (e.name === 'bump') { this.shake(0.14, 0.12); this.burst('dust', 7, e.x, e.y - 0.1, (e.v ?? 0) * 9, -1.5, 3, 0.18, 0.5, f); this.burst('spark', 6, e.x, e.y - 0.1, (e.v ?? 0) * 12, -3, 4, 0.05, 0.35, f); } if (e.name === 'thrown') { this.shake(0.1, 0.12); this.burst('spark', 8, e.x, e.y, 0, -1, 4, 0.05, 0.3, f); } if (e.name === 'boing') this.dipV += 14; if (e.name === 'horn') this.shake(0.05, 0.05);
      if (e.name === 'smash') { this.burst('wood', 26, e.x, e.y, w.hero.vx * 0.6, -1.5, 6, 0.13, 1.2, v ? e.y + 3 : this.floorUnder(e.x, e.y)); this.burst('dust', 16, e.x, e.y, 0, -0.5, 5, 0.24, 0.7, f); this.shake(0.24, 0.24); }
      if (e.name === 'shadow') this.burst('dust', 18, e.x, e.y, 0, -0.6, 3, 0.2, 0.5, f); if (e.name === 'fly') this.burst('dust', 10, e.x, e.y + 0.5, 0, 1, 3, 0.12, 0.4, f);
      if (e.name === 'volt') { this.burst('spark', 34, e.x, e.y, 0, -1, 9, 0.06, 0.5, f); this.shake(0.1, 0.06); } if (e.name === 'zapped') this.burst('spark', 14, e.x, e.y, 0, -1, 4, 0.05, 0.6, f); if (e.name === 'tele') this.burst('spark', 8, e.x, e.y, 0, -0.5, 2.5, 0.05, 0.4, f);
      if (e.name === 'blocked') { this.stars.push({ x: e.x + v * -0.3, y: e.y, t: 0, big: 0.9 }); this.burst('spark', 16, e.x, e.y, -v * 4, -1, 4, 0.06, 0.5, f); this.shake(v * 0.12, 0); } if (e.name === 'voice') this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.4 });
      if (e.name === 'leap') this.burst('dust', 7, e.x, e.y - 0.05, 0, -0.3, 2.4, 0.1, 0.35, f);
      if (e.name === 'pounce') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 1 }); this.shake(Math.sign(w.hero.vx) * 0.22, 0.06); }
      if (e.name === 'punch') { const m = this.rigs[e.g ?? -1], o = w.guards[e.g ?? -1]; if (m && o) { this.fist++; this.blow = 0; const q = Math.sign(w.hero.f * o.f) || 1; jolt(m.b, 'head', q * 9, -2); jolt(m.b, 'neck', q * 4, 0); } else { jolt(this.hero.b, 'head', -8, -2); jolt(this.hero.b, 'neck', -5, 0); } this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.42 }); this.shake(0.05, 0.05); }
      // blood means dead, however it happened, and nothing else
      if (['kill', 'crush', 'shotdead', 'burn', 'shatter'].includes(e.name)) { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.8 }); this.burst('drop', 16, e.x, e.y, 0, -2.5, 5, 0.055, 0.9, f); this.shake(0.12, 0.14); this.pool(e.x, f, 0.55); }
      if (e.name === 'blood') { this.burst('drop', 9, e.x, e.y, v * 4, -1, 2.5, 0.05, 0.8, f); }
      if (e.name === 'iced') { this.burst('spark', 22, e.x, e.y, 0, -1, 5, 0.08, 0.7, f); this.burst('dust', 12, e.x, e.y, 0, -0.5, 3, 0.2, 0.6, f); }
      if (e.name === 'slip') this.burst('dust', 2, e.x, e.y, 0, -0.6, 1.2, 0.07, 0.35, f);
      if (e.name === 'thump') { this.burst('dust', 8, e.x, e.y, 0, -0.5, 3, 0.12, 0.45, f); this.shake(0.05, 0.14); }
      if (e.name === 'burst') { this.burst('wood', 14, e.x, e.y, v * 7, -1, 4, 0.09, 1, f); this.shake(v * 0.16, 0.04); }
      if (e.name === 'snipped') this.burst('spark', 9, e.x, e.y, 0, -1, 3, 0.05, 0.45, f);
      if (e.name === 'skid') { this.burst('dust', 7, e.x, e.y + 0.15, -v * 2, -1.5, 2, 0.06, 0.4, f); this.stars.push({ x: e.x, y: e.y - 0.6, t: 0, big: 0.36, col: 0x9fd8ff }); } if (e.name === 'slap') this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.32 }); if (e.name === 'sink') this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.9, col: 0xa8ff4a });
      if (e.name === 'swing') { this.swung = 0; this.fist++; } if (e.name === 'pounce') { this.fist = 0; this.blow = 9; } if (e.name === 'gswing') { this.shake(0.04, 0); const o = w.guards.reduce((a, q) => (Math.hypot(q.x - e.x, q.y - 1.2 - e.y) < Math.hypot(a.x - e.x, a.y - 1.2 - e.y) ? q : a), w.guards[0]); if (o) this.gswing.set(o.id, 0.26); } this.did(e.name, w, e.x, e.y);
      if (e.name === 'hostagedead') { this.stars.push({ x: e.x, y: e.y, t: 0, big: 0.6 }); this.burst('drop', 12, e.x, e.y, 0, -2, 4, 0.05, 0.9, f); this.shake(0.12, 0.1); this.pool(e.x, f, 0.5); }
    }
  }
  private pool(x: number, y: number, r: number) { this.stains.ellipse(x * S, (y + 0.02) * S, r * S, 0.045 * S).fill({ color: 0x5a0f1c, alpha: 0.9 }); }

  /** How much the stairs rise ahead of somebody on them. */
  private rise(w: World, i: number, f: number) { const s = w.lv.stairs[i]; return s ? clamp((s.y0 - s.y1) / (s.x1 - s.x0), -1.2, 1.2) * f : 0; }
  private face(r: Rig, f: number, gdt: number) { r.f = Math.abs(f - (r.f ?? f)) < 0.05 ? f : lerp(r.f ?? f, f, 1 - Math.exp(-gdt * 26)); return Math.abs(r.f) < 0.12 ? 0.12 * Math.sign(r.f || f) : r.f; }
  /** Take his feet on by as far as he's gone. */
  private stride(r: Rig, d: number, gdt: number) { r.v += (d * 60 - r.v) * (1 - Math.exp(-gdt * 14)); if (d < 0.001 && r.v < 0.2) r.ph = Math.PI * 1.1; else r.ph += d * gdt * 60 * cadence(r.v); }
  private bodyPose(w: World, g: Guard, r: Rig): Pose {
    const near = w.hero.g === g.id && w.hero.st === 'pin';
    if (near && w.hero.tumble > 0) return pose({ rot: 1.5 - (1 - w.hero.tumble) * 7, hip: [0, 0.6], neck: [0.2, 1.05], head: [0.3, 1.2], hl: [0.4, 0.7], hr: [0.45, 0.5], fl: [0.25, 0.3], fr: [0.35, 0.15] });
    if (g.rope) return pose({ hip: [-0.06, 0.62], neck: [0, 1.14], head: [0.03, 1.33], hr: [0.03, 1.72], hl: [0.02, 1.45], fl: [0.02, 0.18], fr: [0.1, 0.3] });
    if (g.st === 'pinned' || (near && down(g))) { r.lie = 1; return pose({ rot: 1.5, neck: [0.03, 1.4], head: [0.1, 1.6], hl: [0.35, 1.5], hr: [0.42, 1.15], fl: [0.18, 0.12], fr: [0.3, 0.3] }); }
    if (g.st === 'ko' && g.snag) return pose({ rot: 3.14 + Math.sin(this.time * 2.2 + g.id) * 0.06, hl: [-0.1, 1.98], hr: [0.14, 2.02], fl: [0, 0], fr: [0.3, 0.42] });
    if (g.st === 'ko' && g.tied) return pose({ hip: [-0.12, 0.34], neck: [0.02, 0.82], head: [0.12, 0.96], hl: [-0.28, 0.42], hr: [-0.26, 0.38], fl: [-0.42, 0], fr: [-0.38, 0.02] });
    if (g.st === 'yield') { const s = Math.sin(this.time * 11) * 0.01; return pose({ neck: [-0.04, 1.4], head: [-0.03, 1.6], hl: [-0.3, 1.86 + s], hr: [0.28, 1.88 - s], fl: [-0.18, 0], fr: [0.16, 0] }); }
    if (g.slip >= 0) { const m = this.rise(w, g.slip, g.f); return pose({ rot: 1.52 + Math.atan(m), hl: [0.05, 0.85], hr: [0.24, 1.75], fl: [0.02, 0.05], fr: [0.2, 0.16], head: [0.08, 1.6] }); }
    if (g.st === 'ko' || g.st === 'dead') return this.fallen(w, g, r); r.lie = 0; r.spin = 0;
    if (g.st === 'held') return pose({ hip: [-0.08, 0.76], neck: [-0.16, 1.26], head: [-0.1, 1.44], hl: [0.02, 1.36], hr: [0.08, 1.38], fl: [0.16, 0], fr: [0.3, 0.04] });
    if (g.ice > 0) return r.p;
    if (g.st === 'lift') { const q = Math.sin(this.time * 13), z = Math.cos(this.time * 11); return pose({ hip: [0, 0.88], neck: [-0.06, 1.4], head: [-0.1, 1.6], hl: [-0.42, 1.45 + q * 0.2], hr: [0.42, 1.4 + z * 0.2], fl: [-0.22 + z * 0.14, 0.12], fr: [0.2 + q * 0.16, 0.2] }); }
    if (g.st === 'stun' && g.row > 0) { const k = (g.row * 2.2 + (g.id > g.rival ? 0.5 : 0)) % 1, far = Math.abs(w.guards[g.rival].x - g.x) > 1.1, z = Math.sin(this.time * 9 + g.id); return far ? pose({ hip: [0.02, 0.86], neck: [0.1, 1.4], head: [0.18, 1.6], hr: [0.52, 1.4 + z * 0.12], hl: [-0.1, 1.0], fl: [-0.2 + z * 0.1, 0], fr: [0.24 - z * 0.1, 0] }) : k > 0.75 ? pose({ hip: [0.08, 0.84], neck: [0.2, 1.36], head: [0.26, 1.56], hr: [0.72, 1.5], hl: [-0.12, 1.15], fl: [-0.28, 0], fr: [0.3, 0] }) : k < 0.25 ? pose({ hip: [-0.06, 0.84], neck: [-0.14, 1.36], head: [-0.24, 1.52], hr: [0.2, 1.1], hl: [0.05, 1.2], fl: [-0.26, 0], fr: [0.2, 0] }) : pose({ hip: [0, 0.84], neck: [0.08, 1.38], head: [0.14, 1.58], hr: [-0.12, 1.4], hl: [0.3, 1.35], fl: [-0.26, 0], fr: [0.26, 0] }); }
    if (g.st === 'stun' && g.mind <= 0) return pose({ hip: [-0.12, 0.8], neck: [-0.3, 1.28], head: [-0.36, 1.46], hl: [0.08, 1.25], hr: [0.06, 1.05], fl: [-0.3, 0], fr: [0.2, 0.05] });
    if (g.salute > 0 && !g.moving && g.st !== 'fight') return pose({ neck: [0.0, 1.43], head: [0.02, 1.63], hr: [0.16, 1.68], hl: [-0.06, 0.84], fl: [-0.07, 0], fr: [0.08, 0] });
    if (g.cop && g.hold > 0 && (g.job === 'cuff' || g.job === 'free') && !g.moving) return pose({ hip: [-0.1, 0.5], neck: [0.14, 0.96], head: [0.24, 1.12], hl: [0.42, 0.55], hr: [0.46, 0.45], fl: [-0.28, 0], fr: [0.2, 0] });
    if (g.st === 'threat') return pose({ neck: [0.05, 1.42], hr: [0.44, 0.98], hl: [0.36, 0.74], fl: [-0.2, 0], fr: [0.22, 0] });
    if ((this.gswing.get(g.id) ?? 0) > 0 && g.aimT <= 0) return pose({ hip: [0.12, 0.8], neck: [0.3, 1.26], head: [0.36, 1.44], hr: [0.56, 0.66], hl: [0.42, 0.7], fl: [-0.38, 0], fr: [0.36, 0], tl: -0.8 });
    if (g.kind === 'thug' && (g.st === 'fight' || g.mind > 0) && g.aimT > 0) { const k = clamp(g.aimT / T.thugSwing, 0, 1); return pose({ hip: [0, 0.8], neck: [0.12 - k * 0.2, 1.32], head: [0.16 - k * 0.2, 1.52], hr: k < 0.8 ? [-0.3, 1.62] : [0.7, 1.05], hl: k < 0.8 ? [-0.2, 1.55] : [0.6, 1.0], fl: [-0.34, 0], fr: [0.36, 0] }); }
    if (g.kind === 'look' && g.st === 'fight' && !g.radioed) return pose({ hr: [0.16, 1.55], hl: [0.4, 1.2] });
    const p = g.stair >= 0 ? onSlope(walkPose(r.ph, pace(r.v)), this.rise(w, g.stair, g.f)) : g.moving ? walkPose(r.ph, pace(r.v)) : this.idle(g);
    if (g.kind === 'thug') { p.hr = [p.hr[0] + 0.05, p.hr[1] + 0.1]; return p; }
    if (g.st === 'fight' || (g.mind > 0 && g.aimT > 0)) { const a = clamp(g.aimT / T.aimRaise, 0, 1), k = Math.max(a, g.cd > 0 ? 0.75 : 0.35), up = g.ady; p.hr = [lerp(0.34, 0.6, k), lerp(1.0, 1.36 - up * 0.45, k)]; p.hl = [lerp(0.2, 0.42, k), lerp(0.95, 1.28 - up * 0.32, k)]; }
    else if (g.st === 'search') { p.hr = [0.42, 1.12]; p.hl = [0.3, 1.08]; if (!g.moving) { const q = Math.sin(this.time * 2.6 + g.id) * 0.05; p.head = [p.head[0] + q, p.head[1]]; p.hr = [0.42, 1.12 + q]; } }
    if (g.kind === 'snipe') { if (!g.moving || g.st === 'fight') { const a = g.st === 'fight' && Math.abs(g.adx) + Math.abs(g.ady) > 0 ? Math.atan2(g.ady, Math.abs(g.adx)) : g.scan, dn = clamp(a, -0.3, 1.2); p.hip = [-0.06, 0.8]; p.neck = [0.06 + dn * 0.05, 1.3]; p.head = [0.17 + dn * 0.03, 1.47 - dn * 0.05]; p.hr = [0.3, 1.24 - dn * 0.1]; p.hl = [0.62 - dn * 0.1, 1.3 - dn * 0.42]; if (!g.moving) { p.fl = [-0.28, 0]; p.fr = [0.24, 0]; } } return p; }
    if (g.kind === 'shot' && g.st === 'calm') { p.hr = [0.3, 0.98]; p.hl = [0.12, 1.2]; }
    return p;
  }
  /** Out cold, or worse. He goes the way he was knocked, turns over in the air if he was thrown, and nobody lies quite like anybody else. */
  private fallen(w: World, g: Guard, r: Rig): Pose {
    const sp = Math.hypot(g.vx, g.vy), up = (g.flung > 0 && sp > 3) || (sp > 5 && Math.abs(g.vy) > 2.5) || g.float > 0; r.lie ||= g.vx * g.f > 1.2 ? -1 : 1; const d = r.lie;
    if (up) { r.spin = (r.spin || r.b.at[14]) + this.gdt * clamp(g.float > 0 ? 1.4 : sp * 0.75, 1, 9) * d; const q = Math.sin(this.time * 15 + g.id) * 0.1; return pose({ piv: 0.85, rot: r.spin, hip: [-0.04, 0.84], neck: [-0.06, 1.34], head: [-0.04, 1.52], hl: [-0.44, 1.5 + q], hr: [0.4, 1.56 - q], fl: [-0.3, 0.12 - q], fr: [0.26, 0.22 + q], tl: -0.7, tr: -0.5 }); }
    r.spin = 0; const n = g.id % 3, dead = g.st === 'dead';
    if (d < 0) return pose({ rot: -1.52, hip: [0, 0.86], neck: [-0.02, 1.38], head: [dead ? -0.02 : -0.04, 1.58], hl: n ? [-0.06, 1.86] : [0.02, 0.86], hr: n === 2 ? [0.02, 0.9] : [-0.02, 1.8], fl: [-0.02, 0.02], fr: [-0.05, n ? 0.14 : 0.05], tl: -1.2, tr: -1.2 });
    if (dead) return pose({ rot: 1.56, hl: [-0.04, 1.8], hr: n ? [0.12, 1.0] : [0.02, 1.86], fl: [0, 0], fr: [0.06, n === 2 ? 0.3 : 0.12], head: [-0.02, 1.62], tl: -0.3, tr: 0.2 });
    return pose({ rot: 1.52, hl: n === 1 ? [0, 1.78] : [0.05, 0.85], hr: n === 2 ? [0.18, 1.12] : [0.2, 1.75], fl: [0.02, 0.05], fr: n ? [0.1, 0.12] : [0.2, 0.2], head: [0.06, 1.6], tl: -0.3, tr: n ? 0.1 : -0.4 });
  }
  private gdt = 0;
  /** Whatever he was holding, he isn't now. */
  private drop(g: Guard) { if (g.bare || g.risen || g.st === 'away' || g.x > 400) return; const i = ['gun', 'thug', 'shot', 'look', 'taker', 'snipe'].indexOf(g.kind), v = g.vx * 0.5 + g.f * 1.6; this.bits.push({ k: 'arm', x: g.x + g.f * 0.35, y: g.y - 1.1, vx: v, vy: -4, t: 0, max: 7, s: i, r: 0, vr: -9 * Math.sign(v || 1), floor: this.floorUnder(g.x, g.y - 0.6) }); }
  /** What he's just used, and how long ago; which way he's pointing. */
  private act2: { k: 'burst' | 'stoop' | 'phone' | 'point' | 'throw' | 'eyes'; t: number } | null = null; private point: [number, number] = [1, 0]; private aiming = '';
  private did(n: string, w: World, x: number, y: number) {
    const h = w.hero; if (Math.abs(x - h.x) > 1.6 || Math.abs(y - h.y) > 2.6 || !(n in POWERS)) return; const k = n as PowerId; if (!h.kit.includes(k)) return;
    const what = ['wet', 'snare', 'bomb', 'trip'].includes(n) ? 'stoop' : ['drill', 'side'].includes(n) ? 'phone' : n === 'look' ? 'point' : n === 'laser' || n === 'mind' || n === 'link' ? 'eyes' : ['roll', 'claw', 'crawl', 'pan', 'clip', 'guise', 'sham', 'bull', 'quick', 'fly', 'glide', 'lunge', 'blink', 'shadow', 'breath', 'hook', 'force', 'skin', 'sense', 'nerve', 'duel', 'talk'].includes(n) ? null : POWERS[k].use === 'aim' ? 'throw' : 'burst'; if (what) this.act2 = { k: what, t: 0 };
  }
  /** Lay what his hands are up to over whatever the rest of him is doing. */
  private gesture(w: World, p: Pose, c: CastView | null): Pose {
    const h = w.hero, still = h.st === 'ground' && Math.abs(h.vx) < 1, a = this.act2, sx = p.neck[0], sy = p.neck[1] - 0.07; this.aiming = '';
    if (!['ground', 'air', 'fly', 'cling', 'stairs'].includes(h.st) || h.sham > 0 || h.roll > 0) { this.act2 = null; return p; } const reachOut = (k: number): [number, number] => [sx + this.point[0] * h.f * k, sy - this.point[1] * k];
    if (c) { const m = w.guards, X = c.k === 'hook' || c.k === 'laser' ? c.l.x2 : c.k === 'smoke' ? c.p.x : c.k === 'blade' ? c.s.x2 : c.k === 'shadow' ? c.s.x : c.k === 'mind' ? (m[c.id]?.x ?? c.x) : c.k === 'tele' ? (c.on?.x ?? h.x + h.f) : c.k === 'ice' || c.k === 'blast' ? h.x + Math.cos(c.a) * 3 : c.x, Y = c.k === 'hook' || c.k === 'laser' ? c.l.y2 : c.k === 'smoke' ? c.p.y : c.k === 'blade' ? c.s.y2 : c.k === 'shadow' ? c.s.y - 1 : c.k === 'mind' ? (m[c.id] ? m[c.id].y - 1.4 : c.y) : c.k === 'tele' ? (c.on?.y ?? h.y - 1) : c.k === 'ice' || c.k === 'blast' ? h.y - 1.3 + Math.sin(c.a) * 3 : c.y, dx = X - h.x, dy = Y - (h.y - 1.35), L = Math.hypot(dx, dy) || 1; this.point = [dx / L, dy / L]; this.aiming = c.k; this.act2 = null; }
    const eyes = this.aiming === 'laser' || this.aiming === 'mind' || a?.k === 'eyes';
    if (this.aiming) return eyes ? { ...p, head: [p.head[0] + 0.05, p.head[1]], hl: [sx - 0.3, sy - 0.42], hr: [sx + 0.02, sy - 0.5] } : { ...p, hr: reachOut(0.5), hl: [sx - 0.22, sy - 0.3], ...(still ? { fl: [-0.27, 0] as [number, number], fr: [0.24, 0] as [number, number], hip: [p.hip[0] - 0.03, p.hip[1] - 0.06] as [number, number] } : {}) };
    if (!a) return p; a.t += this.gdt2; const t = a.t, L = { burst: 0.5, stoop: 0.45, phone: 1.1, point: 0.6, throw: 0.34, eyes: 0.4 }[a.k]; if (t > L) { this.act2 = null; return p; } this.aiming = a.k;
    if (a.k === 'throw') return { ...p, neck: [p.neck[0] + 0.1, p.neck[1] - 0.02], head: [p.head[0] + 0.12, p.head[1] - 0.02], hr: reachOut(0.61), hl: [sx - 0.34, sy - 0.2], ...(still ? { hip: [p.hip[0] + 0.06, p.hip[1] - 0.07] as [number, number], fl: [-0.32, 0] as [number, number], fr: [0.3, 0] as [number, number], tl: -0.5 } : {}) };
    if (a.k === 'eyes') return { ...p, neck: [p.neck[0] + 0.06, p.neck[1] - 0.02], head: [p.head[0] + 0.14, p.head[1] - 0.05], hl: [sx - 0.34, sy - 0.36], hr: [sx - 0.1, sy - 0.46] };
    if (a.k === 'phone') return { ...p, hr: [p.head[0] + 0.06, p.head[1] - 0.04], head: [p.head[0] + 0.03, p.head[1] - 0.03] }; if (a.k === 'point') return { ...p, hr: [sx + 0.6, sy + 0.08], head: [p.head[0] + 0.05, p.head[1]] };
    if (a.k === 'stoop') return still ? pose({ hip: [-0.14, 0.52], neck: [0.14, 0.94], head: [0.26, 1.08], hr: [0.42, 0.1], hl: [0.1, 0.5], fl: [-0.34, 0], fr: [0.2, 0], tl: -0.7 }) : p;
    const u = t < 0.1; return u ? { ...p, neck: [p.neck[0] + 0.08, p.neck[1] - 0.12], head: [p.head[0] + 0.12, p.head[1] - 0.16], hr: [sx + 0.2, sy - 0.24], hl: [sx + 0.14, sy - 0.28], ...(still ? { hip: [-0.04, p.hip[1] - 0.14] as [number, number] } : {}) } : { ...p, neck: [p.neck[0] - 0.05, p.neck[1] + 0.01], head: [p.head[0] - 0.05, p.head[1] + 0.02], hr: [sx + 0.52, sy + 0.12], hl: [sx - 0.54, sy + 0.1], ...(still ? { fl: [-0.28, 0] as [number, number], fr: [0.28, 0] as [number, number], hip: [0, p.hip[1] - 0.06] as [number, number] } : {}) };
  }
  private gdt2 = 0; private casting: CastView | null = null;
  private folkPose(w: World, q: Hostage, r: Rig): Pose {
    if (q.st === 'dead') return pose({ rot: 1.56, hl: [-0.04, 1.8], hr: [0.12, 1.0] });
    if (q.st === 'held') { const t = Math.sin(this.time * 9 + q.id * 2) * 0.008; return pose({ hip: [-0.12, 0.34], neck: [-0.02 + t, 0.84], head: [0.05 + t, 1.0], hl: [-0.26, 0.42], hr: [-0.24, 0.38], fl: [-0.42, 0], fr: [-0.38, 0.02] }); }
    if (q.st === 'safe' && w.lv.out?.road) return pose({ hr: [0.3, 1.8], hl: [-0.2, 0.8] }); if (q.st === 'safe' && w.lv.out?.rail) { if (q.y < 1.15) return pose({ hip: [0, 0.72], neck: [0.06, 1.22], head: [0.12, 1.42], hl: [-0.38, 1.5], hr: [0.42, 1.56], fl: [-0.24, 0.2], fr: [0.26, 0.34] }); return q.t < 1.2 ? pose({ rot: q.out * 9, hip: [0, 0.5], neck: [0.2, 0.9], head: [0.3, 1.02], hl: [0.4, 0.6], hr: [0.42, 0.5], fl: [0.2, 0.25], fr: [0.3, 0.12] }) : pose({ hr: [0.3, 1.8], hl: [-0.2, 0.8] }); }
    if (q.hide) return pose({ hip: [-0.1, 0.4], neck: [0.12, 0.8], head: [0.2, 0.92], hl: [0.26, 1.0], hr: [0.2, 1.06], fl: [-0.2, 0], fr: [0.18, 0] });
    return q.stair >= 0 ? onSlope(walkPose(r.ph, 0.6), this.rise(w, q.stair, q.f)) : q.moving ? walkPose(r.ph, pace(r.v)) : pose();
  }
  /** Standing about is a job like any other: now and then a man checks his watch, stretches or scratches. */
  private idle(g: Guard): Pose {
    const t = this.time + g.id * 3.7, n = Math.floor(t / 7.5), q = t - n * 7.5, b = Math.sin(this.time * 1.9 + g.id) * 0.008, sway = Math.sin(this.time * 0.5 + g.id * 2) * 0.025, p = pose({ hip: [sway, 0.92], neck: [0.02 + sway * 0.6, 1.45 + b], head: [0.06 + sway * 0.4, 1.65 + b] });
    if (q > 1.5 || g.st !== 'calm' || g.kind === 'look' || g.kind === 'snipe') return p; const k = Math.sin(Math.min(1, q / 0.35, (1.5 - q) / 0.35) * Math.PI / 2);
    switch ((n * 7 + g.id * 5) % 4) {
      case 0: p.hl = [lerp(p.hl[0], 0.24, k), lerp(p.hl[1], 1.2, k)]; p.head = [p.head[0] + 0.05 * k, p.head[1] - 0.04 * k]; break; // the time
      case 1: p.hl = [lerp(p.hl[0], -0.02 + Math.sin(t * 16) * 0.03, k), lerp(p.hl[1], 1.6, k)]; break; // an itch
      case 2: p.hl = [lerp(p.hl[0], -0.34, k), lerp(p.hl[1], 1.5, k)]; p.neck = [p.neck[0] - 0.05 * k, p.neck[1] + 0.02 * k]; p.head = [p.head[0] - 0.08 * k, p.head[1] + 0.01 * k]; break; // a stretch
      default: p.fl = [p.fl[0] - 0.08 * k, 0]; p.hip = [p.hip[0] - 0.05 * k, 0.85]; p.head = [p.head[0] - 0.06 * k, p.head[1]];
    }
    return p;
  }
  /** Which way the drawn pistol points: where you're aiming, else at whoever you're holding up, else ahead and low. */
  private gunDir(w: World, gun: Shot | null): [number, number] | null {
    const h = w.hero; if (!h.gun || !['ground', 'air', 'cling', 'pin', 'stairs', 'fly'].includes(h.st)) return null; let x = h.f, y = 0.55;
    if (gun) { x = gun.x2 - gun.x; y = gun.y2 - gun.y; } else { const g = w.guards.find((q) => (q.st === 'yield' || (q.kind === 'thug' && q.st === 'fight' && !q.knows && !q.desperate)) && covered(w, q)); if (g && Math.abs(g.x - h.x) > 0.3) { x = g.x - h.x; y = g.y - 1.1 - (h.y - h.h * 0.8); } else if (this.recoil > 0.02) { [x, y] = this.lastShot; } }
    const m = Math.hypot(x, y) || 1; return [x / m, y / m];
  }
  private recoil = 0; private lastShot: [number, number] = [1, 0];
  /** What he's in the middle of, by name. */
  private move = '';
  /** His knees take the landing. */
  private sink(p: Pose, by = 1): Pose { const d = clamp(this.dip * by, -0.25, 0.95); p.hip[1] -= d * 0.36; p.neck[0] += d * 0.13; p.neck[1] -= d * 0.44; p.head[0] += d * 0.2; p.head[1] -= d * 0.5; p.hl[1] -= d * 0.36; p.hr[1] -= d * 0.36; return p; }
  private heroPose(w: World, aim: Forecast | null): Pose {
    if (this.act?.pose) return this.act.pose;
    const h = w.hero, t = this.time, r = this.hero; this.move = h.st + (h.leapt && h.st === 'air' ? '!' : ''); if (h.st === 'bound') { const j = h.pull > 0 ? Math.sin(t * 26) * 0.025 : 0; return pose({ hip: [-0.02 + j, 0.52], neck: [-0.03 - j, 1.05], head: [0.03 + j * 2, 1.22], hl: [-0.2 + j, 0.62], hr: [-0.17 - j, 0.6], fl: [0.26, 0], fr: [0.34, 0] }); }
    if (w.place?.sw === 1) return pose({ rot: -1.3 - w.place.swt * 10.5, hip: [0, 0.42], neck: [0.16, 0.86], head: [0.25, 1.0], hl: [-0.3, 1.12], hr: [0.5, 0.98], fl: [-0.26, 0.08], fr: [0.3, 0.02] });
    if (w.place?.sw === 2) { const k = clamp(w.place.swt / w.place.swd, 0, 1); return pose({ rot: (1 - k) * 0.5, hip: [-0.1, 0.62], neck: [0.02, 1.16], head: [0.07, 1.35], hr: [0.5, 1.5 + k * 0.1], hl: [-0.34, 1.12], fl: [-0.5, 0.16], fr: [-0.26, 0.02] }); }
    const ht = Math.max(0, h.t - (1 - this.al) / 60);
    if (w.place?.left && h.st === 'air') { this.move = 'jump'; const p = mixPose(leapPose(3, h.vy), BALL, clamp((ht - 0.12) / 0.38, 0, 1)); p.rot = clamp((ht - 0.1) / 0.45, 0, 1) ** 2 * 1.4; return p; }
    if (w.place?.left && h.st === 'ground') { this.move = h.roll > 0 ? 'jump' : 'rise'; return h.roll > 0 ? tumble((1.3 - h.roll) / 1.3, 2, 1.4) : getUp(ht - 1.3); }
    if (h.pan > 0 && h.st === 'ground' && Math.abs(h.vx) < 0.3) return pose({ hip: [-0.05, 0.78], neck: [0, 1.3], head: [0.03, 1.5], hr: [0.44, 1.2], hl: [0.3, 1.05], fl: [-0.24, 0], fr: [0.24, 0] });
    switch (h.sham > 0 ? 'dead' : h.st) {
      case 'air': {
        if (h.leapt && Math.hypot(h.vx, h.vy) > 1.5) return leapPose(h.vx, h.vy); return fallPose(t, h.vy);
      }
      case 'fly': { const v = Math.hypot(h.vx, h.vy), b = Math.sin(t * 5) * 0.02; if (Math.abs(h.vx) > 2.2) return pose({ hip: [-0.12, 0.7 + b], neck: [0.26, 1.06 + b], head: [0.44, 1.2 + b], hr: [0.86, 1.26], hl: [0.02, 0.78], fl: [-0.66, 0.42], fr: [-0.42, 0.34] }); return pose({ hip: [0, 0.84 + b], neck: [0.03, 1.38 + b], head: [0.06, 1.58 + b], hl: [-0.36, 0.98 + b], hr: [0.38, v > 2 && h.vy < 0 ? 1.7 : 1.0 + b], fl: [-0.1, 0.06], fr: [0.12, 0.2] }); }
      case 'swim': { const a = Math.sin(t * 7), go = Math.hypot(h.vx, h.vy) > 0.8, s = h.vy > 1 ? -0.5 : h.vy < -1 ? 0.5 : 0; return go ? pose({ hip: [-0.2, 0.5], neck: [0.24, 0.66], head: [0.44, 0.74], hr: [0.5 + a * 0.3, 0.6 + a * 0.2], hl: [0.1 - a * 0.3, 0.5 - a * 0.1], fl: [-0.72, 0.42 + a * 0.12], fr: [-0.72, 0.42 - a * 0.12], rot: s }) : pose({ hip: [0, 0.45], neck: [0.04, 0.95], head: [0.08, 1.13], hr: [0.42, 0.85 + a * 0.08], hl: [-0.38, 0.85 - a * 0.08], fl: [-0.12, 0.02 + a * 0.08], fr: [0.14, 0.02 - a * 0.08] }); }
      case 'zip': { const m = Math.atan2(-h.vy, Math.abs(h.vx) + 0.01); return pose({ hip: [-0.06, 0.62], neck: [0.12, 1.12], head: [0.2, 1.3], hr: [0.28 + Math.cos(m) * 0.35, 1.3 + Math.sin(m) * 0.35], hl: [-0.2, 0.8], fl: [-0.5, 0.2], fr: [-0.16, 0.3], rot: (m - 0.5) * 0.25 }); }
case 'hang': return hangPose(h.x * h.f);
      case 'cling': return pose({ hip: [-0.12, 0.62], neck: [-0.02, 1.13], head: [0, 1.33], hr: [0.27, 1.5], hl: [0.27, 1.12], fl: [0.24, 0.12], fr: [0.24, 0.42] });
      case 'climb': return climbPose(h.y);
      case 'mantle': return mantlePose(ht / 0.24);
      case 'pin': if (h.tumble > 0) return pose({ ...BALL, rot: (1 - h.tumble) * -7 }); return poundPose(this.blow, this.fist, t);
      case 'strike': return strikePose(this.swung, this.fist, h.tool === 'force');
      case 'choke': { const q = Math.sin(t * 19) * 0.022 * (1 - clamp(ht / 0.55, 0, 1)), k = clamp(ht / 0.55, 0, 1); return pose({ hip: [-0.1 + q, 0.82 - k * 0.1], neck: [-0.02 + q * 1.6, 1.33 - k * 0.12], head: [-0.02 + q * 2, 1.54 - k * 0.12], hr: [0.44 + q, 1.36 - k * 0.12], hl: [0.32 + q, 1.22 - k * 0.1], fl: [-0.34, 0], fr: [0.14, 0], tl: -0.3 }); }
      case 'tie': case 'work': case 'untie': return pose({ hip: [-0.1, 0.42], neck: [0.12, 0.9], head: [0.22, 1.08], hr: [0.42, 0.45 + Math.sin(t * 22) * 0.04], hl: [0.4, 0.5 - Math.sin(t * 22) * 0.04], fl: [-0.36, 0], fr: [0.24, 0] });
      case 'dead': return pose({ rot: 1.55, hl: [0.1, 1.75], hr: [0.2, 0.8], fl: [0, 0], fr: [0.16, 0.2] });
    }
    const v = Math.abs(h.vx); if (this.swung < 0.32 && v < 9) { this.move = 'strike'; return strikePose(this.swung, this.fist, h.tool === 'force'); }
    if (h.roll > 0) { const T0 = lasts(w, 'roll'); this.move = 'roll'; return pose({ ...BALL, rot: -((T0 - h.roll) / T0) * Math.PI * 2 * Math.max(1, Math.round(T0 / 0.45)) }); }
    if (aim) { this.move = 'aim'; const u = Math.sign(aim.vel[0]) * h.f || 1; return pose({ hip: [-0.1 * u, 0.55], neck: [0.14 * u, 0.98], head: [0.24 * u, 1.16], hl: [-0.42 * u, 0.62], hr: [0.3 * u, 0.24], fl: [-0.32, 0], fr: [0.28, 0], tl: u > 0 ? -0.5 : 0 }); }
    if (h.leapt && v > 0.9) { this.move = 'skid'; return this.sink(skidPose(v), 0.5); }
    if (h.st === 'stairs') return onSlope(walkPose(r.ph, 0.4, h.wounds ? 0.1 : 0.02), this.rise(w, h.stair, h.f));
    if (v > 0.2) { this.move = 'walk'; this.rest = 0; return this.sink(walkPose(r.ph, pace(r.v), (h.wounds ? 0.1 : 0) + clamp((v - r.v) * 0.035, -0.2, 0.2))); }
    if (this.slam > 0) { this.move = 'slam'; return getUp(0.62 - this.slam); }
    this.move = 'stand'; const k = h.wounds ? 0.1 : 0, b = Math.sin(t * (k ? 4 : 2.2)) * (k ? 0.02 : 0.012), sway = Math.sin(t * 0.7) * 0.012, prowd = !k && !h.tool && this.rest > 5 ? clamp((this.rest - 5) * 3, 0, 1) : 0;
    const p = pose({ hip: [sway, 0.93 - k * 0.7], neck: [0.03 + k + sway * 0.6, 1.46 + b - k * 1.2], head: [0.07 + k * 1.3 + sway * 0.3, 1.66 + b * 0.8 - k * 1.2], hl: [-0.16, 0.92 + b - k], hr: k ? [0.13, 0.98] : [0.2, 0.9 + b], fl: [-0.16, 0], fr: [0.15, 0] });
    return this.sink(prowd ? mixPose(p, { ...p, neck: [0.0, 1.48 + b], head: [0.03 + Math.sin(t * 0.45) * 0.03, 1.69 + b], hl: [-0.14, 1.06 + b], hr: [0.15, 1.05 + b], fl: [-0.2, 0], fr: [0.19, 0] }, prowd) : p);
  }

  draw(w: World, al: number, dt: number, gdt: number, o: { aim: Forecast | null; gun?: Shot | null; cast?: (CastView & Marks) | null; prompts: Prompt[]; slow: number }) {
    this.casting = o.cast ?? null;
    this.time += gdt + dt * 0.05; const h = w.hero, hx = lerp(h.px, h.x, al), hy = lerp(h.py, h.y, al); this.al = al; this.swung += gdt; this.blow += gdt; this.slam = Math.max(0, this.slam - gdt); for (let i = 0; i < 4; i++) { this.dipV += (-300 * this.dip - 20 * this.dipV) * gdt / 4; this.dip += this.dipV * gdt / 4; }
    { const c = o.cast, at = c?.k === 'shadow' ? c.s : c?.k === 'voice' ? c : c?.k === 'tele' ? c.on : c?.k === 'hook' ? { x: c.l.x2, y: c.l.y2 } : c?.k === 'smoke' ? c.p : null; if (at) { const k = Math.exp(-dt * 7); this.cam.panX *= k; this.cam.panY *= k; } this.camera(w, hx, hy, dt, o.aim ?? (at && { x: at.x, y: at.y + (c!.k === 'shadow' ? 0 : 0.9) })); }
    const light = lightAt(w, hx, hy);
    this.heroLight = lerp(this.heroLight, light === 'lit' ? 1 : light === 'dim' ? 0.5 : 0, 1 - Math.exp(-dt * 9));
    // rooms fade between lit and dark
    this.roomArt.forEach((r, i) => { r.level = lerp(r.level, w.lights[i] ? 1 : 0, 1 - Math.exp(-dt * 16)); r.lit.alpha = r.bulb.alpha = r.level; r.dark.alpha = (1 - r.level) * (r.open ? 0.45 : 0.8); for (const s of r.spill) s.alpha = r.level * 0.24; });
    this.out.draw(w, dt, gdt, this.cam.x, this.w / (2 * S * (this.cam.z || 1)) + 3); while (this.rigs.length < w.guards.length) this.rigs.push(rig(1, 0.1)); this.drawFixtures(w); this.drawGuards(w, al, gdt, dt); this.drawPal(w, al, gdt, dt); this.drawHero(w, hx, hy, gdt, dt, o.aim, o.gun ?? null); this.drawFx(gdt); this.drawSmoke(w); this.drawAim(w, o); if (o.gun) this.drawShot(w, o.gun); for (const t of this.marks) t.visible = false; if (o.cast) { this.drawCast(w, o.cast); if (o.cast.plus) this.drawMarks(o.cast.plus); }
    if (w.lv !== this.lv) { this.lv = w.lv; shell(w.lv, w.holes, this.shellG); } this.drawUi(w, al, dt, o.prompts); this.drawPlan(w);
    this.flashLife = Math.max(0, this.flashLife - gdt * 14 - dt * 2); this.flash.alpha = this.flashLife;
  }

  private drawSmoke(w: World) {
    const g = this.fxG; this.pit(w); for (const s of w.smoke) { const k = Math.min(1, s.t / 1.2), gas = w.ups.includes('smoke.gas'); for (let i = 0; i < 26; i++) { const a = i * 2.4 + this.time * (i % 2 ? 0.25 : -0.2), r = s.r * (0.12 + ((i * 37) % 60) / 85), R = s.r * (0.36 + ((i * 13) % 10) / 42) * (0.6 + k * 0.4); g.circle((s.x + Math.cos(a) * r) * S, (s.y + Math.sin(a) * r * 0.72) * S, R * S).fill({ color: gas ? [0xa6d06a, 0x86b854, 0xc4e290][i % 3] : [0xaab3c8, 0x8f9ab4, 0xc2cada][i % 3], alpha: 0.42 * k }); } }
    const h = w.hero; if (h.st === 'zip') g.moveTo((h.x + h.f * 0.3) * S, (h.y - 1.3) * S).lineTo(h.mx1 * S, h.my1 * S).stroke({ width: 3, color: 0xe9ecf6 });
    if (h.phase > 0) { const k = h.phase < 0.6 ? 0.5 + Math.sin(this.time * 28) * 0.5 : 1; for (let i = 0; i < 3; i++) g.ellipse(h.x * S, (h.y - h.h * 0.5) * S, (0.55 + i * 0.13 + Math.sin(this.time * 9 + i) * 0.04) * S, (h.h * 0.58 + i * 0.1) * S).stroke({ width: 3 - i * 0.7, color: 0xb8ff3c, alpha: k * (0.9 - i * 0.25) }); }
    for (const q of w.wet) {
      const k = q.n > 0 ? 1 : 0, P = (l: number[], c: number, a = 1) => g.poly(l.map((v, i) => (i % 2 ? q.y + v : q.x + v) * S)).fill({ color: c, alpha: a }); if (k) g.ellipse(q.x * S, (q.y - 0.02) * S, 0.95 * S, 0.06 * S).fill({ color: 0x9fd8ff, alpha: 0.5 }).ellipse((q.x + 0.25 + Math.sin(this.time * 1.3) * 0.1) * S, (q.y - 0.03) * S, 0.3 * S, 0.02 * S).fill({ color: 0xffffff, alpha: 0.7 });
      P([-0.27, 0, -0.1, -0.68, 0.1, -0.68, 0.27, 0], k ? 0xffd91f : 0xb09a3a).stroke({ width: 2, color: 0x16130f }); P([-0.09, -0.6, 0.09, -0.6, 0.16, -0.3, -0.16, -0.3], 0x16130f, 0.9); P([0, -0.56, 0.09, -0.36, -0.09, -0.36], k ? 0xffd91f : 0xb09a3a); P([-0.17, -0.22, 0.17, -0.22, 0.18, -0.17, -0.18, -0.17], 0x16130f, 0.8);
    }
    for (const q of w.snares) { g.ellipse(q.x * S, (q.y - 0.03) * S, 0.34 * S, 0.075 * S).stroke({ width: 4, color: 0xe6c79a }); g.moveTo((q.x + 0.34) * S, (q.y - 0.03) * S).lineTo((q.x + 0.55) * S, (q.y - 0.02) * S).stroke({ width: 4, color: 0xe6c79a }); }
    if (w.mark) { const m = w.mark, k = (this.time * 0.9) % 1; g.poly([(m.x - 0.13) * S, m.y * S, (m.x + 0.13) * S, m.y * S, (m.x + 0.05) * S, (m.y - 0.34) * S, (m.x - 0.05) * S, (m.y - 0.34) * S]).fill(0x6a4bd0).circle(m.x * S, (m.y - 0.4) * S, 0.08 * S).fill(0xd9c8ff).ellipse(m.x * S, (m.y - 0.02) * S, k * 0.8 * S, k * 0.16 * S).stroke({ width: 3, color: 0xb79bff, alpha: 1 - k }); }
    if (w.charge) { const c = w.charge, R = boomSize(w), on = Math.floor(this.time * 5) % 2 === 0; g.roundRect((c.x - 0.18) * S, (c.y - 0.12) * S, 0.36 * S, 0.22 * S, 4).fill(0x20242f).stroke({ width: 2, color: 0xffc400 }); g.circle(c.x * S, c.y * S, 0.05 * S).fill(on ? 0xff3b4e : 0x5a1520); if (on) g.circle(c.x * S, c.y * S, 0.3 * S).fill({ color: 0xff3b4e, alpha: 0.3 }); if (R.kill) g.circle(c.x * S, c.y * S, R.kill * S).fill({ color: C.danger, alpha: 0.1 }).stroke({ width: 3, color: C.danger, alpha: 0.75 }); g.circle(c.x * S, c.y * S, R.push * S).stroke({ width: 2, color: 0xffc400, alpha: 0.55 }); }
  }
  /** The car, and its lights. Slow enough not to strobe. */
  private drawCar(w: World, g: Graphics) {
    const p = w.lv.police, C2 = w.cops; if (!p || !C2 || p.air || (!C2.here && !(C2.eta > 0 && C2.eta < 2.6))) return; const k = C2.here ? 0 : C2.eta / 2.6, f = Math.sign((w.lv.building.x0 + w.lv.building.x1) / 2 - p.x) || 1, x = p.x + f * 1.5 - f * k * k * 22, al = 1, P = (l: number[], col: number, a = 1) => g.poly(l.map((v, i) => (i % 2 ? v * S : (x + v * f) * S))).fill({ color: col, alpha: a * al });
    P([-2.1, -0.35, -2.1, -0.85, -1.5, -0.95, -1.0, -1.45, 0.6, -1.45, 1.15, -0.92, 2.0, -0.8, 2.1, -0.35], 0xe9eef8); P([-1.3, -0.95, -0.92, -1.35, -0.2, -1.35, -0.2, -0.95], 0x18233f); P([-0.08, -0.95, -0.08, -1.35, 0.52, -1.35, 0.96, -0.95], 0x18233f);
    for (let i = 0; i < 10; i++) P([-2.05 + i * 0.41, -0.78, -1.64 + i * 0.41, -0.78, -1.64 + i * 0.41, -0.6, -2.05 + i * 0.41, -0.6], i % 2 ? 0x2456c8 : 0xffd83a);
    for (const q of [-1.3, 1.3]) g.circle((x + q * f) * S, -0.32 * S, 0.33 * S).fill({ color: 0x0b0d14, alpha: al }).circle((x + q * f) * S, -0.32 * S, 0.15 * S).fill({ color: 0x9aa6b8, alpha: al });
    const on = Math.sin(this.time * 7) > 0; for (const [q, c, l] of [[-0.42, 0x3b7bff, on], [0.02, 0xff3b4e, !on]] as const) { P([q, -1.45, q + 0.36, -1.45, q + 0.32, -1.6, q + 0.04, -1.6], l ? c : 0x26304e); if (l) for (const R of [0.3, 0.6, 1, 1.5, 2.1, 2.8, 3.6]) g.circle((x + (q + 0.18) * f) * S, -1.55 * S, R * S).fill({ color: c, alpha: 0.045 * al }); }
  }
  /** What you came for, and bombs. */
  /** The Landlord's cameras: one in every room on a floor that still has power. The one that's found you follows you. */
  private drawEyes(w: World, g: Graphics) {
    if (!lordly(w)) return; const h = w.hero; w.lv.rooms.forEach((r, i) => {
      const on = watched(w, i), x = (r.x0 + r.x1) / 2, y = r.y0 + 0.24, me = on && w.eyeRoom === i && w.eye > 0, k = me ? w.eye : 0, sweep = Math.sin(this.time * 0.8 + i) * 0.7, a = me ? Math.atan2(h.y - 0.9 - y, h.x - x) : Math.PI / 2 + sweep, c = Math.cos(a), s = Math.sin(a);
      if (me) { const L = Math.hypot(h.x - x, h.y - 0.9 - y), wd = 0.75 - k * 0.45; g.poly([x * S, y * S, (x + c * L - s * wd) * S, (y + s * L + c * wd) * S, (x + c * L + s * wd) * S, (y + s * L - c * wd) * S]).fill({ color: C.danger, alpha: 0.08 + k * 0.32 }); }
      g.rect((x - 0.05) * S, r.y0 * S, 0.1 * S, 0.22 * S).fill(0x4a5674); g.moveTo((x - c * 0.16) * S, (y - s * 0.16) * S).lineTo((x + c * 0.2) * S, (y + s * 0.2) * S).stroke({ width: 0.2 * S, color: on ? 0xdfe6f2 : 0x4a5674 }); g.circle((x + c * 0.24) * S, (y + s * 0.24) * S, 0.075 * S).fill(on ? (me && Math.floor(this.time * (3 + k * 9)) % 2 ? 0xffffff : C.danger) : 0x1b2436);
    });
  }
  private drawIce(w: World, g: Graphics) {
    for (const i of w.iced) { const { x, y } = w.lv.items![i], R = (a: number, b: number, c: number, d: number, col: number, al = 1) => g.rect((x + a) * S, (y + b) * S, c * S, d * S).fill({ color: col, alpha: al }); R(-0.62, -1.05, 1.24, 1.05, 0xbfe8ff, 0.55); R(-0.62, -1.05, 1.24, 0.09, 0xffffff, 0.9); R(-0.5, -0.9, 0.1, 0.6, 0xffffff, 0.7); for (const k of [-0.5, -0.2, 0.15, 0.4]) g.poly([(x + k) * S, y * S - 2, (x + k + 0.07) * S, (y + 0.02) * S - 0.3 * S, (x + k + 0.14) * S, y * S - 2]).fill({ color: 0xffffff, alpha: 0.6 }); }
  }
  private drawItems(w: World, g: Graphics) {
    this.drawEyes(w, g);
    w.lv.items?.forEach((q, i) => {
      const x = q.x, y = q.y, R = (a: number, b: number, c: number, d: number, col: number, al = 1) => g.rect((x + a) * S, (y + b) * S, c * S, d * S).fill({ color: col, alpha: al }), pulse = 0.5 + Math.sin(this.time * 4) * 0.5;
      if (w.lv.goal?.k === 'bomb') { const off = w.items[i], hot = w.fuse > 0 && !w.done; R(-0.42, -0.5, 0.84, 0.5, 0x2a2f3c); for (const k of [-0.36, -0.12, 0.12]) { R(k, -0.86, 0.22, 0.42, 0xc23b34); R(k, -0.74, 0.22, 0.05, 0xf1e6d0); } R(-0.42, -0.66, 0.84, 0.08, 0x14161d); R(-0.2, -0.4, 0.4, 0.22, 0x0b0d14); g.moveTo((x + 0.2) * S, (y - 0.3) * S).quadraticCurveTo((x + 0.55) * S, (y - 0.7) * S, (x + 0.25) * S, (y - 0.86) * S).stroke({ width: 3, color: off ? 0x55607a : 0xffc400 }); const on = !off && (hot ? Math.floor(this.time * 6) % 2 === 0 : pulse > 0.5); R(-0.15, -0.35, 0.3, 0.12, off ? 0x2ff3d0 : on ? 0xff3b4e : 0x5a1520); if (!off) g.circle(x * S, (y - 0.5) * S, (0.95 + pulse * 0.1) * S).stroke({ width: 3, color: C.danger, alpha: 0.75 }); return; }
      if (lordly(w) && i < (w.lv.goal?.proof ?? 99)) { const off = w.items[i]; R(-0.42, -1.75, 0.84, 1.15, off ? 0x2a3040 : 0x55617e); R(-0.36, -1.69, 0.72, 1.03, off ? 0x161a26 : 0x2b3550); for (let k = 0; k < 6; k++) R(-0.28 + (k % 3) * 0.2, -1.58 + Math.floor(k / 3) * 0.34, 0.13, 0.24, off ? 0x3a4258 : (Math.floor(this.time * 3) + k) % 4 ? 0xffc400 : 0xfff2b0); g.poly([0.02, -0.92, -0.1, -0.76, 0, -0.76, -0.04, -0.66, 0.1, -0.82, 0, -0.82].map((v, k) => ((k % 2 ? y : x) + v) * S)).fill(off ? 0x3a4258 : 0xffd34d); for (const k of [-0.2, 0, 0.2]) R(k - 0.03, -0.6, 0.06, 0.6, 0x1b2436); if (!off) g.roundRect((x - 0.55) * S, (y - 1.88) * S, 1.1 * S, 1.42 * S, 8).stroke({ width: 3, color: 0xffd34d, alpha: 0.35 + pulse * 0.5 }); return; }
      R(-0.3, -0.85, 0.6, 0.85, 0x3a2f4a); R(-0.36, -0.93, 0.72, 0.1, 0xe9c476); if (w.items[i]) return; g.circle(x * S, (y - 1.22) * S, (0.62 + pulse * 0.1) * S).fill({ color: 0xffd34d, alpha: 0.2 }).circle(x * S, (y - 1.22) * S, (0.62 + pulse * 0.1) * S).stroke({ width: 3, color: 0xffd34d, alpha: 0.85 }); const it = w.lv.goal?.what ?? '';
      if (/crown|necklace|mask|idol/.test(it)) g.poly([-0.24, -0.98, -0.28, -1.38, -0.12, -1.2, 0, -1.48, 0.12, -1.2, 0.28, -1.38, 0.24, -0.98].map((v, k) => ((k % 2 ? y : x) + v) * S)).fill(0xffd34d).stroke({ width: 2, color: 0x8a5a10 }); else if (/vaccine|prototype|drive|tape/.test(it)) { R(-0.28, -1.32, 0.56, 0.38, 0xdfe6f2); R(-0.09, -1.4, 0.18, 0.09, 0x55607a); R(-0.05, -1.26, 0.1, 0.26, C.danger); R(-0.13, -1.18, 0.26, 0.1, C.danger); } else { R(-0.24, -1.42, 0.48, 0.48, 0x9c3140); R(-0.18, -1.36, 0.36, 0.05, 0xffd34d); R(-0.18, -1.26, 0.24, 0.04, 0xf1e6d0); R(0.2, -1.42, 0.04, 0.48, 0xf1e6d0); }
    });
  }

  private camera(w: World, hx: number, hy: number, dt: number, aim: { x: number; y: number } | null) {
    const c = this.cam, h = w.hero, moved = Math.hypot(hx - this.lastHero[0], hy - this.lastHero[1]); this.lastHero = [hx, hy];
    if (moved > 0.01 && !aim) { const k = Math.exp(-dt * 4); c.panX *= k; c.panY *= k; }
    let tx = hx + h.f * 1.6 + h.vx * 0.12, ty = hy - 1.4 + clamp(h.vy, -8, 14) * 0.08, z = 1;
    if (w.lv.out?.road) { tx += 1.2; z = 1.1; }
    if (aim) { tx = lerp(hx, aim.x, 0.5); ty = lerp(hy - 1.2, aim.y - 1, 0.45); z = clamp(Math.hypot(aim.x - hx, (aim.y - hy) * 1.6) / 11, w.lv.out?.road ? 1.1 : 1, 1.35); }
    if (this.view) { ({ x: tx, y: ty, z } = this.view); c.panX = c.panY = 0; }
    if (w.place?.left && h.st !== 'dead') { tx = hx + heading(w.lv) * 4.5; ty = hy - 1.9; z = 1.35; }
    if (w.gone && h.st !== 'dead') { tx = c.x - w.gone * 0.12; ty = c.y; c.panX = c.panY = 0; } // let him go
    if (this.act?.cam) { ({ x: tx, y: ty, z } = this.act.cam); c.panX = c.panY = 0; }
    if (this.cine) { const q = this.cine; tx = lerp(hx + h.vx * 0.1, q.x, 0.25 + q.k * 0.4) + Math.sin(this.time * 0.6) * 0.12; ty = lerp(hy - 1.1, q.y, 0.25 + q.k * 0.4); z = lerp(0.86, 0.5, q.k); }
    if (this.killer) { const q = this.killer; q.t += dt; const k = clamp((q.t - 0.45) / 0.9, 0, 1), s = k * k * (3 - 2 * k) * (q.far ? 1 : 0.5); tx = lerp(hx, q.x, s); ty = lerp(hy - 1, q.y - 0.2, s); z = lerp(1, 0.85, s); c.panX = c.panY = 0; }
    const B = this.lv.building, bar = 104, L = Math.min(B.x0 - 3.5, this.lv.start.x - 1.6), Rt = Math.max(B.x1 + 3.5, this.lv.start.x + 1.6), fit = Math.max(((B.y1 + this.lv.deep - B.y0 + (this.lv.out ? 7.5 : 5)) * this.h) / (this.h - bar), ((Rt - L) * this.h) / this.w); // the briefing sits along the bottom
    const vh = this.plan ? (this.lv.out?.road ? Math.min(fit, (17 * this.h) / (this.h - bar)) : fit) : this.demo ? 12.5 : this.title ? Math.max(15.6, B.y1 + this.lv.deep - B.y0 + 2) : 9.2 * z, k = this.h / (vh * S), vw = this.w / (k * S), b = this.lv.bounds;
    tx += c.panX; ty += c.panY; if (this.demo) { tx = hx - vw * 0.27 + h.vx * 0.15; ty = hy - 1 + vh * 0.17; } else if (this.title) { tx = c.x = -1.5; ty = c.y = (B.y0 + this.lv.deep) / 2 + 0.6; } if (this.plan) { tx = (L + Rt) / 2; ty = this.lv.deep + 0.5 + (bar / this.h) * fit - fit / 2; if (this.lv.out?.road) { const vh2 = vh, far = Math.max(0, (Rt - L - vw) / 2), u = c.panX ? this.scan : (this.scan += dt); tx += far * Math.cos(Math.max(0, u - 1.2) * 0.42) + c.panX; ty = this.lv.deep + 0.5 + (bar / this.h) * vh2 - vh2 / 2; } } const e = 1 - Math.exp(-dt * (aim ? 6 : this.demo ? 4.5 : 7));
    c.x = lerp(c.x, tx, e); c.y = lerp(c.y, ty, e); c.z = lerp(c.z || k, k, 1 - Math.exp(-dt * 8));
    if (!w.place?.left && !this.demo) c.x = vw > b.x1 - b.x0 ? (b.x0 + b.x1) / 2 : clamp(c.x, b.x0 + vw / 2, b.x1 - vw / 2); c.y = this.plan || this.demo || this.act?.cam ? c.y : Math.min(c.y, this.lv.deep + 2.3 - vh / 2);
    const d = Math.exp(-dt * 16); c.sx *= -d; c.sy *= -d;
    this.world.scale.set(c.z); this.world.position.set(this.w / 2 - (c.x + c.sx) * S * c.z, this.h / 2 - (c.y + c.sy) * S * c.z);
    const go = this.out.slide * S; this.far.x = (c.x - 10) * S * 0.78 - go * 0.22; this.far.y = (c.y + 8) * S * 0.6; this.mid.x = (c.x - 10) * S * 0.5 - go * 0.5; this.mid.y = (c.y + 8) * S * 0.35;
  }

  private drawFixtures(w: World) {
    const g = this.fixtures.clear(), R = (x: number, y: number, a: number, b: number, col: number, al = 1) => g.rect(x * S, y * S, a * S, b * S).fill({ color: col, alpha: al });
    w.lv.panes.forEach((p, i) => {
      const s = w.panes[i].st, L = p.x1 - p.x0, H = p.y1 - p.y0;
      if (p.flat) { R(p.x0, p.y0 + 0.12, L, 0.08, 0x24345c, s === 2 ? 0.4 : 1); if (s === 0) { R(p.x0, p.y0, L, 0.12, 0xa9d4ff, 0.5); R(p.x0 + L * 0.2, p.y0, L * 0.2, 0.04, 0xffffff, 0.8); } if (s === 1) R(p.x0, p.y0, L * 0.12, 0.12, 0xa9d4ff, 0.6); return; }
      R(p.x0 - 0.1, p.y0 - 0.05, 0.3, 0.06, 0x3a4b7c); R(p.x0 - 0.16, p.y1, 0.42, 0.07, 0x5a70ac);
      if (boarded(w, i)) { R(p.x0 - 0.05, p.y0, L + 0.1, H, 0x1a1420); for (let k = 0; k < 4; k++) { const y = p.y0 + 0.08 + (k * (H - 0.1)) / 4, q = (k % 2 ? 1 : -1) * 0.05; g.poly([(p.x0 - 0.12) * S, (y + q) * S, (p.x1 + 0.12) * S, (y - q) * S, (p.x1 + 0.12) * S, (y - q + H / 5.2) * S, (p.x0 - 0.12) * S, (y + q + H / 5.2) * S]).fill(k % 2 ? 0xb98552 : 0xa06f41); g.circle(p.x0 * S, (y + H / 10) * S, 2).circle(p.x1 * S, (y + H / 10) * S, 2).fill(0x2a1a10); } return; }
      if (s === 0) { R(p.x0, p.y0, L, H, 0xa9d4ff, 0.42); R(p.x0 + 0.02, p.y0 + 0.2, 0.03, H * 0.4, 0xffffff, 0.75); R(p.x0 - 0.03, p.y0 + H / 2, 0.16, 0.05, 0x3a4b7c); }
      if (s === 1) { R(p.x0, p.y0, L, H * 0.2, 0xa9d4ff, 0.6); }
      if (s === 2) for (const [a, b, c] of [[0, 0.25, 0], [0.04, 0.14, 0], [0, 0.18, 1], [0.05, 0.3, 1]]) g.poly([(p.x0 + a) * S, (c ? p.y1 : p.y0) * S, (p.x1) * S, (c ? p.y1 : p.y0) * S, (p.x0 + 0.05) * S, (c ? p.y1 - b : p.y0 + b) * S]).fill({ color: 0xcfe8ff, alpha: 0.75 });
    });
    w.lv.doors.forEach((d, i) => {
      const s = w.doors[i], y = d.y - d.h;
      if (!s.open) { R(d.x - 0.15, y, 0.3, d.h, 0x0d1426); R(d.x - 0.08, y, 0.16, d.h, 0x8a5434); R(d.x - 0.08, y, 0.04, d.h, 0xb4754a); R(d.x - 0.13, d.y - 1.08, 0.26, 0.07, 0xe9c476); }
      else { const a = d.x + s.dir * 0.08, b = d.x + s.dir * 0.78; g.poly([a * S, y * S, b * S, (y + 0.1) * S, b * S, (d.y + 0.03) * S, a * S, d.y * S]).fill({ color: 0x7a4a30, alpha: 0.92 }).stroke({ width: 2, color: 0x4a2c1f }); g.circle((b - s.dir * 0.12) * S, (d.y - 1.04) * S, 0.05 * S).fill(0xe9c476); }
    });
    this.drawCar(w, g); this.drawItems(w, g); this.drawIce(w, g); w.lv.rooms.forEach((r, i) => { R(r.sw - 0.07, r.y1 - 1.42, 0.14, 0.2, 0xe9e2d0); R(r.sw - 0.025, r.y1 - (w.lights[i] ? 1.4 : 1.33), 0.05, 0.08, w.lights[i] ? 0xffb43a : 0x4a5674); });
  }

  private drawGuards(w: World, al: number, gdt: number, dt: number) {
    if (w.hero.haste > 0) { const n = Math.round(T.speedSlow); al = ((w.tick % n) + al) / n; gdt /= n; } // they get one step in six, so spread it out
    const g = this.guardsG.clear(), cg = this.cones.clear(); this.gdt = gdt;
    for (const q of w.hostages) {
      if (q.st === 'safe' && q.out > 5) continue; const r = this.folk[q.id], F = this.face(r, q.f, gdt), x = lerp(q.px, q.x, al), y = lerp(q.py, q.y, al); this.stride(r, Math.abs(q.x - q.px), gdt); drive(r.b, r.p, this.folkPose(w, q, r), gdt, q.st + +q.moving);
      const col = [0xc4d6f2, 0xf0c9c0, 0xd6e8c4, 0xe8dcb8][q.id % 4], d = drawFigure(g, x + F * 0.75 * Math.sin(r.p.rot), y, F, r.p, { near: mix(col, 0x3a4468, 0.45), far: mix(col, 0x2a3252, 0.65), body: col, head: 0xe2ad88, hero: false, bulk: 0.92 }, S);
      const c = Math.cos(r.p.rot), s = Math.sin(r.p.rot), at = (a: number, b: number) => [d.head[0] + (a * c - b * s) * F * S, d.head[1] - (a * s + b * c) * S]; g.poly([at(-0.15, -0.08), at(-0.15, 0.08), at(-0.04, 0.16), at(0.11, 0.1), at(0.04, 0.05), at(-0.07, 0)].flat()).fill([0x4a2c1f, 0x1f1a22, 0x8a5a30, 0x6b6470][q.id % 4]);
      if (q.st === 'held') g.moveTo(d.hip[0] - q.f * 0.2 * S, d.hip[1] - 0.12 * S).lineTo(d.hip[0] - q.f * 0.08 * S, d.hip[1] - 0.02 * S).stroke({ width: 5, color: 0xf1ead9 });
    }
    this.wolf(g, w, dt); this.goats(g, w);
    for (const who of w.guards) {
      const e = Object.create(who, { f: { value: this.face(this.rigs[who.id], who.f, gdt) } }) as Guard; // drawn on the way round
      if (e.gone > T.abductTime) this.light(g, e, w); if (e.st === 'away' || (e.rope && e.y - 1.2 < this.out.hatch)) continue; if (e.frog > 0 && (e.st === 'stun' || e.st === 'ko')) { this.frog(g, e, lerp(e.px, e.x, al), lerp(e.py, e.y, al)); continue; } const r = this.rigs[e.id], x = lerp(e.px, e.x, al), y = lerp(e.py, e.y, al) - (e.snag && e.st === 'ko' ? 1.95 : 0); this.stride(r, Math.abs(e.x - e.px) * (e.stair >= 0 ? 1.3 : 1), gdt); { const flat = down(e) || e.st === 'pinned', q = this.gswing.get(e.id) ?? 0; if (q > 0) this.gswing.set(e.id, q - gdt); if (flat && !r.flat) this.drop(who); if (r.was && r.was !== e.st && (e.st === 'fight' || e.st === 'curious') && !['fight', 'search', 'curious', 'stun'].includes(r.was)) { const k = e.st === 'fight' ? 1 : 0.5; jolt(r.b, 'hip', -1.5 * k, 3 * k); jolt(r.b, 'neck', -4 * k, 4 * k); jolt(r.b, 'head', -6 * k, 4 * k); } r.was = e.st; r.flat = flat; drive(r.b, r.p, this.bodyPose(w, e, r), gdt, e.st + +e.moving + (e.aimT > 0 ? 'a' : ''), flat ? 0.07 : q > 0 || e.aimT > T.thugSwing * 0.7 && e.kind === 'thug' ? 0.025 : e.st === 'stun' ? 0.06 : 0.055); }
      const awake = !down(e) && e.st !== 'pinned' && e.st !== 'held' && e.st !== 'lift' && e.st !== 'stun' && e.st !== 'yield' && w.hero.hid <= 0;
      r.up = lerp(r.up, Math.atan(looksUp(e)), 1 - Math.exp(-dt * 7)); r.cone = lerp(r.cone, awake ? (e.st === 'fight' ? 1.45 : 1) : 0, 1 - Math.exp(-dt * 7));
      if (r.cone > 0.05 && w.hero.st !== 'dead' && who.kind !== 'snipe') {
        const ex = x + e.f * 0.1, ey = y - 1.55, pts = [ex * S, ey * S], n = 15, a0 = e.st === 'fight' || e.st === 'search' ? 0.83 : 0.61;
        for (let i = 0; i < n; i++) { const a = lerp(-Math.min(a0, r.up), a0, i / (n - 1)), ux = Math.cos(a) * e.f, uy = Math.sin(a), max = (e.kind === 'look' ? 11 : T.seeLit) * r.cone, t = reach(w, ex, ey, ux * max, uy * max) * max; let d = 0; while (d < t && d < sightRange(lightAt(w, ex + ux * d, ey + uy * d + 0.8), e.kind, e.cop || torches(w)) * r.cone && !w.smoke.some((q) => Math.hypot(ex + ux * d - q.x, ey + uy * d - q.y) < q.r * 0.8)) d += 0.25; d = Math.min(d, t); pts.push((ex + ux * d) * S, (ey + uy * d) * S); } // where he could really see you, given the light there
        if (e.rope) continue; const col = e.cop && (mood(w) >= 0 || e.st === 'calm') ? 0x6fb0ff : e.st === 'fight' || e.st === 'threat' ? C.danger : e.st === 'calm' ? 0xfff4d6 : C.warn; cg.poly(pts).fill({ color: col, alpha: e.st === 'calm' ? 0.11 : 0.2 }).stroke({ width: 1.5, color: col, alpha: 0.28 });
      }
      const K = e.boss || e.fake ? (w.lv.goal?.v ? VILE[w.lv.goal.v] : BOSS) : e.cop || law(w) ? COP : LOOKS[e.look], d = drawFigure(g, x + e.f * (0.87 - (r.p.piv ?? 0.12)) * Math.sin(r.p.rot), y, e.f, r.p, e.risen ? { ...K.skin, near: 0x3c5148, far: 0x24332d, body: 0x32463e, head: 0x9ec79a } : e.ice > 0 ? { ...K.skin, near: 0x8fd0f5, far: 0x5d9fd0, body: 0x79c0ee, head: 0xc4ebff } : K.skin, S), lie = Math.abs(r.p.rot) > 0.7, c = Math.cos(r.p.rot), s = Math.sin(r.p.rot);
      const at = (ax: number, ay: number): [number, number] => [d.head[0] + (ax * c - ay * s) * e.f * S, d.head[1] - (ax * s + ay * c) * S];
      if (e.fake && !w.over && lightAt(w, x, y - 0.8) === 'dark') g.ellipse(x * S, (y - 0.9) * S, 0.7 * S, 1.15 * S).fill({ color: 0x9dffb0, alpha: 0.42 + Math.sin(this.time * 6 + e.id) * 0.1 }).stroke({ width: 6, color: 0x9dffb0, alpha: 1 }); if (e.helm && !e.boss) helmet(g, at, e.id >> 1); else if (K.hat) g.poly(K.hat.flatMap(([a, b]) => at(a, b))).fill(K.hatCol);
      if (K.coat && !lie) { const h = K.coat; g.poly([d.hip[0] - 0.17 * S, d.hip[1] - 0.12 * S, d.hip[0] + 0.17 * S, d.hip[1] - 0.12 * S, d.hip[0] + 0.22 * S - e.vx * 1.2, d.hip[1] + h * S, d.hip[0] - 0.22 * S - e.vx * 1.2, d.hip[1] + h * S]).fill(K.skin.body); }
      if (shielded(w, e)) { const cy = (y - 0.95) * S, p = 0.5 + Math.sin(this.time * 9) * 0.2; g.ellipse(x * S, cy, 0.85 * S, 1.2 * S).fill({ color: 0xffd34d, alpha: 0.1 }).stroke({ width: 3, color: 0xffe9a0, alpha: p }); for (let i = 0; i < 3; i++) { const a0 = this.time * 2.4 + i * 2.1; g.moveTo((x + Math.cos(a0) * 0.85) * S, cy + Math.sin(a0) * 1.2 * S).lineTo((x + Math.cos(a0 + 0.3) * 0.72) * S, cy + Math.sin(a0 + 0.3) * 1.02 * S).lineTo((x + Math.cos(a0 + 0.6) * 0.86) * S, cy + Math.sin(a0 + 0.6) * 1.2 * S).stroke({ width: 3, color: 0xffffff, alpha: 0.8 }); } }
      if (e.web > 0 && (e.st === 'stun' || e.st === 'ko')) { const X = x * S, Y = (y - (lie ? 0.3 : 0.95)) * S, a = lie ? 0.8 : 0.42, b = lie ? 0.3 : 0.85; for (let i = 0; i < 6; i++) { const u = i / 5 * 2 - 1; g.moveTo(X - a * S, Y + u * b * S).quadraticCurveTo(X, Y + (u * b + 0.12) * S, X + a * S, Y + (u * b - 0.1) * S); } for (let i = 0; i < 5; i++) { const q = i * 1.257 + 0.5; g.moveTo(X + Math.cos(q) * a * 0.6 * S, Y + Math.sin(q) * b * 0.7 * S).lineTo(X + Math.cos(q) * (a + 0.4) * S, Y + Math.sin(q) * (b + 0.12) * S); } g.stroke({ width: 3, color: 0xf2f6ff, alpha: e.web < 1.5 && e.st === 'stun' ? 0.45 : 0.9 }); }
      if (e.boss && lordly(w)) g.poly([...at(-0.17, 0.09), ...at(0.18, 0.09), ...at(0.18, 0.13), ...at(-0.17, 0.13)]).fill(0xffd34d);
      if ((e.boss || e.fake) && !lie) { g.poly([...at(-0.13, 0.09), ...at(0.14, 0.09), ...at(0.14, 0.05), ...at(-0.13, 0.05)]).fill(0xd1286a); g.poly([d.neck[0] - 0.02 * S, d.neck[1] + 0.02 * S, d.neck[0] + e.f * 0.08 * S, d.neck[1] + 0.05 * S, d.neck[0] + e.f * 0.06 * S, d.neck[1] + 0.3 * S, d.neck[0] + e.f * 0.01 * S, d.neck[1] + 0.26 * S]).fill(0xd1286a); }
      if (e.cop || law(w)) { // vest, cap band, and what they make of you
        const V = (a: number, b: number, q: number): [number, number] => [lerp(d.hip[0], d.neck[0], b) + a * e.f * Math.cos(r.p.rot) * S, lerp(d.hip[1], d.neck[1], b) + (lie ? a * S : 0) + q]; g.poly([...V(-0.15, 0.12, 0), ...V(0.16, 0.12, 0), ...V(0.17, 0.92, 0), ...V(-0.15, 0.92, 0)]).fill(e.vest || law(w) ? 0xd8f23a : 0x8a9a3a); g.poly([...V(-0.15, 0.42, 0), ...V(0.165, 0.42, 0), ...V(0.165, 0.58, 0), ...V(-0.15, 0.58, 0)]).fill(0xe9eef8);
        for (let i = 0; i < 4; i++) g.poly([...at(-0.17 + i * 0.085, 0.03), ...at(-0.085 + i * 0.085, 0.03), ...at(-0.085 + i * 0.085, 0.075), ...at(-0.17 + i * 0.085, 0.075)]).fill(i % 2 ? 0x101c3c : 0xffffff);
      }
      if (e.snag && e.st === 'ko') g.moveTo(x * S, (y - 0.18) * S).lineTo(x * S, (y - 1.15) * S).stroke({ width: 4, color: 0xf1ead9 }).moveTo((x - 0.09) * S, (y - 0.2) * S).lineTo((x + 0.09) * S, (y - 0.2) * S).stroke({ width: 7, color: 0xf1ead9 });
      if (e.bond) { const o = w.guards.find((q) => q !== who && q.bond === e.bond && q.id > e.id); if (o && o.st !== 'away') { const a = Math.sin(this.time * 5) * 0.12; g.moveTo(x * S, (y - 1.05) * S).quadraticCurveTo((x + o.x) / 2 * S, ((y + o.y) / 2 - 0.55 + a) * S, o.x * S, (o.y - 1.05) * S).stroke({ width: 5, color: 0xff6f8a, alpha: 0.8 }); } g.circle(x * S, (y - 1.05) * S, 0.09 * S).fill(0xff6f8a); }
      if (e.bees > 0) for (let i = 0; i < 13; i++) { const a = this.time * (7 + i % 4) + i * 1.7, X = (x + Math.cos(a) * (0.34 + (i % 3) * 0.13)) * S, Y = (y - 1.45 + Math.sin(a * 1.3 + i) * 0.5) * S; g.ellipse(X, Y, 5.5, 4).fill(i % 3 ? 0xffc62e : 0x2a1c08); g.ellipse(X - 1, Y - 4, 4, 2.4).fill({ color: 0xffffff, alpha: 0.65 }); }
      if (e.duel > 0 && !down(e)) g.ellipse(x * S, y * S, 0.8 * S, 0.12 * S).stroke({ width: 4, color: 0xffd34d, alpha: 0.6 + Math.sin(this.time * 8) * 0.3 });
      if (e.float > 0) g.ellipse(x * S, (y + 0.1) * S, 0.5 * S, 0.1 * S).fill({ color: 0xc9a6ff, alpha: 0.5 }).ellipse(x * S, (y - 0.9) * S, 0.62 * S, 1.1 * S).stroke({ width: 3, color: 0xc9a6ff, alpha: 0.55 });
      if (e.mind > 0) { const k = e.mind < 1 ? 0.5 + Math.sin(this.time * 25) * 0.5 : 1; g.ellipse(x * S, (y - 0.9) * S, (0.6 + Math.sin(this.time * 7) * 0.05) * S, 1.1 * S).fill({ color: 0xb46bff, alpha: 0.16 * k }).stroke({ width: 3, color: 0xd29bff, alpha: 0.85 * k }); for (let i = 0; i < 3; i++) { const a = this.time * 3 + i * 2.1; g.circle((x + Math.cos(a) * 0.32) * S, (y - 1.98 + Math.sin(a) * 0.1) * S, 4).fill({ color: 0xd29bff, alpha: k }); } }
      if (e.look === 'look' && !lie) { g.moveTo(d.hip[0] - e.f * 0.16 * S, d.hip[1] - 0.05 * S).lineTo(d.hip[0] - e.f * 0.2 * S, d.hip[1] - 0.75 * S).stroke({ width: 2, color: 0xaebbd9 }); if (e.st === 'calm' && !e.moving) g.rect(d.head[0] + (e.f > 0 ? 0.08 : -0.26) * S, d.head[1] - 0.06 * S, 0.18 * S, 0.09 * S).fill(0x0b0d14); }
      if (e.ice > 0) { const j = e.ice < 1.5 ? Math.sin(this.time * 60) * 0.02 : 0, P = (a: number, b: number) => [(x + a + j) * S, (y - b) * S]; g.poly([P(-0.42, 0), P(-0.5, 0.6), P(-0.36, 1.3), P(-0.2, 1.86), P(0.16, 1.92), P(0.4, 1.4), P(0.52, 0.7), P(0.4, 0)].flat()).fill({ color: 0xbfe8ff, alpha: 0.4 }).stroke({ width: 3, color: 0xffffff, alpha: 0.75 }); g.moveTo((x - 0.2 + j) * S, (y - 1.4) * S).lineTo((x - 0.3 + j) * S, (y - 0.6) * S).stroke({ width: 4, color: 0xffffff, alpha: 0.7 }); }
      if (e.st === 'lift') { g.ellipse(x * S, (y - 0.9) * S, (0.62 + Math.sin(this.time * 8) * 0.04) * S, 1.12 * S).fill({ color: 0x7fd4ff, alpha: 0.13 }).stroke({ width: 3, color: 0x7fd4ff, alpha: 0.8 }); }
      if (e.st === 'yield' && !e.bare) g.moveTo((x + e.f * 0.45) * S, (y - 0.05) * S).lineTo((x + e.f * 1.05) * S, (y - 0.05) * S).stroke({ width: 0.1 * S, color: 0xc08a52, cap: 'round' });
      if (e.st === 'ko' && e.tied && !e.snag) g.moveTo(d.hip[0] - e.f * 0.22 * S, d.hip[1] - 0.12 * S).lineTo(d.hip[0] - e.f * 0.08 * S, d.hip[1] - 0.02 * S).stroke({ width: 5, color: C.mint });
      if (!down(e) && e.st !== 'pinned' && e.st !== 'held' && e.st !== 'lift' && e.ice <= 0 && e.st !== 'yield' && !e.bare) {
        const aiming = (e.st === 'fight' || e.mind > 0) && e.aimT > 0.05 && e.kind !== 'thug' && !(e.kind === 'look' && !e.radioed), ready = e.st === 'fight' || e.st === 'search' || e.st === 'threat', X = d.hand[0], Y = d.hand[1];
        let ux = aiming ? e.adx : ready ? e.f : e.f * 0.3, uy = aiming ? e.ady : ready ? 0.15 : 0.95;
        if (e.kind === 'thug') { const k = (e.st === 'fight' || e.mind > 0) && e.aimT > 0 ? e.aimT / T.thugSwing : -1; ux = k < 0 ? e.f * 0.35 : k < 0.8 ? -e.f * 0.5 : e.f; uy = k < 0 ? 0.9 : k < 0.8 ? -0.85 : 0.3; }
        if (e.kind === 'shot' && e.st === 'calm') { ux = e.f * 0.75; uy = -0.66; }
        const gun = e.kind === 'snipe'; if (gun) { const a = e.st === 'fight' && e.adx ? Math.atan2(e.ady, Math.abs(e.adx)) : e.moving ? 0.9 : who.scan; ux = Math.cos(a) * e.f; uy = Math.sin(a); }
        const m = Math.hypot(ux, uy) || 1, L = gun ? 0.92 : e.kind === 'thug' ? 0.62 : e.kind === 'shot' ? 0.62 : 0.27, bk = gun ? 0.3 : e.kind === 'shot' ? 0.32 : 0.05; ux /= m; uy /= m;
        g.moveTo(X - ux * bk * S, Y - uy * bk * S).lineTo(X + ux * L * S, Y + uy * L * S).stroke({ width: (e.kind === 'thug' ? 0.1 : 0.085) * S, color: e.kind === 'thug' ? 0xc08a52 : 0x0b0d14, cap: e.kind === 'thug' ? 'round' : 'butt' });
        if (gun) g.moveTo(X + ux * 0.02 * S + uy * e.f * 0.09 * S, Y + uy * 0.02 * S - Math.abs(ux) * 0.09 * S).lineTo(X + ux * 0.26 * S + uy * e.f * 0.09 * S, Y + uy * 0.26 * S - Math.abs(ux) * 0.09 * S).stroke({ width: 0.07 * S, color: 0x3a4658 });
        if (e.kind !== 'thug') g.moveTo(X, Y).lineTo(X - ux * 0.05 * S, Y + 0.12 * S).stroke({ width: 0.07 * S, color: 0x0b0d14 });
      }
      if (e.kind === 'shot' && e.st === 'fight' && e.aimT > 0.02) { // the whole spread, so you know what to get out of
        const ox = x + e.adx * 0.55, oy = y - 1.4 + e.ady * 0.55, full = T.aimRaise + T.shotSteady * steady(w), k = clamp(e.aimT / full, 0, 1), p = [ox * S, oy * S]; for (const a of [-0.13, -0.065, 0, 0.065, 0.13]) { const ca = Math.cos(a), sa = Math.sin(a), qx = (e.adx * ca - e.ady * sa) * T.shotRange, qy = (e.adx * sa + e.ady * ca) * T.shotRange, q = reach(w, ox, oy, qx, qy); p.push((ox + qx * q) * S, (oy + qy * q) * S); }
        cg.poly(p).fill({ color: e.aimT > full - T.aimLock ? 0xffffff : C.danger, alpha: 0.12 + k * 0.45 }); continue;
      }
      if (who.kind === 'snipe') { this.beam(w, who, cg, x, y, awake); continue; }
      if (e.kind === 'thug' || (e.kind === 'look' && !e.radioed)) continue;
      if (e.st === 'fight' && e.aimT > 0.02) {
        const ox = x + e.adx * 0.55, oy = y - 1.4 + e.ady * 0.55, t = reach(w, ox, oy, e.adx * 30, e.ady * 30), need = T.aimRaise + T.aimSteady * steady(w), k = clamp(e.aimT / need, 0, 1), lock = e.aimT > need - T.aimLock;
        cg.moveTo(ox * S, oy * S).lineTo((ox + e.adx * 30 * t) * S, (oy + e.ady * 30 * t) * S).stroke({ width: lock ? 5 : 1 + k * 2.5, color: lock ? 0xffffff : C.danger, alpha: 0.3 + k * 0.7 });
      }
    }
  }

  /** A sniper's laser: a hair while he's looking, a wire when he's found you, white just before it goes. */
  private beam(w: World, e: Guard, g: Graphics, x: number, y: number, awake: boolean) {
    if (!awake || (e.moving && e.st !== 'fight') || w.hero.st === 'dead') return; const hot = e.st === 'fight', a = e.scan, dx = hot && e.adx ? e.adx : Math.cos(a) * e.f, dy = hot && e.adx ? e.ady : Math.sin(a), ox = x + dx * 0.95, oy = y - 1.42 + dy * 0.95, L = T.snipeSees, t = reach(w, ox, oy, dx * L, dy * L) * L, X = (ox + dx * t) * S, Y = (oy + dy * t) * S;
    const need = T.aimRaise + T.snipeSteady * steady(w), k = hot ? clamp(e.aimT / need, 0, 1) : 0, lock = hot && e.aimT > need - T.aimLock, col = lock ? 0xffffff : hot ? C.danger : e.st === 'calm' ? 0xff8a7a : C.warn, flick = 0.85 + Math.sin(this.time * 23 + e.id) * 0.15;
    if (!hot) g.poly([ox * S, oy * S, X - dy * t * 0.05 * S, Y + dx * t * 0.05 * S, X + dy * t * 0.05 * S, Y - dx * t * 0.05 * S]).fill({ color: col, alpha: e.st === 'calm' ? 0.09 : 0.17 });
    g.moveTo(ox * S, oy * S).lineTo(X, Y).stroke({ width: lock ? 6 : 2 + k * 3, color: col, alpha: (0.5 + k * 0.5) * flick }).circle(X, Y, lock ? 9 : 4 + k * 3).fill({ color: col, alpha: 0.9 * flick }).circle(X, Y, 14).fill({ color: col, alpha: 0.18 });
    if (hot && k > 0.1) { const q = 5 + k * 9, u = ox * S, v = oy * S; g.moveTo(u - q, v).lineTo(u + q, v).moveTo(u, v - q).lineTo(u, v + q).stroke({ width: 2.5, color: 0xffffff, alpha: k }); }
  }

  private beast = { x: 0, k: 0 };
  /** Four legs, a lot of teeth. */
  private kid: Rig = rig(); private kidL = 1; private kidY = 0;
  /** Your friend: the same outfit, three sizes down, in what's left of the cloth. */
  private drawPal(w: World, al: number, gdt: number, dt: number) {
    const g = this.palG.clear(), q = w.pal; w.crew.forEach((p, i) => this.drawMate(g, p, i, w, al, gdt)); if (w.drone) this.drawDrone(g, w, al); if (!q) return; const r = this.kid, Z = 0.8, x = lerp(q.px, q.x, al), y = lerp(q.py, q.y, al) + (this.kidY = this.below(w, q, this.kidY, 1, dt)) - (q.st === 'dead' ? 0.14 : 0), t = this.time, l = lightAt(w, q.x, q.y); this.kidL = lerp(this.kidL, l === 'lit' ? 1 : l === 'dim' ? 0.5 : 0.18, 1 - Math.exp(-dt * 6)); const L = this.kidL, dead = q.st === 'dead';
    this.stride(r, Math.hypot(q.x - q.px, q.y - q.py) * 1.2, gdt); const v = Math.abs(q.vx); let p = v > 0.3 ? (q.as === 'stairs' ? onSlope(walkPose(r.ph, 0.5), (Math.sign(q.py - q.y) || 0) * 1) : walkPose(r.ph, pace(r.v))) : pose({ neck: [0.03, 1.42 + Math.sin(t * 2.4) * 0.012], hl: [-0.2, 0.92], hr: [0.24, 0.94] });
    if (dead) p = pose({ rot: -1.5, hl: [-0.5, 1.5], hr: [0.3, 1.7], fl: [-0.2, 0], fr: [0.2, 0.1] }); else if (q.cd > 0.45) p = pose({ hip: [0.1, 0.8], neck: [0.24, 1.3], head: [0.3, 1.5], hr: [0.8, 1.36], hl: [-0.1, 1.2], fl: [-0.32, 0], fr: [0.34, 0] }); else if (q.as === 'air') p = pose({ hip: [0, 0.66], neck: [0.1, 1.16], head: [0.18, 1.36], hl: [-0.4, 1.3], hr: [0.45, 1.3], fl: [-0.4, 0.3], fr: [0.24, 0.42] }); else if (['cling', 'climb', 'hang'].includes(q.as)) p = pose({ hip: [-0.12, 0.62], neck: [-0.02, 1.13], head: [0, 1.33], hr: [0.27, 1.5], hl: [0.27, 1.12], fl: [0.24, 0.12], fr: [0.24, 0.42] }); else if (q.hold && v < 0.3) p = pose({ hip: [-0.1, 0.4], neck: [0.06, 0.92], head: [0.12, 1.1], hl: [0.2, 0.6], hr: [0.24, 0.55], fl: [-0.2, 0], fr: [0.2, 0] });
    drive(r.b, r.p, p, gdt, q.as + +(q.cd > 0.45), q.cd > 0.45 ? 0.03 : 0.05); const W = COSTUMES[this.lent ?? worn.id], c = mix(...W.shade, L), s = mix(...W.body, L), n = mix(...W.suit, L), blink = q.hurt > 0 && Math.floor(t * 18) % 2 === 0, f = this.face(r, q.f, gdt), Q = S * Z;
    const co = Math.cos(r.p.rot), si = Math.sin(r.p.rot), P = (a: number, b: number): [number, number] => [(x + (a * co - (b - 0.12) * si) * f * Z) * S, (y - (0.12 + a * si + (b - 0.12) * co) * Z) * S], fl = Math.sin(t * 6) * 0.05 + Math.min(0.5, v * 0.09), nk = r.p.neck; g.poly([P(nk[0] + 0.02, nk[1] - 0.02), P(nk[0] - 0.3 - fl * 0.6, nk[1] - 0.36 + fl * 0.3), P(nk[0] - 0.36 - fl, nk[1] - 0.72 + fl * 0.8), P(nk[0] - 0.1 - fl * 0.6, nk[1] - 0.7 + fl * 0.4)].flat()).fill(c).stroke({ width: 3, color: c, join: 'round' });
    const d = drawFigure(g, x / Z, y / Z, f, r.p, { near: blink ? 0xffffff : s, far: mix(s, 0x05070e, 0.4), body: blink ? 0xffffff : n, head: mix(0x8a6a55, 0xe8b592, L), hero: true, bulk: 0.95 }, Q), at = (a: number, b: number): [number, number] => [d.head[0] + (a * co - b * si) * f * Q, d.head[1] - (a * si + b * co) * Q];
    g.poly([at(-0.15, -0.02), at(-0.15, 0.13), at(-0.02, 0.22), at(0.14, 0.17), at(0.1, 0.08), at(-0.06, 0.07)].flat()).fill(mix(0x2a1c16, 0x6a4424, L)); g.moveTo(...at(-0.12, 0.03)).lineTo(...at(0.13, 0.03)).stroke({ width: 0.075 * Q, color: c }); if (!dead) g.circle(...at(0.09, 0.03), 0.026 * Q).fill(0xffffff);
    if (q.hold && !dead) { const [X, Y] = at(0, 0.5); for (let i = -1; i < 2; i++) g.circle(X + i * 9, Y, 3).fill({ color: 0xffffff, alpha: 0.75 }); }
  }
  private mates: Rig[] = [];
  /** An officer with a baton, or a man in your colours with a gun. Where you leapt or climbed, they take a line. */
  private drawMate(g: Graphics, q: Pal, i: number, w: World, al: number, gdt: number) {
    const r = (this.mates[i] ??= rig()), x = lerp(q.px, q.x, al), y = lerp(q.py, q.y, al) + (r.up = this.below(w, q, r.up, 1.2 + q.slot, gdt)), v = Math.abs(q.vx), dead = q.st === 'dead', cop = q.sort === 'cop', L = { lit: 1, dim: 0.6, dark: 0.3 }[lightAt(w, q.x, q.y)], aiming = !cop && q.shown > 3.4 && q.on >= 0 && q.as === 'ground', swing = cop && q.cd > 0.45;
    this.stride(r, Math.hypot(q.x - q.px, q.y - q.py), gdt); let p = v > 0.3 ? (q.as === 'stairs' ? onSlope(walkPose(r.ph, 0.4), Math.sign(q.py - q.y) || 0) : walkPose(r.ph, pace(r.v))) : pose({ neck: [0.02, 1.42 + Math.sin(this.time * 2 + i * 2) * 0.01], hl: [-0.18, 0.92], hr: [0.22, 0.96] });
    if (dead) p = pose({ rot: -1.5, hl: [-0.4, 1.5], hr: [0.3, 1.7], fl: [-0.2, 0], fr: [0.2, 0.1] }); else if (q.hold) p = pose({ hip: [-0.1, 0.42], neck: [0.14, 0.92], head: [0.24, 1.08], hl: [0.4, 0.3], hr: [0.46, 0.24], fl: [-0.26, 0], fr: [0.2, 0] });
    else if (['air', 'cling', 'climb', 'hang'].includes(q.as)) p = pose({ hip: [-0.06, 0.62], neck: [0, 1.14], head: [0.03, 1.33], hr: [0.05, 1.72], hl: [0.03, 1.42], fl: [-0.12, 0.2], fr: [0.16, 0.32] });
    else if (swing) p = pose({ hip: [0.08, 0.82], neck: [0.2, 1.32], head: [0.26, 1.52], hr: [0.62, 1.2], hl: [-0.16, 1.1], fl: [-0.3, 0], fr: [0.32, 0] }); else if (aiming) p = pose({ hr: [0.54 * Math.abs(q.adx), 1.36 - q.ady * 0.54], hl: [0.36 * Math.abs(q.adx), 1.32 - q.ady * 0.4], fl: [-0.24, 0], fr: [0.22, 0] }); else if (cop && q.shown > 0) p = { ...p, hr: [0.3, 1.62] };
    drive(r.b, r.p, p, gdt, q.as + +swing + +aiming, swing ? 0.03 : 0.05); const f = this.face(r, q.f, gdt), W = COSTUMES[this.lent ?? worn.id], blink = q.hurt > 0 && Math.floor(this.time * 18) % 2 === 0, shade = (c: number) => (blink ? 0xffffff : mix(mix(c, 0x05070e, 0.55), c, L));
    if (!dead && q.as === 'air') { const e = q.path.find((o) => o.s !== 'air'); if (e) g.moveTo((x + 0.05 * f) * S, (y - 1.72) * S).lineTo(e.x * S, (Math.min(e.y, y) - 2) * S).stroke({ width: 3, color: 0xdfe6f5, alpha: 0.75 }); }
    const K = COP.skin, d = drawFigure(g, x, y, f, r.p, cop ? { near: shade(K.near), far: shade(K.far), body: shade(K.body), head: shade(K.head), bulk: K.bulk, hero: false } : { near: shade(W.suit[1]), far: shade(mix(W.suit[1], 0x05070e, 0.4)), body: shade(W.body[1]), head: shade(mix(W.suit[1], 0x05070e, 0.25)), bulk: 1.2, hero: true }, S), c = Math.cos(r.p.rot), s = Math.sin(r.p.rot), at = (a: number, b: number): [number, number] => [d.head[0] + (a * c - b * s) * f * S, d.head[1] - (a * s + b * c) * S], lie = Math.abs(r.p.rot) > 0.7;
    if (cop) {
      const V = (a: number, b: number): [number, number] => [lerp(d.hip[0], d.neck[0], b) + a * f * c * S, lerp(d.hip[1], d.neck[1], b) + (lie ? a * S : 0)]; g.poly([V(-0.15, 0.12), V(0.16, 0.12), V(0.17, 0.92), V(-0.15, 0.92)].flat()).fill(shade(q.vest ? 0xd8f23a : 0x8a9a3a)); g.poly([V(-0.15, 0.42), V(0.165, 0.42), V(0.165, 0.58), V(-0.15, 0.58)].flat()).fill(0xf4f8ff);
      g.poly(COP.hat!.flatMap(([a, b]) => at(a, b))).fill(COP.hatCol!); for (let k = 0; k < 4; k++) g.poly([...at(-0.17 + k * 0.085, 0.03), ...at(-0.085 + k * 0.085, 0.03), ...at(-0.085 + k * 0.085, 0.075), ...at(-0.17 + k * 0.085, 0.075)]).fill(k % 2 ? 0x101c3c : 0xffffff);
    } else g.poly([at(0.0, 0.055), at(0.13, 0.055), at(0.13, -0.005), at(0.0, -0.005)].flat()).fill(shade(0xe8b592)).circle(...at(0.09, 0.025), 0.02 * S).fill(0x0b0d14);
    if (dead || q.hold || q.as !== 'ground' && q.as !== 'stairs') return; let ux = cop ? (swing ? f : q.shown > 0 ? -f * 0.4 : f * 0.3) : aiming ? q.adx : f * 0.3, uy = cop ? (swing ? 0.25 : q.shown > 0 ? -0.9 : 0.95) : aiming ? q.ady : 0.95; const m = Math.hypot(ux, uy) || 1, [X, Y] = d.hand; ux /= m; uy /= m;
    g.moveTo(X - ux * 0.08 * S, Y - uy * 0.08 * S).lineTo(X + ux * (cop ? 0.5 : 0.27) * S, Y + uy * (cop ? 0.5 : 0.27) * S).stroke({ width: (cop ? 0.06 : 0.085) * S, color: 0x0b0d14, cap: cop ? 'round' : 'butt' }); if (cop) g.moveTo(X + ux * 0.06 * S - uy * 0.09 * S, Y + uy * 0.06 * S + ux * 0.09 * S).lineTo(X + ux * 0.06 * S, Y + uy * 0.06 * S).stroke({ width: 0.05 * S, color: 0x0b0d14, cap: 'round' });
  }
  /** Two on the same bit of wall: he waits further down, and starts climbing when there's room. Never through the floor. */
  private below(w: World, q: Pal, was: number, gap: number, dt: number) {
    const want = (q.as === 'cling' || q.as === 'climb') && Math.abs(w.hero.x - q.x) < 0.8 ? clamp(w.hero.y + gap - q.y, 0, gap) : 0, k = lerp(was, want, 1 - Math.exp(-dt * 12)); return q.as === 'ground' || q.as === 'stairs' ? 0 : clamp(k, 0, Math.max(0, this.floorUnder(q.x, q.y) - q.y));
  }
  private drawDrone(g: Graphics, w: World, al: number) {
    const q = w.drone!, x = lerp(q.px, q.x, al) * S, y = lerp(q.py, q.y, al) * S, t = this.time, low = q.t < 2 && Math.sin(t * 25) > 0; for (const d of [-1, 1]) { g.moveTo(x, y).lineTo(x + d * 17, y - 5).stroke({ width: 4, color: 0x39425c }); g.ellipse(x + d * 17, y - 10, 13 * Math.abs(Math.sin(t * 40 + d)) + 3, 2.5).fill({ color: 0xdfe8ff, alpha: 0.75 }); }
    g.roundRect(x - 10, y - 6, 20, 12, 5).fill(0x59657f).circle(x, y + 1, 4).fill(q.cd > 0 ? 0x7d8aa6 : low ? 0xff3b4e : 0x7fe9ff);
  }
  private wolf(g: Graphics, w: World, dt: number) {
    const q = w.wolf; if (!q) { this.beast.k = 0; return; } const b = this.beast; if (!b.k) { b.x = q.x; b.k = 1; } b.x = lerp(b.x, q.x, 1 - Math.exp(-dt * 30)); const run = q.n > 0, a = run ? this.time * 22 : 0, f = q.f, y = q.y - (run ? Math.abs(Math.sin(a / 2)) * 0.12 : 0), al = run ? 1 : Math.max(0, 1 - q.t * 1.2), P = (u: number, v: number) => [(b.x + u * f) * S, (y - v) * S], c = 0x59617a, d = 0x353b50;
    for (const [i, u] of [-0.42, -0.34, 0.34, 0.42].entries()) { const s = Math.sin(a + (i % 2) * 0.7 + (i > 1 ? 2.4 : 0)) * 0.3 * (run ? 1 : 0), [x0, y0] = P(u, 0.55), [x1, y1] = P(u + s * 0.6, 0.27), [x2, y2] = P(u + s, 0.02); g.moveTo(x0, y0).lineTo(x1, y1).lineTo(x2, y2).stroke({ width: 0.1 * S, color: i % 2 ? c : d, alpha: al, cap: 'round', join: 'round' }); }
    g.poly([P(-0.95, 0.72), P(-0.55, 0.75), P(0.35, 0.86), P(0.5, 1.0), P(0.58, 1.16), P(0.66, 1.0), P(0.76, 0.96), P(1.02, 0.8), P(1.0, 0.7), P(0.7, 0.68), P(0.5, 0.48), P(0, 0.44), P(-0.5, 0.42), P(-0.6, 0.58)].flat()).fill({ color: c, alpha: al }).stroke({ width: 3, color: c, alpha: al, join: 'round' });
    const [ex, ey] = P(0.74, 0.88); g.circle(ex, ey, 3.5).fill({ color: 0xffd34d, alpha: al });
  }
  /** Goats. */
  private goats(g: Graphics, w: World) {
    for (const b of w.herd) for (let i = 0; i < 9; i++) {
      const u = -((i * 0.83) % 4.6) + 0.5, z = (i * 0.37) % 1, a = this.time * 21 + i * 1.7, x = b.x + b.f * u, y = b.y - Math.abs(Math.sin(a / 2)) * 0.22, s = 0.85 + z * 0.3, c = [0xe9e4d6, 0xb9a78c, 0x6d5a48][i % 3], d = [0xb8b2a2, 0x8a7a62, 0x473a2e][i % 3], P = (p: number, q: number) => [(x + p * b.f * s) * S, (y - q * s) * S], fade = b.t < 0.15 ? b.t / 0.15 : 1; if (this.hidden(w, x, b.y)) continue;
      for (const [n, o] of [-0.3, -0.2, 0.2, 0.3].entries()) { const k = Math.sin(a + (n % 2) * 0.8 + (n > 1 ? 2.3 : 0)) * 0.22; g.moveTo(...(P(o, 0.42) as [number, number])).lineTo(...(P(o + k, 0.02) as [number, number])).stroke({ width: 0.075 * S, color: n % 2 ? c : d, cap: 'round', alpha: fade }); }
      g.poly([P(-0.44, 0.5), P(-0.4, 0.74), P(0.24, 0.76), P(0.42, 1.0), P(0.56, 1.02), P(0.76, 0.86), P(0.72, 0.76), P(0.5, 0.74), P(0.36, 0.44), P(-0.32, 0.4)].flat()).fill({ color: c, alpha: fade }).stroke({ width: 3, color: c, join: 'round', alpha: fade });
      g.moveTo(...(P(0.46, 1.02) as [number, number])).quadraticCurveTo(...(P(0.36, 1.26) as [number, number]), ...(P(0.2, 1.2) as [number, number])).stroke({ width: 5, color: 0x3a3026, cap: 'round', alpha: fade }).poly([P(0.62, 0.76), P(0.7, 0.76), P(0.62, 0.58)].flat()).fill({ color: d, alpha: fade }); const [ex, ey] = P(0.58, 0.92); g.circle(ex, ey, 2.4).fill(0x11131b);
    }
  }
  /** Is there a wall between the front of the herd and here? The back of it hasn't come through yet. */
  private hidden(w: World, x: number, y: number) { const b = w.herd.find((q) => Math.abs(q.y - y) < 0.1); return !!b && w.lv.solids.some((s) => s.y1 > y - 1 && s.y0 < y - 0.3 && s.x0 < Math.max(b.x, x) && s.x1 > Math.min(b.x, x)); }
  private pit(w: World) {
    const q = w.hole; if (!q) return; const g = this.fxG, k = Math.min(1, q.t * 5) * Math.min(1, (T.holeTime - q.t) * 9 + 0.15), R = 0.62 * k * S, x = q.x * S, y = q.y * S;
    for (let i = 0; i < 26; i++) { const a = i * 2.399 + this.time * 5, d = ((i * 0.137 + 1 - ((this.time * 0.9) % 1)) % 1), D = R + d * d * 3.6 * S * k, X = x + Math.cos(a + d * 2) * D, Y = y + Math.sin(a + d * 2) * D * 0.8; g.moveTo(X, Y).lineTo(x + Math.cos(a + d * 2 + 0.25) * D * 0.88, y + Math.sin(a + d * 2 + 0.25) * D * 0.7).stroke({ width: 4 * (1 - d) + 1, color: i % 3 ? 0xb48cff : 0xffd9a0, alpha: (1 - d) * k, cap: 'round' }); }
    g.circle(x, y, R * 1.5).fill({ color: 0x6a3cff, alpha: 0.18 }).ellipse(x, y, R * 1.9, R * 0.45).stroke({ width: 7 * k, color: 0xffc88a, alpha: 0.85 }).circle(x, y, R).fill(0x020208).stroke({ width: 4, color: 0xd8b8ff }).moveTo(x - R * 1.8, y + R * 0.16).quadraticCurveTo(x, y + R * 0.62, x + R * 1.8, y + R * 0.16).stroke({ width: 5 * k, color: 0xffe2b8 });
  }
  /** The box, and as much of him as shows. `q` turns a point of it into one on the screen: across from the middle, up from the floor. */
  private carton(g: Graphics, q: (a: number, b: number) => [number, number], L: number, open = false) {
    const c = mix(0x4a3320, 0xc99a63, L), d = mix(0x33231a, 0xa87b4a, L), t = mix(0x5a4a36, 0xe6d2a4, L), P = (c2: number, ...l: [number, number][]) => g.poly(l.flatMap(([a, b]) => q(a, b))).fill(c2); P(c, [-0.52, 0], [0.52, 0], [0.52, 0.98], [-0.52, 0.98]); P(d, [0.4, 0], [0.52, 0], [0.52, 0.98], [0.4, 0.98]); P(t, [-0.07, 0.62], [0.05, 0.62], [0.05, 0.98], [-0.07, 0.98]);
    if (open) { P(d, [-0.52, 0.98], [-0.9, 1.22], [-0.86, 1.27], [-0.46, 0.99]); P(c, [0.52, 0.98], [0.9, 1.22], [0.86, 1.27], [0.46, 0.99]); } else P(d, [-0.54, 0.95], [0.54, 0.95], [0.54, 1], [-0.54, 1]); // this way up
    for (const x of [-0.34, -0.17]) { P(d, [x - 0.022, 0.42], [x + 0.022, 0.42], [x + 0.022, 0.24], [x - 0.022, 0.24]); P(d, [x - 0.07, 0.25], [x + 0.07, 0.25], [x, 0.14]); }
  }
  private frog(g: Graphics, e: World['guards'][0], x: number, y: number) {
    const t = (this.time * 0.9 + e.id * 0.37) % 1, up = e.st === 'stun' && t < 0.35 ? Math.sin(t / 0.35 * Math.PI) : 0, f = Math.sin(e.id * 5 + Math.floor(this.time * 0.9 + e.id * 0.37)) > 0 ? 1 : -1, Y = y - up * 0.4, P = (a: number, b: number) => [(x + a * f) * S, (Y - b * (1 - up * 0.12)) * S], c = e.frog < 1.5 && e.st === 'stun' && Math.sin(this.time * 25) > 0 ? 0xb8f28a : 0x5fb04a, d = 0x3f7f35;
    g.ellipse(x * S, (y + 0.01) * S, 0.3 * S, 0.05 * S).fill({ color: 0x05070e, alpha: 0.35 }); g.poly([P(-0.3, 0.02), P(-0.34, 0.2 - up * 0.2), P(-0.12, 0.3), P(0.02, 0.02)].flat()).fill(d).stroke({ width: 5, color: d, join: 'round' });
    g.poly([P(-0.22, 0.06), P(-0.14, 0.32), P(0.08, 0.42), P(0.3, 0.36), P(0.34, 0.24), P(0.2, 0.08)].flat()).fill(c).stroke({ width: 6, color: c, join: 'round' }); const [a, b] = P(0.16, 0.45), [m, n] = P(0.19, 0.46); g.circle(a, b, 6).fill(c).circle(a, b, 4.5).fill(0xf6f7da).circle(m, n, 2.5).fill(0x10140c);
    const [p, q] = P(0.36, 0.24), [r, s] = P(0.12, 0.2); g.moveTo(p, q).lineTo(r, s).stroke({ width: 2, color: 0x24491f }); if (LOOKS[e.look].hat && e.id % 2 === 0) g.poly([P(-0.06, 0.45), P(0.24, 0.52), P(0.2, 0.62), P(-0.02, 0.58)].flat()).fill(LOOKS[e.look].hatCol);
  }
  /** Something is parked over the building. */
  private light(g: Graphics, e: World['guards'][0], w: World) { const k = Math.min(1, (T.abductTime + 1.1 - e.gone) * 6) * Math.min(1, (e.gone - T.abductTime) * 5), x = e.ox * S, y = e.oy * S, top = (w.lv.building.y0 - 14) * S; g.poly([x - 0.35 * S, top, x + 0.35 * S, top, x + 0.95 * S, y, x - 0.95 * S, y]).fill({ color: 0xbfffdf, alpha: 0.32 * k }).poly([x - 0.2 * S, top, x + 0.2 * S, top, x + 0.5 * S, y, x - 0.5 * S, y]).fill({ color: 0xffffff, alpha: 0.4 * k }).ellipse(x, y, 0.95 * S, 0.14 * S).fill({ color: 0xffffff, alpha: 0.6 * k }); }

  private drawHero(w: World, x: number, y: number, gdt: number, dt: number, aim: Forecast | null, gun: Shot | null) {
    const g = this.heroG.clear(), h = w.hero, r = this.hero, L = this.heroLight; if (w.lv.jail) { const X = w.lv.start.x, Y = w.lv.start.y, F2 = X > (w.lv.building.x0 + w.lv.building.x1) / 2 ? -1 : 1, B = (a: number, b: number, c: number, e: number) => g.rect((X + Math.min(a * F2, c * F2)) * S, (Y - e) * S, Math.abs(c - a) * S, (e - b) * S).fill(0x6b4a2c); B(-0.24, 0, -0.18, 1.12); B(0.16, 0, 0.22, 0.46); B(-0.24, 0.42, 0.22, 0.49); B(-0.26, 0.98, -0.16, 1.12); } this.stride(r, Math.abs(h.x - h.px), gdt);
    const gd = this.gunDir(w, gun), side = gd && Math.abs(gd[0]) > 0.15 ? Math.sign(gd[0]) : h.f; this.gdt2 = gdt; let target = this.heroPose(w, aim); if (!gd && !aim && !this.act?.pose) target = this.gesture(w, target, this.casting); this.recoil = Math.max(0, this.recoil - gdt * 5);
    if (gd) { if (h.st === 'air') target = pose({ hip: [0, 0.66], neck: [0.04, 1.18], head: [0.1, 1.38], hl: [-0.36, 1.0], fl: [-0.26, 0.12], fr: [0.3, 0.34] }); const k = 0.54 - this.recoil * 0.14; target = { ...target, hr: [target.neck[0] + Math.abs(gd[0]) * k * (Math.sign(gd[0]) === side ? 1 : -1), target.neck[1] - 0.07 - gd[1] * k + this.recoil * 0.08] }; }
    if (h.rush > 0 && h.st === 'ground') target = { ...target, neck: [target.neck[0] + 0.3, target.neck[1] - 0.22], head: [target.head[0] + 0.52, target.head[1] - 0.42], hl: [-0.35, 0.95], hr: [-0.3, 0.8] };
    drive(r.b, r.p, target, aim ? dt : gdt + dt * 0.06, this.act?.pose ? 'act' : this.move + this.aiming + +!!gd, this.act?.pose || this.aiming === 'throw' || this.aiming === 'burst' ? 0.03 : h.st === 'strike' || h.st === 'pin' ? 0.028 : h.st === 'air' ? 0.045 : h.st === 'mantle' ? 0.025 : aim ? 0.05 : 0.05); if (gd && (gun || this.recoil > 0)) { r.p.hr = [...target.hr]; r.b.at[8] = target.hr[0]; r.b.at[9] = target.hr[1]; r.b.off[8] = r.b.off[9] = 0; } this.rest = this.move === 'stand' && !gd ? this.rest + gdt : 0;
    const f = this.face(r, gd && h.st !== 'cling' ? side : h.f, gdt), Z = (this.big = lerp(this.big, h.giant > 0 ? 1.62 : h.tiny > 0 ? 0.26 : 1, 1 - Math.exp(-dt * 11))), Q = S * Z, wear: Costume = h.suit > 0 ? ARMOUR : COSTUMES[this.lent ?? worn.id], cape = mix(...wear.cape, L), shade = mix(...wear.shade, L);
    const dead = h.st === 'dead' || h.sham > 0, c0 = Math.cos(r.p.rot), s0 = Math.sin(r.p.rot), nx = r.p.neck[0] - 0.05, ny = r.p.neck[1] - 0.02 - 0.12, ax = x + (nx * c0 - ny * s0) * f * Z, ay = y - (0.12 + nx * s0 + ny * c0) * Z;
    // the train's leaving, not him: what he's carrying and what he's kicked up stay with the ground he's on
    if (w.place?.left && !w.place.sw && h.st !== 'air') { const d = x - this.stood - h.vx * gdt; if (Math.abs(d) < 3) { for (const p of this.cape) { p.x += d; p.ox += d; } for (const b of this.bits) if (b.k !== 'arm') b.x += d; } } this.stood = x;
    // the cape is a chain that trails from the shoulders
    this.capeAcc += gdt + dt * 0.05; const pts = this.cape, floor = r.p.rot < -1.2 ? y - 0.34 : h.st === 'ground' || h.st === 'pin' || dead ? y - 0.02 : 1e9; // face down, it's on his back
    for (let n = 0; this.capeAcc > 1 / 90 && n < 8; n++) {
      this.capeAcc -= 1 / 90; const wind = -0.5 - Math.sin(this.time * 1.7) * 0.8;
      pts.forEach((p, i) => { if (!i) return; const vx = (p.x - p.ox) * 0.955, vy = (p.y - p.oy) * 0.955; p.ox = p.x; p.oy = p.y; p.x += vx + (wind + Math.sin(this.time * 5 + i) * 0.8 - f * 1.2) / 8100; p.y += vy + 13 / 8100; });
      pts[0].x = ax; pts[0].y = ay;
      for (let it = 0; it < 4; it++) for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, q = (d - 0.135 * Z * (wear.short ?? 1)) / d; if (i === 1) { b.x -= dx * q; b.y -= dy * q; } else { a.x += dx * q * 0.5; a.y += dy * q * 0.5; b.x -= dx * q * 0.5; b.y -= dy * q * 0.5; } if (b.y > floor) b.y = floor; if (h.st !== 'air' && (b.x - ax) * f > -0.06 && !dead) b.x = lerp(b.x, ax - f * 0.06, 0.5); }
    }
    const ox = ax - pts[0].x, oy = ay - pts[0].y, l: number[] = [], q: number[] = [], mid: number[] = [];
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1, wd = (0.07 + i * 0.03 + Math.sin(this.time * 6 - i * 0.9) * 0.012 * i * 0.6) * Z, k = 1 - i / pts.length, X = (p.x + ox * k) * S, Y = (p.y + oy * k) * S; l.push(X + (dy / m) * wd * S, Y - (dx / m) * wd * S); q.unshift(X - (dy / m) * wd * S, Y + (dx / m) * wd * S); mid.push(X, Y); });
    const wings = h.glide > 0 && h.st === 'air', hide = (h.guise > 0 && !dead) || wings; if (wings) { const K = (a: number, b: number) => [(ax + a * f) * S, (ay - b) * S], fl = Math.sin(this.time * 14) * 0.04; for (const [k, c] of [[-1, shade], [1, cape]] as const) g.poly([K(0.16, 0), K(-0.1, 0.34 * k + 0.12), K(-0.75, 0.72 * k + 0.16 + fl), K(-0.72, 0.4 * k + 0.1), K(-1.12, 0.36 * k + 0.1 + fl), K(-0.92, 0.1), K(-0.5, -0.02)].flat()).fill(c).stroke({ width: 3, color: c, join: 'round' }); } else if (!hide) g.poly([...l, ...q]).fill(cape).stroke({ width: 2, color: cape, join: 'round' });
    if (!hide) g.moveTo(mid[0], mid[1]); if (!hide) for (let i = 2; i < mid.length; i += 2) g.lineTo(mid[i], mid[i + 1]); if (!hide && wear.stripe) { for (const i of [2, 5]) if (l[i * 2 + 2] !== undefined) { const n = l.length / 2; g.moveTo(l[i * 2], l[i * 2 + 1]).lineTo(q[(n - 1 - i) * 2], q[(n - 1 - i) * 2 + 1]); } g.stroke({ width: 0.07 * Q, color: shade }); } else if (!hide) g.stroke({ width: 0.07 * S, color: shade, alpha: 0.7, join: 'round' });
    const blink = h.inv > 0 && Math.floor(this.time * 18) % 2 === 0 && !dead && !w.place?.sw, base = blink ? 0xffffff : mix(...wear.suit, L);
    const disguised = h.guise > 0 && !dead, d = drawFigure(g, x / Z, y / Z, f, r.p, { near: base, far: mix(mix(...wear.suit, L), 0x05070e, 0.35), body: blink ? 0xffffff : disguised ? h.clip ? mix(0x5e6a7e, 0xe4ecf8, L) : mix(0x1b2036, 0x3a4058, L) : mix(...wear.body, L), head: disguised ? mix(0x8a6a55, 0xe0ab88, L) : base, hero: !disguised, bulk: disguised ? 1.12 : 1 }, Q); if (!dead && merciless(w, h)) for (const k of [2.1, 1.3]) g.circle(d.hand[0], d.hand[1], 0.075 * k * Q * (1 + Math.sin(this.time * 9) * 0.1)).fill({ color: C.danger, alpha: k > 2 ? 0.35 : 0.9 }); // these hands kill
    if (h.st === 'bound') for (const k of [0.3, 0.46, 0.62]) { const lx = lerp(d.hip[0], d.neck[0], k), ly = lerp(d.hip[1], d.neck[1], k), sl = h.tie * 0.05 * S; g.moveTo(lx - 0.24 * S, ly - 2 + sl).quadraticCurveTo(lx, ly + 5 + sl * 2, lx + 0.2 * S, ly - 2 + sl).stroke({ width: 5, color: 0xe2c38a }); }
    this.actB.clear(); this.actG.clear(); this.actL.clear(); this.act?.glow?.(this.actL, S); this.act?.back?.(this.actB, S); this.act?.draw?.(this.actG, [d.hand[0], d.hand[1]], S);
    if (wear.glove && !disguised) g.circle(d.hand[0], d.hand[1], 0.075 * Q).fill(mix(...wear.glove, L));
    if (disguised && h.clip) { const [A, B] = d.head, K = (a: number, b: number) => [A + a * f * S, B - b * S]; g.poly([...K(-0.14, -0.04), ...K(-0.15, 0.1), ...K(-0.02, 0.17), ...K(0.12, 0.12), ...K(0.02, 0.07), ...K(-0.08, 0.02)]).fill(mix(0x2a1c16, 0x6a4424, L)); const [X, Y] = d.hand, t = mix(0x5a3a1c, 0xb5813f, L); g.poly([X - 2, Y - 0.27 * S, X + f * 0.24 * S, Y - 0.21 * S, X + f * 0.19 * S, Y + 0.09 * S, X - f * 0.05 * S, Y + 0.03 * S]).fill(t); g.poly([X + f * 3, Y - 0.23 * S, X + f * 0.2 * S, Y - 0.18 * S, X + f * 0.165 * S, Y + 0.05 * S, X, Y]).fill(mix(0x8a92a6, 0xffffff, L)); }
    if (h.pan > 0 && !dead) { const [X, Y] = d.hand, k = h.pan < 1.2 ? 0.5 + Math.sin(this.time * 25) * 0.4 : 1; g.moveTo(X, Y).lineTo(X + f * 5, Y - 15).stroke({ width: 5, color: 0x15181f, alpha: k }).ellipse(X + f * 8, Y - 0.38 * S, 0.09 * S, 0.23 * S).fill({ color: 0x20242e, alpha: k }).stroke({ width: 3, color: 0x7d8aa6, alpha: k }); }
    if (disguised && !h.clip) { const [X, Y] = d.head, K = (a: number, b: number) => [X + a * f * S, Y - b * S]; g.poly([...K(-0.24, 0.05), ...K(-0.15, 0.08), ...K(-0.12, 0.2), ...K(0.12, 0.2), ...K(0.15, 0.08), ...K(0.25, 0.04)]).fill(mix(0x14182a, 0x2a3048, L)); }
    if (h.par > 0 && !dead) { const a = this.time * 9; for (let i = 0; i < 2; i++) g.moveTo((x + Math.cos(a + i * 3.14) * 0.75) * S, (y - 0.95 + Math.sin(a + i * 3.14) * 1.05) * S).arc(x * S, (y - 0.95) * S, 0.95 * S, a + i * 3.14, a + i * 3.14 + 1.1); g.stroke({ width: 4, color: 0xe9eef8, alpha: h.par < 1 ? 0.35 + Math.sin(this.time * 25) * 0.3 : 0.8 }); }
    if (gd) { const [X, Y] = d.hand, [ux, uy] = gd, col = 0x05070e, s = ux < 0 ? -1 : 1; g.moveTo(X - ux * 0.05 * S, Y - uy * 0.05 * S).lineTo(X + ux * 0.27 * S, Y + uy * 0.27 * S).stroke({ width: 0.1 * S, color: 0x9fb0d8 }).moveTo(X, Y).lineTo(X - ux * 0.03 * S - uy * 0.13 * S * s, Y - uy * 0.03 * S + ux * 0.13 * S * s).stroke({ width: 0.08 * S, color: col }); g.moveTo(X - ux * 0.03 * S, Y - uy * 0.03 * S).lineTo(X + ux * 0.25 * S, Y + uy * 0.25 * S).stroke({ width: 0.05 * S, color: col }); }
    // what the powers look like on him
    if (w.decoy) { const q = w.decoy, k = q.t < 1.2 ? 0.55 + Math.sin(this.time * 30) * 0.35 : 1; this.decoyG.alpha = k; drawFigure(this.decoyG.clear(), q.x, q.y, q.f, pose(), { near: mix(...wear.suit, 0.6), far: mix(...wear.suit, 0.2), body: mix(...wear.body, 0.6), head: mix(...wear.suit, 0.6), hero: true, bulk: 1 }, S); const s = q.f; this.decoyG.poly([(q.x - s * 0.02) * S, (q.y - 1.4) * S, (q.x - s * 0.3) * S, (q.y - 0.8) * S, (q.x - s * 0.55) * S, (q.y - 0.15) * S, (q.x - s * 0.1) * S, (q.y - 0.5) * S]).fill(C.mint); } else this.decoyG.clear();
    if (h.hush > 0 && !dead) { const p = this.time * 1.5 % 1; g.circle(x * S, (y - 0.9) * S, (1.5 - p * 0.9) * S).stroke({ width: 3, color: 0xd29bff, alpha: p * 0.8 }); }
    this.heroG.alpha = lerp(this.heroG.alpha, h.hid > 0 && !dead ? (h.hid < 1 ? 0.45 + Math.sin(this.time * 25) * 0.2 : 0.3) : h.phase > 0 ? 0.55 : 1, 1 - Math.exp(-dt * 12));
    const T2 = this.trailG.clear(), quick = !dead && h.hid <= 0 && !w.place?.sw && (h.haste > 0 || Math.hypot(h.vx, h.vy) > 8.5); this.trailT += gdt; if (quick && this.trailT > 0.028) { this.trailT = 0; this.trail.push({ x, y, f, t: 0, p: { hip: [...r.p.hip], neck: [...r.p.neck], head: [...r.p.head], hl: [...r.p.hl], hr: [...r.p.hr], fl: [...r.p.fl], fr: [...r.p.fr], rot: r.p.rot } }); }
    for (const q of this.trail) { q.t += gdt * 4; if (q.t < 1 && Math.hypot(q.x - x, q.y - y) > 0.25) { const c = mix(0x14506a, h.haste > 0 ? 0xffd34d : C.mint, 1 - q.t); drawFigure(T2, q.x, q.y, q.f, q.p, { near: c, far: c, body: c, head: c, hero: true, bulk: 1 - q.t * 0.6 }, S); } } this.trail = this.trail.filter((q) => q.t < 1); T2.alpha = 0.4;
    if (h.field > 0 && !dead) { const k = h.field < 1 ? 0.6 + Math.sin(this.time * 25) * 0.4 : 1, cy = y - h.h * 0.5; g.circle(x * S, cy * S, 1.15 * S).fill({ color: 0x59b8ff, alpha: 0.16 * k }).stroke({ width: 4, color: 0xa8dcff, alpha: 0.9 * k }); for (let i = 0; i < 3; i++) { const a = this.time * 2 + i * 2.1; g.moveTo((x + Math.cos(a) * 1.02) * S, (cy + Math.sin(a) * 1.02) * S).arc(x * S, cy * S, 1.02 * S, a, a + 0.7).stroke({ width: 3, color: 0xffffff, alpha: 0.6 * k }); } }
    if (h.tool === 'force' && !h.gun && !dead) g.circle(d.hand[0], d.hand[1], (0.12 + Math.sin(this.time * 7) * 0.015) * S).fill({ color: 0xffb43a, alpha: 0.55 });
    if (h.grip >= 0 && w.guards[h.grip]) { const e = w.guards[h.grip]; g.moveTo(d.hand[0], d.hand[1]).quadraticCurveTo(((x + e.x) / 2) * S, (Math.min(y, e.y) - 2.4 + Math.sin(this.time * 6) * 0.15) * S, e.x * S, (e.y - 0.9) * S).stroke({ width: 4, color: 0x7fd4ff, alpha: 0.7 }); }
    // what's on his head, and it isn't always dignified
    const at = (ax2: number, ay2: number): [number, number] => [d.head[0] + (ax2 * c0 - ay2 * s0) * f * Q, d.head[1] - (ax2 * s0 + ay2 * c0) * Q], e0 = at(0.03, 0.03), e1 = at(0.12, 0.045), shp = (c: number, ...p: [number, number][]) => g.poly(p.flatMap(([a, b]) => at(a, b))).fill(c), hot = h.tool === 'laser' && !h.gun, eye = hot ? 0xff3b30 : mix(0xaefcee, 0xffffff, L), sw = this.time * 5, top = disguised ? '' : wear.top;
    if (top === 'hood') { shp(cape, [-0.1, -0.16], [-0.2, 0], [-0.16, 0.16], [-0.02, 0.24], [0.1, 0.17], [0.03, 0.09], [0.02, -0.06]); }
    if (top === 'cowl') shp(base, [-0.12, 0.05], [-0.15, 0.24], [-0.02, 0.12]);
    if (top === 'ears') { shp(base, [-0.12, 0.06], [-0.13, 0.25], [-0.02, 0.12]); shp(base, [0, 0.1], [0.05, 0.25], [0.1, 0.07]); }
    if (top === 'horns') { shp(cape, [-0.11, 0.06], [-0.22, 0.16], [-0.17, 0.31], [-0.13, 0.19], [-0.04, 0.11]); shp(cape, [0.02, 0.11], [0.13, 0.18], [0.17, 0.3], [0.19, 0.16], [0.09, 0.07]); }
    if (top === 'crest') shp(cape, [-0.17, -0.02], [-0.2, 0.15], [-0.06, 0.24], [0.1, 0.19], [0.08, 0.1], [-0.08, 0.12]);
    if (top === 'antenna') for (const [a, b] of [[-0.08, -0.14], [0.05, 0.1]]) { const p = at(a, 0.1), q = at(b, 0.3); g.moveTo(...p).lineTo(...q).stroke({ width: 0.025 * Q, color: base }).circle(q[0], q[1], 0.035 * Q).fill(cape); }
    if (top === 'band') { g.moveTo(...at(-0.13, 0.06)).lineTo(...at(0.13, 0.07)).stroke({ width: 0.055 * Q, color: cape }); for (const k of [0, 1]) g.moveTo(...at(-0.12, 0.05)).quadraticCurveTo(...at(-0.26, 0.08 + Math.sin(sw + k) * 0.04), ...at(-0.38 + k * 0.08, -0.02 - k * 0.09 + Math.sin(sw + 1 + k) * 0.05)).stroke({ width: 0.04 * Q, color: cape, cap: 'round' }); }
    if (top === 'visor') { shp(shade, [-0.14, 0.02], [-0.12, 0.15], [0.02, 0.17], [0.13, 0.11], [0.14, 0.05]); g.moveTo(...at(0.0, 0.035)).lineTo(...at(0.14, 0.035)).stroke({ width: 0.07 * Q, color: hot ? 0xff3b30 : 0x7fe9ff }); }
    if (top === 'goggles') { shp(shade, [-0.14, 0.03], [-0.13, 0.13], [-0.03, 0.19], [0.08, 0.16], [0.13, 0.07]); g.circle(...at(-0.05, 0.21), 0.045 * Q).fill(cape); g.moveTo(...at(-0.13, 0.02)).lineTo(...at(0.1, 0.03)).stroke({ width: 0.03 * Q, color: 0x20242e }); const c = at(0.08, 0.03); g.circle(c[0], c[1], 0.058 * Q).fill(0x20242e).circle(c[0], c[1], 0.038 * Q).fill(hot ? 0xff3b30 : 0xffb347); }
    if (top && top in HATS) for (const [k, l] of HATS[top as Shape]) shp(typeof k === 'number' ? mix(mix(k, 0x05070e, 0.55), k, L) : k === 'c' ? cape : k === 'd' ? shade : base, ...l);
    if (!dead && !(top && FACE.includes(top)) && !disguised) g.moveTo(...e0).lineTo(...e1).stroke({ width: (hot ? 0.075 : 0.045) * Q, color: eye, cap: 'round' });
    // belt line in the cape's colour
    const b0 = [d.hip[0] - 0.1 * Q, d.hip[1] - 0.06 * Q], b1 = [d.hip[0] + 0.1 * Q, d.hip[1] - 0.06 * Q]; if (Math.abs(r.p.rot) < 0.6) g.moveTo(b0[0], b0[1]).lineTo(b1[0], b1[1]).stroke({ width: 0.05 * Q, color: cape });
    if (h.box && !dead) { const go = Math.abs(h.vx) > 0.12, k = this.time * (Math.abs(h.vx) > 2 ? 19 : 11), hop = go ? Math.abs(Math.sin(k)) * 0.07 + 0.09 : 0, lean = go ? Math.sin(k) * 0.035 : 0; g.clear(); for (const o of go ? [0, 1] : []) g.roundRect((x + Math.sin(k + o * 3.14) * 0.2 - 0.09) * S, (y - 0.1) * S, 0.2 * S, 0.1 * S, 3).fill(mix(...wear.shade, L)); this.carton(g, (a, b) => [(x + a + b * lean * f) * S, (y - hop - b) * S], Math.max(0.25, L)); if (go || this.time % 5 < 0.9) { const X = (x + f * 0.16) * S, Y = (y - hop - 0.72) * S; g.roundRect(X - 0.15 * S, Y - 0.045 * S, 0.3 * S, 0.09 * S, 2).fill(0x0b0d14); for (const e of [-0.06, 0.07]) g.circle(X + e * S + f * 2, Y, 0.024 * S).fill(eye); } this.trail = []; }
    if (h.wounds && !dead && !h.box && Math.random() < gdt * 1.6) this.burst('drop', 1, x, y - 0.9, 0, 0, 0.6, 0.045, 0.9, this.floorUnder(x, y));
  }

  private drawFx(dt: number) {
    const g = this.fxG.clear();
    for (const b of this.bits) {
      b.t += dt; b.vy += (b.k === 'dust' ? 1 : 20) * dt; if (b.k === 'dust') { b.vx *= Math.exp(-dt * 6); b.vy *= Math.exp(-dt * 6); } b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      if (b.y > b.floor - 0.02 && b.k !== 'dust') { b.y = b.floor - 0.02; if (b.k === 'wet') { b.t = b.max; continue; } if (b.k === 'drop') { b.t = b.max; this.stains.ellipse(b.x * S, (b.floor + 0.015) * S, b.s * 2 * S, b.s * 0.5 * S).fill({ color: 0x5a0f1c, alpha: 0.8 }); continue; } b.vy *= -0.32; b.vx *= 0.55; b.vr *= 0.4; if (b.k === 'carton') { b.vr = 0; b.r += (Math.round(b.r / 1.5708) * 1.5708 - b.r) * 0.3; } if (b.k === 'arm') { b.vr = 0; b.r += (Math.round(b.r / Math.PI) * Math.PI - b.r) * 0.4; } }
      const k = 1 - b.t / b.max; if (k <= 0) continue; const X = b.x * S, Y = b.y * S, s = b.s * S;
      if (b.k === 'arm') { const c = Math.cos(b.r), n = Math.sin(b.r), bat = b.s === 1, L = [0.13, 0.31, 0.31, 0.1, 0.31, 0.45][b.s], Q = (p: number, q: number): [number, number] => [X + (p * c - q * n) * S, Y - 0.05 * S - (p * n + q * c) * S]; g.moveTo(...Q(-L, 0)).lineTo(...Q(L, 0)).stroke({ width: (bat ? 0.1 : 0.085) * S, color: bat ? 0xc08a52 : 0x0b0d14, cap: bat ? 'round' : 'butt', alpha: Math.min(1, k * 3) }); if (!bat) g.moveTo(...Q(-L * 0.7, 0)).lineTo(...Q(-L * 0.85, -0.12)).stroke({ width: 0.07 * S, color: 0x0b0d14, alpha: Math.min(1, k * 3) }); continue; }
      if (b.k === 'carton') { const c = Math.cos(b.r), n = Math.sin(b.r); this.carton(g, (p, q) => [X + (p * c - (q - 0.5) * n) * S, Y - 0.5 * S - (p * n + (q - 0.5) * c) * S], 0.75 * Math.min(1, k * 3), true); continue; }
      if (b.k === 'helm') { const c = Math.cos(b.r), n = Math.sin(b.r); helmet(g, (p, q) => [X + (p * c - q * n) * S, Y - 0.17 * S - (p * n + q * c) * S], b.s >> 1); continue; }
      if (b.k === 'wet') { g.circle(X, Y, s * 0.8).fill({ color: 0xbfe6ff, alpha: k * 0.9 }); continue; }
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
    for (const b of this.beams) { b.t += dt * (b.what === 'laser' ? 2.6 : b.what === 'blade' ? 6 : b.what === 'line' ? 5 : 2.2); const k = 1 - b.t; if (k <= 0) continue;
      if (b.what === 'claw') { g.moveTo(b.x * S, b.y * S).quadraticCurveTo((b.x + b.x2) / 2 * S + (b.x2 - b.x) * 0.3 * S, (b.y + b.y2) / 2 * S - 0.2 * S, b.x2 * S, b.y2 * S).stroke({ width: 9 * k, color: 0xffffff, alpha: k, cap: 'round' }); b.t += dt * 2.5; continue; }
      if (b.what === 'web') { g.moveTo(b.x * S, b.y * S).lineTo(b.x2 * S, b.y2 * S).stroke({ width: 6 * k, color: 0xf2f6ff, alpha: k }); continue; }
      if (b.what === 'link') { g.moveTo(b.x * S, b.y * S).lineTo(b.x2 * S, b.y2 * S).stroke({ width: 14 * k, color: 0xff6f8a, alpha: k * 0.7, cap: 'round' }); continue; }
      if (b.what === 'breath') { b.t += dt * 0.4; g.poly([b.x * S, b.y * S - 5 * k, b.x2 * S, b.y2 * S, b.x * S, b.y * S + 5 * k]).fill({ color: 0xffffff, alpha: k }); continue; }
      if (b.what === 'rang') { b.t += dt * 3.2; const q = Math.min(1, b.t), X = lerp(b.x, b.x2, q) * S, Y = lerp(b.y, b.y2, q) * S, a = this.time * 26, P = (u: number, v: number) => [X + (u * Math.cos(a) - v * Math.sin(a)) * S, Y + (u * Math.sin(a) + v * Math.cos(a)) * S]; g.poly([P(-0.26, -0.2), P(-0.18, -0.25), P(0.08, 0), P(-0.18, 0.25), P(-0.26, 0.2), P(-0.08, 0)].flat()).fill(0xe0a050).stroke({ width: 2, color: 0x070b18 }); continue; }
      if (b.what === 'rocket') { b.t += dt * 3; g.moveTo(b.x * S, b.y * S).lineTo(b.x2 * S, b.y2 * S).stroke({ width: 16 * k, color: 0xffb070, alpha: k * 0.8, cap: 'round' }); continue; }
      if (b.what === 'hex' || b.what === 'bees' || b.what === 'drain') { b.t += dt * 1.5; for (let i = 0; i < 9; i++) { const q = Math.min(1, b.t * 1.7) * (1 - i * 0.05), X = lerp(b.x, b.x2, q) * S + Math.sin(this.time * 30 + i * 2) * 9, Y = lerp(b.y, b.y2, q) * S + Math.cos(this.time * 26 + i * 3) * 9; g.circle(X, Y, 8 - i * 0.6).fill({ color: b.what === 'drain' ? (i % 2 ? 0xff3b4e : 0x8a1020) : b.what === 'bees' ? (i % 2 ? 0xffc62e : 0x2a1c08) : i % 2 ? 0x8ee05a : 0xd29bff, alpha: k }); } continue; }
      if (b.what === 'gun') { b.t += dt; const q = Math.min(1, b.t * 1.4) ** 2, X = lerp(b.x, b.x2, q) * S, Y = lerp(b.y, b.y2, q) * S, a = b.t * 14, c = Math.cos(a) * 0.17 * S, n = Math.sin(a) * 0.17 * S; g.moveTo(X - c, Y - n).lineTo(X + c, Y + n).stroke({ width: 0.09 * S, color: 0x0b0d14 }).moveTo(X - c, Y - n).lineTo(X - c - n * 0.6, Y - n + c * 0.6).stroke({ width: 0.08 * S, color: 0x0b0d14 }); g.moveTo(X, Y).lineTo(b.x * S, b.y * S).stroke({ width: 2, color: 0x7fd4ff, alpha: 0.4 * k }); continue; }
      if (b.what === 'loot') { b.t += dt * 1.5; const q = Math.min(1, b.t * 1.4) ** 1.5, X = lerp(b.x, b.x2, q) * S, Y = (lerp(b.y, b.y2, q) - Math.sin(q * Math.PI) * 0.5) * S; g.circle(X, Y, 0.5 * S).fill({ color: 0xffd34d, alpha: 0.25 }).roundRect(X - 0.2 * S, Y - 0.16 * S, 0.4 * S, 0.32 * S, 5).fill(0xffd34d).stroke({ width: 3, color: 0x070b18 }); continue; }
      if (b.what === 'toss') { b.t += dt * 3; const q = Math.min(1, b.t * 1.5), X = lerp(b.x, b.x2, q) * S, Y = lerp(b.y, b.y2, q) * S, a = b.t * 22, c = Math.cos(a) * 9, n = Math.sin(a) * 9; g.poly([X + c - n, Y + n + c, X - c - n, Y - n + c, X - c + n, Y - n - c, X + c + n, Y + n - c]).fill(0xffd9a0).stroke({ width: 2, color: 0x070b18 }); continue; }
      if (b.what === 'line') { g.moveTo(b.x * S, b.y * S).lineTo(b.x2 * S, b.y2 * S).stroke({ width: 3, color: 0xe9ecf6, alpha: k }); continue; }
      if (b.what === 'blade') { const q = Math.min(1, b.t * 1.5), X = lerp(b.x, b.x2, q) * S, Y = lerp(b.y, b.y2, q) * S, a0 = b.t * 30, p: number[] = []; g.moveTo(b.x * S, b.y * S).lineTo(X, Y).stroke({ width: 2, color: 0xffffff, alpha: k * 0.5 }); for (let i = 0; i < 6; i++) { const r = i % 2 ? 3 : 13; p.push(X + Math.cos(a0 + i * 1.047) * r, Y + Math.sin(a0 + i * 1.047) * r); } g.poly(p).fill(0xf2f5fb); continue; }
      if (b.what === 'laser') { for (const [wd, col, a] of [[26, 0xff2a1c, 0.35], [13, 0xff5a3c, 0.8], [5, 0xffffff, 1]]) g.moveTo(b.x * S, b.y * S).lineTo(b.x2 * S, b.y2 * S).stroke({ width: wd * Math.sqrt(k), color: col, alpha: a * k, cap: 'round' }); g.circle(b.x2 * S, b.y2 * S, 16 * k).fill({ color: 0xffb070, alpha: k }); }
      else { const dx = b.x2 - b.x, dy = b.y2 - b.y, m = Math.hypot(dx, dy) || 1, n = Math.max(4, Math.round(m / 0.35)); for (const [wd, col, a] of [[9, 0x4aa8ff, 0.45], [3, 0xffffff, 1]]) { g.moveTo(b.x * S, b.y * S); for (let i = 1; i <= n; i++) { const j = i === n ? 0 : Math.sin(i * 12.9 + Math.floor(b.t * 9) * 7.7) * 0.24; g.lineTo((b.x + (dx * i) / n - (dy / m) * j) * S, (b.y + (dy * i) / n + (dx / m) * j) * S); } g.stroke({ width: wd, color: col, alpha: a * Math.min(1, k * 1.6), join: 'round' }); } }
    } this.beams = this.beams.filter((b) => b.t < 1);
    for (const v of this.waves) { v.t += dt * (v.what === 'ice' ? 1.6 : 2.8); const k = 1 - v.t; if (k <= 0) continue; const { R, half } = v, q = 1 - Math.pow(k, 3), col = v.what === 'ice' ? 0xbfe8ff : 0xffd34d; g.moveTo(v.x * S, v.y * S).arc(v.x * S, v.y * S, R * q * S, v.a - half, v.a + half).closePath().fill({ color: col, alpha: k * 0.4 }); for (let i = 0; i < 3; i++) { const r = R * q * (1 - i * 0.18) * S; g.moveTo(v.x * S + Math.cos(v.a - half) * r, v.y * S + Math.sin(v.a - half) * r).arc(v.x * S, v.y * S, r, v.a - half, v.a + half).stroke({ width: 9 - i * 2, color: i ? col : 0xffffff, alpha: k }); } }
    this.waves = this.waves.filter((v) => v.t < 1);
    for (const s of this.stars) { // a comic-book impact star, held through the freeze
      const n = 11, k = 1 - s.t, R = s.big * (1.05 + s.t * 0.6), p: number[] = [], p2: number[] = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.283 + s.x, q = i % 2 ? 0.42 : 1 - ((i * 7) % 5) * 0.09; p.push((s.x + Math.cos(a) * R * q) * S, (s.y + Math.sin(a) * R * q) * S); p2.push((s.x + Math.cos(a) * R * q * 0.6) * S, (s.y + Math.sin(a) * R * q * 0.6) * S); }
      g.poly(p).fill({ color: 0xffffff, alpha: k * 0.95 }).poly(p2).fill({ color: s.col ?? C.mint, alpha: k }); s.t += dt * 8; }
    this.stars = this.stars.filter((s) => s.t < 1);
  }

  /** What the power will do to a thing, said in words over it. */
  private drawMarks(l: Extra[]) {
    const g = this.aimG; l.forEach((q, i) => { g.circle(q.x * S, q.y * S, 0.85 * S).stroke({ width: 5, color: 0xffd34d }); const t = this.marks[i] ?? (this.marks[i] = new Text({ text: '', style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 19, fill: 0xffd34d, stroke: { color: 0x070b18, width: 5, join: 'round' } }, resolution: 3 })); if (!t.parent) { t.anchor.set(0.5, 1); this.ui.addChild(t); } const [x, y] = this.toScreen(q.x, q.y - 1); t.text = q.label; t.position.set(x, y); t.visible = true; });
  }
  private marks: Text[] = [];
  private drawCast(w: World, c: CastView & Marks) {
    const g = this.aimG, hx = w.hero.x, hy = w.hero.y - w.hero.h * 0.6, dash = (x: number, y: number, col: number) => { const dx = x - hx, dy = y - hy, L = Math.hypot(dx, dy) || 1; for (let d = 0.6; d < L - 0.3; d += 0.5) g.moveTo((hx + (dx / L) * d) * S, (hy + (dy / L) * d) * S).lineTo((hx + (dx / L) * (d + 0.2)) * S, (hy + (dy / L) * (d + 0.2)) * S); g.stroke({ width: 3, color: col, alpha: 0.8 }); };
    if (c.k === 'hook') {
      const l = c.l, col = !l.ok ? C.danger : 0xffc400, X = l.x2 * S, Y = l.y2 * S; dash(l.x2, l.y2, col); if (l.guard >= 0) { const e = w.guards[l.guard]; g.circle(e.x * S, (e.y - 0.9) * S, 1.05 * S).stroke({ width: 5, color: col }); } else if (l.ok) g.circle(X, Y, 11).stroke({ width: 4, color: col }).circle(X, Y, 4).fill(col); else g.moveTo(X - 11, Y - 11).lineTo(X + 11, Y + 11).moveTo(X + 11, Y - 11).lineTo(X - 11, Y + 11).stroke({ width: 4, color: col });
    } else if (c.k === 'smoke') { dash(c.p.x, c.p.y, 0xffc400); g.circle(c.p.x * S, c.p.y * S, c.p.r * S).fill({ color: 0xc8cfdf, alpha: 0.2 }).stroke({ width: 3, color: 0xffc400, alpha: 0.85 });
    } else if (c.k === 'blade') {
      this.drawShot(w, c.s); for (const i of c.ids) { const e = w.guards[i]; g.circle(e.x * S, (e.y - 0.9) * S, 1.05 * S).stroke({ width: 5, color: 0xffc400 }); if (i !== c.s.guard) dash(e.x, e.y - 1, 0xffc400); }
    } else if (c.k === 'mind') {
      const e = w.guards[c.id], col = 0xd29bff; dash(e ? e.x : c.x, e ? e.y - 1.6 : c.y, e ? col : 0x8d78dc); if (e) g.circle(e.x * S, (e.y - 0.9) * S, 1.05 * S).stroke({ width: 5, color: col }).circle(e.x * S, (e.y - 1.62) * S, 0.24 * S).fill({ color: col, alpha: 0.5 }); else g.circle(c.x * S, c.y * S, 7).stroke({ width: 3, color: 0x8d78dc }); for (const i of (e && c.also) || []) { const o = w.guards[i]; g.moveTo(e.x * S, (e.y - 1) * S).lineTo(o.x * S, (o.y - 1) * S).stroke({ width: 5, color: 0xff6f8a }).circle(o.x * S, (o.y - 0.9) * S, 1.05 * S).stroke({ width: 5, color: 0xff6f8a }); }
    } else if (c.k === 'laser') {
      const l = c.l; g.moveTo(l.x * S, l.y * S).lineTo(l.x2 * S, l.y2 * S).stroke({ width: 10, color: 0xff3b30, alpha: 0.25 }).moveTo(l.x * S, l.y * S).lineTo(l.x2 * S, l.y2 * S).stroke({ width: 3, color: 0xff6a55 }); g.circle(l.x2 * S, l.y2 * S, 7).fill(0xff6a55);
      for (const i of l.guards) { const e = w.guards[i], lie = down(e) || e.st === 'pinned'; g.circle(e.x * S, (e.y - (lie ? 0.25 : 0.9)) * S, (lie ? 0.7 : 1.05) * S).stroke({ width: 5, color: 0xff6a55 }); } for (const i of l.hostages) { const q = w.hostages[i], X = q.x * S, Y = (q.y - 0.8) * S; g.circle(X, Y, 0.95 * S).stroke({ width: 5, color: 0xffffff }).moveTo(X - 18, Y - 18).lineTo(X + 18, Y + 18).moveTo(X + 18, Y - 18).lineTo(X - 18, Y + 18).stroke({ width: 5, color: C.danger }); }
    } else if (c.k === 'ice' || c.k === 'blast') {
      const col = c.k === 'ice' ? 0xbfe8ff : 0xffd34d; g.moveTo(hx * S, hy * S).arc(hx * S, hy * S, c.R * S, c.a - Math.min(Math.PI, c.half), c.a + Math.min(Math.PI, c.half)).closePath().fill({ color: col, alpha: 0.16 }).stroke({ width: 3, color: col, alpha: 0.8 });
      for (const i of c.ids) { const e = w.guards[i]; g.circle(e.x * S, (e.y - 0.9) * S, 1.05 * S).stroke({ width: 5, color: col }); if (c.k === 'blast') { const A = c.half > 3 ? (e.x < hx ? Math.PI : 0) : c.a, X = (e.x + Math.cos(A) * 1.3) * S, Y = (e.y - 0.9 + Math.sin(A) * 1.3) * S, u = Math.cos(A), v = Math.sin(A); g.moveTo(X, Y).lineTo(X + u * 34, Y + v * 34).stroke({ width: 5, color: col }).poly([X + u * 48, Y + v * 48, X + u * 32 - v * 10, Y + v * 32 + u * 10, X + u * 32 + v * 10, Y + v * 32 - u * 10]).fill(col); } }
      if (c.jump) { const u = -Math.cos(c.a), v = -Math.sin(c.a); for (let i = 1; i < 4; i++) { const X = (hx + u * (0.6 + i * 0.45)) * S, Y = (hy + v * (0.6 + i * 0.45)) * S; g.moveTo(X - u * 10 - v * 14, Y - v * 10 + u * 14).lineTo(X, Y).lineTo(X - u * 10 + v * 14, Y - v * 10 - u * 14).stroke({ width: 5, color: C.mint, alpha: 1 - i * 0.2, join: 'round' }); } }
    } else if (c.k === 'breath') {
      const h = w.hero; g.moveTo(h.x * S, (h.y - 0.95) * S).lineTo(c.x * S, (c.y - 0.95) * S).stroke({ width: 5, color: 0xffc400, alpha: 0.8 }); dash(c.x, c.y - 0.95, 0xffc400); for (const i of c.ids) { const e = w.guards[i]; g.circle(e.x * S, (e.y - 1) * S, 0.75 * S).stroke({ width: 4, color: 0xffc400 }); }
    } else if (c.k === 'shadow') {
      const col = c.s.ok ? 0xb9a5ff : C.danger; dash(c.s.x, c.s.y - 0.8, col); if (c.s.ok) { drawFigure(g, c.s.x, c.s.y, w.hero.f, pose(), { near: 0xb9a5ff, far: 0x8d78dc, body: 0xb9a5ff, head: 0xb9a5ff, hero: true, bulk: 1 }, S); g.ellipse(c.s.x * S, c.s.y * S, 0.5 * S, 0.1 * S).stroke({ width: 4, color: col }); }
      else { const x = c.s.x * S, y = (c.s.y - 0.9) * S; g.moveTo(x - 14, y - 14).lineTo(x + 14, y + 14).moveTo(x + 14, y - 14).lineTo(x - 14, y + 14).stroke({ width: 5, color: col, cap: 'round' }); }
    } else if (c.k === 'voice') {
      dash(c.x, c.y, C.warn); g.circle(c.x * S, (c.y + 0) * S, voiceReach(w) * S).fill({ color: C.warn, alpha: 0.05 }).stroke({ width: 2.5, color: C.warn, alpha: 0.5 }); g.circle(c.x * S, c.y * S, 0.16 * S).fill(C.warn); for (let i = 1; i < 4; i++) g.moveTo((c.x + Math.cos(-0.7) * i * 0.2) * S, (c.y + Math.sin(-0.7) * i * 0.2) * S).arc(c.x * S, c.y * S, i * 0.2 * S, -0.7, 0.7); g.stroke({ width: 3, color: C.warn });
      for (const i of c.ids) { const e = w.guards[i]; g.circle(e.x * S, (e.y - 0.9) * S, 1.15 * S).stroke({ width: 5, color: C.warn }); }
    } else {
      for (const q of c.all) { const on = c.on && c.on.kind === q.kind && c.on.id === q.id; g.circle(q.x * S, q.y * S, (on ? 0.42 : 0.24) * S).stroke({ width: on ? 5 : 3, color: on ? 0xffffff : q.kind === 'item' || q.kind === 'rope' ? 0xffd34d : 0x7fd4ff, alpha: on ? 1 : 0.75 }); } if (c.on) dash(c.on.x, c.on.y, 0xffffff);
    }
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
    const g = this.aimG.clear(), a = o.aim; if (!a) return; const col = a.end === 'dead' || a.fatal ? C.danger : C.mint;
    let acc = 0; const n = a.pts.length;
    for (let i = 1; i < n; i++) { const [x0, y0] = a.pts[i - 1], [x1, y1] = a.pts[i]; acc += Math.hypot(x1 - x0, y1 - y0); if (acc > 0.34) { acc = 0; const k = 1 - (i / n) * 0.45; g.circle(x1 * S, y1 * S, 0.075 * S * k + 1).fill({ color: 0x061512, alpha: 0.55 }).circle(x1 * S, y1 * S, 0.06 * S * k + 0.6).fill(col); } }
    for (const r of a.noises) if (r.r > 1) { g.circle(r.x * S, r.y * S, r.r * S).fill({ color: C.warn, alpha: 0.045 }).stroke({ width: 2.5, color: C.warn, alpha: 0.55 }); }
    if (a.end === 'pin' && a.guard >= 0) { const X = a.x * S, Y = (a.y - 0.75) * S, R = 0.95 * S, q = Math.sin(performance.now() / 90) * 3; for (let i = 0; i < 4; i++) { const t = i * 1.571 + 0.785; g.moveTo(X + Math.cos(t - 0.45) * (R + q), Y + Math.sin(t - 0.45) * (R + q)).arc(X, Y, R + q, t - 0.45, t + 0.45).stroke({ width: 5, color: C.mint }); } }
    else if (a.end === 'cling' || a.end === 'mantle') g.circle(a.x * S, (a.y - 0.7) * S, 0.24 * S).stroke({ width: 4, color: col });
    else if (a.end === 'land') g.ellipse(a.x * S, a.y * S, 0.42 * S, 0.09 * S).stroke({ width: 4, color: col });
    if (a.on) { const q = w.lv.out!.road!.cars[a.on.n], X = a.on.x; if (q.goes.length && Math.abs(X - rearOf(q, w.place!.t)) > 0.12) for (const [, x0, x1, y0, y1] of q.parts) g.roundRect((X + x0) * S, y0 * S, (x1 - x0) * S, (y1 - y0) * S, 6).fill({ color: C.mint, alpha: 0.07 }).stroke({ width: 2, color: C.mint, alpha: 0.55 }); }
  }

  private label(i: number): Text { while (this.texts.length <= i) { const t = new Text({ text: '', style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 15, fill: 0xffffff, stroke: { color: 0x070b18, width: 4, join: 'round' } }, resolution: 3 }); t.anchor.set(0.5, 0); this.texts.push(t); this.ui.addChild(t); } return this.texts[i]; }
  private tag(i: number): Text { while (this.tags.length <= i) { const t = new Text({ text: '', style: { fontFamily: 'Barlow Condensed', fontWeight: '700', fontSize: 17, fill: 0xffffff, stroke: { color: 0x070b18, width: 3, join: 'round' } }, resolution: 3 }); t.anchor.set(0.5); this.tags.push(t); this.ui.addChild(t); } return this.tags[i]; }
  /** Everything at once, frozen: who is where, and the ground each of them covers. */
  private drawPlan(w: World) {
    const g = this.planG.clear(); if (this.killer?.far && this.killer.t > 0.45) { const q = this.killer, h = w.hero, L = Math.hypot(h.x - q.x, h.y - 0.6 - q.y) || 1, k = clamp((q.t - 0.45) / 0.9, 0, 1), dx = (h.x - q.x) / L, dy = (h.y - 0.6 - q.y) / L, e = w.guards[q.g]; for (let a = L * (1 - k); a < L - 0.4; a += 0.7) g.moveTo((q.x + dx * (L - a)) * S, (q.y + dy * (L - a)) * S).lineTo((q.x + dx * (L - a + -0.35)) * S, (q.y + dy * (L - a - 0.35)) * S); g.stroke({ width: 5, color: C.danger, alpha: 0.8 }); if (k > 0.8 && e) g.circle(e.x * S, (e.y - 0.95) * S, (1.15 + (1 - Math.min(1, q.t - 1.2)) * 0.5) * S).stroke({ width: 6, color: C.danger }); }
    if (!this.plan) return; let i = 10; const put: [number, number, number][] = [];
    for (const e of w.guards) {
      if (down(e) || e.st === 'away') continue; const still = e.st === 'calm' && !e.cop;
      if (still) { for (let x = Math.min(e.a, e.b); x < Math.max(e.a, e.b) - 0.1; x += 0.6) g.rect(x * S, (e.homeY - 0.16) * S, 0.35 * S, 0.1 * S).fill({ color: C.warn, alpha: 0.9 }); for (const x of [e.a, e.b]) g.circle(x * S, (e.homeY - 0.11) * S, 0.14 * S).fill(C.warn); }
      const t = this.tag(i++), [sx, sy] = this.toScreen(e.x, e.y - 2.3); t.visible = true; t.alpha = 1; if (e.cop && w.guards.some((o) => o.cop && o.id < e.id && upright(o) && Math.abs(o.x - e.x) < 4 && Math.abs(o.y - e.y) < 1)) { t.visible = false; continue; } t.text = law(w) ? 'Officer' : e.boss && w.lv.goal!.v === 'twins' ? 'Proctor' : e.boss || e.fake ? w.lv.goal!.what.replace(/^the/, 'The') : e.cop ? 'Police' : e.bare ? 'Unarmed' : KINDS[e.kind]; if (e.boss || e.fake) g.circle(e.x * S, (e.y - 0.9) * S, 1.15 * S).stroke({ width: 6, color: 0xffd34d }); let ty = sy; for (let n = 0; n < 4; n++) { const hit = put.find(([a, b, c]) => Math.abs(b - ty) < 15 && Math.abs(a - sx) < (c + t.width) / 2 + 3); if (!hit) break; ty = hit[1] - 16; } put.push([sx, ty, t.width]); t.position.set(sx, ty);
    }
    for (const q of w.hostages) if (q.st === 'held') { g.circle(q.x * S, (q.y - 0.55) * S, 0.8 * S).fill({ color: C.mint, alpha: 0.18 }).stroke({ width: 5, color: C.mint }); }
    w.lv.items?.forEach((q, k) => { if (!w.items[k]) g.circle(q.x * S, (q.y - 0.8) * S, 1 * S).fill({ color: 0xffd34d, alpha: 0.2 }).stroke({ width: 6, color: 0xffd34d }); });
    g.circle(w.hero.x * S, (w.hero.y - 0.8) * S, 1.1 * S).stroke({ width: 6, color: 0xffffff });
  }
  private drawUi(w: World, al: number, dt: number, prompts: Prompt[]) {
    const g = this.uiG.clear(); for (const t of this.tags) t.visible = false; this.cones.visible = !this.cine && !this.act && !this.bare; if (this.cine || this.act) { for (const [, s] of this.says) s.txt.destroy(); this.says.clear(); for (const t of this.texts) t.visible = false; return; }
    w.lv.exits.forEach((q) => { if (this.title || w.place?.left || w.gone || prompts.some((p) => p.key === 'exit:' + w.lv.exits.indexOf(q))) return; const [x, y] = this.toScreen(q.x, q.y - 0.1), k = w.cleared || w.done ? 1 : 0.45, hop = w.done && !w.over ? Math.abs(Math.sin(this.time * 4)) * 9 : 0; if (hop || w.done) g.poly([x - 13, y - 62 - hop, x + 13, y - 62 - hop, x, y - 44 - hop]).fill(C.mint); g.poly([x - 26, y - 34, x + 14, y - 34, x + 26, y - 23, x + 14, y - 12, x - 26, y - 12]).fill({ color: 0x0f6a5d, alpha: k }); const t = this.tag(4 + w.lv.exits.indexOf(q)); t.visible = true; t.alpha = Math.min(1, k + 0.2); t.text = 'OUT'; t.position.set(x - 2, y - 23); });
    if (w.hero.kit.includes('raise') && w.hero.ammo.raise && !w.over && !this.title && !this.plan && w.hero.st !== 'dead') for (const e of raisable(w)) { const [x, y0] = this.toScreen(e.x, e.y - 0.55), y = y0 + Math.sin(this.time * 4) * 3; for (const q of [0, 10]) g.poly([x - 11, y - q, x, y - 10 - q, x + 11, y - q, x + 11, y + 5 - q, x, y - 5 - q, x - 11, y + 5 - q]).fill({ color: 0xd29bff, alpha: q ? 0.6 : 1 }).stroke({ width: 1.5, color: 0x070b18 }); } // he'd get up
    if (w.done && !w.over && !this.title && !this.plan && w.lv.goal && w.lv.goal.k !== 'clear') { const q = w.lv.exits.slice().sort((a, b) => Math.abs(a.x - w.hero.x) - Math.abs(b.x - w.hero.x))[0]; if (q) { const [x, y] = this.toScreen(q.x, q.y - 1); if (x < 20 || x > this.w - 20 || y > this.h - 10) { const X = clamp(x, 34, this.w - 34), Y = clamp(y, 90, this.h - 110), a = Math.atan2(y - Y, x - X), c = Math.cos(a), s = Math.sin(a), o = Math.sin(this.time * 6) * 4, P = (u: number, v: number) => [X + (u + o) * c - v * s, Y + (u + o) * s + v * c]; g.circle(X, Y, 25).fill({ color: 0x070b18, alpha: 0.75 }).poly([...P(15, 0), ...P(-8, -12), ...P(-3, 0), ...P(-8, 12)]).fill(C.mint); } } }
    for (const e of w.guards) {
      if ((e.boss || (e.fake && e.st !== 'away')) && !down(e) && !this.plan && !this.title) { const [x, y] = this.toScreen(lerp(e.px, e.x, al), lerp(e.py, e.y, al) - 2.05), up = e.st === 'calm' ? 0 : 24; g.poly([x - 10, y - 8 - up, x - 11, y - 21 - up, x - 5, y - 15 - up, x, y - 23 - up, x + 5, y - 15 - up, x + 11, y - 21 - up, x + 10, y - 8 - up]).fill(0xffd34d).stroke({ width: 2, color: 0x070b18 }); }
      if (e.mind > 0 || e.st === 'away') continue;
      if (down(e) || e.st === 'pinned' || e.st === 'held') continue; const [x, y] = this.toScreen(lerp(e.px, e.x, al), lerp(e.py, e.y, al) - 2.05);
      if (e.cop) { const m = mood(w), col = m > 0 ? C.mint : m === 0 ? 0xffc46b : C.danger, Y = y - 12 - (e.st === 'fight' && m < 0 ? Math.abs(Math.sin(this.time * 8)) * 4 : 0); if (this.title || this.plan || e.met === 9) continue; g.poly([x - 8, Y - 9, x, Y - 12, x + 8, Y - 9, x + 7, Y + 2, x, Y + 9, x - 7, Y + 2]).fill(col).stroke({ width: 2, color: 0x070b18 }); if (e.aware > 0.03 && e.aware < 1 && m < 0) g.moveTo(x, Y - 15).arc(x, Y, 15, -1.571, -1.571 + e.aware * 6.283).stroke({ width: 3, color: col }); continue; }
      if (e.st === 'yield') { const k = 1 - clamp(e.quietT / T.nerve, 0, 1); if (k < 1) g.circle(x, y - 14, 13).fill({ color: 0x070b18, alpha: 0.85 }).moveTo(x, y - 24).arc(x, y - 14, 10, -1.571, -1.571 + k * 6.283).stroke({ width: 4, color: C.warn }); continue; }
      if (e.st === 'threat') { const k = clamp(e.t / threatTime(w, T.threat), 0, 1), R = 17 + (k < 0.4 ? Math.sin(performance.now() / 70) * 2 : 0); g.circle(x, y - 14, R + 3).fill({ color: 0x070b18, alpha: 0.85 }).moveTo(x, y - 14 - R).arc(x, y - 14, R, -1.571, -1.571 + k * 6.283).stroke({ width: 5, color: C.danger }); const t = this.tag(0); t.visible = true; t.text = String(Math.ceil(e.t)); t.position.set(x, y - 14); continue; }
      if (e.kind === 'look' && e.st === 'fight' && !e.radioed) { const k = clamp(e.aimT / T.radio, 0, 1); g.roundRect(x - 22, y - 16, 44, 9, 4).fill({ color: 0x070b18, alpha: 0.85 }).roundRect(x - 20, y - 14, 40 * k, 5, 2).fill(C.danger); for (let i = 1; i < 4; i++) g.moveTo(x + Math.cos(-0.9) * i * 5 + 14, y - 22 + Math.sin(-0.9) * i * 5).arc(x + 14, y - 22, i * 5, -0.9, 0.3).stroke({ width: 2, color: C.danger, alpha: k * 3 > i - 1 ? 1 : 0.3 }); continue; }
      if (e.st === 'fight') { g.poly([x - 5, y - 22, x + 5, y - 22, x + 2.5, y - 7, x - 2.5, y - 7]).fill(C.danger).circle(x, y - 1, 3).fill(C.danger); }
      else if (e.aware > 0.03) { g.circle(x, y - 10, 10).fill({ color: 0x070b18, alpha: 0.75 }); const a = clamp(e.aware, 0, 1); g.moveTo(x, y - 10).arc(x, y - 10, 9, -1.571, -1.571 + a * 6.283).lineTo(x, y - 10).fill(a > 0.6 ? C.danger : C.warn); }
    }
    const said: [number, number, number][] = [];
    for (const [id, s] of this.says) {
      s.txt.scale.set(1); s.t += dt; const e = w.guards[id]; if (s.t > 1.7 || (down(e) && s.t > 0.2)) { s.txt.destroy(); this.says.delete(id); continue; }
      const [x0, y0] = this.toScreen(lerp(e.px, e.x, al), lerp(e.py, e.y, al) - 2.05), W = s.txt.width / 2 + 9, x = clamp(x0, W + 4, this.w - W - 4), k = Math.min(1, s.t * 12); let y = Math.max(20, y0 - 44); const low = x + W > this.w - 212 ? 100 : x - W < 235 ? 84 : Math.abs(x - this.w / 2) < 125 + W ? 66 : 0; if (y < low) y = low; // clear of the hearts and the map
      for (let n = 0; n < 4; n++) { const hit = said.find(([a, b, c]) => Math.abs(b - y) < 28 && Math.abs(a - x) < c + W + 3); if (!hit || hit[1] - 29 < 16) break; y = hit[1] - 29; } said.push([x, y, W]); s.txt.position.set(x, y); s.txt.scale.set(k);
      g.roundRect(x - W * k, y - 13 * k, W * 2 * k, 26 * k, 7).fill(C.paper).poly(y0 > y ? [x0 - 6, y + 12 * k, x0 + 6, y + 12 * k, x0, y + 21 * k] : [x0 - 6, y - 12 * k, x0 + 6, y - 12 * k, x0, y - 21 * k]).fill(C.paper);
    }
    this.dread = Math.max(0, w.hero.dread > 0 ? Math.max(this.dread, 0.5) : this.dread - dt * 3);
    if (this.dread > 0 && w.hero.st !== 'dead') { const h = w.hero, k = Math.min(1, this.dread * 2), [x, y] = this.toScreen(lerp(h.px, h.x, al), lerp(h.py, h.y, al) - h.h * 0.93); g.rect(0, 0, this.w, this.h).fill({ color: 0x3a0f5a, alpha: 0.2 * k }); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.08 + (i / 6) * 0.84), c = Math.cos(a), s = Math.sin(a), p: [number, number][] = [0, 1, 2, 3, 4].map((n) => { const d = 19 + n * 6 + Math.sin(this.time * 14 + i) * 2, o = (n % 2 ? 1 : -1) * 4; return [x + c * d - s * o, y + s * d + c * o]; }); for (const [W, C2] of [[7, 0x070b18], [3.5, 0xffd34d]]) { g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke({ width: W, color: C2, alpha: k, join: 'round', cap: 'round' }); } } }
    if (w.hero.st === 'bound' && w.hero.tie > 0.02) { const [x, y] = this.toScreen(w.hero.x, w.hero.y - 0.7); g.circle(x, y, 46).stroke({ width: 9, color: 0x070b18, alpha: 0.7 }).moveTo(x, y - 46).arc(x, y, 46, -1.571, -1.571 + w.hero.tie * 6.283).stroke({ width: 6, color: C.mint }); }
    if (w.cops && w.cops.cuff > 0.02 && !this.title) { const [x, y] = this.toScreen(lerp(w.hero.px, w.hero.x, al), lerp(w.hero.py, w.hero.y, al) - 0.9); g.circle(x, y, 40).stroke({ width: 9, color: 0x070b18, alpha: 0.7 }).moveTo(x, y - 40).arc(x, y, 40, -1.571, -1.571 + w.cops.cuff * 6.283).stroke({ width: 6, color: 0x6fb0ff }); }
    for (const t of this.texts) t.visible = false;
    const named: [number, number, number][] = [];
    prompts.forEach((p, i) => {
      const [x, y] = this.toScreen(p.x, p.y), t = this.label(i), r = p.hot ? 17 : 13; g.circle(x, y, r + 2).fill({ color: 0x070b18, alpha: 0.7 }).circle(x, y, r).stroke({ width: 3, color: p.label === 'Kill' ? C.danger : C.mint });
      if (p.key === 'up' || p.key === 'down') { const s = p.key === 'up' ? -1 : 1; g.poly([x - 7, y - 4 * s, x + 7, y - 4 * s, x, y + 6 * s]).fill(C.mint); } else g.circle(x, y, p.hot ? 7 : 4.5).fill(p.label === 'Kill' ? C.danger : C.mint);
      t.visible = true; t.text = p.label; let ty = y + r + 2; for (let n = 0; n < 3; n++) { const hit = named.find(([a, b, c]) => Math.abs(b - ty) < 15 && Math.abs(a - x) < (c + t.width) / 2 + 2); if (!hit) break; ty = hit[1] + 16; } named.push([x, ty, t.width]); t.position.set(x, ty);
    });
  }
  resize(w: number, h: number) { this.w = w; this.h = h; this.app.renderer.resize(w, h); this.cam.z = 0; }
}
