import { clean, clear, DT, down, fx, noise, say, upright, type Guard, type World } from './sim';
import type { FoeId } from './foes';
import { abed, house, type Bomb, type Line } from './lair';
import { T } from './tuning';
/** What the villains can do. The Landlord has his own file. */
export interface Vile {
  cd: number; t: number; n: number; past: [number, number, number][]; up: Record<number, number>;
  /** How long the place has been at it; how long your foot's stuck for; till the brakes; till he can throw another. */ clock: number; held: number; warn: number; cool: number;
  /** Traps that have shut, balloons that have gone, copies that have been made. */ used: number[]; /** Still asleep, and how many had gone down when she last looked. */ beds: number[]; seen: number;
  bombs: Bomb[]; gas: { x: number; y: number; t: number }[]; line: Line | null; swap: { id: number; t: number } | null; /** The searchlight: how long it's had you, how long it'll stay on you, and where it's pointing. */ found: number; lit: number; spot: number;
}
export const vile = (): Vile => ({ cd: 0, t: 0, n: 0, past: [], up: {}, clock: 0, held: 0, warn: 0, cool: 0, used: [], beds: [], seen: 0, bombs: [], gas: [], line: null, swap: null, found: 0, lit: 0, spot: 0 });
export const foe = (w: World): FoeId | undefined => w.lv.goal?.v;
export const chief = (w: World) => w.guards.find((g) => g.boss && !g.fake);
export const awake = (w: World, v: FoeId) => { if (foe(w) !== v) return false; const g = chief(w); return !!g && upright(g); };
/** Get off him, wherever he's gone. */
function shrug(w: World, g: Guard) { const h = w.hero; if (h.g === g.id && (h.st === 'pin' || h.st === 'choke')) { h.st = 'ground'; h.t = 0; h.g = -1; h.hits = 0; } if (h.grip === g.id) h.grip = -1; }
export function rouse(w: World, g: Guard, stun = 0) { clean(g); Object.assign(g, { st: stun ? 'stun' : 'fight', t: stun, aimT: 0, cd: 0.6, tied: false, found: false, job: 'none', vx: 0, vy: 0, float: 0, mind: 0, gas: 0, meek: false, lx: w.hero.x, ly: w.hero.y, wary: 1, aware: 1, quietT: 3 }); }
/** Blow one of Everyman's copies out. */
export function pop(w: World, g: Guard) { if (g.st === 'away') return; shrug(w, g); fx(w, 'pop', g.x, g.y - 1, 0, g.id); const { x, y } = g; g.st = 'away'; g.x = g.px = -900; g.y = g.py = 900; noise(w, x, y, 8, 'pop'); }
/** Someone has just been taken down. Returns true if it didn't take, or the man who took it instead. */
export function dodge(w: World, g: Guard): true | Guard | null {
  if (g.fake) { pop(w, g); return true; } if (!g.boss || g.st === 'ko' || g.st === 'dead') return null; const v = foe(w), h = w.hero;
  if (v === 'overtime' && w.v.cd <= 0 && w.v.past.length) {
    const [x, y, f] = w.v.past[0]; shrug(w, g); fx(w, 'rewound', g.x, g.y - 1, 0, g.id); g.x = g.px = x; g.y = g.py = y; g.f = f; g.top = y; g.stair = -1; rouse(w, g, 1.1); fx(w, 'rewound', x, y - 1, 1, g.id); w.v.cd = T.again; w.v.past = []; say(w, g, w.v.n++ % 2 ? 'Let\u2019s try that again.' : 'Sorry, one more time.'); return true;
  }
  if (v === 'switch') {
    const o = w.guards.filter((q) => !q.cop && !q.boss && upright(q) && !q.risen && q.gone <= 0 && q.stair < 0 && Math.abs(q.vy) < 0.5).sort((a, b) => Math.hypot(a.x - g.x, (a.y - g.y) * 2) - Math.hypot(b.x - g.x, (b.y - g.y) * 2))[0]; if (!o) return null;
    const x = g.x, y = g.y, pin = h.g === g.id && h.st === 'pin', held = h.g === g.id && h.st === 'choke'; g.x = g.px = o.x; g.y = g.py = o.y; g.top = o.y; g.stair = -1; o.x = o.px = x; o.y = o.py = y; o.top = y; rouse(w, g); if (pin || held) { h.g = o.id; o.st = pin ? 'pinned' : 'held'; }
    fx(w, 'swapped', g.x, g.y - 1, 0, g.id); fx(w, 'swapped', x, y - 1, 0, o.id); say(w, g, ['Better you than me.', 'Next!', 'That\u2019s what I pay him for.'][w.v.n++ % 3]); return o;
  }
  return null;
}
/** Every tick. */
export function villainy(w: World) {
  house(w);   const v = foe(w); if (!v || v === 'lord' || w.over) return; const V = w.v, G = chief(w), h = w.hero; if (!G) return; if (V.cd > 0) V.cd -= DT;
  if (v === 'overtime') { if (upright(G) && w.tick % 6 === 0) { V.past.push([G.x, G.stair >= 0 ? w.lv.stairs[G.stair].y0 : G.y, G.f]); if (G.stair >= 0) V.past.pop(); if (V.past.length > 40) V.past.shift(); } return; }
  if (v === 'everyman') { if (down(G)) for (const g of w.guards) if (g.fake) pop(w, g); return; }
  if (v === 'twins') {
    const [a, b] = w.guards.filter((g) => g.boss), low = down(a) ? a : down(b) ? b : null, other = low === a ? b : a; if (!low || down(other)) { V.t = 0; return; }
    if (low.st === 'dead') { if (!V.n) { V.n = 1; say(w, other, 'What have you done?'); fx(w, 'track', h.x, h.y); } hunt(w, other, 4); return; }
    if (h.g === low.id || !upright(other) || other.st === 'stun') return; /* he'd have to be able to */ V.t += DT; if (V.t >= T.twins) { V.t = 0; rouse(w, low); fx(w, 'rise', low.x, low.y - 1, 0, low.id); say(w, low, 'Cheers, brother.'); } return;
  }
  if (v === 'surgeon') {
    if (!upright(G) || G.st === 'stun') return;
    for (const g of w.guards) if (g.st === 'ko' && !g.tied && !g.cop && !g.tail && !g.boss && !abed(w, g) && h.g !== g.id) { V.up[g.id] = (V.up[g.id] ?? 0) + DT; if (V.up[g.id] < T.surgeon) continue; V.up[g.id] = 0; rouse(w, g); g.st = 'search'; g.t = 0; g.tx = g.x; g.ty = g.y; g.delay = 1; g.hp = 2; fx(w, 'rise', g.x, g.y - 1, 0, g.id); say(w, g, ['Ow.', 'Thanks, Doc.', 'Where was I?'][g.id % 3]); } else if (g.st !== 'ko') delete V.up[g.id];
    return;
  }
  if (v === 'major' && w.entered) hunt(w, G, T.major);
}
export function hunt(w: World, g: Guard, every: number) {
  const V = w.v, h = w.hero; if (!upright(g) || (V.t += DT) < every) return; V.t = 0; if (g.stair >= 0 || !['calm', 'curious', 'search'].includes(g.st) || h.hid > 0 || h.box) return;
  g.st = 'search'; g.job = 'none'; g.t = 0; g.urge = 1; g.delay = 0; g.wary = 1; g.tx = h.x; g.ty = h.y; fx(w, 'track', h.x, h.y); if (w.v.n++ % 3 === 0 && foe(w) === 'major') say(w, g, ['There you are.', 'Fresh tracks.', 'Do keep moving.'][(w.v.n / 3 | 0) % 3]);
}
/** The copy of yourself you leave behind, and who falls for it. */
export function fooled(w: World, g: Guard): boolean { const d = w.decoy; return !!d && !g.cop && Math.hypot(d.x - g.x, d.y - g.y) < 11 && ((d.x - g.x) * g.f > 0 || g.st === 'fight') && clear(w, g.x, g.y - 1.5, d.x, d.y - 1); }
