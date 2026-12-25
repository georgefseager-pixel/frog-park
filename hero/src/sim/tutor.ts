import { Builder, H, WALL, type GuardDef, type Kind, type Level } from './level';
import { clear, down, DT, fx, hurt, upright, type Guard, type World } from './sim';
import type { PowerId } from './powers';
/** The tutorial: one night with Captain Splendid, who has never lost. Each stage is a small place and a few things to do in it. */

/** He doesn’t get tired. */
export const tireless = (w: World) => { if (w.hero.kit.length === 1 && w.hero.kit[0] === 'fly') w.hero.fuel = 1; };
/** What to say on the hint line. Touch, then controller, then keyboard; one string if they're all the same. */
export type Tip = string | [string, string, string];
export interface Step { /** What he's telling himself. */ say?: string; tip: Tip | ((w: World) => Tip); done: (w: World) => boolean }
export interface Stage { id: string; card: string; kit: PowerId[]; level: () => Level; steps: Step[]; /** Pleased with himself. */ out: string }

const g = (kind: Kind, x: number, y: number, f: number, a = x, b = x, wait = 99): GuardDef => ({ kind, x, y, f, a, b, wait }), F1 = -H, F2 = -2 * H, F3 = -3 * H;
const base = (b: Builder, id: string, name: string, o: Partial<Level> & Pick<Level, 'start' | 'bounds' | 'building' | 'spans' | 'guards'>): Level => ({ ...b, id, name, place: name, brief: '', call: '', deep: 0, training: true, sealed: true, stairs: [], pipes: [], hostages: [], safe: { x: o.start.x, y: o.start.y }, exits: [], props: [], ...o });
const p = (k: string, x: number, y: number) => ({ k, x, y });

/** Two roofs, a gap you can't fall down, and a window with a man behind it. */
function roofs(): Level {
  const b = new Builder(); b.box('ground', -50, 0, 60, 12); b.box('out', -24, F2, -4, 0); b.box('out', -4, -3.3, -1, 0); b.box('out', -1, -4.4, 6.5, 0);
  b.slab(10, 24, F1); b.slab(10, 24, F2); b.door(10, 0); b.wall(24 - WALL, 0); b.window(10, F1); b.wall(24 - WALL, F1);
  b.room('Shop', 0, 10 + WALL, 24 - WALL, 11, false, 'store'); b.room('Flat', F1, 10 + WALL, 24 - WALL, 11, true, 'pent');
  return base(b, 'tut-roofs', 'Eden Street', { start: { x: -13, y: F2 }, bounds: { x0: -23, y0: -24, x1: 28, y1: 3 }, building: { x0: 10, y0: F2, x1: 24, y1: 0 }, stairs: [{ x0: 19, y0: 0, x1: 21.6, y1: F1 }], spans: [{ y: 0, x0: 7, x1: 23.4 }, { y: F1, x0: 10.6, x1: 23.4 }], guards: [g('gun', 15.5, F1, 1)], props: [p('sofa', 18, F1), p('plant', 22.6, F1), p('crates', 14, 0)] });
}
/** One who isn't looking, and one who is. */
function quiet(): Level {
  const b = new Builder(), W = 21; b.box('ground', -40, 0, 60, 12); b.slab(0, W, F1); b.door(0, 0); b.door(10, 0); b.wall(W - WALL, 0);
  b.room('Hall', 0, WALL, 10, 1.1, false, 'store'); b.room('Lounge', 0, 10.3, W - WALL, 11.2, true, 'office');
  return base(b, 'tut-quiet', 'The Vaults', { start: { x: 1.6, y: 0 }, bounds: { x0: -8, y0: -14, x1: 28, y1: 3 }, building: { x0: 0, y0: F1, x1: W, y1: 0 }, spans: [{ y: 0, x0: 0.6, x1: W - 0.6 }], guards: [g('gun', 7.4, 0, 1), g('gun', 17.5, 0, 1)], props: [p('crates', 4, 0), p('desk', 19, 0), p('shelf', 14.4, 0)] });
}
/** Up the stairs, one man with his back to them, one person having a bad evening. */
function held(): Level {
  const b = new Builder(), W = 18; b.box('ground', -40, 0, 60, 12); b.slab(0, W, F1); b.slab(0, W, F2); b.door(0, 0); b.wall(W - WALL, 0); b.window(0, F1); b.wall(W - WALL, F1);
  b.room('Lobby', 0, WALL, W - WALL, 1.1, true, 'lobby'); b.room('Office', F1, WALL, W - WALL, 1.1, true, 'office');
  return base(b, 'tut-held', 'Harbour House', { start: { x: 1.6, y: 0 }, bounds: { x0: -8, y0: -17, x1: 26, y1: 3 }, building: { x0: 0, y0: F2, x1: W, y1: 0 }, stairs: [{ x0: 4.4, y0: 0, x1: 7, y1: F1 }], spans: [{ y: 0, x0: 0.6, x1: W - 0.6 }, { y: F1, x0: 0.6, x1: W - 0.6 }], guards: [g('taker', 12.6, F1, 1)], hostages: [{ x: 14.6, y: F1 }], safe: { x: 1.4, y: 0 }, props: [p('plant', 9, 0), p('sofa', 13, 0), p('desk', 16.4, F1), p('shelf', 3, F1)] });
}
/** Too tall to leap. */
function tower(): Level {
  const b = new Builder(); b.box('ground', -40, 0, 60, 12); b.box('out', 2, F3, 18, 0);
  return base(b, 'tut-tower', 'Pike Tower', { start: { x: -5, y: 0 }, bounds: { x0: -14, y0: -26, x1: 26, y1: 3 }, building: { x0: 2, y0: F3, x1: 18, y1: 0 }, spans: [{ y: F3, x0: 2.4, x1: 17.6 }], guards: [g('gun', 11, F3, 1)] });
}
const hallOf = (id: string, name: string, style: string, guards: GuardDef[], props: Level['props']): Level => {
  const b = new Builder(), W = 24; b.box('ground', -40, 0, 60, 12); b.slab(0, W, F1); b.wall(0, 0); b.wall(W - WALL, 0); b.room('Hall', 0, WALL, W - WALL, 1.1, true, style);
  return base(b, id, name, { start: { x: 2.4, y: 0 }, bounds: { x0: -8, y0: -14, x1: 32, y1: 3 }, building: { x0: 0, y0: F1, x1: W, y1: 0 }, spans: [{ y: 0, x0: 0.6, x1: W - 0.6 }], guards, props });
};
/** Somewhere to die. Two buildings, balconies over the alley, and doors on both sides that were shut a minute ago. */
export const ENDS = { l: -10.5, r: 10.5 };
export function alley(): Level {
  const b = new Builder(), { l, r } = ENDS; b.box('ground', -50, 0, 50, 12);
  for (const s of [-1, 1]) { const x0 = s < 0 ? l - 8 : r, x1 = x0 + 8; b.slab(x0, x1, F1); b.slab(x0, x1, F2); b.box('out', x0, F2 - 7, x1, F2); if (s < 0) { b.door(x1 - WALL, 0); b.door(x1 - WALL, F1); b.wall(x0, 0); b.wall(x0, F1); b.balcony(x1, x1 + 2.6, F1); } else { b.door(x0, 0); b.door(x0, F1); b.wall(x1 - WALL, 0); b.wall(x1 - WALL, F1); b.balcony(x0 - 2.6, x0, F1); } b.room('Back room', 0, x0 + WALL, x1 - WALL, x0 + 1, false, 'store'); b.room('Upstairs', F1, x0 + WALL, x1 - WALL, x0 + 1, false, 'store'); }
  const men: GuardDef[] = [g('shot', l - 1, 0, 1), g('gun', l - 2.2, 0, 1), g('thug', l - 3.4, 0, 1), g('gun', l - 1, F1, 1), g('gun', l - 2.2, F1, 1), g('shot', r + 1, 0, -1), g('gun', r + 2.2, 0, -1), g('thug', r + 3.4, 0, -1), g('gun', r + 1, F1, -1), g('gun', r + 2.2, F1, -1), g('gun', r + 4.6, 0, -1)];
  return base(b, 'tut-alley', 'Tallow Alley', { training: false, start: { x: -7.4, y: 0 }, bounds: { x0: -17, y0: -22, x1: 17, y1: 3 }, building: { x0: l, y0: F2, x1: r, y1: 0 }, spans: [{ y: 0, x0: l - 7, x1: r + 7 }, { y: F1, x0: l - 7, x1: l + 2.3 }, { y: F1, x0: r - 2.3, x1: r + 7 }], guards: men, hostages: [{ x: 1.4, y: 0 }], safe: { x: 40, y: 0 }, goal: { k: 'lord', what: 'the Landlord', boss: men.length - 1, v: 'lord' }, items: [], props: [p('crates', -4.4, 0), p('crates', 5.6, 0)] });
}
/** Where each of them ends up standing, once they've all come out. */
export const marks = (): { id: number; x: number }[] => { const { l, r } = ENDS; return [{ id: 0, x: l + 4.2 }, { id: 1, x: l + 3 }, { id: 2, x: l + 1.7 }, { id: 3, x: l + 2.1 }, { id: 4, x: l + 1 }, { id: 5, x: r - 4.2 }, { id: 6, x: r - 3 }, { id: 7, x: r - 1.7 }, { id: 8, x: r - 2.1 }, { id: 9, x: r - 1 }, { id: 10, x: r - 0.4 }]; };
/** Everyone's here, and everyone's looking at you. You get a moment. */
export function spring(w: World) {
  for (const m of marks()) { const e = w.guards[m.id]; Object.assign(e, { x: m.x, px: m.x, vx: 0, moving: false, st: 'fight', t: 0, seen: true, wary: 1, lx: w.hero.x, ly: w.hero.y, f: Math.sign(w.hero.x - m.x) || 1, a: m.x, b: m.x, cd: 0.9 + (m.id % 4) * 0.35, aimT: 0 } satisfies Partial<Guard>); }
  w.lv = { ...w.lv, bright: true }; w.doors.forEach((d) => { d.open = true; }); w.hero.kit = []; w.hero.tool = null; w.hero.wounds = 0; for (const q of w.hostages) q.st = 'safe';
}
/** He's had powers his whole life and none now. However well you do, it ends here: `t` is seconds since they came out. */
export function doom(w: World, t: number) {
  const h = w.hero; if (w.over || t < 7) return; const l = w.guards.filter((e) => upright(e) && e.st !== 'away').sort((a, b) => +b.boss - +a.boss || Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)), sees = (e: Guard) => clear(w, e.x, e.y - 1.4, h.x, h.y - 0.9), e = l.find(sees) ?? (t > 10 ? l[0] : undefined);
  if (!e && t < 12) return; if (e) { const dx = h.x - e.x, dy = h.y - 0.9 - (e.y - 1.4), m = Math.hypot(dx, dy) || 1; e.f = Math.sign(dx) || e.f; w.ev.push({ k: 'shot', x: e.x + (dx / m) * 0.6, y: e.y - 1.4 + (dy / m) * 0.6, x2: h.x, y2: h.y - 0.9, g: e.id, hit: true }); }
  h.inv = h.phase = h.field = h.skin = h.suit = 0; h.wounds = Math.max(1, h.wounds); hurt(w, e ? Math.sign(h.x - e.x) || 1 : 1, 2); if (!w.over) fx(w, 'blood', h.x, h.y - 1, 1);
}

/** Three floors up, one window, the lamp still on. */
export const HOME = { chair: 4.2, table: 5.5, sill: 10.4, pane: 12 };
export function flat(): Level {
  const b = new Builder(), W = HOME.pane + WALL - 0.1; b.box('ground', -50, 0, 70, 12);
  for (const y of [F1, F2, F3]) b.slab(0, W, y); for (const y of [0, F1]) { b.wall(0, y); b.window(W - WALL, y); } b.wall(0, F2); b.window(W - WALL, F2);
  b.room('Below', 0, WALL, W - WALL, 1, false, 'store'); b.room('Downstairs', F1, WALL, W - WALL, 1, false, 'bed'); b.room('Home', F2, WALL, W - WALL, 1, true, 'bed');
  return base(b, 'tut-home', '3B', { start: { x: HOME.chair, y: F2 }, bounds: { x0: -12, y0: -26, x1: 40, y1: 3 }, building: { x0: 0, y0: F3, x1: W, y1: 0 }, spans: [{ y: F2, x0: 0.6, x1: W - 0.6 }], guards: [], props: [p('sofa', 2.4, F2), p('desk', HOME.table + 0.5, F2), p('plant', 0.9, F2), p('shelf', 8.2, F2)] });
}
/** Out of the window. */
export const JUMP: [number, number] = [11, -4.6];

const gone = (w: World, i: number) => down(w.guards[i]), all = (w: World) => w.guards.every(down), tap = (n: string, k = '1'): Tip => [`Tap <b>${n}</b>, bottom right`, `<b>Left trigger</b> for ${n}`, `<b>${k}</b> for ${n}`];
const HIT: Tip = ['<b>Tap</b> to knock him out', '<b>X</b> to knock him out', '<b>Click</b> to knock him out'], GRAB: Tip = ['Creep up and tap <b>Take down</b>', 'Creep up and press <b>X</b>', 'Creep up and press <b>E</b>'];
export const STAGES: Stage[] = [
  { id: 'roofs', card: 'Captain Splendid, on patrol. The city sleeps soundly. You\u2019re welcome, city.', kit: [], level: roofs, out: 'Glass everywhere. That\u2019s how they know it was me.', steps: [
    { say: 'What a night. What a chin.', tip: ['<b>Left thumb</b> to move', '<b>Left stick</b> to move', '<b>A and D</b> to move'], done: (w) => Math.abs(w.hero.x - w.lv.start.x) > 2.5 },
    { say: 'A gap between buildings. I pity it.', tip: ['<b>Drag on the right</b>, then let go, to leap', '<b>Right stick</b> to aim, <b>right trigger</b> to leap', '<b>Hold the mouse</b>, then let go, to leap'], done: (w) => w.hero.x > -0.8 },
    { say: 'One crook, one window. He\u2019ll tell his grandchildren.', tip: (w) => (w.hero.st === 'pin' ? HIT : '<b>Leap into him</b>. Windows won\u2019t stop you'), done: all }] },
  { id: 'quiet', card: 'Some jobs call for subtlety. I\u2019m the best there is at subtlety. Ask anyone.', kit: [], level: quiet, out: 'Not a sound. I\u2019d applaud, but you see the problem.', steps: [
    { say: 'His back is turned. He\u2019ll be so sorry he missed me.', tip: GRAB, done: (w) => gone(w, 0) },
    { say: 'They fear the dark. I am the dark. Also the light. I do both.', tip: ['Through the door. Tap the <b>light switch</b>', 'Through the door. <b>X</b> at the <b>light switch</b>', 'Through the door. <b>E</b> at the <b>light switch</b>'], done: (w) => !w.lights[1] || gone(w, 1) },
    { tip: (w) => (w.hero.st === 'pin' ? HIT : w.guards[1].st === 'fight' ? '<b>Leap into him</b>' : 'They can\u2019t see in the dark. <b>Take him down</b>'), done: all }] },
  { id: 'held', card: 'A hostage! They must be thrilled it\u2019s me.', kit: [], level: held, out: 'No autographs. Oh, go on, then.', steps: [
    { say: 'Fear not, citizen! I\u2019ll say it again when I\u2019m closer.', tip: ['Tap <b>Up</b> to take the stairs', '<b>Stick up</b> to take the stairs', '<b>W</b> to take the stairs'], done: (w) => w.hero.y < F1 + 0.3 || all(w) },
    { say: 'He has a hostage. I have cheekbones.', tip: (w) => (w.hero.st === 'pin' ? HIT : w.guards[0].st === 'threat' ? 'He\u2019ll shoot! <b>Take him down</b>, or <b>get out of sight</b>' : 'If he sees you, he\u2019ll shoot the hostage. <b>Creep up</b>'), done: all },
    { tip: ['Tap <b>Untie</b>', '<b>X</b> to untie them', '<b>E</b> to untie them'], done: (w) => w.hostages.every((q) => q.st !== 'held') }] },
  { id: 'tower', card: 'And then, of course, there are the powers.', kit: ['fly'], level: tower, out: 'I could have walked. I choose not to.', steps: [
    { say: 'Stairs are for other people.', tip: tap('Flight'), done: (w) => w.hero.st === 'fly' },
    { tip: (w) => (w.hero.st === 'fly' ? ['<b>Left thumb</b> to fly. Up to the roof', '<b>Left stick</b> to fly. Up to the roof', '<b>W A S D</b> to fly. Up to the roof'] : tap('Flight')), done: (w) => (w.hero.y < F3 + 0.2 && w.hero.x > 2) || all(w) },
    { say: 'He\u2019s guarding the roof. From whom? Me? Good luck to him.', tip: (w) => (w.hero.st === 'pin' ? HIT : '<b>Take him down</b>'), done: all }] },
  { id: 'might', card: 'Did I mention I\u2019m strong? I\u2019m extraordinarily strong.', kit: ['force'], level: () => hallOf('tut-might', 'The Gym', 'bay', [g('thug', 9, 0, 1), g('gun', 17, 0, 1)], [p('crates', 13, 0), p('shelf', 21.5, 0)]), out: 'I barely touched them. That\u2019s the tragedy.', steps: [
    { say: 'I\u2019ll use one finger. No, two. I\u2019m feeling generous.', tip: tap('Super strength'), done: (w) => w.hero.tool === 'force' || gone(w, 0) },
    { tip: ['Walk up and tap <b>Strike</b>', 'Walk up and press <b>X</b>', 'Walk up and press <b>E</b>'], done: (w) => gone(w, 0) || gone(w, 1) },
    { say: 'Now, this one flies.', tip: (w) => (w.hero.st === 'pin' ? (w.hero.tool === 'force' ? ['<b>Drag on the right</b> to throw him', '<b>Right stick</b>, <b>right trigger</b> to throw him', '<b>Hold the mouse</b> to throw him'] : tap('Super strength')) : '<b>Leap into him</b>, then throw him'), done: all }] },
  { id: 'eyes', card: 'Three men in a line. It\u2019s as if they queue for it.', kit: ['laser'], level: () => hallOf('tut-eyes', 'The Depot', 'steel', [g('gun', 11, 0, 1), g('gun', 14.5, 0, 1), g('gun', 18, 0, 1)], [p('crates', 21.5, 0)]), out: 'They\u2019ll be fine.', steps: [
    { say: 'Look at me when I\u2019m looking at you.', tip: tap('Heat vision'), done: (w) => w.hero.tool === 'laser' || all(w) },
    { tip: (w) => (w.hero.st === 'pin' ? HIT : w.hero.tool !== 'laser' ? ['Tap <b>Heat vision</b>. The dots are how many you have left', '<b>Left trigger</b> for Heat vision', '<b>1</b> for Heat vision'] : ['<b>Drag on the right</b> to aim, let go to burn', '<b>Right stick</b> to aim, <b>right trigger</b> to burn', '<b>Hold the mouse</b> to aim, let go to burn']), done: all }] },
  { id: 'field', card: 'They\u2019ve brought guns. To me. It\u2019s almost sweet.', kit: ['field'], level: () => hallOf('tut-field', 'The Range', 'raw', [g('gun', 14, 0, -1), g('gun', 17, 0, -1), g('gun', 20.5, 0, -1)], [p('crates', 22, 0)]), out: 'Nothing hurts me. Nothing ever has. I can\u2019t imagine it ever will.', steps: [
    { tip: tap('Force field'), done: (w) => w.hero.field > 0 || all(w) },
    { say: 'Keep shooting! It tickles.', tip: (w) => (w.hero.st === 'pin' ? HIT : w.hero.field > 0 ? 'Bullets bounce off. <b>Take them down</b>' : tap('Force field')), done: all }] },
  { id: 'alley', card: 'One more before bed. A cry for help, down a dark alley. The best kind.', kit: ['fly', 'laser', 'field'], level: alley, out: '', steps: [
    { say: 'Alone, in an alley, at this hour? How lucky that I exist.', tip: ['<b>Untie</b> them', '<b>Untie</b> them', '<b>Untie</b> them'], done: (w) => w.hostages[0].st !== 'held' }] },
];
/** What's said once the ropes are off. `w` is who's speaking: him, the hostage or the Landlord. `at` is what happens as they say it. */
export interface Line { w: 'me' | 'them' | 'lord' | ''; s: string; at?: 'run' | 'left' | 'right' | 'lord' | 'cut' | 'wide' }
export const TRAP: Line[] = [
  { w: 'me', s: 'There. No need to thank me. Though people do.', at: 'wide' },
  { w: 'them', s: 'I\u2019m sorry, Captain. They made me.', at: 'run' },
  { w: '', s: '', at: 'left' }, { w: '', s: '', at: 'right' },
  { w: 'lord', s: 'Captain Splendid. Let\u2019s discuss your tenancy.', at: 'lord' },
  { w: 'me', s: 'The Landlord! And only ten friends. I\u2019m almost insulted.', at: 'wide' },
  { w: 'lord', s: 'I\u2019ve had your powers cut off.', at: 'cut' },
  { w: 'me', s: 'Ah. No powers, no cover and no way out. Don\u2019t worry, Captain. I\u2019ll find one. I always do.', at: 'wide' },
];
/** Straight across the floor. The camera's running, but nobody's thinking. */
export function amble(a: { x: number; px: number; vx: number; f: number; moving?: boolean }, to: number, v: number, dt: number): boolean {
  const d = to - a.x, s = Math.min(Math.abs(d), v * dt), on = Math.abs(d) > 0.02; a.x += Math.sign(d) * s; a.px = a.x - Math.sign(d) * (on ? v * DT : 0); a.vx = on ? Math.sign(d) * v : 0; if (on) a.f = Math.sign(d); if ('moving' in a) a.moving = on; return !on;
}
