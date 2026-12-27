import { Builder, H, WALL, type GuardDef, type Kind, type Level } from './level';
import { clear, DT, down, FLY, fx, hurt, targets, upright, type Guard, type World } from './sim';
import { AMMO, type PowerId } from './powers';
/** The tutorial: one night with Captain Splendid, who has never lost. It's one long street, and he does it all in one go. */

/** Touch, then controller, then keyboard; one string if they're all the same. */
export type Tip = string | [string, string, string];
export interface Step { /** What he's telling himself. */ say?: string; tip: Tip | ((w: World) => Tip); done: (w: World) => boolean }
export interface Stage { id: string; kit: PowerId[]; /** Has he got here yet? */ from: (w: World) => boolean; /** He won't go past this till it's done. */ gate: number; /** Nor back past here, once he's come this far. */ back?: number; /** Who's in it. */ men: number[]; steps: Step[]; /** Pleased with himself. */ out: string; /** How to get to the next one. */ go?: Tip }

const g = (kind: Kind, x: number, y: number, f: number, a = x, b = x, wait = 99): GuardDef => ({ kind, x, y, f, a, b, wait }), F1 = -H, F2 = -2 * H, F3 = -3 * H;
const base = (b: Builder, id: string, name: string, o: Partial<Level> & Pick<Level, 'start' | 'bounds' | 'building' | 'spans' | 'guards'>): Level => ({ ...b, id, name, place: name, brief: '', call: '', deep: 0, training: true, sealed: true, stairs: [], pipes: [], hostages: [], safe: { x: o.start.x, y: o.start.y }, exits: [], props: [], ...o });
const p = (k: string, x: number, y: number) => ({ k, x, y });

/** The roof of Pike Tower, the gym terrace, and the three ledges across from it. */
const PIKE = -17, GYM = -13.6, LEDGE = [-8.5, -11.9, -15.3], RANGE = -6.8;
/** Somewhere to die. Two buildings, balconies over the alley, and doors on both sides that were shut a minute ago. */
const MID = 172; export const ENDS = { l: MID - 10.5, r: MID + 10.5, mid: MID, top: F2 - 7 };
/** The first of the gang. They're about, but you don't see them till you're meant to. */
export const GANG = 13;
export function street(): Level {
  const b = new Builder(), { l, r, top } = ENDS; b.box('ground', -50, 0, 230, 12);
  // two roofs, a gap you can climb out of, and a window with a man behind it
  b.box('out', -24, F2, -4, 0); b.box('out', -4, -3.3, -1, 0); b.box('out', -1, -4.4, 6.5, 0);
  b.slab(10, 24, F1); b.slab(10, 45, F2); b.door(10, 0); b.wall(24 - WALL, 0); b.window(10, F1); b.room('Shop', 0, 10 + WALL, 24 - WALL, 11, false, 'store'); b.room('Flat', F1, 10 + WALL, 24 - WALL, 11, true, 'pent');
  // next door: one who isn't looking, then one who is
  b.box('out', 24, F1 + 0.3, 50, 0); b.slab(24, 50, F1); b.door(24 - WALL, F1); b.door(34, F1); b.door(45, F1); b.wall(50 - WALL, F1);
  b.room('Hall', F1, 24, 34, 25, false, 'store'); b.room('Lounge', F1, 34 + WALL, 45, 35.3, true, 'office'); b.room('Stairs', F1, 45 + WALL, 50 - WALL, 45.9, true, 'lobby');
  // up a floor: one man with his back to you, one person having a bad evening, and a way out on to a balcony
  b.box('out', 50, F1 - 3.1, 62, 0); b.slab(45, 62, F2); b.wall(45, F2); b.window(62 - WALL, F2); b.slab(45, 62, F3); b.room('Office', F2, 45 + WALL, 62 - WALL, 46, true, 'office'); b.balcony(62, 64.8, F2);
  // too tall to leap; a terrace; three ledges; a car park with the lights on
  b.box('out', 70, PIKE, 84, 0); b.box('out', 88, GYM, 106, 0); LEDGE.forEach((y, i) => b.box('out', 112 + i * 4, y, 116 + i * 4 + (i > 1 ? 1 : 0), 0)); b.box('out', 128, RANGE, 150, 0); b.room('Car park', RANGE, 128, 150, 128.6, true, 'yard');
  for (const s of [-1, 1]) { const x0 = s < 0 ? l - 8 : r, x1 = x0 + 8; b.slab(x0, x1, F1); b.slab(x0, x1, F2); b.box('out', x0, top, x1, F2); if (s < 0) { b.door(x1 - WALL, 0); b.door(x1 - WALL, F1); b.wall(x0, 0); b.wall(x0, F1); b.balcony(x1, x1 + 2.6, F1); } else { b.door(x0, 0); b.door(x0, F1); b.wall(x1 - WALL, 0); b.wall(x1 - WALL, F1); b.balcony(x0 - 2.6, x0, F1); } b.room('Back room', 0, x0 + WALL, x1 - WALL, x0 + 1, false, 'store'); b.room('Upstairs', F1, x0 + WALL, x1 - WALL, x0 + 1, false, 'store'); }
  const men: GuardDef[] = [g('gun', 15.5, F1, 1), g('gun', 31, F1, 1), g('gun', 42, F1, -1), g('taker', 56.4, F2, 1), g('gun', 78, PIKE, 1), g('thug', 96, GYM, 1), g('gun', 103, GYM, 1), g('gun', 114, LEDGE[0], 1), g('gun', 118, LEDGE[1], 1), g('gun', 122.5, LEDGE[2], 1), g('gun', 139, RANGE, -1), g('gun', 143, RANGE, -1), g('gun', 147, RANGE, -1),
    g('shot', l - 1, 0, 1), g('gun', l - 2.2, 0, 1), g('thug', l - 3.4, 0, 1), g('gun', l - 1, F1, 1), g('gun', l - 2.2, F1, 1), g('shot', r + 1, 0, -1), g('gun', r + 2.2, 0, -1), g('thug', r + 3.4, 0, -1), g('gun', r + 1, F1, -1), g('gun', r + 2.2, F1, -1), g('gun', r + 4.6, 0, -1), g('snipe', l - 4, top, 1), g('snipe', r + 4, top, -1)];
  return base(b, 'tut', 'Eden Street', { start: { x: -13, y: F2 }, bounds: { x0: -23, y0: -36, x1: r + 7, y1: 3 }, building: { x0: 10, y0: F3, x1: 62, y1: 0 }, stairs: [{ x0: 19, y0: 0, x1: 21.6, y1: F1 }, { x0: 46.2, y0: F1, x1: 48.8, y1: F2 }],
    spans: [{ y: 0, x0: 6.9, x1: 23.4 }, { y: F1, x0: 10.6, x1: 49.4 }, { y: F2, x0: 45.6, x1: 61.4 }, { y: PIKE, x0: 70.4, x1: 83.6 }, { y: GYM, x0: 88.4, x1: 105.6 }, ...LEDGE.map((y, i) => ({ y, x0: 112.4 + i * 4, x1: 115.6 + i * 4 })), { y: RANGE, x0: 128.4, x1: 149.6 }, { y: 0, x0: l - 7, x1: r + 7 }, { y: F1, x0: l - 7, x1: l + 2.3 }, { y: F1, x0: r - 2.3, x1: r + 7 }, { y: top, x0: l - 7.6, x1: l - 0.4 }, { y: top, x0: r + 0.4, x1: r + 7.6 }],
    guards: men, hostages: [{ x: 58.6, y: F2 }, { x: MID + 1.4, y: 0 }], safe: { x: 8.2, y: 0 }, goal: { k: 'lord', what: 'the Landlord', boss: GANG + 10, v: 'lord' }, items: [],
    props: [p('sofa', 18, F1), p('plant', 22.6, F1), p('crates', 14, 0), p('crates', 28.4, F1), p('desk', 43.6, F1), p('shelf', 38, F1), p('plant', 60.6, F2), p('desk', 54, F2), p('shelf', 51, F2), p('crates', 100, GYM), p('crates', 149, RANGE), p('crates', MID - 4.4, 0), p('crates', MID + 5.6, 0)] });
}
/** Where each of them ends up standing, once they've all come out. */
export const marks = (): { id: number; x: number }[] => { const { l, r } = ENDS; return [l + 4.2, l + 3, l + 1.7, l + 2.1, l + 1, r - 4.2, r - 3, r - 1.7, r - 2.1, r - 1, r - 0.4, l - 0.5, r + 0.5].map((x, i) => ({ id: GANG + i, x })); };
export const BOSS = GANG + 10, RIFLES = [GANG + 11, GANG + 12];
/** Get him in his sights. */
export function bead(e: Guard, x: number, y: number): [number, number] { const dx = x - e.x, dy = y - (e.y - 1.42), m = Math.hypot(dx, dy) || 1; e.adx = dx / m; e.ady = dy / m; e.scan = Math.atan2(e.ady, Math.abs(e.adx)); return [e.adx, e.ady]; }
/** Everyone's here, and everyone's looking at you. You get a moment. */
export function spring(w: World) {
  for (const m of marks()) { const e = w.guards[m.id], d = w.lv.guards[m.id]; Object.assign(e, { x: m.x, px: m.x, y: d.y, py: d.y, top: d.y, vx: 0, moving: false, st: 'fight', t: 0, seen: true, wary: 1, lx: w.hero.x, ly: w.hero.y, f: Math.sign(w.hero.x - m.x) || 1, a: m.x, b: m.x, cd: d.kind === 'snipe' ? 4.6 + (m.id % 2) * 1.3 : 0.9 + (m.id % 4) * 0.35, aimT: 0 } satisfies Partial<Guard>); if (d.kind === 'snipe') bead(e, w.hero.x, w.hero.y - 1); }
  w.lv = { ...w.lv, bright: true, training: false, bounds: { ...w.lv.bounds, x0: ENDS.l - 7.6 } }; w.doors.forEach((d, i) => { if (w.lv.doors[i].x > ENDS.l - 9) d.open = true; }); w.hero.kit = []; w.hero.tool = null; w.hero.wounds = 0; for (const q of w.hostages) q.st = 'safe';
}
/** He's had powers his whole life and none now. However well you do, it ends here: `t` is seconds since they came out. There's nowhere dark, and nobody loses him. */
export function doom(w: World, t: number) {
  const h = w.hero; w.ev = w.ev.filter((e) => e.k !== 'say'); if (w.over) { for (const e of w.guards) if (e.id >= GANG && upright(e)) { e.st = 'fight'; e.t = 0; e.cd = 99; e.aimT = 0; e.vx = 0; e.lx = h.x; e.ly = h.y; } return; } w.lights.fill(true); w.blown.fill(0); w.smoke = []; h.hid = 0;
  for (const e of w.guards) if (e.id >= GANG && upright(e) && ['calm', 'curious', 'search', 'fight'].includes(e.st)) { if (e.st !== 'fight') { e.st = 'fight'; e.aimT = 0; e.cd = Math.max(e.cd, 0.2); e.job = 'none'; } e.t = 0; e.aware = 1; e.wary = 1; e.lx = h.x; e.ly = h.y; if (Math.abs(h.x - e.x) > 0.3) e.f = Math.sign(h.x - e.x); }
  if (t < 7) return; const l = w.guards.filter((e) => e.id >= GANG && upright(e) && e.st !== 'away').sort((a, b) => +b.boss - +a.boss || Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)), sees = (e: Guard) => clear(w, e.x, e.y - 1.4, h.x, h.y - 0.9), e = l.find(sees) ?? (t > 10 ? l[0] : undefined);
  if (!e && t < 12) return; if (e) { const dx = h.x - e.x, dy = h.y - 0.9 - (e.y - 1.4), m = Math.hypot(dx, dy) || 1; e.f = Math.sign(dx) || e.f; w.ev.push({ k: 'shot', x: e.x + (dx / m) * 0.6, y: e.y - 1.4 + (dy / m) * 0.6, x2: h.x, y2: h.y - 0.9, g: e.id, hit: true }); }
  h.inv = h.phase = h.field = h.skin = 0; h.wounds = Math.max(1, h.wounds); hurt(w, e ? Math.sign(h.x - e.x) || 1 : 1, 2); if (!w.over) fx(w, 'blood', h.x, h.y - 1, 1);
}

/** Three floors up, one window, the lamp still on. */
export const HOME = { chair: 4.2, table: 5.5, sill: 10.4, pane: 12 };
export function flat(): Level {
  const b = new Builder(), W = HOME.pane + WALL - 0.1; b.box('ground', -50, 0, 70, 12);
  for (const y of [F1, F2, F3]) b.slab(0, W, y); for (const y of [0, F1]) { b.wall(0, y); b.window(W - WALL, y); } b.wall(0, F2); b.window(W - WALL, F2);
  b.room('Below', 0, WALL, W - WALL, 1, false, 'store'); b.room('Downstairs', F1, WALL, W - WALL, 1, false, 'bed'); b.room('Home', F2, WALL, W - WALL, 1, false, 'bed');
  return base(b, 'tut-home', '3B', { start: { x: HOME.chair, y: F2 }, bounds: { x0: -12, y0: -26, x1: 40, y1: 3 }, building: { x0: 0, y0: F3, x1: W, y1: 0 }, spans: [{ y: F2, x0: 0.6, x1: W - 0.6 }], guards: [], props: [p('sofa', 2.4, F2), p('desk', HOME.table + 0.5, F2), p('plant', 0.9, F2), p('shelf', 8.2, F2)] });
}
/** Out of the window. */
export const JUMP: [number, number] = [11, -4.6];

const gone = (w: World, i: number) => down(w.guards[i]), all = (w: World, l: number[]) => l.every((i) => gone(w, i)), tap = (n: string, k = '1'): Tip => [`Tap <b>${n}</b>, bottom right`, `<b>Left trigger</b> for ${n}`, `<b>${k}</b> for ${n}`];
const HIT: Tip = ['<b>Tap</b> to knock him out', '<b>X</b> to knock him out', '<b>Click</b> to knock him out'], UP: Tip = ['<b>Drag on the right</b> to leap back up', '<b>Right stick</b>, <b>right trigger</b> to leap back up', '<b>Hold the mouse</b> to leap back up'];
/** Whatever the button over his head says, say that. */
const at = (w: World, far: Tip, near = 'Take down'): Tip => { const t = targets(w).find((q) => q.kind === 'guard'), n = t?.label ?? near; return t ? [`Tap <b>${n}</b>`, `<b>X</b> to ${n.toLowerCase()}`, `<b>E</b> to ${n.toLowerCase()}`] : far; };
const pinned = (w: World) => w.hero.st === 'pin', angry = (w: World, i: number) => ['fight', 'search'].includes(w.guards[i].st);
export const STAGES: Stage[] = [
  { id: 'roofs', kit: [], from: () => true, gate: 23.2, men: [0], out: 'Glass everywhere. That\u2019s how they know it was me.', go: ['Next door. Tap <b>Open</b>', 'Next door. <b>X</b> to open', 'Next door. <b>E</b> to open'], steps: [
    { tip: ['<b>Left thumb</b> to move', '<b>Left stick</b> to move', '<b>A and D</b> to move'], done: (w) => Math.abs(w.hero.x - w.lv.start.x) > 2.5 },
    { say: 'A gap between buildings. I pity it.', tip: ['<b>Drag on the right</b>, then let go, to leap', '<b>Right stick</b> to aim, <b>right trigger</b> to leap', '<b>Hold the mouse</b>, then let go, to leap'], done: (w) => w.hero.x > -0.8 },
    { say: 'One crook, one window. He\u2019ll tell his grandchildren.', tip: (w) => (pinned(w) ? HIT : w.hero.y > -3 && w.hero.x > 6.4 && w.hero.x < 10 ? UP : '<b>Leap into him</b>. Windows won\u2019t stop you'), done: (w) => gone(w, 0) }] },
  { id: 'quiet', kit: [], from: (w) => w.hero.x > 23.4 && w.hero.y < F1 + 1, gate: 44.2, men: [1, 2], out: 'Not a sound. I\u2019d applaud, but you see the problem.', go: ['Through the door, then tap <b>Up</b>', 'Through the door, then <b>stick up</b>', 'Through the door, then <b>W</b>'], steps: [
    { say: 'Some jobs call for subtlety. I\u2019m the best there is at subtlety. Ask anyone.', tip: (w) => (pinned(w) ? HIT : angry(w, 1) ? '<b>Leap into him</b>' : at(w, 'He hasn\u2019t seen you. <b>Creep up</b>')), done: (w) => gone(w, 1) },
    { say: 'They fear the dark. I am the dark. Also the light. I do both.', tip: (w) => (pinned(w) ? HIT : angry(w, 2) ? '<b>Leap into him</b>' : w.hero.x < 34.2 ? ['He\u2019s watching. Tap <b>Open</b>', 'He\u2019s watching. <b>X</b> to open the door', 'He\u2019s watching. <b>E</b> to open the door'] : ['Quick. Tap <b>Lights off</b>', 'Quick. <b>X</b> at the <b>light switch</b>', 'Quick. <b>E</b> at the <b>light switch</b>']), done: (w) => !w.lights[3] || gone(w, 2) },
    { tip: (w) => (pinned(w) ? HIT : w.guards[2].st === 'fight' ? '<b>Leap into him</b>' : at(w, 'They can\u2019t see in the dark. <b>Walk up to him</b>')), done: (w) => gone(w, 2) }] },
  { id: 'held', kit: [], from: (w) => w.hero.x > 44.6, gate: 61.2, men: [3], out: 'No autographs. Oh, go on, then.', go: 'Out of the window', steps: [
    { say: 'A hostage! They must be thrilled it\u2019s me.', tip: ['Tap <b>Up</b> to take the stairs', '<b>Stick up</b> to take the stairs', '<b>W</b> to take the stairs'], done: (w) => w.hero.y < F2 + 0.3 || gone(w, 3) },
    { say: 'He has a hostage. I have cheekbones.', tip: (w) => (pinned(w) ? HIT : w.guards[3].st === 'threat' ? 'He\u2019ll shoot! <b>Take him down</b>, or <b>get out of sight</b>' : at(w, 'Don\u2019t let him see you. <b>Creep up</b>')), done: (w) => gone(w, 3) },
    { tip: ['Tap <b>Untie</b>', '<b>X</b> to untie them', '<b>E</b> to untie them'], done: (w) => w.hostages[0].st !== 'held' }] },
  { id: 'tower', kit: ['fly'], from: (w) => w.hero.x > 61.8, gate: 87, back: 46, men: [4], out: 'I could have walked. I choose not to.', go: 'On to the next roof', steps: [
    { say: 'Too tall to leap. For other people.', tip: tap('Flight'), done: (w) => w.hero.st === 'fly' },
    { tip: (w) => (w.hero.st === 'fly' ? ['<b>Left thumb</b> to fly. Up to the roof', '<b>Left stick</b> to fly. Up to the roof', '<b>W A S D</b> to fly. Up to the roof'] : tap('Flight')), done: (w) => (w.hero.y < PIKE + 0.2 && w.hero.x > 70) || gone(w, 4) },
    { say: 'He\u2019s guarding the roof. From whom? Me? Good luck to him.', tip: (w) => (pinned(w) ? HIT : at(w, w.hero.st === 'fly' ? ['Land behind him. Tap <b>Flight</b> to stop', 'Land behind him. <b>Left trigger</b> to stop', 'Land behind him. <b>1</b> to stop'] : '<b>Take him down</b>')), done: (w) => gone(w, 4) }] },
  { id: 'might', kit: ['fly', 'force'], from: (w) => w.hero.x > 87.6 && w.hero.st !== 'fly' && w.hero.st !== 'air', gate: 105.4, back: 66, men: [5, 6], out: 'I barely touched them. That\u2019s the tragedy.', steps: [
    { say: 'Did I mention I\u2019m strong? I\u2019m extraordinarily strong.', tip: tap('Super strength', '2'), done: (w) => w.hero.tool === 'force' || gone(w, 5) },
    { tip: (w) => (w.hero.tool !== 'force' ? tap('Super strength', '2') : at(w, 'Walk up to him', 'Strike')), done: (w) => gone(w, 5) || gone(w, 6) },
    { say: 'Now, this one flies.', tip: (w) => (pinned(w) ? (w.hero.tool === 'force' ? ['<b>Drag on the right</b> to throw him', '<b>Right stick</b>, <b>right trigger</b> to throw him', '<b>Hold the mouse</b> to throw him'] : tap('Super strength', '2')) : '<b>Leap into him</b>, then throw him'), done: (w) => all(w, [5, 6]) }] },
  { id: 'eyes', kit: ['fly', 'laser'], from: () => true, gate: 105.6, back: 88, men: [7, 8, 9], out: 'They\u2019ll be fine.', go: ['Tap <b>Flight</b>. Over to the car park', '<b>Flight</b>. Over to the car park', '<b>Flight</b>. Over to the car park'], steps: [
    { say: 'Three men across the way. I could go over there. Or I could look at them.', tip: tap('Heat vision', '2'), done: (w) => w.hero.tool === 'laser' || all(w, [7, 8, 9]) },
    { tip: (w) => (w.hero.y > GYM + 0.5 || w.hero.x < 103.6 ? 'Up to the <b>edge</b> of the roof' : w.hero.tool !== 'laser' ? tap('Heat vision', '2') : ['<b>Drag on the right</b> to aim, let go to burn', '<b>Right stick</b> to aim, <b>right trigger</b> to burn', '<b>Hold the mouse</b> to aim, let go to burn']), done: (w) => all(w, [7, 8, 9]) }] },
  { id: 'field', kit: ['fly', 'field'], from: (w) => w.hero.x > 126, gate: 150.6, back: 122, men: [10, 11, 12], out: 'Nothing hurts me. Nothing ever has. I can\u2019t imagine it ever will.', steps: [
    { say: 'They\u2019ve brought guns. To me. It\u2019s almost sweet.', tip: tap('Force field', '2'), done: (w) => w.hero.field > 0 || all(w, [10, 11, 12]) },
    { say: 'Keep shooting! It tickles.', tip: (w) => (pinned(w) ? HIT : w.hero.field > 0 ? at(w, 'Bullets bounce off. <b>Take them down</b>') : tap('Force field', '2')), done: (w) => all(w, [10, 11, 12]) }] },
  { id: 'alley', kit: ['fly', 'laser', 'field'], from: () => true, gate: ENDS.r - 1, back: 128, men: [], out: '', steps: [
    { say: 'A cry for help, down a dark alley. The best kind.', tip: ['Tap <b>Flight</b>. Down into <b>the alley</b>', '<b>Flight</b>. Down into <b>the alley</b>', '<b>Flight</b>. Down into <b>the alley</b>'], done: (w) => w.hero.x > ENDS.l && w.hero.y > -6 },
    { say: 'Alone, in an alley, at this hour? How lucky that I exist.', tip: ['<b>Untie</b> them', '<b>Untie</b> them', '<b>Untie</b> them'], done: (w) => w.hostages[1].st !== 'held' }] },
];
/** As high as he goes: a bit over the tallest roof he's near. */
export const sky = (x: number) => PIKE - 5.5 + 3 * Math.max(0, Math.min(1, (x - 88) / 24));
/** How long he can stay up (coming down is free), and how long his feet have to touch the floor before he can do it again. */
export const ALOFT = 9, REST = 0.8;
export type Slip = 'back' | 'sky' | 'spent' | 'seen' | 'fell' | 'missed' | 'wide' | 'hurt' | 'gate' | 'idle' | 'dead' | 'lost' | 'threat';
/** What he says when it doesn't go to plan. It was the plan. */
export const SLIPS: Record<Slip, string[]> = {
  seen: ['He\u2019s seen me. Lucky man.', 'Subtlety is overrated. I\u2019ve always said so.', 'Yes, it\u2019s really me.'],
  fell: ['I meant to do that.', 'Just checking the pavement. It\u2019s good.', 'I like it down here.'],
  missed: ['Stretching. It\u2019s important to stretch.', 'Nobody saw that.', 'I was aiming for the floor.'],
  wide: ['A warning shot.', 'I missed on purpose. It\u2019s sporting.', 'That wall had it coming.'],
  hurt: ['That was a new cape.', 'Ow. I mean: ha!', 'I let him have that one.'],
  gate: ['Leave them standing? Me?', 'I never leave a job half done.', 'Not yet. They\u2019d miss me.'],
  back: ['I don\u2019t go backwards. I\u2019m a hero.', 'I\u2019ve saved that bit already.'],
  sky: ['Any higher and they can\u2019t see me.', 'The sky\u2019s the limit. This is it.'],
  spent: ['I land now and then. It keeps me humble.', 'I\u2019m not tired. I\u2019m visiting the ground.'],
  idle: ['I\u2019m giving them a head start.', 'Take it in. I would.', 'Any minute now.'],
  threat: ['Easy. Nobody\u2019s shooting anybody. Except possibly me.', 'He\u2019s counting. How clever.'],
  dead: ['No. That\u2019s not how it happened.', 'I don\u2019t remember it like that.', 'Let me tell that bit again.'],
  lost: ['No. Nobody dies when I\u2019m telling it.', 'Everyone lived. I was there.'],
};
/** He never runs out and never lands badly. Tonight. Even he has to come down now and then, though. */
export function splendid(w: World) {
  const h = w.hero; h.fuel = Math.min(1, h.fuel + (h.st === 'fly' ? DT / FLY - (h.vy > 1 ? 0 : DT / ALOFT) : h.st === 'ground' || h.st === 'stairs' ? DT / REST : 0)); h.peak = Math.max(h.peak, h.y - 4.5); for (const k of h.kit) if (AMMO[k]) h.ammo[k] = AMMO[k]!; if (h.field > 0) h.field = Math.max(h.field, 3); for (const k of ['field', 'fly', 'laser'] as const) if ((h.wait[k] ?? 0) > 0.35) h.wait[k] = 0.35;
}
/** Nobody further up the street has heard a thing. */
export function hush(w: World, i: number) {
  const on = new Set(STAGES.slice(i).flatMap((q) => q.men)), now = new Set(STAGES[i]?.men ?? []); for (const e of w.guards) { if (e.id >= GANG) { e.st = 'away'; continue; } if (!on.has(e.id) || now.has(e.id) || e.st === 'calm' || down(e)) continue; const d = w.lv.guards[e.id]; Object.assign(e, { st: 'calm', x: d.x, px: d.x, vx: 0, f: d.f, aware: 0, wary: 0, t: 0, job: 'none', urge: 0, waitT: 99, aimT: 0, goal: 0 } satisfies Partial<Guard>); }
}
/** What's said once the ropes are off. `w` is who's speaking: him, the hostage or the Landlord. `at` is what happens first; a beat with nothing said waits till everybody's where they're going. */
export interface Line { w: 'me' | 'them' | 'lord' | ''; s: string; at?: 'run' | 'left' | 'right' | 'lord' | 'up' | 'cut' | 'wide' | 'face' }
export const TRAP: Line[] = [
  { w: 'me', s: 'There. No need to thank me. Though people do.', at: 'wide' },
  { w: 'them', s: 'I\u2019m sorry, Captain. They made me.', at: 'run' },
  { w: '', s: '', at: 'left' }, { w: '', s: '', at: 'right' }, { w: '', s: '', at: 'lord' },
  { w: 'lord', s: 'Captain Splendid. Let\u2019s discuss your tenancy.', at: 'face' },
  { w: 'me', s: 'The Landlord! And only ten friends. I\u2019m almost insulted.', at: 'wide' },
  { w: '', s: '', at: 'up' }, { w: 'lord', s: 'Twelve.', at: 'face' },
  { w: 'lord', s: 'And I\u2019ve had your powers cut off.', at: 'cut' },
  { w: 'me', s: 'Ah. No powers, no cover and no way out. Don\u2019t worry, Captain. I\u2019ll find one. I always do.', at: 'wide' },
];
/** Straight across the floor. The camera's running, but nobody's thinking. */
export function amble(a: { x: number; px: number; vx: number; f: number; moving?: boolean }, to: number, v: number, dt: number): boolean {
  const d = to - a.x, s = Math.min(Math.abs(d), v * dt), on = Math.abs(d) > 0.02; a.x += Math.sign(d) * s; a.px = a.x - Math.sign(d) * (on ? v * DT : 0); a.vx = on ? Math.sign(d) * v : 0; if (on) a.f = Math.sign(d); if ('moving' in a) a.moving = on; return !on;
}
