import { FOES } from './sim/foes';
import { down, upright, type Guard, type World } from './sim/sim';
/** The week's best moments. This watches every call as it's played and marks anything worth seeing twice; the film itself is just the recording, played back. */
export interface Beat { n: number; v: number; kind: string; line: string; x: number; y: number }
/** Part of a call: from and to in ticks, `at` for the moment itself. */
export interface Clip extends Beat { from: number; to: number; call: number }
export interface Call { day: number; name: string; s: string }
export interface Reel { v: string; calls: Call[]; clips: Clip[] }
export const blank = (v: string): Reel => ({ v, calls: [], clips: [] });
const TOGETHER = 100, LEAD = 80, TAIL = 80, LONGEST = 420;
const MANY = ['', '', 'Two at once', 'Three at once', 'Four at once', 'Five at once'];

export class Scout {
  beats: Beat[] = []; private was: { st: Guard['st']; aim: number; t: number; top: number; fight: boolean }[] = []; private glass: { n: number; x: number; y: number }[] = []; private falls: { n: number; x: number; y: number }[] = []; private wall = -999; private box = -999; private tumbling = false; private top = 0;
  private add(n: number, v: number, kind: string, line: string, x: number, y: number) { this.beats.push({ n, v, kind, line, x, y }); }
  /** Call once a tick, straight after the step. `n` counts ticks from the start of the recording. */
  see(w: World, n: number) {
    const h = w.hero, add = (v: number, kind: string, line: string, x = h.x, y = h.y - 0.9) => this.add(n, v, kind, line, x, y);
    if (h.st === 'air' || h.st === 'zip' || h.st === 'fly') this.top = Math.min(this.top, h.y); else if (h.st !== 'pin') this.top = h.y;
    for (const e of w.ev) {
      if (e.k === 'glass') {
        this.glass.push({ n, x: e.x, y: e.y }); const out = w.guards.find((g) => !g.cop && (g.flung > 0 || g.st === 'ko' || g.st === 'pinned' || g.st === 'dead') && Math.hypot(g.x - e.x, g.y - 0.9 - e.y) < 1.7 && Math.abs(g.vx) + Math.abs(g.vy) > 2.5);
        if (out) add(h.st === 'pin' && h.g === out.id ? 78 : 72, 'window', h.st === 'pin' && h.g === out.id ? 'Out of the window. Both of them' : 'Out of the window', e.x, e.y); else if (h.leapt && Math.hypot(h.x - e.x, h.y - 0.9 - e.y) < 2) add(22, 'glass', 'He didn\u2019t knock', e.x, e.y);
      }
      if (e.k !== 'fx') continue; const g = e.g !== undefined ? w.guards[e.g] : undefined;
      if (e.name === 'pounce') {
        const drop = h.y - this.top, pane = this.glass.some((q) => n - q.n < 45 && Math.hypot(q.x - e.x, q.y - e.y) < 7);
        if (pane) add(58 + Math.max(0, drop) * 5, 'crash', 'Straight through the window', e.x, e.y); if (n - this.wall < 45) add(70, 'wall', 'Straight through the wall', e.x, e.y);
        if (drop > 2.6) add(Math.min(68, 34 + drop * 7), 'drop', drop > 5.5 ? 'From a very great height' : 'From above', e.x, e.y);
      }
      if (e.name === 'smash') { this.wall = n; add(30, 'smash', 'That was a wall', e.x, e.y); }
      if (e.name === 'boom') this.box = n;
      if (e.name === 'crush') add(56, 'fall', 'It\u2019s a long way down', e.x, e.y);
      if (e.name === 'shatter') add(50, 'ice', 'Into a hundred pieces', e.x, e.y);
      if (e.name === 'blocked' && (h.field > 0 || h.suit > 0 || h.skin > 0)) add(26, 'blocked', 'Is that all?', e.x, e.y);
      if (e.name === 'parry') add(48, 'parry', 'He swung first', e.x, e.y);
      if (e.name === 'clonk' && g) add(24, 'clonk', 'He\u2019d worn a helmet', e.x, e.y);
      if (e.name === 'item' && w.lv.goal?.k === 'bomb' && w.fuse > 0 && w.fuse < 12) add(74, 'fuse', `${Math.max(1, Math.ceil(w.fuse))} ${Math.ceil(w.fuse) <= 1 ? 'second' : 'seconds'} left`, e.x, e.y);
      if (e.name === 'leave' && w.lv.goal?.k !== 'clear' && w.done && w.guards.some((q) => q.st === 'fight')) add(34, 'away', 'Gone', e.x, e.y - 0.9);
      if (e.name === 'death') add(1000, 'death', w.boom ? 'He nearly made it' : 'And that was that', e.x, e.y - 0.8);
    }
    if (h.tumble > 0 && !this.tumbling) add(54, 'stairs', 'Mind the stairs'); this.tumbling = h.tumble > 0;
    w.guards.forEach((g, i) => {
      const b = this.was[i]; if (b && !g.cop && !down({ st: b.st } as Guard) && down(g) && b.st !== 'away') {
        const x = g.x, y = g.y - 0.7; this.falls = [...this.falls.filter((q) => n - q.n < 90), { n, x, y }]; const c = this.falls.length;
        if (g.boss && w.lv.goal?.v && w.guards.every((q) => !q.boss || down(q))) add(95, 'villain', `Goodnight, ${FOES[w.lv.goal.v].name}`, x, y);
        else if (b.st === 'threat') add(b.t < 1.6 ? 90 : 66, 'saved', b.t < 1.6 ? 'With a second to spare' : 'Nobody touches the hostages', x, y);
        else if (b.st === 'fight' && b.aim > 0.35) add(46, 'aim', 'Too slow', x, y);
        if (n - this.box < 60) add(52, 'boom', 'Boom', x, y); if (c > 1) add(24 + c * 17, 'many', MANY[c] ?? 'All of them at once', x, y); else add(12, 'one', g.st === 'dead' ? 'Lights out' : 'Night night', x, y);
        if (h.wounds > 0 && w.cleared === w.tick) add(44, 'last', 'Still standing', x, y);
      }
      if (b && g.st === 'yield' && b.st !== 'yield') add(20, 'yield', 'He\u2019d rather not', g.x, g.y - 0.9);
      const o = b ?? (this.was[i] = { st: g.st, aim: 0, t: 0, top: 0, fight: false }); o.st = g.st; o.aim = upright(g) ? g.aimT : 0; o.t = g.t;
    });
    for (const q of w.hostages) if (q.st === 'dead' && !this.dead.has(q.id)) { this.dead.add(q.id); add(-200, 'lost', ''); }
  }
  private dead = new Set<number>();
  /** The best of it: moments close together are one moment, and better for it. */
  cut(call: number, keep = 3): Clip[] {
    const l: Beat[][] = []; for (const b of this.beats) { const k = l[l.length - 1]; if (k && b.n - k[k.length - 1].n < TOGETHER && b.n - k[0].n < LONGEST - LEAD - TAIL) k.push(b); else l.push([b]); }
    return l.map((k): Clip => { const top = k.reduce((a, b) => (b.v > a.v ? b : a)), kinds = new Map<string, number>(); for (const b of k) if (b !== top && b.kind !== top.kind) kinds.set(b.kind, Math.max(kinds.get(b.kind) ?? -999, b.v)); const v = top.v + [...kinds.values()].reduce((a, q) => a + (q < 0 ? q : q * 0.4), 0); return { ...top, v, call, from: Math.max(0, k[0].n - LEAD), to: k[k.length - 1].n + (top.kind === 'death' ? 150 : TAIL) }; }).filter((c) => c.v >= 40).sort((a, b) => b.v - a.v).slice(0, keep);
  }
}
/** The week in a minute or so: the best few, not all alike, not all from one night, in the order they happened. */
export function pick(r: Reel, n = 6): Clip[] {
  const out: Clip[] = [], left = r.clips.slice(), worth = (c: Clip) => c.v * 0.6 ** out.filter((o) => o.kind === c.kind).length * 0.75 ** out.filter((o) => o.call === c.call).length;
  while (left.length && out.length < n) { left.sort((a, b) => worth(b) - worth(a)); out.push(left.shift()!); }
  return out.sort((a, b) => a.call - b.call || a.from - b.from);
}
/** How fast the film runs, 1 for as it happened: down to a crawl for the moment itself. */
export function pace(c: Clip, n: number): number { const d = n - c.n; return d < -26 ? 1 : d < -8 ? 1 - ((d + 26) / 18) * 0.78 : d < 22 ? 0.22 : d < 46 ? 0.22 + ((d - 22) / 24) * 0.78 : 1; }
/** How close the camera is: 0 for wide, 1 for right in there. */
export function close(c: Clip, n: number): number { const d = n - c.n, q = Math.max(0, Math.min(1, d < 0 ? 1 + d / 70 : 1 - (d - 30) / 60)); return q * q * (3 - 2 * q); }
