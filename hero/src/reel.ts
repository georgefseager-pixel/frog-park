import { H, type Pane } from './sim/level';
import { running } from './sim/courier';
import { FOES } from './sim/foes';
import { down, roomAt, upright, type Guard, type World } from './sim/sim';
import { PAIRS, UPS } from './sim/ups';
import { pounds, things } from './sim/wreck';
/** The week's best moments. This watches every call as it's played and marks anything worth seeing twice; the film itself is just the recording, played back. */
export interface Hit { n: number; v: number; x: number; y: number; /** Which man to keep an eye on afterwards. */ who?: number }
export interface Beat extends Hit { kind: string; line: string; /** Which way he was going. */ f?: number }
/** Part of a call: from and to in ticks, `n` for the moment itself, and everybody else who gets hit on the way. */
export interface Clip extends Beat { from: number; to: number; call: number; hits?: Hit[]; /** Where a second look at it would start. */ twice?: number }
export interface Call { day: number; name: string; s: string }
export interface Reel { v: string; calls: Call[]; clips: Clip[] }
export const blank = (v: string): Reel => ({ v, calls: [], clips: [] });
const TOGETHER = 100, LEAD = 66, TAIL = 54, LONGEST = 440;
/** Three floors is plenty. */ const fall = (d: number) => Math.min(d, 11), COUNT = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const BLOWS = ['tackle', 'drop', 'crash', 'wall'], MANY = ['', '', 'Two', 'Three', 'Four', 'Five', 'Six'];

/** What a power looks like at its best, and what there is to say about it. */
const TURNS: Record<string, [number, string]> = {
  punt: [66, 'Over the bar'], boot: [62, 'Goal kick'], tripped: [48, 'Double knot'], skid: [46, 'Caution, wet floor'], hexed: [42, 'Ribbit'], abduct: [48, 'Going up'], sink: [52, 'Ground floor'], drain: [42, 'Just a nibble'],
  rise: [44, 'Up you get'], snagged: [50, 'Hanging about'], melt: [38, 'Somebody open a window'], guise: [24, 'That\u2019s his good suit'], butt: [46, 'Goat'], bees: [42, 'Bees'], aped: [40, 'Guess who'], swat: [60, 'Hold still'], slap: [36, 'Order, order'], swapped: [36, 'After you'],
  magnet: [34, 'I\u2019ll take those'], lift: [36, 'Heads up'], huff: [36, 'Bless you'], holed: [50, 'Catch'],
  livewire: [44, 'Caution, live wires'], stuck: [44, 'Hold still'], gripped: [54, 'Hanging on'], splat: [54, 'Docking complete'], skylight: [62, 'Through the roof'], beamdown: [46, 'He\u2019s back'], haul: [50, 'Fetch'], panic: [38, 'Everybody out'], lugged: [50, 'Coming through'],
  tunnelhit: [66, 'Mind your head'], bridgehit: [64, 'Low bridge'],
  gobble: [60, 'Eating between meals'], spatout: [58, 'Send it back'], chomp: [72, 'No swimming'], stuffed: [60, 'Put away'], sniped: [70, 'Long distance'], warp: [58, 'Revolving door'], boing: [50, 'What goes up'], slammed: [44, 'No entry'], inched: [54, 'Knock knock'], flurried: [72, 'Blink and you\u2019ll miss it'], swung: [74, 'Knocked through'], hurled: [58, 'Fully furnished'], sip: [40, 'Milk and two sugars'], pocket: [24, 'Keep the change'], hatched: [46, 'An old friend'],
};
/** Things it's a shame to break, and worth watching you do it. */
const DEAR: Record<string, [number, string]> = {
  piano: [64, 'It was out of tune'], dino: [84, 'Extinct'], mummy: [58, 'More bandages'], statue: [42, 'Restoration work'], vase: [46, 'It was only Ming'], armour: [38, 'Man down'], banquet: [50, 'Dinner\u2019s off'], wine: [52, 'It was a good year'], bear: [44, 'Get stuffed'], tank: [52, 'Mind the fish'],
  servers: [48, 'Have you tried turning it off?'], van: [58, 'It was a rental'], ambulance: [66, 'Somebody call an ambulance'], scanner: [60, 'Results in six weeks'], dj: [50, 'Any requests?'], disco: [54, 'Mind your heads'], cannon: [56, 'The big finish'], engine: [52, 'We apologise for the delay'], forklift: [48, 'He had a licence for that'], bar: [40, 'Last orders'], barrels: [44, 'No smoking'], trophy: [34, 'Oh deer'],
};
export class Scout {
  beats: Beat[] = []; /** Was he running for it a moment ago? */ private ran = false; private was: { st: Guard['st']; aim: number; t: number; top: number; fight: boolean }[] = []; private glass: { n: number; x: number; y: number }[] = []; private falls: { n: number; x: number; y: number }[] = []; /** What's been broken lately, and what it cost. */ private mess: { n: number; cost: number }[] = []; private wall = -999; private box = -999; private tumbling = false; private top = 0;
  /** Whoever's in the air because of you: since when, and from where. */ private flying: ({ n: number; x: number; y: number } | null)[] = []; /** Things worth slowing down for that aren't worth a caption. */ private marks: Hit[] = []; /** Every time his feet left the ground on purpose. */ private leaps: number[] = []; private f = 1;
  private add(n: number, v: number, kind: string, line: string, x: number, y: number, who?: number) { this.beats.push({ n, v, kind, line, x, y, f: this.f, ...(who === undefined ? {} : { who }) }); }
  /** Call once a tick, straight after the step. `n` counts ticks from the start of the recording. */
  see(w: World, n: number) {
    const h = w.hero, r = (q: number) => Math.round(q * 100) / 100, add = (v: number, kind: string, line: string, x = h.x, y = h.y - 0.9, who?: number) => this.add(n, v, kind, line, r(x), r(y), who);
    if (h.st === 'air' || h.st === 'zip' || h.st === 'fly') this.top = Math.min(this.top, h.y); else if (h.st !== 'pin') this.top = h.y;
    if (Math.abs(h.vx) > 1) this.f = Math.sign(h.vx); if (h.leapt && !this.up) this.leaps.push(n); this.up = h.leapt;
    for (const e of w.ev) {
      if (e.k === 'glass') {
        this.glass.push({ n, x: e.x, y: e.y }); const out = w.guards.find((g) => !g.cop && (g.flung > 0 || g.st === 'ko' || g.st === 'pinned' || g.st === 'dead') && Math.hypot(g.x - e.x, g.y - 0.9 - e.y) < 1.7 && Math.abs(g.vx) + Math.abs(g.vy) > 2.5);
        if (out) { const p = w.lv.panes[e.id]; this.through.push({ n, i: out.id, p, d: Math.sign(p.flat ? (p.y0 + p.y1) / 2 - out.py + 0.8 : (p.x0 + p.x1) / 2 - out.px) || 1, both: h.st === 'pin' && h.g === out.id, was: roomAt(w.lv, out.px, out.py - 0.8) }); } if (h.leapt && Math.hypot(h.x - e.x, h.y - 0.9 - e.y) < 2) add(22, 'glass', 'He didn\u2019t knock', e.x, e.y);
      }
      if (e.k === 'wreck' && e.done) { const q = things(w.lv).find((o) => o.i === e.i), d = q && DEAR[q.k]; if (q && q.k !== 'lamp') { if (d) add(d[0], 'wreck', d[1], e.x, e.y); this.mess = [...this.mess.filter((o) => n - o.n < 70), { n, cost: q.cost }]; const c = this.mess.length, sum = this.mess.reduce((a, o) => a + o.cost, 0); if (c > 2) add(Math.min(78, 22 + c * 7 + Math.max(0, Math.log10(sum) - 3) * 9), 'mess', pounds(sum), e.x, e.y); } }
      if (e.k === 'shot' && e.g >= 0 && h.st === 'air' && Math.hypot(h.vx, h.vy) > 5) { const dx = e.x2 - e.x, dy = e.y2 - e.y, t = Math.max(0, Math.min(1, ((h.x - e.x) * dx + (h.y - 0.9 - e.y) * dy) / (dx * dx + dy * dy || 1))); if (!e.hit && Math.hypot(e.x + dx * t - h.x, e.y + dy * t - h.y + 0.9) < 0.95) add(33, 'missed', 'Missed'); }
      if (e.k !== 'fx') continue; const g = e.g !== undefined ? w.guards[e.g] : undefined;
      if (e.name === 'pounce' && !(h.st === 'pin' && h.g === e.g) && Math.hypot(h.x - e.x, h.y - 0.9 - e.y) > 1.7) { if (w.guards.some((o) => o.id !== e.g && o.flung > 0 && Math.hypot(o.x - e.x, o.y - 0.9 - e.y) < 2)) add(64, 'bowl', 'Strike', e.x, e.y, e.g); }
      else if (e.name === 'pounce') {
        const sp = Math.hypot(h.vx, h.vy), was = e.g !== undefined ? this.was[e.g] : undefined; add(Math.max(6, 24 + (sp - 9) * 4), 'tackle', was && was.st === 'fight' ? 'Too slow' : 'Evening', e.x, e.y, e.g);
        const drop = h.y - this.top, pane = this.glass.some((q) => n - q.n < 45 && Math.hypot(q.x - e.x, q.y - e.y) < 7);
        if (pane) add(58 + Math.max(0, drop) * 5, 'crash', 'Straight through the window', e.x, e.y, e.g); if (n - this.wall < 45) add(70, 'wall', 'Straight through the wall', e.x, e.y, e.g);
        if (drop > 2.6) add(Math.min(68, 34 + drop * 7), 'drop', drop > 5.5 ? 'From a very great height' : 'From above', e.x, e.y, e.g);
      }
      const turn = TURNS[e.name]; if (turn && !(e.name === 'tunnelhit' && e.g === undefined) && !(e.name === 'rise' && !g?.risen) && !(e.name === 'swapped' && !h.kit.includes('swap')) && !(e.name === 'holed' && e.v === undefined)) { add(turn[0], e.name, turn[1], e.x, e.y, e.g); if (e.name === 'abduct') this.marks.push({ n: n + 70, v: 24, x: r(e.x), y: r(e.y - 1.5) }); }
      if (e.name === 'chomped' || e.name === 'jaws') { const o = w.guards.find((q) => q.st === 'dead' && Math.hypot(q.x - e.x, q.y - 0.6 - e.y) < 0.8); if (o) add(76, 'eaten', e.name === 'jaws' ? 'In a while' : 'Feeding time', e.x, e.y, o.id); }
      if (e.name === 'snatched') add(54, 'snatched', 'That\u2019s not a banana', e.x, e.y, e.g); if (e.name === 'winded') add(60, 'winded', 'Down, boy', e.x, e.y);
      if (e.name === 'pounce' && w.wolf && Math.hypot(w.wolf.x - e.x, w.wolf.y - 0.6 - e.y) < 1.4) add(58, 'wolf', 'Good boy', e.x, e.y, e.g);
      if (e.name === 'pair' && UPS[PAIRS[e.v ?? -1]]) add(63, 'pair', UPS[PAIRS[e.v!]].name, e.x, e.y);
      if (e.name === 'smash') { this.wall = n; add(30, 'smash', 'That was a wall', e.x, e.y); }
      if (e.name === 'boom') this.box = n;
      if (e.name === 'toppled') { const n = w.guards.filter((q) => q.st === 'stun' && w.siege?.men[q.id]?.way === e.g && q.t > 1.2).length; if (n) add(58 + n * 10, 'topple', n > 1 ? 'Both of them were on it' : 'He was still on it', e.x, e.y); }
      if (e.name === 'casedrop' && this.ran && g) { const d = Math.abs(g.x - w.lv.parcel!.car.x) + Math.abs(g.y); add(d < 9 ? 88 : 70, 'caught', d < 9 ? 'He could nearly touch the car' : 'And where are you going?', e.x, e.y - 0.5, e.g); } if (e.name === 'stalled') add(84, 'stalled', w.courier?.car.bad === 1 ? 'One potato' : 'It was fine this morning', e.x, e.y - 0.5, e.g); if (e.name === 'rescued') add(66, 'rescued', 'Better late than never', e.x, e.y);
      if (e.name === 'crush' || e.name === 'plummet') add(56, 'fall', 'It\u2019s a long way down', e.x, e.y, e.g);
      if (e.name === 'road') add(56, 'fall', 'Mind the traffic', e.x, e.y, e.g); if (e.name === 'canopy' && (e.g ?? -1) >= 0) add(58, 'chute', 'He came prepared', e.x, e.y, e.g); if (e.name === 'touchdown') add(82, 'touchdown', 'Mind the parked cars', w.hero.x, w.hero.y - 0.8);
      if (e.name === 'shatter') add(50, 'ice', 'Into a hundred pieces', e.x, e.y);
      if (e.name === 'blocked' && (h.field > 0 || h.skin > 0)) add(26, 'blocked', 'Is that all?', e.x, e.y);
      if (e.name === 'scoop') add(38, 'chair', 'Have a seat', e.x, e.y, e.g); if (e.name === 'boo') add(30, 'boo', 'Boo', e.x, e.y, e.g);
      if (e.name === 'parry') add(48, 'parry', 'He swung first', e.x, e.y);
      if (e.name === 'clonk') { if (g) add(24, 'clonk', 'He\u2019d worn a helmet', e.x, e.y); else if (h.kit.includes('pan')) add(46, 'pan', 'Dinner\u2019s ready', e.x, e.y); }
      if (e.name === 'item' && (w.lv.goal?.k === 'bomb' || w.lv.goal?.k === 'stop') && w.fuse > 0 && w.fuse < 12) add(74, 'fuse', `${Math.max(1, Math.ceil(w.fuse))} ${Math.ceil(w.fuse) <= 1 ? 'second' : 'seconds'} left`, e.x, e.y);
      if (e.name === 'leave' && w.lv.goal?.k !== 'clear' && w.done && w.guards.some((q) => q.st === 'fight')) add(34, 'away', 'Gone', e.x, e.y - 0.9);
      if (e.name === 'death') add(1000, 'death', w.boom ? (w.place?.crash ? 'End of the line' : 'He nearly made it') : 'Could have gone better', e.x, e.y - 0.8);
    }
    if (h.tumble > 0 && !this.tumbling) add(54, 'stairs', 'Mind the stairs'); this.tumbling = h.tumble > 0;
    this.ran = running(w); w.guards.forEach((g, i) => {
      const b = this.was[i]; if (b && !g.cop && !down({ st: b.st } as Guard) && down(g) && b.st !== 'away') {
        const x = g.x, y = g.y - 0.7; this.falls = [...this.falls.filter((q) => n - q.n < 90), { n, x, y }]; const c = this.falls.length;
        if (g.boss && w.lv.goal?.v && w.guards.every((q) => !q.boss || down(q))) add(95, 'villain', `Goodnight, ${FOES[w.lv.goal.v].name}`, x, y, i);
        else if (b.st === 'threat') add(b.t < 1.6 ? 90 : 66, 'saved', b.t < 1.6 ? 'With a second to spare' : 'Nobody touches the hostages', x, y, i); else if (w.siege?.known && w.tick - w.siege.known.t < 90 && !w.siege.lost) add(62, 'guarded', 'Leave them alone', x, y, i);
        else if (b.st === 'fight' && b.aim > 0.35) add(34, 'aim', 'Too slow', x, y, i);
        if (n - this.box < 60) add(52, 'boom', 'Boom', x, y, i); if (c > 1) add(10 + c * 17, 'many', MANY[c] ? `${MANY[c]} ${n - this.falls[0].n < 24 ? 'at once' : 'down'}` : 'All of them', x, y, i); else add(12, 'one', g.st === 'dead' ? 'Lights out' : 'Night night', x, y, i);
        if (h.wounds > 0 && w.cleared === w.tick) add(44, 'last', 'Still standing', x, y, i);
      }
      const a = this.flying[i], sp = Math.hypot(g.vx, g.vy); if (!a) { if ((g.flung > 0 || g.spat > 0) && sp > 7 && g.st !== 'away' && g.gone <= 0) this.flying[i] = { n, x: g.x, y: g.y }; }
      else if ((n - a.n > 8 && Math.abs(g.vy) < 0.1 && sp < 4.5) || n - a.n > 200 || g.st === 'away') { // and that's him down
        this.flying[i] = null; const far = Math.abs(g.x - a.x), fell = g.y - a.y, v = 20 + far * 3 + Math.max(0, fall(fell)) * 5; if (g.st !== 'away' && (far > 5 || fell > 3)) { const k = Math.round(fell / H); this.add(a.n, Math.min(88, v), 'flight', k > 1 ? `${COUNT[k] ?? k} floors` : k > 0 ? 'Going down' : `${Math.round(far)} metres`, r(a.x), r(a.y - 0.9), i); this.marks.push({ n, v: Math.min(60, 14 + far * 2 + Math.max(0, fell) * 5), x: r(g.x), y: r(g.y - 0.4) }); }
      }
      if (b && g.st === 'yield' && b.st !== 'yield') add(20, 'yield', 'He\u2019d rather not', g.x, g.y - 0.9);
      const o = b ?? (this.was[i] = { st: g.st, aim: 0, t: 0, top: 0, fight: false }); o.st = g.st; o.aim = upright(g) ? g.aimT : 0; o.t = g.t;
    });
    // the glass going isn't enough: he has to go with it
    this.through = this.through.filter((q) => { const g = w.guards[q.i], p = q.p, c = [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2]; if (g.st === 'away' || g.gone > 0 || (p.flat ? g.y - 0.8 - c[1] : g.x - c[0]) * q.d < 0.4) return n - q.n < 30 && g.st !== 'away'; const now = roomAt(w.lv, g.x, g.y - 0.8); this.add(q.n, q.both ? 78 : 72, 'window', (p.flat ? (q.was < 0 ? 'Through the skylight' : 'Through the floor') : now < 0 ? 'Out of the window' : q.was < 0 ? 'In through the window' : 'Through the glass') + (q.both ? '. Both of them' : ''), r(c[0]), r(p.flat ? c[1] : g.y - 0.9), q.i); return false; });
    for (const q of w.hostages) if (q.st === 'dead' && !this.dead.has(q.id)) { this.dead.add(q.id); add(-200, 'lost', ''); }
  }
  private dead = new Set<number>(); private up = false; /** Whoever's on his way through a window. */ private through: { n: number; i: number; p: Pane; d: number; both: boolean; was: number }[] = [];
  /** The best of it: moments close together are one moment, and better for it. */
  cut(call: number, keep = 3): Clip[] {
    const l: Beat[][] = []; for (const b of this.beats.slice().sort((a, b) => a.n - b.n)) { const k = l[l.length - 1]; if (k && b.n - k[k.length - 1].n < TOGETHER && b.n - k[0].n < LONGEST - LEAD - TAIL) k.push(b); else l.push([b]); }
    return l.map((k): Clip => {
      const top = k.reduce((a, b) => (b.v > a.v ? b : a)), kinds = new Map<string, number>(); for (const b of k) if (b !== top && b.kind !== top.kind) kinds.set(b.kind, Math.max(kinds.get(b.kind) ?? -999, b.v)); const v = top.v + [...kinds.values()].reduce((a, q) => a + (q < 0 ? q : q * 0.4), 0);
      // if it's about a man going down, the moment is when he was hit
      const blow = top.who === undefined ? undefined : k.filter((b) => BLOWS.includes(b.kind) && b.who === top.who && b.n <= top.n && b.n > top.n - 50).pop(), { n, x, y, f, who } = blow ?? top;
      // it opens on something, not on him walking about, and it stays till whoever's in the air has come down
      const good = k.filter((b) => b === top || b === blow || (b.v >= 20 && b.n > n - 130 && b.n < Math.max(n, top.n) + 100)), pane = k.filter((b) => b.kind === 'glass' && b.n < n && b.n > n - 14).pop(), first = good[0].n, end = good[good.length - 1].n, down = this.marks.filter((m) => m.n > first && m.n < end + 110), hits: Hit[] = []; for (const q of [{ ...top, n, x, y }, ...[...good, ...down].sort((a, b) => b.v - a.v)]) if (!hits.some((o) => Math.abs(o.n - q.n) < 14)) hits.push({ n: q.n, v: q.v, x: q.x, y: q.y, ...(q.who === undefined ? {} : { who: q.who }) });
      return { kind: top.kind, line: top.line, n, x, y, f, twice: pane ? pane.n - 3 : n - 9, ...(who === undefined ? {} : { who }), v, call, hits: hits.sort((a, b) => a.n - b.n), from: Math.max(0, Math.min(first - LEAD, ...this.leaps.filter((q) => q < first && q > first - 130).slice(-1).map((q) => q - 22))), to: Math.max(end + (top.kind === 'death' ? 150 : TAIL), ...down.map((m) => m.n + 34)) };
    }).filter((c) => c.v >= 40).sort((a, b) => b.v - a.v).slice(0, keep);
  }
}
/** For when it happens twice in one week. */
const MORE: Record<string, string> = { 'Straight through the window': 'Another window', 'Straight through the wall': 'Another wall', 'Out of the window': 'And him', 'Out of the window. Both of them': 'And those two', 'Through the skylight': 'Another skylight', 'In through the window': 'And him', 'From above': 'Above again', 'From a very great height': 'Not much lower', 'Mind the stairs': 'And those stairs', Strike: 'Strike two', 'Going down': 'Also going down', 'Two down': 'Another two', 'Three down': 'Another three', 'Four down': 'Another four', 'Two at once': 'Two more', 'Three at once': 'Three more', 'Too slow': 'Also too slow', Evening: 'Evening, again', 'Over the bar': 'Off the post', Goat: 'Same goat' };
/** The week in a minute or so: the best few, not all alike, not all from one night, in the order they happened. */
export function pick(r: Reel, n = 6): Clip[] {
  const out: Clip[] = [], left = r.clips.slice(), worth = (c: Clip) => c.v * 0.6 ** out.filter((o) => o.kind === c.kind).length * 0.75 ** out.filter((o) => o.call === c.call).length;
  while (left.length && out.length < n) { left.sort((a, b) => worth(b) - worth(a)); out.push(left.shift()!); }
  const said = new Set<string>(); return out.sort((a, b) => a.call - b.call || a.from - b.from).map((c) => { const line = (said.has(c.line) && MORE[c.line]) || c.line; said.add(c.line); return { ...c, line }; });
}
const ease = (q: number) => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** How fast time goes `d` ticks from somebody being hit: it winds down as it comes, all but stops, and lets go again. `big` is nothing to one. */
function dip(d: number, big: number): number {
  const lead = 10 + 26 * big, slow = mix(0.62, 0.3, big), stop = mix(0.42, 0.085, big), after = mix(0.55, 0.28, big), hold = 3 + 13 * big, out = hold + 12 + 14 * big;
  return d < -lead || d > out ? 1 : d < -3 ? mix(slow, 1, ease((-3 - d) / (lead - 3))) : d < 0 ? mix(stop, slow, -d / 3) : d < 3 ? stop : d < 7 ? mix(stop, after, (d - 3) / 4) : d < hold ? after : mix(after, 1, ease((d - hold) / (out - hold)));
}
/** How fast the film runs, 1 for as it happened: down to a crawl for the moment itself, and a hitch for everything else that lands. The second look at it is slower on the way in. */
export function pace(c: Clip, n: number, again = false): number { let v = dip(n - c.n, c.v >= 62 ? 1 : 0.82); for (const q of c.hits ?? []) if (q.n !== c.n) v = Math.min(v, dip(n - q.n, Math.max(0.05, Math.min(0.42, (q.v - 18) / 110)))); return again && n < c.n ? Math.min(v, 0.22) : v; }
/** Real seconds from here to the moment itself. */
export function until(c: Clip, n: number, again = false): number { let t = 0; for (let i = n; i < c.n; i++) t += 1 / 60 / pace(c, i, again); return t; }
/** How close the camera is: 0 for wide, 1 for right in there. */
export function close(c: Clip, n: number): number { const d = n - c.n; return ease(d < 0 ? 1 + (d + 3) / 40 : 1 - (d - 22) / 46); }
/** Where to look, how much to take in (1 is the usual), how far to lean, and how close in it is. */
export interface Framing { x: number; y: number; z: number; tilt: number; k: number }
interface Spot { x: number; y: number }
/** Metres from top to bottom when z is 1, and how much of that shows between the black bars. */
export const TALL = 9.2, SHOWN = 0.76; const keep = (c: number, at: number, r: number) => Math.max(at - r, Math.min(at + r, c));
/** How much bigger the picture has to be so that leaning it leaves no gaps. */
export const lean = (a: number, asp: number): number => Math.cos(a) + Math.max(asp, 1 / asp) * Math.abs(Math.sin(a));
/** What's in the picture: him and whoever's about to get it, then the two of them, then whoever's left in the air. `man` finds somebody, `asp` is how wide the picture is for its height. */
export function frame(c: Clip, n: number, h: Spot, man: (i: number) => Spot | null, asp: number, again = false): Framing {
  const d = n - c.n, dead = c.kind === 'death', m = c.who === undefined || dead ? null : man(c.who), near = Math.hypot(c.x - h.x, c.y - h.y + 0.9), apart = c.kind === 'bowl' || c.kind === 'window' ? 0 : ease((near - 2.2) / 3.2), k = close(c, n) * (d < 0 ? ease((again ? 1.9 : 1.3) - near / 7) : 1) * (1 - apart); // done from across the room, it needs the room
  const tilt = (again ? -0.07 : 0.045) * (c.f ?? 1) * ease(d < 0 ? 1 + d / 30 : 1 - (d - 22) / 46) * (c.v >= 55 || again ? 1 : 0.5), big = lean(tilt, asp);
  // everybody who ought to be in it, and how much
  const off = m && d > 0 ? ease((d - 2) / 16) * ease((Math.hypot(m.x - h.x, m.y - h.y) - 0.8) / 1.8) : 0, l = [{ x: h.x, y: h.y - 0.95, u: 1 - off * (0.7 + 0.3 * ease((m ? Math.hypot(m.x - h.x, m.y - h.y) - 4 : 0) / 5)) }];
  for (const q of c.hits ?? [c]) {
    const t = n - q.n, o = t > 0 && q.who !== undefined ? man(q.who) : null, b = o ? { x: o.x, y: o.y - 0.7 } : { x: q.x, y: q.y };
    const u = (t < 0 ? ease(1 + t / 50) : q.n === c.n ? Math.max(off, ease(1 - t / 44)) : ease(1 - t / 36)) * (o && q.n === c.n ? 1 : ease(1 - (Math.hypot(b.x - h.x, b.y - h.y + 0.9) - 9) / 8)); if (u > 0) l.push({ ...b, u });
  }
  const W = l.reduce((a, q) => a + q.u, 0);
  let x = l.reduce((a, q) => a + q.x * q.u, 0) / W, y = l.reduce((a, q) => a + q.y * q.u, 0) / W, z = 0; const X = (TALL * asp) / 2 / big, Y = (TALL * SHOWN) / 2 / big;
  for (const q of l) z = Math.max(z, (Math.sqrt(q.u) * Math.abs(q.x - x) + 1.6) / X, (Math.sqrt(q.u) * Math.abs(q.y - y) + 1.35) / Y);
  z = mix(Math.max(0.62, Math.min(1.2, z)), Math.max(dead ? 0.42 : again ? 0.37 : 0.45, Math.min(0.66, z * 0.9)), k);
  // whoever it's about is never out of it
  const [rx, ry] = [Math.max(0.2, X * z - 1.3), Math.max(0.1, Y * z - 1.15)]; x = mix(keep(x, h.x, rx), m ? keep(x, m.x, rx) : x, off); y = mix(keep(y, h.y - 0.95, ry), m ? keep(y, m.y - 0.7, ry) : y, off);
  return { x, y, z, k, tilt };
}
