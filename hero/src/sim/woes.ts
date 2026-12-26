import { DT, down, fx, noise, say, under, wake, type Guard, type World } from './sim';
import { isDying } from './mend';
import { stepTrail } from './tail';

/** Complications: things that make the week harder, if you ask for them. None of them minds how you go about it. */
export type WoeId = 'blind' | 'amnesia' | 'thin' | 'jitters' | 'hiccups' | 'insomnia' | 'storm' | 'paranoia' | 'monday';
export const WOES: Record<WoeId, { name: string; does: string }> = {
  blind: { name: 'Blindness', does: 'You can only see what\u2019s near you. You can hear the rest.' },
  amnesia: { name: 'Amnesia', does: 'One power a night, and you don\u2019t get to choose it.' },
  thin: { name: 'Thin Skin', does: 'One bullet will do it.' },
  jitters: { name: 'Jitters', does: 'Nothing slows down while you aim.' },
  hiccups: { name: 'Hiccups', does: 'Now and then. People can hear them.' },
  insomnia: { name: 'Insomnia', does: 'Men you knock out get up again, unless you tie them up.' },
  storm: { name: 'Under the Weather', does: 'Lightning shows everyone where you are. Thunder hides the noise.' },
  paranoia: { name: 'Paranoia', does: 'You\u2019re being followed.' },
  monday: { name: 'Monday Blues', does: 'Monday starts as hard as Thursday.' },
};
export const ALL_WOES = Object.keys(WOES) as WoeId[];
/** Nobody needs more than this wrong with them. */
export const MOST = 3;
export const isWoe = (k: string): k is WoeId => k in WOES;

const num = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 99991; return h; };
export const luck = (a: number, b: number) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---------------------------------------------------------------- the weather

/** How long a flash lasts, how far off it is, and how long it rumbles on for. */
export const FLASH = 0.55, CLAP = 1.1, ROLL = 2.3;
/** Seconds into the call at which the nth one comes down. */
const strike = (id: number, n: number) => 7 + n * 13 + luck(n + 1, id) * 5;
/** Seconds since the last flash, or if there's one due in the next second, how long there is to go, as a minus. */
function sky(w: World): number {
  const t = w.tick * DT, id = num(w.lv.id), n = Math.max(0, Math.floor((t - 7) / 13)); let since = 99; for (let k = Math.max(0, n - 1); k <= n + 1; k++) { const d = t - strike(id, k); if (d >= 0) since = Math.min(since, d); else if (d > -1) return d; } return since;
}
/** Everywhere above ground's as bright as day. */
export const flashing = (w: World) => w.sky >= 0 && w.sky < FLASH;
/** You could drop a piano. */
export const rumbling = (w: World) => w.sky >= CLAP && w.sky < CLAP + ROLL;

// ---------------------------------------------------------------- not seeing much

/** How far off things start to go, and where it's as good as black. */
export const CLEAR = 4.7, BLACK = 6.6;
export const inSight = (w: World, x: number, y: number) => { const e = w.hero.soul ?? w.hero; return !w.woes.includes('blind') || Math.hypot(x - e.x, y - e.y) < BLACK - 0.6; };
/** As far as you know: the same world, without anybody in it you can't see. It's for working out what you're told, never what happens. */
export const known = (w: World): World => (w.woes.includes('blind') ? { ...w, guards: w.guards.map((g) => (inSight(w, g.x, g.y) ? g : { ...g, st: 'away', x: -900, px: -900 })) } : w);

// ---------------------------------------------------------------- the rest of it

/** How long he's out for. */
export const nap = (w: World, g: Guard) => (g.tail ? (w.titles.includes('therapy') ? 0 : 14 + luck(w.tick, g.id) * 4) : w.woes.includes('insomnia') && !g.cop && !g.boss && !g.fake && !(w.titles.includes('therapy') && g.put === 2) ? 24 + luck(w.tick, g.id) * 8 : 0);
/** Nobody sleeps through. */
export function doze(w: World, g: Guard) {
  if (g.nap <= 0) return; if (g.st !== 'ko' || g.tied || w.cleared || w.over || g.risen) { g.nap = 0; return; } if (g.web > 0 || g.flung > 0 || isDying(w, 'guard', g.id) || (w.hero.g === g.id && w.hero.st === 'tie')) return;
  const b = g.nap; g.nap -= DT; if (b > 3 && g.nap <= 3) { say(w, g, ['Nngh.', 'Five more minutes.', 'Mum?'][g.id % 3]); fx(w, 'stir', g.x, g.y - 0.3, 0, g.id); } if (g.nap <= 0) { if (under(w, g.x, g.y)) wake(w, g); else g.nap = 1; }
}
/** Enough to make you jump. It's asked before last time's bangs are forgotten. */
export const fright = (w: World) => { const h = w.hero; return w.hic >= 0 && w.hic < 22 && w.woes.includes('hiccups') && w.ev.some((e) => (e.k === 'fx' && (e.name === 'spotted' || e.name === 'boom' || e.name === 'wound')) || (e.k === 'shot' && e.g >= 0 && Math.hypot(e.x2 - h.x, e.y2 - h.y + 1) < 2.5)); };
/** Every tick, for whatever's wrong with you. */
export function stepWoes(w: World, jump = false) {
  if (!w.woes.length) return; const h = w.hero, s = w.sky; stepTrail(w); if (w.woes.includes('storm')) { w.sky = sky(w); if (s < 0 && w.sky >= 0) fx(w, 'lightning', h.x, h.y - 2); if (s < CLAP && s >= 0 && w.sky >= CLAP) fx(w, 'thunder', h.x, h.y - 2); }
  if (!w.woes.includes('hiccups') || w.hic < 0 || w.over || h.st === 'dead') return;
  // a fright sees them off for a while; holding your breath does it properly
  if (h.st === 'swim' || w.lastK === 'breath') { w.hic = -1; fx(w, 'cured', h.x, h.y - 1.6); return; } if (jump) { if (w.hic < 12) fx(w, 'cured', h.x, h.y - 1.6); w.hic = 22 + luck(w.tick, 3) * 8; return; }
  const b = w.hic; w.hic -= DT; if (b > 0.9 && w.hic <= 0.9) fx(w, 'hic0', h.x, h.y - 1.6); if (w.hic > 0) return; w.hic = 7 + luck(w.tick, num(w.lv.id)) * 7; fx(w, 'hic', h.x, h.y - 1.6); noise(w, h.x, h.y - 0.8, 5.5, 'hic');
}
/** Has he got anything coming to him? Down men who won't stay down. */
export const restless = (w: World, g: Guard) => down(g) && g.nap > 0 && !g.tied;
