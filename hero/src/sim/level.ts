import type { PowerId } from './powers';
import type { Parcel } from './parcel';
import type { Blimp } from './blimp';
import type { Mech } from './mech';
import type { Road } from './road';
import { FOES, soreOf, squadOf, trapOf, type FoeId } from './foes';
import type { Lair } from './lair';
import { isEase, type Ease } from './ease';
export interface Rect { x0: number; y0: number; x1: number; y1: number }
export interface Solid extends Rect { k: 'ground' | 'out' | 'slab' | 'wall' | 'hut' | 'skip' | 'jib' | 'hull' | 'engine' | 'car' | 'load' | 'cab' | 'cargo' | 'trap' | 'skin' | 'gate' | 'net'; /** On the road: which of them it's part of. Of the trapdoors: which. */ n?: number }
export interface Room extends Rect { name: string; on: boolean; sw: number; style: string }
export interface Pane extends Rect { flat: boolean }
export interface DoorDef { x: number; y: number; h: number }
export interface Stair { x0: number; y0: number; x1: number; y1: number; /** Straight up at `x0`, and a step across to `x1` at the top. */ ladder?: boolean }
/** Where the step across starts. */
export const RUNGS = 0.86;
/** Where somebody is on a flight or a ladder. `t`: 0 at the bottom, 1 at the top. */
export const along = (s: Stair, t: number): [number, number] => [s.ladder ? s.x0 + ((s.x1 - s.x0) * Math.max(0, t - RUNGS)) / (1 - RUNGS) : s.x0 + (s.x1 - s.x0) * t, s.y0 + (s.y1 - s.y0) * t];
/** How long one takes. `base`: how long the usual flight takes him. */
/** How long it takes to climb. Down a ladder you just let go and slide. */
export const lap = (s: Stair, base: number, dir = 1) => (s.ladder ? (base * (dir > 0 ? 1.35 : 0.78) * (s.y0 - s.y1)) / H : base * Math.max(1, (s.y0 - s.y1) / H));
export interface Span { y: number; x0: number; x1: number }
export interface Pipe { x: number; y0: number; y1: number; side: number }
export type Kind = 'gun' | 'thug' | 'shot' | 'look' | 'taker' | 'snipe';
export interface GuardDef { x: number; y: number; f: number; a: number; b: number; wait: number; kind: Kind; /** One of Mister Everyman's copies. */ fake?: boolean; /** Not up yet: asleep in the ward, or still to come out of the copier. */ off?: 'bed' | 'copy' }
export interface Spot { x: number; y: number }
/** What you're there for. Taking everyone down always does it too. `what` is the thing or the person. */
export type GoalKind = 'clear' | 'free' | 'steal' | 'boss' | 'bomb' | 'lord' | 'out' | 'keep' | 'courier' | 'stop';
/** A way in from outside, for a man with a ladder. `x0`: where he starts; `x1`: the end of the ladder; `in`: where he's standing once he's through; `side`: which side of the building. */
export interface Breach { k: 'door' | 'ladder' | 'plank'; side: number; x0: number; y0: number; x1: number; y1: number; in: Spot; pane?: number; door?: number }
/** Somebody they'd rather didn't talk, the ways they can get at them, and who comes when. `quiet`: seconds before the first of them. */
export interface Siege { who: string; /** What they saw, in a sentence. */ why: string; at: Spot; ways: Breach[]; waves: { way: number; men: number[] }[][]; quiet: number }
/** What one of them does with his day, if he doesn't just walk up and down. */
export type Habit = 'rounds' | 'smoke' | 'phone' | 'telly' | 'nap' | 'chat' | 'cards' | 'tea' | 'door' | 'fish' | 'feed' | 'sick';
/** Somewhere to stand, and which way to look. */
export interface Stop { x: number; y: number; f: number }
/** `stops`: where he goes, in order; for a man who's one of a pair or more, where he'd look round if the others went missing. `pane`: the window he smokes at. `set`: which of the arrangements below he's part of. */
export interface Rota { k: Habit; stops: Stop[]; pane?: number; set?: number; /** Which animals, for each stop. */ pens?: number[] }
/** Something two or more of them do together. `at`: where each of them stands or sits; `every`: seconds between; `wait`: how long before somebody wonders where somebody is. */
export interface Meet { k: 'chat' | 'cards' | 'tea' | 'door'; men: number[]; x: number; y: number; at: Stop[]; first: number; every: number; wait: number }
export interface Goal { k: GoalKind; what: string; boss?: number; /** Which villain, and where the other one is if there are two. */ v?: FoeId; two?: number; /** For a Pacifist: from this item on, they're evidence, and finding it all will do instead. */ proof?: number; /** Seconds before it gets there. */ secs?: number }
/** What there is to know about something that's on its way. */
export const dueLine = (g: Goal, n: number) => g.what === 'clouds' ? `${['', 'One gas valve', 'Two gas valves', 'Three gas valves'][n]}. ${g.secs}\u00a0seconds.` : `${g.what[0].toUpperCase() + g.what.slice(1)} in ${g.secs} seconds. ${['', 'One control panel', 'Two control panels', 'Three control panels'][n]} to switch off.`;
/** What to say about whoever's got it. */
export const parcelLine = (what: string) => `One of them has the ${what}.`;
/** What else there is to know before you go: the police are coming to one of these, and he'll be going from the other. */
export const SLOWER = ' So are the police, but slower.', BOLTS = ' He\u2019ll run if he knows you\u2019re there.';
export const goalLine = (l: Level): string => { const g = l.goal; return g?.k === 'out' ? 'Get out' : g?.k === 'keep' ? `Protect ${g.what}` : g?.k === 'courier' ? `Get the ${g.what} off the courier` : !g || g.k === 'clear' ? 'Take them all down' : g.k === 'free' ? 'Free the hostages' : g.k === 'steal' ? `Recover the ${g.what}` : g.k === 'boss' || g.k === 'lord' ? `Take down ${g.what}${g.proof === undefined ? '' : ', or find the evidence'}` : g.k === 'stop' ? (g.what === 'clouds' ? 'Bring down the blimp' : 'Stop the mech') : 'Defuse the bombs'; };
/** On the move: which way, how high the tunnels are, when they come (in seconds), and when a couple more get on. */
export interface Rail { f: number; ceil: number; tunnels: number[]; stop: number; more: number; on: Spot; /** Where you catch hold if you come off. */ back: { pipe: number } }
export interface Crane { x: number; w: number; h: number; y: number; jib: number; mast: number; lever: Spot }
export interface Wheel { x: number; y: number; r: number; n: number }
/** Something tied up. `f`: which way it points; `lid`: the top of it. */
export interface Ship { k: 'freighter' | 'boxes' | 'trawler' | 'sub' | 'ferry' | 'yacht'; x0: number; x1: number; f: number; lid: number }
/** What there is at a fair, besides the wheel: a run of track, a slide round a tower. */
export interface Ride { k: 'coaster' | 'tower' | 'carousel'; x0: number; x1: number; y0: number; pts?: number[] }
/** What's on tonight. */
export type Play = 'panto' | 'opera' | 'mystery' | 'tragedy';
/** A square of the stage that opens. */
export interface Trap { x0: number; x1: number; y: number }
/** Scenery, hung up out of sight. `y`: the bottom of it; `top`: what it hangs off; `floor`: what it lands on; `rope`: where that's tied off. */
export interface Fly { x: number; w: number; h: number; y: number; top: number; floor: number; rope: number; k: number }
/** Rows of people, and which way they're looking. */
export interface Seats { y: number; x0: number; x1: number; f: number }
/** There's a play on. `rail`: the floor the ropes are tied off at, how high the gallery over it is, and which side of the ropes that is. `lip`: the edges the audience is on the other side of. */
export interface Show { play: Play; title: string; stage: Rect; house: Rect[]; lip: { x: number; f: number }[]; traps: Trap[]; lever: Spot; flies: Fly[]; rail: { y: number; up: number; side: number; edge: number }; seats: Seats[]; pit?: Rect }
/** What somebody does with being let out. `stay`: he isn't coming. `quiet`: nobody's quite sure. */
export type Crime = 'assault' | 'fraud' | 'escape' | 'informing' | 'stay' | 'quiet';
/** One man's cell, in the wall at the back. */
export interface Cell { x: number; y: number; /** Still in there: what he's got on, and how he passes the time. Neither of them tells you what he'll do. */ who?: { wear: number; pass: number } }
/** Bars that come down out of the ceiling. `y`: the floor they come down to. */
export interface Gate { x: number; y: number; h: number }
/** The tower the searchlight's on. It hangs off whichever side it's pointing: `w` is how far out. `lo` and `hi`: how near its own feet it looks, and how far up. */
export interface Lamp { x: number; y: number; w: number; lo: number; hi: number; man: number; at: Spot }
/** A prison. `alarms`: handles on the wall; `panel`: the lever that opens every cell; `nets`: strung across the drop; `dig`: every corner of a tunnel, from the cell it starts in; `chute`: where the washing goes in and where it comes out; `legs`: what's holding a tower up. */
export interface Nick { cells: Cell[]; gates: Gate[]; alarms: Spot[]; panel?: Spot; nets: { x0: number; x1: number; y: number }[]; lamp?: Lamp; dig?: Spot[]; /** It starts under one of these, not behind a poster. */ horse?: boolean; chute?: [Spot, Spot]; legs?: Rect }
/** Things at the zoo that would eat you. */
export type Beast = 'lion' | 'tiger' | 'bear' | 'croc';
/** Somewhere they live, with a rail round it. `y`: the floor; `lip`: how high the ground is on each side; `den`: where they go in; `wade`: past here it's water; `meat`: where the bucket is. */
export interface Pen { k: Beast; n: number; x0: number; x1: number; y: number; lip: [number, number]; den: number; wade?: [number, number]; meat: Spot }
/** Something that can be let out: where the pen is, how high, and where the gate is. */
export interface Hutch { x0: number; x1: number; y: number; top: number; gate: number }
/** Everything that lives here. `glass`: bits of floor you can see through. */
export interface Zoo { pens: Pen[]; glass: number[]; goat: Hutch; apes?: Hutch & { n: number }; birds?: { x0: number; x1: number; y: number; n: number }; /** To look at, from behind a fence. */ big: { k: 'elephant' | 'giraffe' | 'zebra' | 'penguin'; x0: number; x1: number; y: number }[] }
export interface Outdoors { zoo?: Zoo; ships?: Ship[]; rides?: Ride[]; rail?: Rail; road?: Road; /** It's walking. */ mech?: Mech; /** It's flying. */ blimp?: Blimp; crane?: Crane; wheel?: Wheel; /** Deep water, all with the same surface. */ sea?: number; water?: Rect[]; /** Floor that throws you back. */ bounce?: Rect[] }
/** Somewhere you live in and it does the moving, a long way off the ground. */
export const craft = (l: Level): Mech | Blimp | undefined => l.out?.mech ?? l.out?.blimp;
export interface Level {
  /** Nobody's here but you: what you've come to try out. */ lab?: PowerId;
  /** Generated buildings carry these; the hand-made ones are looked up by id. */
  /** Every officer who might turn up, by the car at x. `here`: already outside when you arrive. */
  police?: { x: number; here: boolean; /** No road to it: they come by helicopter. */ air?: boolean };
  /** You wake up here, tied to a chair. */ jail?: 'cells' | 'den'; /** And in front of something: whose it is, where the chair is, which way the door is, how wide the room is, and where he goes afterwards. */ trap?: { by: FoeId; x: number; y: number; f: number; x0: number; x1: number; lift: number }; /** You were in his, and got out. */ sore?: FoeId;
  /** Out of doors, and what's peculiar to it. */ out?: Outdoors; /** What a villain's done with the place. */ lair?: Lair; /** What's on. */ show?: Show; /** Who's locked up in it, and what with. */ nick?: Nick; /** They're on their way to you. */ siege?: Siege; /** What you came for is on one of them. */ parcel?: Parcel;
  /** How hard it is, if it isn't the usual. */ ease?: Ease; /** Who's got men on call tonight. Nobody tells you. */ squad?: FoeId; place?: string; them?: string; danger?: number; goal?: Goal; items?: Spot[]; music?: boolean; sort?: string; /** Tonight only: things the city hasn't otherwise learned to do. */ extra?: ('helmet' | 'boards' | 'torch')[];
  id: string; name: string; /** What shape it is, in a word: two with the same one look alike. */ plan?: string; brief: string; call: string; solids: Solid[]; hostages: Spot[]; safe: Spot; exits: Spot[]; deep: number; training?: boolean; /** Lit from end to end, outdoors too. */ bright?: boolean; /** No way off the edge of the map. */ sealed?: boolean; balconies: { x0: number; x1: number; y: number }[]; rooms: Room[]; panes: Pane[]; doors: DoorDef[]; stairs: Stair[];
  /** What each of them does all day, by number, and what they do together. */ rota?: (Rota | undefined)[]; meets?: Meet[];
  spans: Span[]; pipes: Pipe[]; guards: GuardDef[]; start: { x: number; y: number }; bounds: Rect;
  building: Rect; props: { k: string; x: number; y: number; f?: number }[];
}

// Metres. y grows downwards; a floor's y is the surface you stand on.
/** Rooms with no walls to them. */
export const OPEN = new Set(['raw', 'deck', 'yard', 'midway', 'wagon', 'park']);
/** Where the lights hang in a room. */
export const lamps = (r: { x0: number; x1: number }): number[] => { const W = r.x1 - r.x0, n = Math.max(1, Math.round(W / 4.4)); return Array.from({ length: n }, (_, k) => r.x0 + (W * (k + 0.5)) / n); };
/** Has it got walls and a ceiling? */
export const walled = (r: { style: string }) => !OPEN.has(r.style);
const within = (l: readonly Room[], x: number, y: number) => l.some((r) => walled(r) && x > r.x0 - 0.05 && x < r.x1 + 0.05 && y > r.y0 && y < r.y1);
/** A window on to the outside, and not from one room into another. */
export const outer = (l: readonly Room[], p: { x0: number; x1: number; y1: number }) => within(l, p.x0 - 0.7, p.y1 - 0.6) !== within(l, p.x1 + 0.7, p.y1 - 0.6);
/** Shuffled. Everybody rolls once and then they're put in order: a comparator that rolls gives a different answer in every browser. */
export const deal = <X>(r: () => number, l: readonly X[]): X[] => l.map((v) => ({ v, k: r() })).sort((a, b) => a.k - b.k).map((q) => q.v);
/** The one that comes out lowest. */
export const least = <X>(l: readonly X[], f: (v: X) => number): X => l.map((v) => ({ v, k: f(v) })).reduce((a, b) => (b.k < a.k ? b : a)).v;
export const H = 3.4, SLAB = 0.3, WALL = 0.3, DOOR = 2.3;
/** How many officers come. */
export const SQUAD = 3;
export const F = [0, -H, -2 * H, -3 * H, -4 * H, -5 * H];

export class Builder {
  solids: Solid[] = []; panes: Pane[] = []; doors: DoorDef[] = []; rooms: Room[] = []; balconies: { x0: number; x1: number; y: number }[] = [];
  box(k: Solid['k'], x0: number, y0: number, x1: number, y1: number) { this.solids.push({ k, x0, y0, x1, y1 }); }
  slab(x0: number, x1: number, y: number) { this.box('slab', x0, y, x1, y + SLAB); }
  wall(x: number, y: number) { this.box('wall', x, y - H + SLAB, x + WALL, y); }
  /** A wall with a door in it. */
  door(x: number, y: number) { this.box('wall', x, y - H + SLAB, x + WALL, y - DOOR); this.doors.push({ x: x + WALL / 2, y, h: DOOR }); }
  /** A wall that is mostly window. */
  window(x: number, y: number) { this.box('wall', x, y - H + SLAB, x + WALL, y - 2.65); this.box('wall', x, y - 0.3, x + WALL, y); this.panes.push({ x0: x + 0.1, y0: y - 2.65, x1: x + 0.2, y1: y - 0.3, flat: false }); }
  skylight(x0: number, x1: number, y: number) { this.panes.push({ x0, y0: y + 0.08, x1, y1: y + 0.2, flat: true }); }
  balcony(x0: number, x1: number, y: number) { this.slab(x0, x1, y); this.balconies.push({ x0, x1, y }); }
  room(name: string, y: number, x0: number, x1: number, sw: number, on: boolean, style: string, h = H) { this.rooms.push({ name, x0, x1, y0: y - h + SLAB, y1: y, sw, on, style }); }
}
const g = (kind: Kind, x: number, y: number, f: number, a: number, b: number, wait: number): GuardDef => ({ kind, x, y, f, a, b, wait });
const p = (k: string, x: number, y: number) => ({ k, x, y });

/** 14 Mercer Street: six men, four floors, nobody else to worry about. */
export function mercer(): Level {
  const W = 26, b = new Builder();
  b.box('ground', -40, 0, 70, 12); b.box('out', -20, -8.3, -6, 0); b.box('out', -20, -11.4, -15, -8.3); b.box('out', 36, -9, 50, 0);
  b.slab(0, W, F[1]); b.slab(0, 10, F[2]); b.slab(13.2, W, F[2]); b.balcony(W, 29, F[2]); b.slab(0, W, F[3]); b.balcony(W, 29, F[3]); b.slab(0, 13, F[4]); b.slab(16, W, F[4]); b.skylight(13, 16, F[4]);
  b.box('hut', 20.5, F[4] - 2.4, 24, F[4]); b.box('skip', 31.5, -1.3, 34, 0);
  b.door(0, 0); b.door(9.5, 0); b.door(17, 0); b.door(W - WALL, 0);
  b.window(0, F[1]); b.door(16.5, F[1]); b.window(W - WALL, F[1]);
  b.window(0, F[2]); b.door(9.7, F[2]); b.door(W - WALL, F[2]);
  b.window(0, F[3]); b.door(8.2, F[3]); b.door(W - WALL, F[3]);
  b.room('Lobby', 0, WALL, 9.5, 8.9, true, 'lobby'); b.room('Storage', 0, 9.8, 17, 10.4, false, 'store'); b.room('Loading bay', 0, 17.3, W - WALL, 17.9, true, 'bay');
  b.room('Office', F[1], WALL, 16.5, 15.9, true, 'office'); b.room('Archive', F[1], 16.8, W - WALL, 17.4, false, 'store');
  b.room('Study', F[2], WALL, 9.7, 9.1, true, 'gallery'); b.room('Gallery', F[2], 10, W - WALL, 14, true, 'gallery');
  b.room('Bedroom', F[3], WALL, 8.2, 7.6, false, 'bed'); b.room('Penthouse', F[3], 8.5, W - WALL, 9.1, true, 'pent');
  return {
    ...b, id: 'mercer', name: '14 Mercer Street', brief: 'Six men.', call: 'Six men.', deep: 0,
    stairs: [{ x0: 4.4, y0: F[0], x1: 7, y1: F[1] }, { x0: 4.4, y0: F[1], x1: 7, y1: F[2] }, { x0: 22.6, y0: F[1], x1: 20, y1: F[2] }, { x0: 6.4, y0: F[2], x1: 3.8, y1: F[3] }],
    spans: [{ y: F[0], x0: -5.6, x1: 31.2 }, { y: F[1], x0: 0.6, x1: W - 0.6 }, { y: F[2], x0: 0.6, x1: 9.3 }, { y: F[2], x0: 13.5, x1: 28.7 }, { y: F[3], x0: 0.6, x1: 28.7 }],
    pipes: [{ x: 29.32, y0: F[3], y1: 0, side: -1 }, { x: -5.69, y0: -8.3, y1: 0, side: -1 }],
    guards: [g('gun', 7.6, F[0], -1, 3, 7.8, 3.2), g('thug', 23, F[0], -1, 18.8, 24.4, 2), g('gun', 9, F[1], 1, 2.2, 14.6, 1.6), g('gun', 6.5, F[2], 1, 1.7, 8.6, 2.2), g('gun', 19, F[2], 1, 14.6, 24.4, 2), g('gun', 14.6, F[3], 1, 10.6, 23.5, 2.6)],
    hostages: [], safe: { x: -4.6, y: 0 }, exits: [{ x: -14.3, y: -8.3 }, { x: 35.1, y: 0 }],
    start: { x: -10, y: -8.3 }, bounds: { x0: -19, y0: -24, x1: 40, y1: 3 }, building: { x0: 0, y0: F[4], x1: W, y1: 0 },
    props: [p('desk', 2.6, F[0]), p('plant', 1.1, F[0]), p('crates', 13.6, F[0]), p('crates', 16, F[0]), p('van', 21.6, F[0]), p('desk', 3.2, F[1]), p('desk', 9.6, F[1]), p('desk', 12.8, F[1]), p('plant', 15, F[1]), p('shelf', 18.8, F[1]), p('shelf', 24.4, F[1]),
      p('art', 2, F[2]), p('art', 15.2, F[2]), p('statue', 17.2, F[2]), p('art', 23.2, F[2]), p('plant', 25, F[2]), p('bed', 5.9, F[3]), p('sofa', 12, F[3]), p('safe', 21.4, F[3]), p('plant', 25, F[3]), p('art', 17.6, F[3])],
  };
}

/** Halcyon Savings: a robbery in progress. A tall banking hall, a vault underneath, and a broken lift between them. */
export function bank(): Level {
  const W = 35, B = H, b = new Builder();
  b.box('ground', -40, 0, 8, 14); b.box('ground', 8, B, W, 14); b.box('ground', W, 0, 80, 14); b.box('ground', 30.4, SLAB, W, B);
  b.box('out', -20, -5.5, -6, 0); b.box('out', 41, -10, 55, 0);
  b.slab(8, 27.6, 0); b.slab(30.4, W, 0); b.slab(0, 5, F[1]); b.slab(18, 27.6, F[1]); b.slab(30.4, W, F[1]);
  b.slab(0, 8, F[2]); b.slab(11, 27.6, F[2]); b.slab(30.4, W, F[2]); b.skylight(8, 11, F[2]); b.skylight(27.6, 30.4, F[2]); b.box('hut', 22.6, F[2] - 1.5, 25, F[2]);
  b.door(0, 0); b.window(0, F[1]); b.door(18, 0); b.window(18, F[1]); b.door(27.3, 0); b.door(27.3, F[1]); b.door(27.3, B); b.door(30.4, 0); b.door(30.4, F[1]); b.door(W - WALL, 0); b.window(W - WALL, F[1]);
  b.room('Banking hall', 0, WALL, 18, 17.4, true, 'lobby', 2 * H); b.room('Back office', 0, 18.3, 27.3, 18.9, true, 'office'); b.room('Corridor', 0, 30.7, W - WALL, 31.4, true, 'bay');
  b.room('Manager', F[1], 18.3, 27.3, 26.7, true, 'pent'); b.room('Staff room', F[1], 30.7, W - WALL, 31.4, false, 'bed'); b.room('Vault', B, 8, 27.3, 26.7, true, 'store'); b.room('Lift shaft', B, 27.6, 30.4, 30, false, 'bay', 3 * H);
  return {
    ...b, id: 'bank', name: 'Halcyon Savings', brief: 'Seven men, three hostages.', call: 'Seven men, three hostages. The hostage-taker shoots if he sees you.', deep: B,
    stairs: [{ x0: 1.6, y0: 0, x1: 4.2, y1: F[1] }, { x0: 20, y0: 0, x1: 22.6, y1: F[1] }, { x0: 23.2, y0: B, x1: 25.8, y1: 0 }],
    spans: [{ y: 0, x0: -5.6, x1: 27 }, { y: 0, x0: 31, x1: 40.6 }, { y: F[1], x0: 0.6, x1: 4.7 }, { y: F[1], x0: 18.6, x1: 27 }, { y: F[1], x0: 31, x1: W - 0.6 }, { y: B, x0: 8.4, x1: 30.1 }, { y: F[2], x0: 11.3, x1: 22.2 }],
    pipes: [{ x: -5.69, y0: -5.5, y1: 0, side: -1 }, { x: W + 0.31, y0: F[2], y1: 0, side: -1 }],
    guards: [g('shot', 6.4, 0, -1, 4.4, 7, 5), g('taker', 14, 0, -1, 13.6, 15.4, 4), g('gun', 24, 0, 1, 19.4, 26.4, 1.8), g('thug', 21, F[1], 1, 19.4, 26, 2.4), g('look', 14, F[2], -1, 12, 21.6, 3.4), g('gun', 17, B, 1, 11, 22.5, 2.2), g('thug', 11, B, 1, 9.4, 15, 3)],
    hostages: [{ x: 13, y: 0 }, { x: 16.1, y: 0 }, { x: 9.4, y: B }], safe: { x: -4.6, y: 0 }, exits: [{ x: -14.5, y: -5.5 }, { x: 39.8, y: 0 }],
    start: { x: -10, y: -5.5 }, bounds: { x0: -19, y0: -20, x1: 54, y1: 6 }, building: { x0: 0, y0: F[2], x1: W, y1: 0 },
    props: [p('plant', 1.2, 0), p('counter', 10.2, 0), p('counter', 14.6, 0), p('art', 3, F[1]), p('desk', 21.6, 0), p('desk', 25, 0), p('desk', 24.6, F[1]), p('art', 21, F[1]), p('plant', 19.2, F[1]), p('sofa', 32.8, F[1]), p('crates', 33.4, 0), p('cash', 12.4, B), p('cash', 18.4, B), p('safe', 15, B), p('safe', 21, B)],
  };
}

/** Calloway Flats: five floors of neighbours, one staircase, and a siege at the top. */
export function flats(): Level {
  const W = 18, b = new Builder(), y = (i: number) => F[i];
  b.box('ground', -40, 0, 70, 12); b.box('out', -20, -10, -6, 0); b.box('out', 26, -6.5, 42, 0); b.box('out', 38, -10, 42, -6.5);
  for (let i = 1; i < 5; i++) b.slab(0, W, y(i)); b.slab(0, 8.4, y(5)); b.slab(11, W, y(5)); b.skylight(8.4, 11, y(5));
  b.balcony(-3, 0, y(4)); b.balcony(W, 21, y(2)); b.box('hut', 13.4, y(5) - 1.3, 15.6, y(5));
  for (let i = 0; i < 5; i++) { b.door(6.6, y(i)); b.door(12, y(i)); }
  b.window(0, 0); b.window(0, y(1)); b.window(0, y(2)); b.window(0, y(3)); b.door(0, y(4)); b.door(W - WALL, 0); b.window(W - WALL, y(1)); b.door(W - WALL, y(2)); b.window(W - WALL, y(3)); b.window(W - WALL, y(4));
  const n = (i: number, l: [string, boolean, string], r: [string, boolean, string], hall = true) => { b.room(l[0], y(i), WALL, 6.6, 6, l[1], l[2]); b.room('Landing', y(i), 6.9, 12, 7.4, hall, 'lobby'); b.room(r[0], y(i), 12.3, W - WALL, 12.9, r[1], r[2]); };
  n(0, ['Laundry', false, 'bay'], ['Entrance', true, 'lobby']); n(1, ['Flat 1A', true, 'pent'], ['Flat 1B', false, 'bed']); n(2, ['Flat 2A', true, 'gallery'], ['Flat 2B', false, 'office']); n(3, ['Flat 3A', false, 'office'], ['Flat 3B', true, 'bed']); n(4, ['Flat 4A', true, 'pent'], ['Flat 4B', true, 'office']);
  return {
    ...b, id: 'flats', name: 'Calloway Flats', brief: 'Eight men, four hostages.', call: 'Eight men, four hostages. Lookout on the roof.', deep: 0,
    stairs: [0, 1, 2, 3].map((i) => ({ x0: 8.2, y0: y(i), x1: 10.8, y1: y(i + 1) })),
    spans: [{ y: 0, x0: 0.6, x1: 25.4 }, { y: y(1), x0: 0.6, x1: W - 0.6 }, { y: y(2), x0: 0.6, x1: 20.7 }, { y: y(3), x0: 0.6, x1: W - 0.6 }, { y: y(4), x0: -2.7, x1: W - 0.6 }, { y: y(5), x0: 0.4, x1: 8.1 }],
    pipes: [{ x: 21.32, y0: y(2), y1: 0, side: -1 }, { x: 25.69, y0: -6.5, y1: 0, side: 1 }, { x: -5.69, y0: -10, y1: 0, side: -1 }],
    guards: [g('shot', 14, 0, 1, 13.6, 16, 5), g('thug', 3, y(1), 1, 1.6, 5.6, 2.6), g('gun', 5, y(2), -1, 1.8, 5.8, 2.4), g('gun', 8, y(3), 1, 7.6, 11.4, 2.2), g('thug', 14, y(3), 1, 13.4, 16.6, 3), g('taker', 3.4, y(4), 1, 2.8, 4.4, 4), g('gun', 14, y(4), -1, 13.2, 17, 2.4), g('look', 4, y(5), 1, 1, 7.6, 3.2)],
    hostages: [{ x: 2.4, y: y(2) }, { x: 15.4, y: y(3) }, { x: 2.2, y: y(4) }, { x: 5.2, y: y(4) }], safe: { x: 24.6, y: 0 }, exits: [{ x: 23.4, y: 0 }, { x: 36.6, y: -6.5 }, { x: -14, y: -10 }],
    start: { x: 24.6, y: 0 }, bounds: { x0: -19, y0: -30, x1: 41, y1: 3 }, building: { x0: 0, y0: y(5), x1: W, y1: 0 },
    props: [p('plant', 16.9, 0), p('crates', 3, 0), p('sofa', 3.4, y(1)), p('tv', 1.4, y(1)), p('shelf', 15, y(1)), p('art', 3.4, y(2)), p('desk', 4.6, y(2)), p('sofa', 15, y(2)), p('shelf', 3.6, y(3)), p('bed', 15.4, y(3)), p('sofa', 3.6, y(4)), p('plant', 6, y(4)), p('desk', 15.4, y(4)), p('art', 14.2, y(4))],
  };
}
/** The training roof: a place to try things. Nothing here can hurt you. */
export function roof(): Level {
  const W = 24, b = new Builder();
  b.box('ground', -40, 0, 70, 12); b.box('out', -20, -5.5, -6, 0); b.box('out', 30, -9, 44, 0);
  b.slab(0, W, F[1]); b.slab(0, W, F[2]);
  b.door(0, 0); b.door(8, 0); b.wall(16, 0); b.door(W - WALL, 0); b.window(0, F[1]); b.door(8, F[1]); b.door(16, F[1]); b.window(W - WALL, F[1]);
  b.room('Dark room', 0, WALL, 8, 7.4, false, 'store'); b.room('Long room', 0, 8.3, 16, 8.9, true, 'office'); b.room('Behind the wall', 0, 16.3, W - WALL, 23, true, 'bay');
  b.room('Lounge', F[1], WALL, 8, 7.4, true, 'pent'); b.room('Hall', F[1], 8.3, 16, 8.9, true, 'gallery'); b.room('Dark study', F[1], 16.3, W - WALL, 16.9, false, 'bed');
  return {
    ...b, id: 'roof', name: 'The training roof', brief: 'Nothing can hurt you here.', call: 'Nothing can hurt you here.', deep: 0, training: true,
    stairs: [{ x0: 10.4, y0: 0, x1: 13, y1: F[1] }], spans: [{ y: 0, x0: -5.6, x1: 15.7 }, { y: 0, x0: 16.6, x1: 29.6 }, { y: F[1], x0: 0.6, x1: W - 0.6 }], pipes: [{ x: W + 0.31, y0: F[2], y1: 0, side: -1 }, { x: -5.69, y0: -5.5, y1: 0, side: -1 }],
    guards: [g('gun', 14, 0, -1, 10, 15.2, 2.5), g('thug', 21, 0, 1, 18, 22.6, 2), g('gun', 5, F[1], -1, 2, 7.2, 2), g('shot', 13.6, F[1], 1, 11, 15, 3)],
    hostages: [], safe: { x: -4.6, y: 0 }, exits: [{ x: -14.5, y: -5.5 }], start: { x: -9, y: -5.5 }, bounds: { x0: -19, y0: -22, x1: 43, y1: 3 }, building: { x0: 0, y0: F[2], x1: W, y1: 0 },
    props: [p('crates', 3, 0), p('shelf', 5.6, 0), p('desk', 14.4, 0), p('crates', 20, 0), p('sofa', 4, F[1]), p('art', 10, F[1]), p('bed', 20.6, F[1]), p('plant', 15.2, F[1])],
  };
}
export const LEVELS: Record<string, () => Level> = { mercer, bank, flats, roof };
export const JOBS = ['mercer', 'bank', 'flats'];

/** The second visit: they've regrouped, with two more men in the rooms that were empty. */
export function regroup(l: Level): Level {
  const free = l.rooms.filter((r) => r.x1 - r.x0 >= 3.8 && !r.name.includes('shaft') && Math.hypot((r.x0 + r.x1) / 2 - l.start.x, r.y1 - l.start.y) > 9 && !l.guards.some((q) => Math.abs(q.y - r.y1) < 0.6 && q.x > r.x0 - 0.5 && q.x < r.x1 + 0.5)).sort((a, b) => b.x1 - b.x0 - (a.x1 - a.x0));
  const more = free.slice(0, 2).map((r, i) => g(i ? 'thug' : 'gun', (r.x0 + r.x1) / 2, r.y1, i ? -1 : 1, r.x0 + 1, r.x1 - 1, 2 + i * 0.7)), n = l.guards.length + more.length;
  return { ...l, guards: [...l.guards, ...more], brief: `They\u2019ve regrouped. ${n} men${l.hostages.length ? `, ${l.hostages.length} hostages` : ''}.`, call: `They\u2019ve regrouped. ${n} men${l.hostages.length ? `, ${l.hostages.length} hostages` : ''}.` };
}

const inside = (l: Level, x: number, y: number) => l.rooms.some((r) => x >= r.x0 - 0.1 && x <= r.x1 + 0.1 && y - 0.8 > r.y0 - 0.3 && y - 0.8 <= r.y1);
/** Give a man on a roof a rifle, and the two ends of it to look over. A long roof he only keeps the near end of. */
export function perch(l: Level, q: GuardDef): boolean {
  if (inside(l, q.x, q.y) || q.y > -2 || l.out?.rail || l.out?.road || craft(l)) return false; const s = l.spans.find((o) => Math.abs(o.y - q.y) < 0.1 && q.x >= o.x0 - 0.1 && q.x <= o.x1 + 0.1); if (!s || s.x1 - s.x0 < 3) return false;
  const near = l.start.x < (l.building.x0 + l.building.x1) / 2 ? -1 : 1, len = Math.min(s.x1 - s.x0 - 0.8, 9); q.kind = 'snipe'; q.wait = 6.5; q.a = near < 0 ? s.x0 + 0.4 : s.x1 - 0.4 - len; q.b = q.a + len; q.x = near < 0 ? q.b - 1 : q.a + 1; q.f = near; return true;
}
/** Every stretch of roof, and how high it is. `free`: nothing's kept up there. */
export function tops(l: Level): { x0: number; x1: number; y: number; free: boolean }[] {
  const in_ = l.rooms.filter(walled), out: { x0: number; x1: number; y: number; free: boolean }[] = [];
  for (const r of in_) {
    const y = r.y0 - 0.3; if (y > -1) continue; let p: [number, number][] = [[r.x0 - 0.3, r.x1 + 0.3]]; for (const q of in_) if (q.y1 > y - 0.2 && q.y0 < y - 0.2) p = p.flatMap(([a, b]): [number, number][] => (q.x1 + 0.3 <= a || q.x0 - 0.3 >= b ? [[a, b]] : ([[a, q.x0 - 0.3], [q.x1 + 0.3, b]] as [number, number][]).filter(([u, v]) => v - u > 0.5)));
    for (const [a, b] of p) out.push({ x0: a, x1: b, y, free: true });
  }
  out.sort((a, b) => (Math.abs(a.y - b.y) > 0.1 ? a.y - b.y : a.x0 - b.x0)); const l2: typeof out = []; for (const q of out) { const o = l2[l2.length - 1]; if (o && Math.abs(o.y - q.y) < 0.1 && q.x0 < o.x1 + 0.1) o.x1 = Math.max(o.x1, q.x1); else l2.push(q); }
  for (const q of l2) q.free = !l.rooms.some((r) => !walled(r) && Math.abs(r.y1 - q.y) < 0.2 && r.x0 < q.x1 && r.x1 > q.x0); return l2;
}
/** The bit of roof you'd put your name on: high up, wide, and nobody's using it. */
export const crest = (l: Level) => { const t = tops(l), f = (q: { x0: number; x1: number; y: number; free: boolean }) => Math.min(q.x1 - q.x0, 16) + (q.free ? 9 : 0) - q.y * 0.9; return t.sort((a, b) => f(b) - f(a))[0] ?? { x0: l.building.x0, x1: l.building.x1, y: l.building.y0, free: true }; };
export const onStreet = (l: Level, p: Rect & { flat?: boolean }) => !p.flat && p.y1 > -1.5 && p.y1 <= 0 && (Math.abs((p.x0 + p.x1) / 2 - l.building.x0) < 0.6 || Math.abs((p.x0 + p.x1) / 2 - l.building.x1) < 0.6 || (!l.out && outer(l.rooms, p)));
/** The ones they'd nail boards over, if they were going to: not the ones facing the pavement, and not all of them. */
export const boardable = (l: Level, i: number) => !l.panes[i].flat && !onStreet(l, l.panes[i]) && i % 3 !== 0;
/** What changed in a building because of what you did earlier in the week. */
export type Twist = 'easy' | 'hard' | 'proof' | 'eyes' | 'shot' | 'bright' | 'cut' | 'helmet' | 'boards' | 'torch' | 'man' | 'gun' | 'bait' | 'hunt' | 'snipe' | `hit-${FoeId}` | `trap-${FoeId}` | `back-${FoeId}`;
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'];
export const spanAt = (l: Level, x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.35 && x <= s.x1 + 0.35);
/** Everywhere you can walk to from there, doors and stairs and all. */
export function reach(l: Level, x: number, y: number): Set<number> {
  const got = new Set<number>(), todo = [spanAt(l, x, y)]; while (todo.length) { const n = todo.pop()!; if (n < 0 || got.has(n)) continue; got.add(n); for (const s of l.stairs) { const a = spanAt(l, s.x0, s.y0), b = spanAt(l, s.x1, s.y1); if (a === n) todo.push(b); if (b === n) todo.push(a); } } return got;
}
/** Three things that would look bad in court, spread about the building. */
function evidence(o: Level) {
  if (o.goal?.k !== 'lord') return; const had = o.items ?? [], b = o.goal.boss === undefined ? null : o.guards[o.goal.boss], got: Spot[] = [], gap = (a: Spot, q: Spot) => Math.hypot(a.x - q.x, (a.y - q.y) * 2.5);
  const on = reach(o, o.safe.x, o.safe.y), all = o.rooms.flatMap((r) => o.spans.filter((s, i) => on.has(i) && Math.abs(s.y - r.y1) < 0.1).map((s) => ({ y: r.y1, x0: Math.max(s.x0, r.x0) + 0.9, x1: Math.min(s.x1, r.x1) - 0.9 }))).filter((q) => q.x1 - q.x0 > 1).flatMap((q) => [0.2, 0.5, 0.8].map((k): Spot => ({ x: q.x0 + (q.x1 - q.x0) * k, y: q.y }))).filter((q) => !o.lair?.traps?.some((t) => Math.abs(t.y - q.y) < 0.2 && Math.abs(t.x - q.x) < 1.2));
  while (got.length < 3 && all.length) { const far = (q: Spot) => Math.min(gap(q, o.start) * 0.7, ...had.map((a) => gap(a, q) * 2), ...got.map((a) => gap(a, q)), b ? gap(b, q) : 99); all.sort((p, q) => far(q) - far(p)); got.push(all.shift()!); }
  o.items = [...had, ...got]; o.goal = { ...o.goal, proof: had.length };
}
/** What he keeps his in. */
const LAIR: Record<FoeId, [string, string]> = { lord: ['Box room', 'marble'], twins: ['Under the club', 'store'], surgeon: ['Theatre two', 'ward'], major: ['Trophy room', 'library'], overtime: ['Clock room', 'panel'], switch: ['Storage', 'store'], everyman: ['Meeting room', 'office'], hush: ['Deposit vault', 'steel'], clown: ['Big top', 'retro'], whaler: ['Fish tank', 'cold'], inspector: ['Siding', 'brick'], foreman: ['Foundations', 'bay'] };
/** The room you're in, cleared out for it, and the one who'd be keeping an eye on you outside the door. */
function rig(l: Level, by: FoeId): Level {
  const { y } = l.start, i = l.rooms.findIndex((r) => Math.abs(r.y1 - y) < 0.1 && l.start.x > r.x0 && l.start.x < r.x1), q = l.rooms[i]; if (l.jail !== 'den' || !q) return l; const n1 = (v: number) => Math.round(v * 10) / 10, f = l.doors.some((d) => Math.abs(d.y - y) < 0.1 && Math.abs(d.x - q.x1) < 0.5) ? 1 : -1, x = n1(f > 0 ? q.x0 + 3.3 : q.x1 - 3.3);
  const next = l.rooms.filter((r) => Math.abs(r.y1 - y) < 0.1 && (f > 0 ? r.x0 > q.x1 - 0.1 : r.x1 < q.x0 + 0.1)).sort((a, b) => (a.x0 - b.x0) * f)[0], a = f > 0 ? next.x0 + 0.8 : Math.max(next.x0 + 0.8, next.x1 - 5.3), b = f > 0 ? Math.min(next.x1 - 0.8, a + 4.5) : next.x1 - 0.8;
  return { ...l, start: { x, y }, rooms: l.rooms.map((r, n) => (n === i ? { ...r, on: true, name: LAIR[by][0], style: LAIR[by][1] } : r)), guards: l.guards.map((g, n) => (n ? { ...g } : { ...g, x: f > 0 ? Math.min(b, a + 1) : Math.max(a, b - 1), a, b })), props: l.props.filter((p) => !(Math.abs(p.y - y) < 0.2 && p.x > q.x0 && p.x < q.x1)), trap: { by, x, y, f, x0: q.x0, x1: q.x1, lift: n1(f > 0 ? q.x1 - 1.55 : q.x0 + 1.55) } };
}
export function twist(l: Level, list: Twist[]): Level {
  if (list.some(isEase)) return twist(l, list.filter((t) => !isEase(t))); // that's been seen to: it's built that way
  { const t = list.find((q) => trapOf(q) || soreOf(q)); if (t) { const o = twist(l, list.filter((q) => q !== t)), by = trapOf(t); return by ? rig(o, by) : { ...o, sore: soreOf(t)! }; } }
  { const s = list.map(squadOf).find((q) => q); if (s) return { ...twist(l, list.filter((t) => !squadOf(t))), squad: s }; }
  if (!list.length) return l; const o = { ...l, guards: l.guards.map((q) => ({ ...q })), hostages: l.hostages.slice() };
  /** Floor someone can stand on that's out of sight of where you start: emptiest first, then biggest. */
  const space = () => l.rooms.flatMap((r) => l.spans.filter((s) => Math.abs(s.y - r.y1) < 0.1).map((s) => ({ y: r.y1, x0: Math.max(s.x0, r.x0) + 0.9, x1: Math.min(s.x1, r.x1) - 0.9 }))).filter((q) => q.x1 - q.x0 > 1.6 && Math.min(Math.abs(q.x0 - l.start.x), Math.abs(q.x1 - l.start.x)) > 9.8)
    .map((q) => ({ ...q, men: o.guards.filter((e) => Math.abs(e.y - q.y) < 0.6 && e.x > q.x0 - 1 && e.x < q.x1 + 1).length })).sort((a, b) => a.men - b.men || b.x1 - b.x0 - (a.x1 - a.x0))[0];
  const late = (kind: Kind) => { const S = o.siege!, last = S.waves.length - 1, at = S.at, least = S.waves[last].reduce((a, q, i, all) => (q.men.length < all[a].men.length ? i : a), 0); o.guards.push(g(kind === 'look' || kind === 'thug' ? 'thug' : kind === 'shot' ? 'shot' : 'gun', at.x, at.y, 1, at.x, at.x, 2)); o.siege = { ...S, waves: S.waves.map((q, n) => (n < last ? q : q.map((p, i) => (i === least ? { ...p, men: [...p.men, o.guards.length - 1] } : p)))) }; return null; }; // he'll be along with the last of them
  const add = (kind: Kind, near?: number) => { if (o.siege) return late(kind); const q = space(); if (!q) return null; const x = near ?? (q.x0 + q.x1) / 2; o.guards.push(g(kind, x, q.y, o.guards.length % 2 ? 1 : -1, Math.max(q.x0, x - 3.5), Math.min(q.x1, x + 3.5), 2 + (o.guards.length % 3) * 0.5)); return q; };
  const arm = (from: Kind, to: Kind) => { const e = o.guards.find((q, i) => q.kind === from && i !== l.goal?.boss && i !== l.goal?.two && i !== l.parcel?.id && !q.fake); if (e) e.kind = to; else add(to); };
  const more: string[] = [];
  for (const t of list) {
    if (t === 'helmet' || t === 'boards' || t === 'torch') { o.extra = [...(o.extra ?? []), t]; if (t !== 'boards' || l.panes.some((_, i) => boardable(l, i))) more.push({ helmet: 'Helmets', boards: 'Windows boarded', torch: 'Torches' }[t]); }
    else if (t === 'bright' || t === 'cut') { o.rooms = o.rooms.map((r) => ({ ...r, on: t === 'bright' })); more.push(t === 'bright' ? 'Every light on' : 'Power cut'); }
    else if (t === 'eyes') add('look'); else if (t === 'shot') arm('gun', 'shot'); else if (t === 'snipe' && o.siege) add('gun'); else if (t === 'snipe') { const roof = l.spans.find((s) => s.y <= l.building.y0 + 0.1 && s.x1 - s.x0 > 4); if (!o.guards.some((q, i) => q.kind === 'look' && i !== l.goal?.boss && perch(l, q)) && !(roof && (o.guards.push(g('look', (roof.x0 + roof.x1) / 2, roof.y, -1, roof.x0 + 0.6, roof.x1 - 0.6, 3)), perch(l, o.guards[o.guards.length - 1])))) { if (roof) o.guards.pop(); add('snipe'); } more.push('Sniper'); }
    else if (t === 'proof') evidence(o); else if (t === 'man') add('gun'); else if (t === 'gun') arm('thug', 'gun'); else if (t === 'hunt') { arm('gun', 'shot'); add('gun'); }
    else if (o.siege) add('gun'); else { const q = space(); if (q) { const x = (q.x0 + q.x1) / 2; o.hostages.push({ x, y: q.y }); o.guards.push(g('taker', Math.min(q.x1, x + 0.7), q.y, 1, Math.max(q.x0, x - 1.1), Math.min(q.x1, x + 1.1), 4)); } }
  }
  const n = o.guards.filter((q) => !q.fake).length, k = o.siege ? 0 : o.hostages.length; o.brief = `${o.siege ? `${o.siege.why} ` : ''}${COUNT[n] ?? n} men${o.siege ? ' on their way' : ''}${k ? `, ${(COUNT[k] ?? String(k)).toLowerCase()} ${k === 1 ? 'hostage' : 'hostages'}` : ''}.${l.police?.here ? ' Police outside.' : ''}${more.map((q) => ` ${q}.`).join('')}${l.parcel ? ` ${parcelLine(l.goal!.what)}` : ''}`; o.call = l.goal?.v ? FOES[l.goal.v].tip : o.brief + (l.siege ? SLOWER : l.parcel ? BOLTS : l.goal?.secs ? ` ${dueLine(l.goal, l.items!.length)}` : ''); return o;
}
