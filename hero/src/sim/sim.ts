import { dismount, mount, ride as astride, rideable, stepGoats, type Goat } from './goat';
import { gossip, type Gab } from './gossip';
import { rearOf, traffic } from './road';
import { bumping, chairNear, coast, getUp, seated, shove, sit, squirt, stepChairs, takeChair, type Chair } from './chair';
import { drift, flee, haunts, home, leaveBody, slam, type Soul } from './soul';
import { draw, stepBead, type Bead } from './bead';
import { afloat, bleed, isDying, lay, mended, patient, spare, stepDying, within, type Dying } from './mend';
import { absent, clockOn, dozing, gather0, knockOff, muffled, routine, settleHere, shifts0, stepMeets, type Gather, type Shift } from './routine';
import { notice, shutting } from './tidy';
import { otherwise, sipping, tucked, untuck, type Ball, type Haunt, type Mug, type Trap } from './famous';
import { holeSize, opponent, spitOut, AIMS, scores, sinks, justABox, stepBox, stepWonders, TAPS, unbox, wonder, wonderCast } from './wonders';
import { settleIn, striking, stuckIn } from './lair';
import { awake, dodge, foe, fooled, pop, vile, villainy, type Vile } from './foe';
import { cameras, cut, repel, shielded } from './lord';
import { steady, swing, threatTime } from './rep';
import { tempo } from './ease';
import { ceiling, hang, stowed } from './stow';
import { joined, type TitleId } from './titles';
import { along, craft, H, lap, RUNGS, type Kind, type Level, type Rect, type Solid, type Spot, type Stair, boardable, onStreet } from './level';
export { onStreet };
import { clamp, segBox, toward } from './geom';
import { ALL_POWERS, AMMO, POWERS, type PowerId, FOCUS, costs, onHouse, real, trained, TO_HAND } from './powers';
import { carry, FULL } from './ups';
import type { City } from './run';
import { alarm, anger, brawl, cops0, crooks, minded, mood, police, posts, stepCop, vest, witness, type Cops } from './police';
import { T } from './tuning';
import { bait, blast, crackle, dolled, fallout, heft, leadOn, movable, parcelled, sticksTo, gnaw, handy, hop, howl, hung, landed, loose, luggage, nick, P, pair, pairs0, pairs1, passes, pitch, pop as wallOut, punt, reclaim, refill, release, settle, shed, sinkIn, skate, smoky, snap, sonic, steamed, stepPairs, strafe, touchy, towed, trade, tunnelling, threw, tuckIn, speaking, type PairS } from './pairs';
import { aimed, closeBy, extras, work } from './extras';
import { adrift, ahead, alight, bouncy, cable, clearance, CRUNCH, dropLoad, flat, floats, freeze, heading, homeward, leapOff, lip, moving, panels, place0, plunge, powerless, snip, stirs, stops, sunk, swept, wet, type PlaceS } from './place';
import { things, silenced, stepWreck } from './wreck';
import { attend, begin as strikeUp, butIn, chatOf, facing, greeted, lines, mine, preachTo, tell, type Aside, type Chat } from './chat';
import { doze, flashing, fright, nap, restless, rumbling, stepWoes, type WoeId } from './woes';
import { stepTail, tail0, type Tail } from './tail';
import { apt, barge, buzzed, composed, electrify, hired, lug, lugs, nudged, panic, pulls, stepFeats, stepSnags, string, tempted, watching, webSpot, wrap } from './feats';
import { abduct, changePlaces, deliver, dodging, kneeling, skyward, spew, swapAt, touchdown } from './tricks';
import { groping, letGoApe, swatting } from './monkey';
import { hauled, hive, kennel, loose as unleash, petrified, smelt, stepBeasts, tracked, treading, type Wolf } from './beasts';
import { lateSpoils, popIt } from './spoils';
import { courier0, courier1, escaped, jam, legs, listens, stepCourier, strolls, tailpipe, wreckCar, type CourierS } from './courier';
import { hit0, hit1, hunted, mute, sent, stepHit, sweeps, type HitS } from './hit';
import { lecture, monologue, stepTrap, trap0, type TrapS } from './trap';
import { beset, busy, deaf, early, needed, obeys, order, orders, prowl, raid, siege0, siege1, stepSiege, wound, type SiegeS } from './siege';
import { barred, domino, fold, follow, halts, heroKit, keyed, kit0, kit1, owed, pickUp, plough, ride, scoped, shy, through, wired, type KitS } from './kit';
import { acting, cover, drop, fell, hands, hushed, inIt, lids, onStage, open as openTrap, reacts, severs, show0, show1, stagehand, stepShow, type ShowS } from './show';
import { aloft0, aloft1, drops, lands, perched, slick, valves, vanish, vent, type AloftS } from './aloft';
import { barred as prisony, bars, beamed, bend, nick0, nick1, raises, stepNick, turnkey, warder, type NickS } from './nick';
import { intake, lagOf, mob1, pals, rioted, sold, stepLag, stepMob, struck, type MobS } from './lags';
import { keeper, opens, startled, stepPens, zoo0, zoo1, type ZooS } from './pens';
import { bump, drone, flag, hurried, lab0, lab1, mock, resting, setOut, stepLab, type LabS } from './lab';
import { crew0, hitPal, inWay, mobbed, pal0, palsNear, stepDrone, stepPal, team, type Drone, type Pal } from './pal';

export const DT = 1 / 60;
export const HW = 0.29; // half width of a body

export type HeroState = 'ground' | 'air' | 'cling' | 'climb' | 'stairs' | 'mantle' | 'pin' | 'strike' | 'choke' | 'untie' | 'tie' | 'work' | 'mend' | 'zip' | 'fly' | 'hang' | 'bound' | 'swim' | 'dead';
export type GuardState = 'calm' | 'curious' | 'search' | 'fight' | 'threat' | 'yield' | 'stun' | 'pinned' | 'held' | 'lift' | 'ko' | 'dead' | 'away';
export type TargetKind = 'jam' | 'door' | 'switch' | 'pane' | 'guard' | 'hostage' | 'exit' | 'finish' | 'tie' | 'item' | 'pull' | 'drop' | 'goat' | 'mend' | 'chair' | 'laces' | 'wire' | 'tramp' | 'possess' | 'trap' | 'lever' | 'fly' | 'meat' | 'gate' | 'cage' | 'valve' | 'alarm' | 'cells' | 'cell' | 'net' | 'beam' | 'dig' | 'chute' | 'escort' | 'shove' | 'bolt' | 'ready';
export interface Target { kind: TargetKind; id: number; x: number; y: number; label: string }
export interface Cmd { mx: number; my: number; leap?: [number, number]; use?: [TargetKind, number]; hit?: boolean; draw?: boolean; shoot?: [number, number]; pick?: PowerId; /** Where, and if it takes two of them, who with. */ cast?: [number, number, number?]; /** Still looking at the plan: everybody's going about their business, but no clock has started. */ plan?: boolean }

export interface Hero {
  x: number; y: number; px: number; py: number; vx: number; vy: number; h: number; f: number;
  /** How loose the ropes are, 0 to 1; pulling at them now, or told to sit still. */ tie: number; pull: number;
  st: HeroState; t: number; coyote: number; peak: number; side: number; stair: number; sdir: number; /** You're on a ladder, with room to jump off it. */ rungs: boolean;
  pipe: number; mx0: number; my0: number; mx1: number; my1: number; g: number; hits: number;
  wounds: number; inv: number; step: number; leapt: boolean; push: number; /** With his foot: 1 low, 2 high. */ boot: number; still: number;
  gun: boolean; rounds: number; gunCd: number;
  /** Hanging on to something that's going somewhere: 1 a rocket, 2 a wrecking ball, 3 a black hole, 4 your own web, 6 a rope with a tree on the other end. And who you've got under your arm. */ tow: number; lug: number;
  kit: PowerId[]; tool: PowerId | null; wait: Partial<Record<PowerId, number>>; fuel: number; mighty: number; skin: number;
  /** Seconds it's out for, how many more it could manage, who it's got hold of and since when; which bit of furniture you're in, since when, and who's coming in. */ goo: number; gooN: number; bite: number; biteT: number; nook: number; nookT: number; nookG: number;
  up: number; grip: number; /** Your parachute's open. */ canopy?: boolean; haste: number; /** Your neck's prickling: the world's slow and you aren't. */ dread: number; /** How long till you'd say good evening to the next man. */ hi: number; hid: number; /** In a cardboard box. */ box: boolean; field: number; phase: number; hush: number; /** Seconds of nobody else having any. */ stop: number; /** Seconds of lying there. */ sham: number; /** Seconds of holding a pan up; it's a clipboard, not a uniform. */ pan: number; clip: boolean; /** Seconds of sticking to things; just let go of a ceiling; springing at someone who won't get up. */ crawl: number; hung: boolean; maul: boolean | 'spring'; /** Seconds of a counter, a disguise and a roll, and moves in hand. */ par: number; guise: number; /** Whose clothes. */ garb: number; roll: number; focus: number; /** Uses won back so far this call. */ earned: number; /** Won a use back already; the first use of the call still to come, for those who get it free; seconds left to pounce again for nothing. */ fed: boolean; free: boolean; hunt: number; /** Your blades have come back to you once. */ fetched: boolean; /** Wings out; the way down you wanted, while there's still a ledge under you; head down. */ glide: number; dive: number; rush: number; /** Off a trampoline: you can steer. */ sprung: boolean; /** How far there is left to fall down the stairs with him, 1 to 0. */ tumble: number; /** The goat you're on, and how long it'll put up with it. */ mount: number; /** The chair you're in, and what's left in the extinguisher. */ seat: number; jet: number; /** Off without you. */ soul: Soul | null; ride: number; /** Guns stuck to you. */ scrap: number; /** How long you've been walking off the edge of the map. */ edge: number; /** Twelve feet tall; three inches tall. */ giant: number; tiny: number; ammo: Partial<Record<PowerId, number>>;
}
/** Anyone who walks the building by its doors and stairs. */
export interface Walker { id: number; x: number; y: number; px: number; py: number; vx: number; vy: number; f: number; t: number; stair: number; sdir: number; /** How far along the flight he is, 0 to 1, the way he's headed. */ go: number; moving: boolean; doorT: number }
export interface Hostage extends Walker { st: 'held' | 'free' | 'safe' | 'dead'; wait: number; hide: boolean; /** Who they're off to untie, and how long they've been at it. */ help: number; busy: number; /** Seconds since they got out. */ out: number }
/** What's become of him so far. Kept apart from the rest of him: past 123 fields, copying a man takes thirty times as long. */
export interface Was {
  /** On to you, right now or the last time anybody asked. */ onto: boolean; /** How often he's been hurled across a room. Nobody survives a second go. */ tossed: number; /** On the end of your line, and about to meet you. */ reeled: boolean; /** By the goat. */ gored: boolean; /** Won't take the stairs yet. */ balk: boolean; /** By one of his friends, who's seen the state of him. */ eyed: boolean;
  /** He's seen what a goat can do. */ wise: boolean; /** Somebody's been at his shoes. */ laced: boolean; /** You've had the bullets out of it, and he doesn't know. */ dud: boolean; /** Somebody's gone off in his clothes. */ robbed: boolean; /** You brought him back. */ mended: boolean; /** The one you drained. */ sapped: boolean; /** Hands over his head. */ cower: boolean; /** Flat on his back. */ floored: boolean; /** You've had him down twice now, and he's coming up swinging. */ keen: boolean; /** Men he's still got to go and talk to; and he's off home as soon as this is over. */ pass: number; off: boolean; /** Out cold as soon as he thaws. */ numb: boolean;
}
export const was0 = (): Was => ({ onto: false, tossed: 0, reeled: false, gored: false, balk: false, eyed: false, wise: false, laced: false, dud: false, robbed: false, mended: false, sapped: false, cower: false, floored: false, keen: false, pass: 0, off: false, numb: false });
export interface Guard extends Walker {
  was: Was;
  /** Out cold on a flight of stairs, and on his way to the bottom of it. */ slip: number;
  kind: Kind; look: Kind; bare: boolean; helm: boolean; /** Got a parachute on; it's open, and he's hanging off it; he's down. */ pack: 0 | 1 | 2 | 3; flung: number; /** Was floating, and then you touched him. */ lead: boolean; /** Too heavy for this many more floors; in an argument, and who with. */ heavy: number; row: number; rival: number; ice: number; web: number; /** Off the ground; a frog; chased by bees; up in the light. */ float: number; frog: number; bees: number; /** Seconds more with a monkey on his head. */ ape: number; /** Until he calls for help; when he was last fetched. */ call: number; told: number; gone: number; ox: number; oy: number; /** Tied to whoever has the same number; hanging by the ankle. */ bond: number; snag: boolean; /** Off the floor for good, in a net or a cocoon, and where to; or on his way up to nowhere in particular. */ hung: '' | 'net' | 'silk' | 'sky' | 'rope'; hx: number; hy: number; /** Whose side he's on his way to, through the air. */ mate: number; /** Dead, but not lying down. */ risen: boolean; mind: number; gas: number; boss: boolean; fake: boolean; st: GuardState; hp: number; aware: number; seen: boolean; wary: number;
  /** He was on to you, or had already given up, when you laid hands on him. */ knew?: boolean; /** You've put him on the floor at some point, whatever he's done since: 1 by tying him up, 2 the usual way. */ put: 0 | 1 | 2; /** Seconds till he comes round by himself. */ nap: number; /** How: 1 with your bare hands, 2 with a power. */ by: 0 | 1 | 2;
  a: number; b: number; goal: number; wait: number; waitT: number; homeY: number;
  tx: number; ty: number; urge: number; job: 'none' | 'light' | 'body' | 'door' | 'window' | 'grab' | 'cuff' | 'free' | 'sweep' | 'tea'; jobId: number; delay: number;
  /** In the hole; already counted; been through a window. */ sucked: boolean; tallied: boolean; outed: 0 | 1 | 2; aimT: number; adx: number; ady: number; cd: number; lx: number; ly: number; /** Shots he'll still put into the dark where he last saw you. */ blind: number; /** Which way a sniper's beam points: radians below level, whichever way he's facing. */ scan: number;
  /** You've had him down once and let him up. Seconds he'll go on being ready for that; and seconds till he's up off the floor. */ braced: number; low: number; /** Seconds he's been flat on the roof with something going over the top of him. -1: he wasn't, and it's had him; he'll roll with the fall, the same as you do. */ flat: number; /** Possessed, and has started on his friends. */ wild: boolean; found: boolean; top: number; radioed: boolean; hold: number; quietT: number; tied: boolean; knows: boolean; desperate: boolean; /** He'd given up when you dazed him, and he hasn't changed his mind. */ meek: boolean;
  /** You brushed past him while everything was stopped; running to find somebody; who he's off to talk round next; he's made his mind up, and he's sitting down (1) or has his hands up (2). */ dizzy: boolean; scared: boolean; sermon: number; sworn: number; /** On his way out of a black hole, or across a room. */ spat: number; /** Bending down for your money. */ stoop: number; /** The chair he's in. */ seat: number; /** Seconds of running from something that isn't there, and which way. */ boo: number; flee: number;
  /** Seconds into a cup of tea, and asleep with it in his hand. */ sip: number; cup: boolean; /** Seconds of looking at nothing but the way out. */ shy: number; /** Inside something: the furniture, by number, or something with teeth, -2. */ nook: number;
  /** Seconds he'll go on sliding, or bouncing about; staring at something that isn't you; into a yawn; who he thinks said that, and for how long he'll think it. */ puck: number; agog: number; yawn: number; grudge: number; sulk: number;
  /** Not one of theirs. Not one of anybody's. */ tail: boolean;
  cop: boolean; /** Coming down one, and what he'll land on. */ rope: boolean; drop: number; vest: boolean; excused: boolean; met: number; salute: number; skip: string;
}
export interface PaneS { st: 0 | 1 | 2; noted: boolean }
export interface DoorS { open: boolean; dir: number; auto: number }
export type Ev =
  | { k: 'noise'; x: number; y: number; r: number; what: string }
  | { k: 'glass'; x: number; y: number; vx: number; vy: number; id: number }
  /** Something's been hit, and which way. `done`: that's the end of it. */
  | { k: 'wreck'; i: number; x: number; y: number; vx: number; vy: number; done: boolean }
  | { k: 'shot'; x: number; y: number; x2: number; y2: number; g: number; hit: boolean; /** Fifty thousand volts, on a wire. */ zap?: boolean; /** Out of a rifle. */ big?: boolean; /** A tennis ball. */ ball?: boolean }
  | { k: 'beam'; what: 'laser' | 'bolt' | 'line' | 'blade' | 'web' | 'toss' | 'hex' | 'bees' | 'gun' | 'drain' | 'link' | 'rocket' | 'loot' | 'rang' | 'dart' | 'wire'; x: number; y: number; x2: number; y2: number; /** Seconds from now. */ late?: number; /** What it is he's thrown. */ thing?: string }
  | { k: 'say'; g: number; text: string }
  | { k: 'fx'; name: string; x: number; y: number; v?: number; g?: number };

export interface Puff { x: number; y: number; r: number; t: number; /** Only out of a boiler; only off the floor. */ steam?: boolean; dust?: boolean }
export interface World {
  /** Your sidekick, and what you've shown him: 1 knocks out, 2 kills. */ pal: Pal | null; /** Officers or henchmen who came in with you. */ crew: Pal[]; /** Somebody's already frozen at the sight of you. */ awed: boolean; lead: 0 | 1 | 2; drone: Drone | null;
  /** What they've sat you down in front of. */ trap: TrapS | null; /** Locked up: until someone looks in; who that is; whether they know. */ check: number; checker: number; loose: boolean;
  /** Out of doors: what it's up to, and everything solid that moves. */ place: PlaceS | null; cars: Solid[];
  /** What each of them is in the middle of, and what they're doing together. */ shift: Shift[]; meets: Gather[];
  tick: number; seed: number; lv: Level; ups: string[]; city: City[]; rep: number; titles: TitleId[]; broke: TitleId[]; items: boolean[]; /** Bombs with ice on. */ iced: number[]; /** Who's been in which room with the lights off and left it at that. */ shrug: number[]; done: number; fuse: number; /** You're still looking at the plan. */ plan: boolean; boom: boolean; eye: number; eyeRoom: number; called: number; carried: number; v: Vile; decoy: { x: number; y: number; f: number; t: number; /** Up in the air on its strings: how much longer, and from how high. */ hop?: number; y0?: number } | null; /** On its way. */ wolf: Wolf | null; /** What's been left on the floor. */ snares: { x: number; y: number }[]; /** Staircases nobody fancies just now, in seconds. */ ambush: number[]; /** What they've already noticed is missing: things, then hostages from 10. */ lost: boolean[]; mark: { x: number; y: number } | null; past: World[]; smoke: Puff[]; charge: { x: number; y: number; /** Who it's stuck to. */ on?: number } | null; cops: Cops | null; hero: Hero; guards: Guard[]; hostages: Hostage[]; entered: number; cleared: number; panes: PaneS[]; doors: DoorS[]; lights: boolean[]; blown: number[]; holes: Rect[];
  /** You've been inside. */ went: boolean; /** Signs, and how many more it's good for. */ wet: { x: number; y: number; n: number; /** Nobody's put a sign out. */ spill?: boolean; /** What lives in it has had its dinner. */ fed?: boolean; /** How many have gone over on it. */ out?: number }[]; /** How much everything's taken so far, in the order things() has them; holes we've already dropped the furniture through; barrels about to go; car alarms; and what's floating. */ harm: number[]; /** The loudest of it, till the end of the tick. */ din: { x: number; y: number; r: number; from: number } | null; gaps: number; bangs: { x: number; y: number; t: number; mine: boolean }[]; wail: { x: number; y: number; t: number }[]; adrift: { x: number; y: number; R: number; t: number; all: boolean } | null; /** The ones you learn by showing off. */ /** Quick draw: everything's stopped while you choose. */ bead: Bead | null; /** Somebody's got half a minute, and whether you've had your one. */ dying: Dying | null; spared: boolean; hole: { x: number; y: number; t: number; /** Bullets and guns it's swallowed, whether it's kept anyone, and which way they're coming out. */ lead: number; guns: number; ate: boolean; out: [number, number] | null } | null; chairs: Chair[]; goats: Goat[]; /** When people went down, lately. */ downs: number[];
  /** Who's talking to whom; and whether the city's heard of you and can't agree. */ chats: Chat[]; asides: Aside[]; mixed: boolean;
  /** What you get for being famous. */ mugs: Mug[]; haunt: Haunt | null; traps: Trap[]; ball: Ball | null;
  /** What two powers have got going between them; and whatever you've put up, opened, locked or got in your sights. */ x: PairS; k: KitS;
  /** Once you've left, which way: you keep going until you're out of the picture. */ gone: number;
  /** A coin on the floor, and nobody's had it yet. */ money: { x: number; y: number } | null; /** Something somebody's about to remark on, what's been said already, and not before when. */ gab: Gab | null; told: string[]; mum: number;
  /** What you've got wrong with you; seconds till the next hiccup; and since the last lightning; and whoever's behind you. */ woes: WoeId[]; hic: number; sky: number; tail: Tail | null;
  /** Boogeyman: how far along the floor the dark has got, and where from. */ snuff: { x: number; y: number; r: number }[];
  /** The last power you used, and when; and whether it's a power that's doing this. */ lastK: PowerId | null; lastT: number; magic: boolean;
  /** What's on, and how it's going. */ show: ShowS | null; /** What lives here, and what it's had to eat. */ zoo: ZooS | null; /** Who's locked up in it, and what's locked. */ nick: NickS | null; /** Anybody who's been inside, once he's out. */ mob: MobS | null; /** What's holding it up, and how much is left. */ air: AloftS | null; /** Who's coming, and how they're getting on. */ siege: SiegeS | null; /** Who else might be. */ hit: HitS | null; /** Who's got it, and where it's got to. */ courier: CourierS | null; /** Where the things you came for are, when they're anywhere you could pick them up. */ loot: Spot[];
  /** Only trying it out: the robots, and the place they live. */ lab: LabS | null;
  ev: Ev[]; ghost: boolean; over: 0 | 1 | 2 | 3;
  stats: { leaps: number; plunge: number; crushed: number; soaked: number; mown: number; spotted: number; shots: number; noise: number; glass: number; friendly: number; fired: number; oops: number; walls: number; volts: number; flown: number; voices: number; disarmed: number; thrown: number; burnt: number; shattered: number; rammed: number; returned: number; untied: number; ported: number; bounced: number; far: number; executed: number; brawl: number; burst: number; puppets: number; copDown: number; copKill: number; copLost: number; copFreed: number; police: number; arrests: number; felled: number; pulled: number; turned: number; /** Powers used, most men down in three seconds, men down while you were hurt, and men out of windows. */ used: number; /** Of those, how many were powers and not gadgets or training. */ zaps: number; flurry: number; hurtful: number; outed: number; /** Things you've broken, not counting doors, walls and windows. */ smashed: number };
}

export const has = (w: World, u: string) => w.ups.includes(u);
/** One more of them. */
export const recruit = (lv: Level, city: City[], d: Level['guards'][0], id: number, titles: TitleId[] = []): Guard => ({
      id, kind: d.kind, look: d.kind, bare: false, pack: 0, helm: lv.goal?.boss === id ? lv.goal.k === 'boss' || lv.goal.v === 'major' : lv.jail !== 'cells' && (id % 2 ? titles.includes('therapy') : city.includes('helmet')), put: 0, nap: 0, by: 0, flung: 0, heavy: 0, row: 0, rival: -1, ice: 0, web: 0, float: 0, frog: 0, bees: 0, ape: 0, call: 0, told: -9999, gone: 0, ox: 0, oy: 0, bond: 0, snag: false, hung: '', hx: 0, hy: 0, mate: -1, risen: false, mind: 0, gas: 0, boss: lv.goal?.boss === id || lv.goal?.two === id, fake: !!d.fake, x: d.x, y: d.y, px: d.x, py: d.y, vx: 0, vy: 0, f: d.f, st: 'calm', t: 0, hp: lv.goal?.boss === id ? 4 : d.kind === 'shot' ? 3 : 2, aware: 0, seen: false, wary: 0,
      a: d.a, b: d.b, goal: d.f > 0 ? 1 : 0, wait: d.wait, waitT: d.wait * (0.5 + 0.17 * id), homeY: d.y, tx: d.x, ty: d.y, urge: 0, job: 'none', jobId: -1,
      delay: 0, lead: false, sucked: false, tallied: false, outed: 0, aimT: 0, adx: d.f, ady: 0, cd: 0, blind: 0, scan: 0.9, braced: 0, low: 0, flat: 0, wild: false, lx: 0, ly: 0, stair: -1, sdir: 0, go: 0, slip: -1, found: false, moving: false, doorT: 0, top: d.y, radioed: false, hold: -1, quietT: 0, tied: false, knows: false, desperate: false, meek: false, dizzy: false, scared: false, sermon: -1, sworn: 0, spat: 0, stoop: 0, seat: -1, boo: 0, flee: 1, sip: 0, cup: false, shy: 0, nook: -1, puck: 0, agog: 0, yawn: 0, grudge: -1, sulk: 0, was: was0(),
      tail: false, cop: false, rope: false, drop: 0, vest: false, excused: false, met: 9, salute: 0, skip: '',
});
export function newWorld(lv: Level, kit: PowerId[] = [], ups: string[] = FULL, city: City[] = [], rep = 0, titles: TitleId[] = [], wounds = 0, woes: WoeId[] = [], /** What people have said to you lately. */ heard: string[] = []): World {
  if (lv.extra) city = [...new Set([...city, ...lv.extra])]; const man = (d: Level['guards'][0], id: number) => recruit(lv, city, d, id, titles);
  const w: World = {
    lab: lab0(lv), shift: shifts0(lv), meets: gather0(lv), siege: siege0(lv), hit: hit0(lv), courier: courier0(lv), loot: lv.items ?? [], place: place0(lv), cars: lv.out?.road ? traffic(lv.out.road, 0) : lv.nick ? bars(lv, nick0(lv)) : lids(lv, show0(lv)), show: show0(lv), zoo: zoo0(lv), nick: nick0(lv), mob: null, air: aloft0(lv), trap: trap0(lv), check: lv.jail ? T.checkIn * tempo({ lv }).wait : 0, checker: -1, loose: false, woes: lv.training ? [] : woes, hic: 6, sky: 99, tail: null, snuff: [], mugs: [], haunt: null, traps: [], ball: null, x: pairs0(), k: kit0(), lastK: null, lastT: -9999, magic: false,
    pal: kit.includes('side') ? pal0(lv.start.x, lv.start.y, ups) : null, crew: [], awed: false, lead: 0, drone: null, gone: 0, went: false, hole: null, bead: null, dying: null, spared: false, goats: [], chairs: [], wet: [], harm: [], din: null, gaps: 0, bangs: [], wail: [], adrift: null, downs: [], tick: 0, seed: 7, ups, city, rep: Math.trunc(rep), mixed: rep % 1 !== 0, chats: [], asides: [], titles, broke: [], items: lv.parcel ? [false] : (lv.items ?? []).map(() => false), done: 0, fuse: lv.goal?.secs ?? 0, plan: false, boom: false, eye: 0, eyeRoom: -1, called: 0, carried: wounds, v: vile(), decoy: null, wolf: null, snares: [], ambush: lv.stairs.map(() => -9), lost: [], mark: null, past: [], smoke: [], charge: null, cops: cops0(lv), entered: 0, cleared: 0, lv, gab: null, told: heard.slice(), mum: 0, money: null, ev: [], ghost: false, over: 0,
    hero: {
      x: lv.start.x, y: lv.start.y, px: lv.start.x, py: lv.start.y, vx: 0, vy: 0, h: lv.jail ? 1.3 : 1.7, f: lv.jail && lv.start.x > (lv.building.x0 + lv.building.x1) / 2 ? -1 : 1, st: lv.jail ? 'bound' : 'ground', t: 0, coyote: 0, tie: 0, pull: 0,
      peak: lv.start.y, side: 0, stair: -1, sdir: 0, rungs: false, pipe: -1, mx0: 0, my0: 0, mx1: 0, my1: 0, g: -1, hits: 0,
      wounds, inv: 0, step: 0, leapt: false, push: 0, boot: 0, gun: false, rounds: T.rounds, gunCd: 0, tow: 0, lug: -1, goo: 0, gooN: 0, bite: -1, biteT: 0, nook: -1, nookT: 0, nookG: -1, kit, tool: null, wait: {}, fuel: 1, mighty: 0, up: 0, grip: -1, haste: 0, dread: 0, hi: 0, hid: 0, box: false, field: 0, phase: 0, hush: 0, stop: 0, sham: 0, pan: 0, clip: false, crawl: 0, hung: false, maul: false, par: 0, guise: 0, garb: -1, roll: 0, focus: FOCUS.start, earned: 0, fed: false, free: true, hunt: 0, fetched: false, glide: 0, dive: 0, rush: 0, sprung: false, tumble: 0, edge: 0, mount: -1, seat: -1, jet: 0, soul: null, ride: 0, scrap: 0, giant: 0, tiny: 0, ammo: Object.fromEntries(Object.keys(AMMO).map((k) => [k, carry(k as PowerId, ups)])), skin: kit.includes('skin') ? 1 : 0, still: 0,
    },
    hostages: lv.hostages.map((d, id) => ({ id, x: d.x, y: d.y, px: d.x, py: d.y, vx: 0, vy: 0, f: id % 2 ? 1 : -1, t: 0, stair: -1, sdir: 0, go: 0, moving: false, doorT: 0, st: 'held', wait: 0, hide: false, help: -1, busy: 0, out: 0 })), iced: [],
    guards: [...lv.guards.map(man), ...posts(lv).map((d, i): Guard => ({ ...man(d, lv.guards.length + i), helm: false, cop: true, vest: true, ...(lv.police!.here ? {} : { st: 'away' as const, y: 900, py: 900 }) }))],
    blown: lv.rooms.map(() => 0), shrug: [], holes: [], panes: lv.panes.map(() => ({ st: 0, noted: false })), doors: lv.doors.map(() => ({ open: false, dir: 1, auto: 0 })),
    lights: lv.rooms.map((r) => r.on),
    stats: { leaps: 0, plunge: 0, spotted: 0, shots: 0, noise: 0, glass: 0, fired: 0, oops: 0, walls: 0, volts: 0, flown: 0, voices: 0, disarmed: 0, thrown: 0, burnt: 0, shattered: 0, rammed: 0, crushed: 0, soaked: 0, mown: 0, returned: 0, friendly: 0, untied: 0, ported: 0, bounced: 0, far: 0, executed: 0, brawl: 0, burst: 0, puppets: 0, copDown: 0, copKill: 0, copLost: 0, copFreed: 0, police: 0, arrests: 0, felled: 0, pulled: 0, turned: 0, used: 0, zaps: 0, flurry: 0, hurtful: 0, outed: 0, smashed: 0 },
  };
  if (lv.siege) { for (const g of w.guards) if (!g.cop) { g.st = 'away'; g.y = g.py = 900; } w.hostages[0].st = 'free'; } if (lv.lair) settleIn(w); if (lv.out?.blimp) for (const g of w.guards) { const r = roomAt(lv, g.x, g.y - 0.8); if (r < 0 || lv.rooms[r].style === 'deck') g.pack = 1; } if (lv.parcel) w.guards[lv.parcel.id].bare = true; /* he's only got the one spare hand */ if (lv.rota) clockOn(w); w.crew = crew0(w); intake(w); tail0(w); if (w.lab) setOut(w); return w;
}

export function cloneWorld(w: World): World {
  return {
    ...w, ev: [], ghost: true, lab: lab1(w.lab), shift: w.shift.map((q) => ({ ...q })), meets: w.meets.map((q) => ({ ...q })), place: w.place && { ...w.place }, siege: siege1(w.siege), hit: hit1(w.hit), trap: w.trap && { ...w.trap }, courier: courier1(w.courier), show: show1(w.show), zoo: zoo1(w.zoo), nick: nick1(w.nick), mob: mob1(w.mob), air: aloft1(w.air), pal: w.pal && { ...w.pal, path: w.pal.path.slice(), off: w.pal.off && { ...w.pal.off } }, crew: w.crew.map((p) => ({ ...p, path: p.path.slice(), off: p.off && { ...p.off } })), drone: w.drone && { ...w.drone }, v: { ...w.v, past: w.v.past.slice(), up: { ...w.v.up } }, decoy: w.decoy && { ...w.decoy }, wolf: w.wolf && { ...w.wolf }, hole: w.hole && { ...w.hole }, bead: w.bead && { ...w.bead }, dying: w.dying && { ...w.dying }, tail: w.tail && { ...w.tail }, mugs: w.mugs.map((q) => ({ ...q })), haunt: w.haunt && { ...w.haunt }, traps: w.traps.map((q) => ({ ...q, ate: q.ate.slice() })), ball: w.ball && { ...w.ball }, x: pairs1(w.x), k: kit1(w.k), goats: w.goats.map((b) => ({ ...b })), chairs: w.chairs.map((b) => ({ ...b })), wet: w.wet.map((q) => ({ ...q })), harm: w.harm.slice(), wail: w.wail.map((q) => ({ ...q })), adrift: w.adrift && { ...w.adrift }, snares: w.snares.map((q) => ({ ...q })), ambush: w.ambush.slice(), lost: w.lost.slice(), mark: w.mark && { ...w.mark }, hero: { ...w.hero, wait: { ...w.hero.wait }, ammo: { ...w.hero.ammo }, soul: w.hero.soul && { ...w.hero.soul } }, items: w.items.slice(), smoke: w.smoke.map((s) => ({ ...s })), blown: w.blown.slice(), guards: w.guards.map((g) => ({ ...g, was: { ...g.was } })), hostages: w.hostages.map((q) => ({ ...q })), panes: w.panes.map((p) => ({ ...p })),
    cops: w.cops && { ...w.cops }, doors: w.doors.map((d) => ({ ...d })), lights: w.lights.slice(), shrug: w.shrug.slice(), stats: { ...w.stats },
  };
}

// ---------------------------------------------------------------- the building

const doorBox = (w: World, i: number): Rect => {
  const d = w.lv.doors[i]; return { x0: d.x - 0.08, x1: d.x + 0.08, y0: d.y - d.h, y1: d.y };
};
const overlap = (a: Rect, x0: number, y0: number, x1: number, y1: number) => a.x0 < x1 && a.x1 > x0 && a.y0 < y1 && a.y1 > y0;

/** Going up through something you can only stand on. */
let rising = false;
type Hit = { box: Rect; kind: 's' | 'p' | 'd'; id: number };
/** First solid thing touching this body-shaped box. */
function touching(w: World, x: number, y: number, h: number, ghost = false, slip = false): Hit | null {
  const x0 = x - HW, x1 = x + HW, y0 = y - h, y1 = y, e = 1e-4;
  for (const s of w.lv.solids) if (overlap(s, x0 + e, y0 + e, x1 - e, y1 - e) && !(ghost && s.k === 'wall')) return { box: s, kind: 's', id: 0 };
  for (const s of w.cars) if (overlap(s, x0 + e, y0 + e, x1 - e, y1 - e) && !(s.k === 'car' && (rising || y - s.y0 > 0.5)) && !(ghost && s.k === 'load') && !((ghost || slip) && s.k === 'gate')) return { box: s, kind: 's', id: 0 };
  for (const s of w.k.light) if (overlap(s, x0 + e, y0 + e, x1 - e, y1 - e) && !ghost && !(s.up && x === w.hero.x && has(w, 'hard.pass'))) return { box: s, kind: 's', id: 0 };
  for (let i = 0; i < w.panes.length; i++) if (w.panes[i].st === 0 && !(ghost && !w.lv.panes[i].flat) && overlap(w.lv.panes[i], x0 + e, y0 + e, x1 - e, y1 - e)) return { box: w.lv.panes[i], kind: 'p', id: i };
  if (!ghost && !slip) for (let i = 0; i < w.doors.length; i++) if (!w.doors[i].open) { const b = doorBox(w, i); if (overlap(b, x0 + e, y0 + e, x1 - e, y1 - e)) return { box: b, kind: 'd', id: i }; }
  return null;
}
export const free = (w: World, x: number, y: number, h: number) => !touching(w, x, y, h);
export const grounded = (w: World, x: number, y: number) => !!touching(w, x, y + 0.03, 0.03) || (!!w.air && perched(w.lv, x, y));

const on = (b: Rect, x: number, y: number) => x > b.x0 && x < b.x1 && y + 0.03 > b.y0 && y < b.y1;
/** Is there floor under this exact point? */
export const under = (w: World, x: number, y: number) => (!!w.air && perched(w.lv, x, y)) || w.lv.solids.some((b) => on(b, x, y)) || w.cars.some((b) => on(b, x, y)) || w.k.light.some((b) => on(b, x, y)) || w.lv.panes.some((p, i) => p.flat && w.panes[i].st !== 2 && x > p.x0 && x < p.x1 && y + 0.12 > p.y0 && y < p.y1);
/** Someone off his feet with his middle over an edge goes over it. */
function tip(w: World, b: Body, y = b.y) {
  if (!grounded(w, b.x, y) || under(w, b.x, y)) return; const l = under(w, b.x - HW, y), r = under(w, b.x + HW, y); if (l === r) return;
  const d = l ? 1 : -1; if (d * b.vx < -2.5) return; b.vx = d * Math.max(d * b.vx, 1.8); // going the other way at speed, he'll clear it
}
/** One floor knocks the wind out of him; two kill a man, whether you rode him down or not. */
export function fallen(w: World, g: Guard) {
  const drop = g.flat < 0 ? Math.min(g.y - g.top, T.deadlyFall - 0.1) : g.y - g.top; g.top = g.y; if (drop < 1) return; if (!g.cop) w.stats.plunge = Math.max(w.stats.plunge, drop); if (bouncy(w, g.x, g.y)) { g.vy = -Math.min(9, 3 + drop); g.y -= 0.01; fx(w, 'boing', g.x, g.y); return; } if (upright(g) || down(g)) { fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 6, 'thud', g.id); } if (drop >= T.deadlyFall && g.frog <= 0) kill(w, g, 'crush'); else if (drop > H * 0.7 && g.frog <= 0 && (upright(g) || g.st === 'pinned')) { const under = w.hero.g === g.id; knockOut(w, g, false); if (under && down(g)) earn(w, g, 'fist'); } // a floor is enough for anybody
}

/** Boarded up: you can't see through it, slide it or walk through it. A full leap still does it. */
export const boarded = (w: World, i: number) => w.city.includes('boards') && boardable(w.lv, i) && w.panes[i].st === 0;
const BOARD = 9;
/** Can a line pass? Glass lets it through; walls, floors and closed doors don't. */
export function clear(w: World, x: number, y: number, x2: number, y2: number): boolean {
  const dx = x2 - x, dy = y2 - y;
  for (const s of w.lv.solids) if (segBox(x, y, dx, dy, s) <= 1) return false;
  if (w.lv.out?.road || w.show) for (const s of w.cars) if (segBox(x, y, dx, dy, s) <= 1) return false; for (const s of w.k.light) if (segBox(x, y, dx, dy, s) <= 1) return false;
  for (let i = 0; i < w.doors.length; i++) if (!w.doors[i].open && segBox(x, y, dx, dy, doorBox(w, i)) <= 1) return false;
  if (w.city.length) for (let i = 0; i < w.panes.length; i++) if (boarded(w, i) && segBox(x, y, dx, dy, w.lv.panes[i]) <= 1) return false;
  return true;
}
/** How far a sight line gets, 0..1. */
/** `mine`: you did this, and what you've made out of light doesn't always stop you. */
export function reach(w: World, x: number, y: number, dx: number, dy: number, mine = false): number {
  let t = halts(w, x, y, dx, dy, mine);
  for (const s of w.lv.solids) t = Math.min(t, segBox(x, y, dx, dy, s)); if (w.lv.out?.road || w.show) for (const s of w.cars) t = Math.min(t, segBox(x, y, dx, dy, s));
  for (let i = 0; i < w.doors.length; i++) if (!w.doors[i].open) t = Math.min(t, segBox(x, y, dx, dy, doorBox(w, i)));
  if (w.city.length) for (let i = 0; i < w.panes.length; i++) if (boarded(w, i)) t = Math.min(t, segBox(x, y, dx, dy, w.lv.panes[i]));
  return t;
}
export function roomAt(lv: Level, x: number, y: number): number {
  for (let i = 0; i < lv.rooms.length; i++) { const r = lv.rooms[i]; if (x >= r.x0 - 0.15 && x <= r.x1 + 0.15 && y > r.y0 - 0.3 && y <= r.y1 + 0.05) return i; }
  return -1;
}
export type Light = 'lit' | 'dim' | 'dark';
export function lightAt(w: World, x: number, y: number): Light {
  const r = roomAt(w.lv, x, y - 0.8); if (flashing(w) && y < 0.1) return 'lit'; const l = r < 0 ? (w.lv.bright ? 'lit' : 'dim') : w.lights[r] ? 'lit' : 'dark'; return l !== 'lit' && w.nick && beamed(w, x, y - 0.9) ? 'lit' : l;
}
/** Are their torches working? A citywide blackout takes those too. */
export const torches = (w: World) => w.city.includes('torch');
export const sightRange = (l: Light, kind: Kind = 'gun', torch = false) => (kind === 'snipe' ? (l === 'dark' ? 4 : T.snipeSees) : l === 'lit' ? T.seeLit : l === 'dim' ? (kind === 'look' ? T.lookSees : torch ? 7 : T.seeDim) : torch ? 5 : T.seeDark);

// ---------------------------------------------------------------- sound

export const fx = (w: World, name: string, x: number, y: number, v?: number, g?: number) => { w.ev.push({ k: 'fx', name, x, y, v, g }); };
export const say = (w: World, g: Guard, text: string) => { if (!mute(w, g)) w.ev.push({ k: 'say', g: g.id, text: w.lab?.base.guards[g.id] ? drone(text) : text }); };

/** Make a noise. Each wall or closed door in the way costs 3 metres, each floor 3.5. */
/** Sounds that aren't you. */
const OUTSIDE = new Set(['siren', 'camera', 'fuse', 'radio', 'pop']);
export function noise(w: World, x: number, y: number, r: number, what: string, from = -1) {
  if (r <= 0 || w.hero.stop > 0 || (w.hero.hush > 0 && !w.over && !(what === 'voice' && has(w, 'x.pin')) && (from < 0 ? !OUTSIDE.has(what) : has(w, 'hush.room') && Math.hypot(x - w.hero.x, y - w.hero.y) < 9))) return; if (w.lv.music && r < 40 && what !== 'voice' && !(w.lv.out && powerless(w)) && !silenced(w)) r *= 0.6; if ((rumbling(w) || striking(w)) && !OUTSIDE.has(what)) r *= 0.25; // a nightclub covers a lot, and so does thunder
  if (w.show && r < 40 && !OUTSIDE.has(what)) r *= cover(w); const play = w.show && !(from >= 0 && what === 'scream') ? reacts(w, x, y, r, what) : 0;
  w.ev.push({ k: 'noise', x, y, r, what }); if (w.zoo) startled(w, x, y, r, what);
  if (from < 0 && r > w.stats.noise) w.stats.noise = r;
  if (!play) alarm(w, r, what); for (const g of hearers(w, x, y, r, from)) if (!g.cop && (play < 2 || onStage(w, g))) hear(w, g, x, y, r, what);
}
/** Surprise. */
function rise(w: World) {
  const h = w.hero; if (h.sham <= 0) return; h.sham = 0; h.h = 1.7; const R = has(w, 'sham.big') ? 4 : 2; fx(w, 'unsham', h.x, h.y - 0.9, R); shed(w);
  for (const g of w.guards) if (fair(w, g) && Math.abs(g.y - h.y) < 0.6 && Math.abs(g.x - h.x) < R && clear(w, h.x, h.y - 0.6, g.x, g.y - 0.9)) { g.vx = Math.sign(g.x - h.x) * 3; knockOut(w, g, true); }
}
/** Everyone this noise would reach. */
export function hearers(w: World, x: number, y: number, r: number, from = -1): Guard[] {
  if (from < 0 && awake(w, 'hush')) return w.guards.filter((g) => g.boss && upright(g) && g.stair < 0 && Math.hypot(g.x - x, g.y - y) < r * 2.5); // nobody else in there can hear a thing
  const out: Guard[] = [];
  for (const g of w.guards) {
    if (g.id === from || g.tail || !upright(g)) continue;
    const gx = g.x, gy = g.y - 1.4, sharp = r >= 8 && listens(w, g) ? 0.5 : muffled(w, g); let d = Math.hypot(gx - x, gy - y) * sharp;
    if (d > r) continue;
    if (r < 40) {
      const sy = y - 0.6;
      for (const s of w.lv.solids) if (segBox(x, sy, gx - x, gy - sy, s) <= 1) d += (s.x1 - s.x0 > 1 ? 3.5 : 3) * sharp; if (w.show) for (const s of w.cars) if (segBox(x, sy, gx - x, gy - sy, s) <= 1) d += 3.5 * sharp;
      for (let i = 0; i < w.doors.length; i++) if (!w.doors[i].open && segBox(x, sy, gx - x, gy - sy, doorBox(w, i)) <= 1) d += 3 * sharp;
      if (d > r) continue;
    }
    out.push(g);
  }
  return out;
}

/** He's on his way to your coin. */
const cash = (w: World, g: Guard) => !!w.money && Math.abs(w.money.x - g.tx) < 0.4 && Math.abs(w.money.y - g.ty) < 0.7;
/** Bent double, and not looking. */
function pockets(w: World, g: Guard) { g.vx = 0; g.stoop -= DT; if (g.stoop > 0) return; g.stoop = 0; g.st = 'calm'; g.t = 0; g.urge = 0; g.waitT = 0.8; g.aware = 0; if (w.money) { fx(w, 'pocket', g.x, g.y - 1, 0, g.id); say(w, g, g.id % 2 ? 'Ooh, money.' : 'Finders keepers.'); } w.money = null; }
function hear(w: World, g: Guard, x: number, y: number, r: number, what: string) {
  if ((w.siege && (busy(w, g) || deaf(w, g, what, x, y))) || g.shy > 0 || (g.sip > 0 && what !== 'shot') || (r < 9 && w.k.busy.some((q) => q.id === g.id)) || (w.chats.length && butIn(w, g, what, x, y))) return; if (what === 'voice' || what === 'ring') r = Math.min(r, 8); /* however far it carries, it's only a voice */ if (what === 'shout' && r >= 7 && listens(w, g)) r = 9; // that's all he needs to hear
  if (g.st === 'fight') { if (!g.seen) { g.lx = x; g.ly = y; } return; }
  if (g.st === 'threat') { g.quietT = 0; return; }
  if (g.st === 'stun' || g.st === 'yield') return; g.stoop = 0;
  if (what === 'call' && g.kind === 'taker' && heldNear(w, g)) { g.wary = 1; g.f = Math.sign(x - g.x) || g.f; return; } // he's got his hands full
  if (r >= 9 && threaten(w, g)) return;
  const s = w.lv.stairs.find((q) => y < q.y0 - 0.4 && y > q.y1 + 0.4 && x > Math.min(q.x0, q.x1) - 0.3 && x < Math.max(q.x0, q.x1) + 0.3); // trouble on the stairs: whichever end you're at
  if (s && what !== 'voice') { const top = Math.abs(w.hero.y - s.y1) < Math.abs(w.hero.y - s.y0); x = top ? s.x1 : s.x0; y = top ? s.y1 : s.y0; }
  g.tx = x; g.ty = y; g.job = 'none'; if (what === 'voice') { if (!has(w, 'voice.calm')) g.wary = 1; g.waitT = 0; }
  if (r >= 9) {
    if (g.st !== 'search' && !w.guards.some((o) => o !== g && o.st === 'search' && o.delay > 0 && Math.hypot(o.x - g.x, o.y - g.y) < 14)) say(w, g, what === 'shot' ? 'Shots fired!' : what === 'radio' || what === 'call' ? 'On my way!' : what === 'siren' ? 'Police!' : what === 'fuse' ? 'Who did the lights?' : what === 'camera' ? 'He\u2019s on camera!' : what === 'glass' ? 'The window!' : what === 'klaxon' ? ['Lockdown! Who did that?', 'Who pulled that?', 'What\u2019s that racket?'][g.id % 3] : what === 'gas' ? ['Can you hear hissing?', 'Who\u2019s touched the gas?', 'That\u2019s the gas!'][g.id % 3] : 'What was that?!');
    g.st = 'search'; g.t = 0; g.urge = 1; g.delay = 0.35; g.wary = 1;
  } else if (g.st === 'calm' || g.st === 'curious') {
    if (g.st === 'calm') { const mate = what === 'voice' && has(w, 'voice.calm'); say(w, g, what === 'ring' ? ['Is that the phone?', 'Somebody get that.', 'I\u2019ll go.'][(g.id + w.tick) % 3] : mate ? ['Coming.', 'Two sugars?', 'Hang on.'][(g.id + w.tick) % 3] : what === 'hic' ? ['Who\u2019s got hiccups?', 'Drink some water.', 'Kevin, is that you?'][(g.id + w.tick) % 3] : 'Hm?'); if (!mate) fx(w, 'curious', g.x, g.y, 0, g.id); g.delay = 0.55; }
    g.st = 'curious'; g.t = 0; g.urge = 0;
  } else { g.t = Math.min(g.t, 3); }
}

export const upright = (g: Guard) => g.st !== 'ko' && g.st !== 'dead' && g.st !== 'pinned' && g.st !== 'held' && g.st !== 'lift' && g.st !== 'away';
export const down = (g: Guard) => g.st === 'ko' || g.st === 'dead';
/** Police who haven't turned on you. */
export const ally = (w: World, g: Guard) => g.cop && mood(w) >= 0;
/** Anybody a power can pick for itself: on his feet, still here, and not on your side. */
export const fair = (w: World, g: Guard) => upright(g) && !g.risen && g.gone <= 0 && !ally(w, g) && !shielded(w, g);

// ---------------------------------------------------------------- moving a body

interface Body { x: number; y: number; vx: number; vy: number }
interface MoveOut { wall: number; floor: boolean; ceil: boolean; hit: Hit | null; speed: number }

/** The floor at the top and bottom of every staircase can't be broken, or you could cut a floor off for good. Nor can what a bomb's standing on, or anything else you came for: a hole there and it's hanging in the air. */
export const steel = (lv: Level): Rect[] => {
  const at = (y: number, x0: number, x1: number): Rect[] => lv.solids.filter((b) => b.k === 'slab' && Math.abs(b.y0 - y) < 0.05 && b.x1 > x0 && b.x0 < x1).map((b) => ({ x0: Math.max(x0, b.x0), x1: Math.min(x1, b.x1), y0: b.y0, y1: b.y1 }));
  return [...lv.stairs.flatMap((s) => [s.y0, s.y1].flatMap((y) => at(y, Math.min(s.x0, s.x1) - 0.8, Math.max(s.x0, s.x1) + 0.8))), ...(lv.items ?? []).flatMap((q) => at(q.y, q.x - 0.8, q.x + 0.8))];
};
/** Something heavy goes through a floor. Not if that would take the stairs with it. */
export function cutFloor(w: World, s: Solid, x0: number, x1: number): boolean {
  if (s.k !== 'slab' || steel(w.lv).some((q) => Math.abs(q.y0 - s.y0) < 0.05 && q.x0 < x1 && q.x1 > x0)) return false; const cut: Rect = { x0: Math.max(s.x0, x0), x1: Math.min(s.x1, x1), y0: s.y0, y1: s.y1 };
  const spans = w.lv.spans.flatMap((p) => (Math.abs(p.y - s.y0) > 0.1 || p.x1 < cut.x0 || p.x0 > cut.x1 ? [p] : [{ ...p, x1: cut.x0 - 0.3 }, { ...p, x0: cut.x1 + 0.3 }].filter((q) => q.x1 - q.x0 > 0.3)));
  w.lv = { ...w.lv, spans, solids: [...w.lv.solids.filter((q) => q !== s), ...[{ ...s, x1: cut.x0 }, { ...s, x0: cut.x1 }].filter((q) => q.x1 - q.x0 > 0.02)] }; w.holes = [...w.holes, cut]; w.stats.walls++; return true;
}
/** Super strength: knock a body-sized hole in a wall or floor. The building is never edited, only replaced, so a forecast can't damage the real one. */
export function knockThrough(w: World, b: Body, s: Solid, floor: boolean): boolean {
  const h = w.hero, cut: Rect = floor ? { x0: Math.max(s.x0, b.x - 0.8), x1: Math.min(s.x1, b.x + 0.8), y0: s.y0, y1: s.y1 } : { x0: s.x0, x1: s.x1, y0: Math.max(s.y0, b.y - 2.05), y1: Math.min(s.y1, b.y + 0.35) };
  if (!floor && s.y1 - cut.y1 < 0.7) cut.y1 = s.y1; if (floor && cut.x0 - s.x0 < 0.35) cut.x0 = s.x0; if (floor && s.x1 - cut.x1 < 0.35) cut.x1 = s.x1;
  if (floor) { // stop the hole at the steel, and if that leaves no room for you, it holds
    for (const q of steel(w.lv)) if (Math.abs(q.y0 - s.y0) < 0.05 && q.x0 < cut.x1 && q.x1 > cut.x0) { if (b.x < q.x0) cut.x1 = Math.min(cut.x1, q.x0); else if (b.x > q.x1) cut.x0 = Math.max(cut.x0, q.x1); else cut.x1 = cut.x0; }
    if (b.x - HW < cut.x0 || b.x + HW > cut.x1) { if (h.st !== 'fly' || w.tick % 30 === 0) fx(w, 'solid', b.x, h.vy < 0 ? s.y1 : s.y0); return false; }
  }
  const left: Solid[] = floor ? [{ ...s, x1: cut.x0 }, { ...s, x0: cut.x1 }] : [{ ...s, y1: cut.y0 }, { ...s, y0: cut.y1 }];
  const spans = floor ? w.lv.spans.flatMap((p) => (Math.abs(p.y - s.y0) > 0.1 || p.x1 < cut.x0 || p.x0 > cut.x1 ? [p] : [{ ...p, x1: cut.x0 - 0.3 }, { ...p, x0: cut.x1 + 0.3 }].filter((q) => q.x1 - q.x0 > 0.3))) : w.lv.spans;
  w.lv = { ...w.lv, spans, solids: [...w.lv.solids.filter((q) => q !== s), ...left.filter((q) => q.x1 - q.x0 > 0.02 && q.y1 - q.y0 > 0.02)] }; w.holes = [...w.holes, cut];
  w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && overlap(p, cut.x0, cut.y0, cut.x1, cut.y1)) breakPane(w, i, b.x, b.y - 0.6, h.vx, h.vy); });
  const rise = floor && h.vy < 0; w.stats.walls++; if (h.st !== 'fly') h.mighty = floor && !rise ? 0 : h.mighty - 1; if (rise) h.up = w.holes.length; fx(w, 'smash', (cut.x0 + cut.x1) / 2, (cut.y0 + cut.y1) / 2, floor ? 1 : 0); noise(w, b.x, b.y - 0.5, racket(w, 14), 'smash'); if (b === h) crash(w); if (rise) { h.vy *= 0.97; for (const g of w.guards) if (upright(g) && g.stair < 0 && Math.abs(g.y - cut.y0) < 0.3 && g.x > cut.x0 - 0.2 && g.x < cut.x1 + 0.2) ram(w, g, Math.sign(g.x - b.x) * 5, -9); } else if (floor) h.vy *= 0.5; else h.vx *= 0.75; return true;
}
/** Wrecking Ball: he goes through the wall, and everyone on the other side needs a moment. */
function wrecked(w: World, g: Guard, s: Solid, speedX: number): boolean {
  if (s.k !== 'wall' || !(g.flung > 0) || Math.abs(speedX) < T.smashSpeed || !joined(w.titles, 'ball')) return false;
  const h = w.hero, V = [h.vx, h.vy, h.mighty, h.up]; h.vx = speedX; h.vy = 0; const ok = knockThrough(w, g, s, false); [h.vx, h.vy, h.mighty, h.up] = V; if (ok) { g.vx = speedX * 0.86; g.flung = Math.max(g.flung, 0.7); crash(w, g); } return ok;
}
function smash(w: World, b: Body, hit: Hit, speedX: number, speedY: number): boolean {
  if (hit.kind === 's') {
    if (b !== w.hero && 'flung' in b) return wrecked(w, b as Guard, hit.box as Solid, speedX); if (b !== w.hero || w.hero.mighty <= 0) return false; const s = hit.box as Solid, floor = s.k === 'slab'; if (s.k === 'trap' && Math.abs(speedY) > 6 && has(w, 'force.through')) { openTrap(w, s.n!); return true; } if (s.k === 'gate') { if (Math.abs(speedX) < T.smashSpeed || !bend(w, s)) return false; w.hero.mighty--; w.hero.vx *= 0.75; return true; } if (floor && !has(w, 'force.through') && !(w.hero.st === 'fly' && has(w, 'x.super'))) return false;
    if ((s.k !== 'wall' && !floor) || Math.abs(floor ? speedY : speedX) < (floor && speedY < 0 ? 3 : T.smashSpeed)) return false; return knockThrough(w, b, s, floor);
  }
  if (hit.kind === 'p') {
    const s = w.lv.panes[hit.id].flat ? Math.abs(speedY) : Math.abs(speedX);
    if (s < T.glassSpeed || (boarded(w, hit.id) && Math.max(s, b === w.hero && w.hero.leapt ? Math.hypot(b.vx, b.vy) : 0) < BOARD)) return false; // a full leap breaks boards from any angle
    breakPane(w, hit.id, b.x, b.y - 0.6, b.vx, b.vy); if ('outed' in b && !b.outed) (b as Guard).outed = 1; b.vx *= 0.93; if (b === w.hero) crash(w); return true;
  }
  if (hit.kind === 'd') {
    if (Math.abs(speedX) < T.doorSpeed) return false;
    const d = w.doors[hit.id]; d.open = true; d.dir = Math.sign(speedX); d.auto = 0;
    const L = w.lv.doors[hit.id]; fx(w, 'burst', L.x, L.y - 1.1, d.dir); noise(w, L.x, L.y, racket(w, 12), 'door'); if (b === w.hero) { w.stats.burst++; crash(w); }
    for (const g of w.guards) if (upright(g) && Math.abs(g.y - L.y) < 1 && (g.x - L.x) * d.dir > -0.2 && Math.abs(g.x - L.x) < 1.3) { knockOut(w, g, false); g.vx = d.dir * 5; }
    b.vx *= 0.85; return true;
  }
  return false;
}
export function breakPane(w: World, id: number, x: number, y: number, vx: number, vy: number) {
  if (w.panes[id].st === 2) return;
  w.panes[id].st = 2; w.stats.glass++;
  w.ev.push({ k: 'glass', x, y, vx, vy, id }); noise(w, x, y, racket(w, 12), 'glass');
}
export const racket = (w: World, r: number) => (w.titles.includes('cannon') ? r * 1.5 : r);
/** Loose Cannon: come in loudly enough and they need a moment. */
function crash(w: World, h: { x: number; y: number } = w.hero) {
  if (!w.titles.includes('cannon')) return; for (const g of w.guards) if (fair(w, g) && g.st !== 'yield' && g.st !== 'stun' && Math.hypot(g.x - h.x, g.y - h.y) < 5 && clear(w, h.x, h.y - 0.7, g.x, g.y - 1)) stun(g, 1.6);
}
/** Dazed. A second knock never cuts the first one short, and he's not coming round while he's still stuck to something. */
export const stun = (g: Guard, t: number) => { if (g.st === 'yield') g.meek = true; g.was.keen = false; g.t = Math.max(t, g.st === 'stun' ? g.t : 0, stuckFor(g)); g.st = 'stun'; g.aimT = 0; g.job = 'none'; g.stoop = 0; };
/** Another one, on top of the last. */
export const more = (g: Guard, t: number) => stun(g, t + (g.st === 'stun' ? Math.max(0, g.t) : 0));
const stuckFor = (g: Guard) => Math.max(g.ice, g.web, g.frog, g.bees, g.ape, 0);
/** Got him. */
const grab = (g: Guard, st: 'pinned' | 'held' | 'lift') => { if (g.st === 'yield') g.meek = true; g.st = st; g.t = g.aimT = 0; };
/** Nothing's keeping him now but his own head. */
export const soon = (g: Guard, t: number) => { g.t = Math.max(Math.min(g.t, t), stuckFor(g)); };
/** He isn't going anywhere till it wears off. */
export const fast = (g: Guard) => g.ice > 0 || g.web > 0 || g.frog > 0;
/** Something's already got hold of him. */
export const gripped = (g: Guard) => fast(g) || g.bees > 0 || g.ape > 0 || g.float !== 0 || g.mind > 0 || g.gone > 0 || g.boo > 0 || g.spat > 0 || g.sucked || g.seat >= 0;
/** Whatever was stuck to him is off, and if he was up in the air he's on his way down. */
export const clean = (g: Guard) => { g.ice = g.web = g.frog = g.bees = g.ape = g.row = g.boo = 0; g.was.cower = g.was.floored = g.was.numb = false; if (g.float > 0) { g.float = -1; g.top = g.y + 9; } };
/** Out like a light. Nothing's hit him, so if he was frozen he's only thawed. */
export const sleep = (w: World, g: Guard) => { if (!shielded(w, g)) g.ice = 0; knockOut(w, g, true); };
/** Off the stairs and on to his own two feet, in the nearest place there's room for that much of him. */
export function offFlight(w: World, g: Guard, tall = 1.7) {
  const s = w.lv.stairs[g.stair]; if (!s) return; const at = (s.y0 - g.y) / (s.y0 - s.y1), X = (t: number) => along(s, t)[0], Y = (t: number) => along(s, t)[1]; g.stair = -1; g.top = s.y0;
  for (let d = 0; d <= 1; d += 0.05) for (const t of [at + d, at - d]) if (t >= -0.001 && t <= 1.001 && free(w, X(t), Y(t) - 0.01, tall)) { if (d) { g.x = X(t); g.y = Y(t) - 0.01; } return; }
}

export function move(w: World, b: Body, h: number, canSmash: boolean): MoveOut {
  const ghost = b === w.hero && (w.hero.phase > 0 || tunnelling(w)), slip = b === w.hero && w.hero.tiny > 0, out: MoveOut = { wall: 0, floor: false, ceil: false, hit: null, speed: Math.hypot(b.vx, b.vy) };
  const dx = b.vx * DT, ox = b.x, oy = b.y; rising = b.vy < -0.01;
  if (dx) {
    b.x += dx;
    for (let n = 0; n < 4; n++) {
      const t = touching(w, b.x, b.y, h, ghost, slip); if (!t) break;
      if (canSmash && smash(w, b, t, b.vx, 0)) continue;
      const lip = b.y - t.box.y0;
      if (lip > 0 && lip <= 0.42 && !touching(w, b.x, t.box.y0 - 0.001, h, ghost, slip)) { b.y = t.box.y0 - 0.001; continue; }
      const to = dx > 0 ? t.box.x0 - HW : t.box.x1 + HW; if (Math.abs(to - b.x) > 0.7) break; // never fling anyone across a building
      out.wall = Math.sign(dx); out.hit = t;
      const q = touching(w, to, b.y, h, ghost, slip); b.x = q && q.box !== t.box ? b.x - dx : to; b.vx = 0; break; // and never out of one thing into another
    }
  }
  const dy = b.vy * DT; b.y += dy;
  for (let n = 0; n < 4; n++) {
    const t = touching(w, b.x, b.y, h, ghost, slip); if (!t) break;
    if (canSmash && smash(w, b, t, 0, b.vy)) continue;
    if (t.kind === 'd') { b.x = b.x < (t.box.x0 + t.box.x1) / 2 ? t.box.x0 - HW : t.box.x1 + HW; continue; } // a door shut on you: step aside
    if (dy >= 0) { b.y = t.box.y0; out.floor = true; } else { b.y = t.box.y1 + h; out.ceil = true; }
    b.vy = 0; break;
  }
  if (w.air && dy >= 0) { if (lands(w.lv, b, ox, oy)) { out.floor = true; b.vy = 0; } else if (out.floor && slick(w.lv, b.x, b.y)) out.floor = false; }
  rising = false; return out;
}

// ---------------------------------------------------------------- the hero

/** What the hero could use from here, nearest first. */
export function targets(w: World): Target[] {
  const h = w.hero, out: Target[] = []; if (h.soul) return haunts(w);
  if (h.nook >= 0 || h.mount >= 0 || h.seat >= 0 || h.st === 'pin' || h.st === 'dead' || h.st === 'choke' || h.st === 'untie' || h.st === 'work' || h.st === 'mend' || h.st === 'zip' || h.st === 'tie' || h.st === 'strike' || h.st === 'mantle' || h.st === 'stairs' || h.st === 'air' || h.st === 'bound') return out;
  const cy = h.y - 0.9; { const q = within(w); if (q) out.push({ kind: 'mend', id: w.dying!.id, x: q.x, y: q.y - 1.3, label: 'Stabilise' }); }
  if (h.st === 'ground' && h.tiny <= 0) for (const g of w.guards) {
    if (!upright(g) || g.risen || g.gone > 0 || (w.mob && pals(w, g)) || (g.cop && mood(w) >= 0) || (Math.abs(g.y - h.y) > 0.6 && !(g.float > 0 && h.y > g.y && h.y - g.y < 1.85)) || Math.abs(g.x - h.x) > 1.5 || !clear(w, h.x, cy, g.x, g.y - 0.9)) continue;
    if (g.st === 'yield' || (g.ice > 0 && has(w, 'ice.hold') && !(h.tool === 'force' && has(w, 'x.slap')))) { if (Math.abs(g.x - h.x) < 1.3) out.push({ kind: 'tie', id: g.id, x: g.x, y: g.y - 2.15, label: 'Tie up' }); continue; }
    out.push({ kind: 'guard', id: g.id, x: g.x, y: g.float > 0 ? g.y - 0.5 : g.y - 2.15, label: merciless(w, g) ? 'Kill' : g.frog > 0 ? 'Punt' : g.float > 0 ? 'Boot' : silentOk(h, g) ? 'Take down' : g.stoop > 0 ? 'Boot' : 'Strike' });
  }
  if (h.st === 'ground' && h.tiny > 0) for (const g of w.guards) if (fair(w, g) && !gripped(g) && !g.was.laced && !g.boss && !g.fake && g.stair < 0 && g.st !== 'yield' && g.st !== 'stun' && Math.abs(g.y - h.y) < 0.4 && Math.abs(g.x - h.x) < 0.75) out.push({ kind: 'laces', id: g.id, x: g.x, y: g.y - 0.9, label: 'Tie his laces' });
  if (h.st === 'ground') {
    for (const g of w.guards) if (g.st === 'ko' && g.nook === -1 && !g.cop && !g.was.mended && !isDying(w, 'guard', g.id) && Math.abs(g.y - h.y) < 0.6 && Math.abs(g.x - h.x) < 1.1) { if (restless(w, g)) out.push({ kind: 'tie', id: g.id, x: g.x, y: g.y - 0.9, label: 'Tie up' }); out.push({ kind: 'finish', id: g.id, x: g.x, y: g.y - 0.9, label: 'Finish off' }); }
    for (const q of w.hostages) if (q.st === 'held' && Math.abs(q.y - h.y) < 0.6 && Math.abs(q.x - h.x) < 1.2) out.push({ kind: 'hostage', id: q.id, x: q.x, y: q.y - 1.5, label: 'Untie' });
    w.loot.forEach((q, i) => { if (!w.items[i] && Math.abs(q.y - h.y) < 0.6 && Math.abs(q.x - h.x) < 1.2) out.push({ kind: 'item', id: i, x: q.x, y: q.y - 1.5, label: w.lv.goal?.k === 'bomb' ? 'Defuse' : w.lv.goal?.k === 'stop' ? (w.air ? 'Let the gas out' : 'Switch it off') : w.lv.goal?.k === 'lord' && i < (w.lv.goal.proof ?? 99) ? 'Cut it' : w.courier ? 'Take the case' : 'Take it' }); });
    { const q = tailpipe(w); if (q) out.push({ kind: 'jam', id: 0, x: q.x, y: -1.5, label: 'Block the exhaust' }); }
    if (mayLeave(w)) w.lv.exits.forEach((q, i) => { if (Math.abs(q.x - h.x) < 1.1 && Math.abs(q.y - h.y) < 0.6) out.push({ kind: 'exit', id: i, x: q.x, y: q.y - 2.2, label: moving(w.lv) && !w.air?.down ? 'Jump off' : needed(w) ? 'Leave them' : 'Leave' }); });
  }
  { const g = ankles(w); if (g) out.push({ kind: 'pull', id: g.id, x: g.x, y: g.y - 2.15, label: dropAt(w, h.x, g.y + 0.3) + 0.3 >= T.deadlyFall ? 'Pull him to his death' : 'Pull him down' }); }
  w.lv.doors.forEach((d, i) => {
    if (Math.abs(d.x - h.x) < 1.3 && cy > d.y - d.h - 0.4 && cy < d.y + 0.2 && Math.abs(d.x - h.x) > HW + 0.1)
      out.push({ kind: 'door', id: i, x: d.x, y: d.y - 1.2, label: w.doors[i].open ? 'Close' : 'Open' });
  });
  w.lv.rooms.forEach((r, i) => { if (Math.abs(r.sw - h.x) < 0.9 && Math.abs(r.y1 - h.y) < 0.6) out.push({ kind: 'switch', id: i, x: r.sw, y: r.y1 - 1.35, label: w.lights[i] ? 'Lights off' : 'Lights on' }); });
  w.lv.panes.forEach((p, i) => {
    if (w.panes[i].st !== 0 || boarded(w, i) || w.lv.out?.zoo?.glass.includes(i)) return;
    const px = clamp(h.x, p.x0, p.x1), py = clamp(cy, p.y0, p.y1);
    if (Math.hypot(px - h.x, py - cy) < 1.35) out.push({ kind: 'pane', id: i, x: px, y: p.flat ? p.y0 - 0.1 : (p.y0 + p.y1) / 2, label: 'Slide open' });
  });
  { const c = w.lv.out?.crane, p = w.place; if (c && p?.load === 0 && h.st === 'ground') { if (Math.abs(h.x - c.lever.x) < 1.2 && Math.abs(h.y - c.lever.y) < 0.6) out.push({ kind: 'drop', id: 0, x: c.lever.x, y: c.lever.y - 1.9, label: 'Drop the load' }); else if (Math.abs(h.x - c.x) < c.w / 2 + 0.3 && (Math.abs(h.y - p.ly + c.h) < 0.2 || Math.abs(h.y - c.jib) < 0.2)) out.push({ kind: 'drop', id: 1, x: c.x, y: h.y - 2.1, label: 'Cut it loose' }); } }
  if (h.st === 'ground' && h.mount < 0 && h.giant <= 0 && h.tiny <= 0 && has(w, 'herd.back')) for (const q of w.goats) if (rideable(w, q)) out.push({ kind: 'goat', id: q.id, x: q.x, y: q.y - 1.5, label: 'Ride' });
  if (w.show && h.giant <= 0 && h.tiny <= 0) out.push(...stagehand(w)); if (w.zoo && h.giant <= 0 && h.tiny <= 0) out.push(...keeper(w)); if (w.air && h.giant <= 0 && h.tiny <= 0) out.push(...valves(w)); if (w.nick && h.tiny <= 0) out.push(...warder(w));
  if (w.siege) out.push(...orders(w)); { const q = wired(w); if (q) out.push({ kind: 'wire', id: 0, x: q.x, y: h.y - 2.1, label: 'Slide' }); const o = fold(w); if (o) out.push({ kind: 'tramp', id: o.id, x: o.x, y: o.y - 1.3, label: 'Fold it up' }); }
  { const q = h.giant > 0 || h.tiny > 0 ? null : chairNear(w); if (q) out.push({ kind: 'chair', id: q.id, x: q.x, y: q.y - 1.7, label: 'Sit' }); }
  const pri = (t: Target) => (w.dying && t.kind === 'guard' && w.guards[t.id].st === 'fight' ? -30 : t.kind === 'guard' || t.kind === 'tie' || t.kind === 'pull' || t.kind === 'laces' ? -10 : t.kind === 'mend' ? -20 : t.kind === 'goat' ? -11 : t.kind === 'chair' ? -0.5 : t.kind === 'shove' ? -9 : t.kind === 'hostage' || t.kind === 'item' ? -5 : t.kind === 'escort' ? -0.8 : t.kind === 'bolt' ? 0.05 : t.kind === 'finish' ? 6 : t.kind === 'trap' || t.kind === 'lever' || t.kind === 'fly' ? 1.2 : t.kind === 'meat' || t.kind === 'gate' || t.kind === 'cage' || t.kind === 'cell' || t.kind === 'alarm' ? 0.6 : t.kind === 'net' || t.kind === 'chute' || t.kind === 'dig' ? 1.2 : t.kind === 'exit' ? 5 : 0) + Math.abs(t.x - h.x);
  return out.sort((a, b) => pri(a) - pri(b));
}
const silentOk = (h: Hero, g: Guard) => h.stop > 0 || (h.x - g.x) * g.f < 0 && g.st !== 'fight' && g.st !== 'stun';
/** Would the next leap be on wings? */
export const gliding = (h: Hero) => h.tool === 'glide' && !h.gun && (h.wait.glide ?? 0) <= 0;
export const canLeap = (h: Hero) => h.tumble <= 0 && !h.soul && ((h.seat >= 0 && h.jet > 0) || h.st === 'ground' || (h.st === 'stairs' && h.rungs) || h.st === 'cling' || h.st === 'climb' || h.st === 'fly' || h.st === 'hang' || h.st === 'swim' || h.st === 'pin' || (h.st === 'zip' && (h.tow === 1 || h.tow === 2 || h.tow === 6)) || (h.st === 'air' && (h.coyote > 0 || (gliding(h) && h.glide <= 0))));

export const canShoot = (h: Hero) => h.gun && !h.soul && (h.st === 'fly' || h.st === 'stairs' || h.st === 'ground' || h.st === 'air' || h.st === 'cling' || h.st === 'hang' || h.st === 'pin');

export interface Leg { x: number; y: number; x2: number; y2: number }
export interface Shot extends Leg { guard: number; hostage: number; glass: [number, number][]; /** The first half of it, if it goes through a portal on the way. */ pre?: Leg }
/** Where a bullet fired this way would go, and who is first in line. The aiming line and the real shot both come from here. */
export function shotLine(w: World, dx: number, dy: number): Shot { const h = w.hero, m = Math.hypot(dx, dy) || 1, L = 40; return ray(w, h.x, h.y - (h.st === 'pin' ? 0.95 : h.h * 0.8), (dx / m) * L, (dy / m) * L); }
function ray(w: World, x: number, y: number, X: number, Y: number, twice = false): Shot {
  let t = Math.min(1, reach(w, x, y, X, Y, true)), guard = -1, hostage = -1;
  for (const o of w.guards) if (o.st !== 'dead') { const lie = o.st === 'pinned' || (o.st === 'ko' && !o.tied), hw = lie ? 0.7 : 0.27, k = segBox(x, y, X, Y, { x0: o.x - hw, x1: o.x + hw, y0: o.y - (lie ? 0.35 : o.tied ? 1.1 : 1.75), y1: o.y }); if (k < t) { t = k; guard = o.id; hostage = -1; } }
  for (const q of w.hostages) if (q.st === 'held' || q.st === 'free') { const k = segBox(x, y, X, Y, { x0: q.x - 0.22, x1: q.x + 0.22, y0: q.y - (q.st === 'held' || q.hide ? 1.05 : 1.65), y1: q.y }); if (k < t) { t = k; hostage = q.id; guard = -1; } }
  const p = twice ? null : through(w, x, y, X, Y), k = p && p.k < t ? p.k : -1; if (k >= 0) t = k;
  const glass: [number, number][] = []; w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2) { const k = segBox(x, y, X, Y, p); if (k < t) glass.push([x + X * k, y + Y * k]); } });
  if (p && k >= 0) { const a = ray(w, p.x + Math.sign(X) * 0.03, p.y, X * (1 - k), Y * (1 - k), true); return { ...a, glass: [...glass, ...a.glass], pre: { x, y, x2: x + X * k, y2: y + Y * k } }; } // in one and out of the other
  return { x, y, x2: x + X * t, y2: y + Y * t, guard, hostage, glass };
}
/** Glass on the way breaks. */
export function pierce(w: World, s: Leg & { pre?: Leg }, ux: number, uy: number) { if (s.pre) pierce(w, s.pre, ux, uy); const X = s.x2 - s.x, Y = s.y2 - s.y; w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2) { const k = segBox(s.x, s.y, X, Y, p); if (k < 1) breakPane(w, i, s.x + X * k, s.y + Y * k, ux * 6, uy * 6); } }); }
/** What it does on this side of a portal. */
export function lead(w: World, s: { pre?: Leg }, what: Extract<Ev, { k: 'beam' }>['what'], thing?: string) { if (s.pre) w.ev.push({ k: 'beam', what, ...s.pre, thing }); return s.pre ? 0.07 : 0; }
/** Glass in the way of a shot that's going where you said. */
export function clearShot(w: World, x: number, y: number, x2: number, y2: number, ux: number, uy: number) { w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2) { const k = segBox(x, y, x2 - x, y2 - y, p); if (k < 0.99) breakPane(w, i, x + (x2 - x) * k, y + (y2 - y) * k, ux * 6, uy * 6); } }); }
function pull(w: World, dx: number, dy: number) {
  const h = w.hero; if (!canShoot(h) || h.gunCd > 0) return; h.gunCd = T.gunGap; if (Math.abs(dx) > 0.01 && h.st !== 'cling' && h.st !== 'pin') h.f = Math.sign(dx);
  h.hid = h.guise = 0; if (h.rounds <= 0) { fx(w, 'empty', h.x, h.y - 1.3); giveAway(w); return; }
  h.rounds--; w.stats.fired++; const s = shotLine(w, dx, dy), m = Math.hypot(dx, dy) || 1;
  pierce(w, s, dx / m, dy / m); if (s.pre) snip(w, s.pre.x, s.pre.y, s.pre.x2, s.pre.y2); snip(w, s.x, s.y, s.x2, s.y2); severs(w, s.x, s.y, s.x2, s.y2); { const p = s.pre ?? s; w.ev.push({ k: 'shot', x: p.x + (dx / m) * 0.75, y: p.y + (dy / m) * 0.75, x2: p.x2, y2: p.y2, g: -1, hit: !s.pre && (s.guard >= 0 || s.hostage >= 0) }); }
  if (s.pre) w.ev.push({ k: 'shot', x: s.x, y: s.y, x2: s.x2, y2: s.y2, g: -1, hit: s.guard >= 0 || s.hostage >= 0 });
  if (s.hostage >= 0) { w.stats.oops++; killHostage(w, w.hostages[s.hostage]); }
  else if (s.guard >= 0) { const g = w.guards[s.guard]; if (g.stair >= 0) g.top = w.lv.stairs[g.stair].y0; if (!(h.st === 'pin' && h.g === g.id)) g.vx = (dx / m) * 3; g.tied = false; g.aimT = 0; kill(w, g, 'shotdead'); }
  ruthless(w);
  noise(w, h.x, h.y, has(w, 'p.quiet') ? 6 : 60, 'shot');
}
/** Surrendering only makes sense to a man who thinks you won't shoot him. */
export function ruthless(w: World) { let told = false; for (const g of w.guards) if (upright(g) && !g.desperate && (g.st === 'yield' || sees(w, g) > 0)) { g.desperate = true; if (g.st === 'yield') { turn(w, g); if (!told) { say(w, g, 'He\u2019ll kill us all!'); told = true; } } } }
/** Click. Anyone watching you now knows the gun is empty, and shouts it to anyone close who's in on the fight. */
function giveAway(w: World) {
  noise(w, w.hero.x, w.hero.y, 3, 'click'); const alert = (g: Guard) => upright(g) && !g.cop && !g.knows && (g.st === 'yield' || g.st === 'fight' || g.st === 'threat' || g.st === 'search');
  const saw = w.guards.filter((g) => upright(g) && !g.cop && !g.knows && (g.st === 'yield' ? covered(w, g) : sees(w, g) > 0)); if (!saw.length) return;
  const told = w.guards.filter((g) => alert(g) && !saw.includes(g) && saw.some((o) => Math.hypot(o.x - g.x, o.y - g.y) < 8 && Math.abs(o.y - g.y) < 1)); for (const g of [...saw, ...told]) g.knows = true;
  say(w, saw[0], 'It\u2019s empty!'); fx(w, 'bluff', saw[0].x, saw[0].y - 1.6, 0, saw[0].id); for (const g of [...saw, ...told]) if (g.st === 'yield' && !g.sworn) turn(w, g);
}
/** He's had enough of all this. With a good enough speech, he goes and gives it to the next man. */
export function persuade(w: World, g: Guard, first = true) {
  if (armed(g)) disarm(w, g); g.aimT = g.vx = g.t = g.aware = 0; g.job = 'none'; g.st = 'yield'; g.quietT = -7; fx(w, 'yield', g.x, g.y - 2, 0, g.id); g.sermon = -1; g.was.pass = first && has(w, 'talk.two') ? 1 : 0; // it only goes as far as the men you've talked to yourself
  if (g.was.pass) g.sermon = nextMan(w, g);
}
/** Whoever's nearest that nobody else is on his way to. */
function nextMan(w: World, g: Guard) { const far = (o: Guard) => Math.hypot(o.x - g.x, (o.y - g.y) * 3); return w.guards.filter((o) => o !== g && willing(w, o) && !w.guards.some((q) => q.st === 'yield' && q.sermon === o.id)).sort((a, b) => far(a) - far(b))[0]?.id ?? -1; }
export const willing = (w: World, o: Guard) => upright(o) && !o.tail && ['calm', 'curious', 'search'].includes(o.st) && !o.boss && !o.fake && !o.cop && !o.risen && o.mind <= 0 && o.gone <= 0 && !shielded(w, o);
function preach(w: World, g: Guard) {
  if (g.sermon < 0) { if ((g.delay = Math.max(0, g.delay - DT)) > 0 || w.chats.some((c) => c.who === g.id || c.to === g.id)) return; if ((g.sermon = nextMan(w, g)) < 0) { g.was.pass = 0; return; } }
  const o = w.guards[g.sermon]; if (!o || !willing(w, o)) { g.sermon = -1; return; }
  if (goTo(w, g, o.x, o.y, 2.8, 1) && o.stair < 0 && Math.abs(o.y - g.y) < 0.6 && Math.abs(o.x - g.x) < 1.3) { g.sermon = -1; g.delay = 1.5; preachTo(w, g, o); }
}
/** Back on his feet, with a sore head. */
export function wake(w: World, g: Guard) { clean(g); Object.assign(g, { st: 'search', tied: false, cup: false, t: 0, hp: g.tail ? 1 : 2, found: false, wary: 1, job: 'none', tx: g.x, ty: g.y, urge: 0, delay: 0.8, yawn: 0, sworn: 0 }); g.was.sapped = false; say(w, g, 'My head\u2026'); }
/** Hands down, bat up. It takes him a beat. */
function turn(w: World, g: Guard) { g.sworn = 0; g.st = 'fight'; g.t = 0; g.aware = 1; g.aimT = 0; g.cd = 0.35; g.lx = w.hero.x; g.ly = w.hero.y; }
// ---------------------------------------------------------------- powers

const FEET: PowerId[] = ['shadow', 'blink', 'swap', 'lunge', 'hook', 'glide', 'chair', 'force', 'flurry', 'behind', 'rifle', 'inch']; // not from halfway up the stairs
export const canCast = (h: Hero) => !h.soul && ((h.st === 'stairs' && !!h.tool && !FEET.includes(h.tool)) || h.st === 'ground' || h.st === 'air' || h.st === 'cling' || h.st === 'climb' || h.st === 'fly' || h.st === 'hang' || h.st === 'swim' || (h.st === 'pin' && h.tool === 'force' && h.tumble <= 0) || (h.st === 'bound' && !!h.tool && (SLIPS[h.tool] === 'aim' || SLIPS[h.tool] === 'help')));
export const ready = (h: Hero, k: PowerId) => (h.wait[k] ?? 0) <= 0;
/** Seconds a switched-on power lasts, the way you've grown it. */
export const lasts = (w: World, k: PowerId) => (k === 'speed' ? (has(w, 'speed.long') ? T.speedTime : 2.2) : k === 'hide' ? (has(w, 'hide.long') ? 10 : T.hideTime) : k === 'phase' ? T.phaseTime * (has(w, 'phase.long') ? 2 : 1) : k === 'hush' ? (has(w, 'hush.long') ? 14 : T.hushTime) : k === 'stop' ? T.stopTime * (has(w, 'stop.long') ? 2 : 1) : k === 'glide' ? T.glideTime * (has(w, 'glide.far') ? 1.8 : 1) : k === 'bull' ? T.bullTime * (has(w, 'bull.far') ? 2 : 1) : k === 'grow' ? T.growTime : k === 'shrink' ? T.shrinkTime * (has(w, 'shrink.long') ? 2 : 1) : k === 'crawl' ? T.crawlTime * (has(w, 'crawl.long') ? 2 : 1) : k === 'counter' ? (has(w, 'counter.long') ? 10 : T.counterTime) : k === 'guise' ? T.guiseTime : k === 'roll' ? T.rollTime * (has(w, 'roll.far') ? 2 : 1) : T.fieldTime);
/** Take his gun off him, one way or another. */
export function disarm(w: World, g: Guard) {
  if (repel(w, g)) return;
  const hot = g.st === 'fight' || g.st === 'threat', idle = g.st === 'stun' || g.st === 'yield'; g.kind = 'thug'; g.bare = true; g.aimT = 0; w.stats.disarmed++; if (!fast(g) && g.mind <= 0) say(w, g, 'My gun!'); if (idle) return; if (!hot) { g.st = 'search'; g.job = 'none'; g.t = 0; g.urge = 0; g.delay = 1; g.tx = g.x; g.ty = g.y; g.wary = 1; } else { g.st = 'fight'; g.cd = 0.8; g.t = 0; }
}
/** How long he takes over it, and how long before he can do it again. */
/** How long you get on a bomb, once they've seen you. */
export const fuse = (w: World) => Math.round((T.fuse * tempo(w).clock) / 5) * 5;
export const steadies = (g: Guard) => (g.kind === 'shot' ? T.shotSteady : g.kind === 'snipe' ? T.snipeSteady : T.aimSteady), reloads = (w: World, g: Guard) => (g.kind === 'shot' ? T.shotReload : g.kind === 'snipe' ? T.snipeReload : T.reload) * tempo(w).wait;
export const armed = (g: Guard) => upright(g) && g.kind !== 'thug';
/** A takedown nobody saw, him included, wins a trained hero a use back, once a call for each skill and never more than twice. Two upgrades stretch that by one. */
const knows = (g: Guard) => g.st !== 'calm' && g.st !== 'curious' && g.st !== 'search', watched = (w: World, g: Guard) => w.guards.some((o) => o !== g && upright(o) && o.st !== 'yield' && o.st !== 'stun' && sees(w, o) === 2), unseen = (w: World, g: Guard) => !g.knew && !watched(w, g);
const earnable = (w: World) => Math.min(FOCUS.back, w.hero.kit.filter(trained).length) + (has(w, 'x.flow') ? 1 : 0);
function earn(w: World, g?: Guard, how?: 'fist' | 'behind') {
  const h = w.hero; if ((!g || unseen(w, g)) && h.focus < FOCUS.max && h.earned < earnable(w)) { h.focus++; h.earned++; fx(w, 'earn', h.x, h.y - 1.8); } if (!how) return;
  const lit = lightAt(w, h.x, h.y) === 'lit'; if (!lit) regain(w, (k) => POWERS[k].from === 'occult'); if ((lit && has(w, 'p.sun')) || has(w, 'p.grit') || (how === 'behind' && has(w, 'p.stalk'))) regain(w);
}
/** Win back a use of whichever power is furthest down. Once a call, however you go about it. */
function regain(w: World, ok: (k: PowerId) => boolean = () => true) {
  const h = w.hero, left = (k: PowerId) => h.ammo[k]! / carry(k, w.ups), k = h.kit.filter((q) => AMMO[q] && ok(q) && left(q) < 1 && !(q === 'laser' && has(w, 'laser.pierce'))).sort((a, b) => left(a) - left(b))[0];
  if (!k || h.fed) return; h.fed = true; h.ammo[k]!++; fx(w, 'back', h.x, h.y - 1.8);
}
/** You can't do these sitting down. */
const UP: PowerId[] = ['box', 'roll', 'bull', 'grow', 'shrink', 'sham', 'soul', 'fly', 'herd', 'crawl', 'phase', 'recall', 'shadow', 'blink', 'swap', 'lunge', 'hook', 'claw', 'nerve', 'huff', 'guise', 'tea', 'peek', 'behind', 'inch', 'flurry', 'rifle', 'plank', 'shunt', 'mate'];
/** Or on a goat. */
const OFF: PowerId[] = ['box', 'roll', 'bull', 'grow', 'shrink', 'sham', 'fly', 'crawl', 'recall', 'shadow', 'blink', 'swap', 'lunge', 'hook', 'guise', 'tea', 'peek', 'behind', 'inch', 'flurry', 'rifle', 'plank', 'shunt'];
/** Up out of the chair, or down off the goat. Not halfway down a flight of stairs. */
function onFeet(w: World) { if (w.hero.seat >= 0) { if (bumping(w)) return false; getUp(w); } else if (w.hero.mount >= 0) dismount(w); return true; }
/** One more for the count. If you're famous for it, it gets a fanfare, and everybody hears. */
export function using(w: World, k: PowerId) {
  w.stats.used++; w.lastK = k; if (!real(k)) return; w.stats.zaps++; w.lastT = w.tick; if (!w.titles.includes('super') || w.over) return; const h = w.hero; fx(w, 'kapow', h.x, h.y - h.h, ALL_POWERS.indexOf(k)); noise(w, h.x, h.y, 8, 'kapow');
}
/** Does this one go down as the power's work? A power did it, or you'd just used one, or you'd got one going, or he was in no state because of one. Things anybody could do don't count. */
function comic(w: World, g: Guard): boolean {
  const h = w.hero; if (!h.kit.some(real)) return false; return (w.magic && real(w.lastK)) || w.tick - w.lastT < 240 || h.haste > 0 || h.hid > 0 || h.field > 0 || h.phase > 0 || h.stop > 0 || h.hush > 0 || h.crawl > 0 || h.par > 0 || (h.guise > 0 && !h.clip) || h.giant > 0 || h.tiny > 0 || h.glide > 0 || h.roll > 0 || h.rush > 0 || h.goo > 0 || w.ball !== null || h.mount >= 0 || h.st === 'fly' || g.shy > 0 || g.ice > 0 || g.web > 0 || g.float > 0 || g.frog > 0 || g.bees > 0 || g.ape > 0 || g.mind > 0 || g.row > 0 || g.bond > 0 || g.boo > 0 || g.was.laced || g.snag || g.puck > 0 || g.agog > 0 || g.yawn > 0 || (g.sulk > 0 && g.grudge >= 0) || h.tow > 0 || h.lug >= 0 || w.k.giddy.some((q) => q.id === g.id);
}
/** Is this one free? It is once, for some. */
export function treat(w: World, k: PowerId): boolean { const h = w.hero; if (!h.free || !onHouse(k, w.titles, w.ups)) return false; h.free = false; fx(w, 'gratis', h.x, h.y - 1.8, ALL_POWERS.indexOf(k)); return true; }
/** Anything but a gadget costs a use the moment it starts its clock. Gadgets count themselves. */
function spend(w: World, k: PowerId | null, f: () => void) {
  w.magic = true; if (k) w.lastK = k; const n0 = w.ev.length, f0 = w.hero.focus, a0 = k ? w.hero.ammo[k] : 0, b0 = k ? w.hero.wait[k] ?? 0 : 0, st0 = w.hero.st; spend1(w, k, f); w.magic = false; if (k && k !== 'side' && (w.hero.focus < f0 || (w.hero.ammo[k] ?? 0) < (a0 ?? 0) || (w.hero.wait[k] ?? 0) > b0 || (w.hero.st === 'fly' && st0 !== 'fly')) && w.ev.length >= n0) using(w, k);
  if (k && (w.hero.focus < f0 || (w.hero.ammo[k] ?? 0) < (a0 ?? 0)) && treat(w, k)) { if (w.hero.focus < f0) w.hero.focus = f0; else w.hero.ammo[k] = a0; }
}
function spend1(w: World, k: PowerId | null, f: () => void) {
  const h = w.hero, b = k ? h.wait[k] ?? 0 : 0, was = h.guise; f(); if (k && was > 0 && h.guise > 0 && POWERS[k].from !== 'skill' && (h.wait[k] ?? 0) > b) reveal(w); // so much for blending in
  if (!k || !AMMO[k] || POWERS[k].from === 'gadget') return;
  if ((h.wait[k] ?? 0) > b) h.ammo[k] = Math.max(0, h.ammo[k]! - 1); if (!h.ammo[k] && h.tool === k && k !== 'chair' && !owed(w, k)) h.tool = null;
}
/** Whatever you were in the middle of, on the ground, you've stopped. */
export const halt = (h: Hero) => { h.rush = h.roll = 0; };
/** Spring at someone. Whoever he lands on is out, or `on` and off he goes with him. */
function spring(w: World, g: Guard, on = false) { const h = w.hero; halt(h); h.st = 'zip'; h.t = 0; h.pipe = -1; h.leapt = true; h.maul = on ? 'spring' : true; h.mx1 = g.x; h.my1 = g.y - 0.6; h.h = 1.1; h.y -= 0.02; h.f = Math.sign(g.x - h.x) || h.f; }
/** Everyone this near, whatever's in the way. Nearest first. */
const about = (w: World, R: number) => { const h = w.hero, d = (g: Guard) => Math.hypot(g.x - h.x, (g.y - h.y) * T.storey); return w.guards.filter((g) => fair(w, g) && d(g) < R).sort((a, b) => d(a) - d(b)); };
/** What an animal or a trained man does at a tap. */
function moves(w: World, k: PowerId) {
  const h = w.hero, no = () => fx(w, 'empty', h.x, h.y - 1); const got = (h.st === 'pin' || h.st === 'choke') && h.tumble <= 0 && (k === 'claw' || k === 'nerve'); /* a man he's already got hold of */ if (!ready(h, k) || !(got || (k === 'roar' && h.st === 'bound') || ['ground', 'air', 'cling', 'climb', 'fly', 'hang', 'stairs'].includes(h.st))) return no();
  const near = (R: number) => w.guards.filter((g) => upright(g) && !g.risen && g.gone <= 0 && !ally(w, g) && Math.hypot(g.x - h.x, (g.y - h.y) * 1.2) < R && clear(w, h.x, h.y - h.h * 0.6, g.x, g.y - 0.9)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)), hot = (g: Guard) => g.st === 'fight' || g.st === 'threat';
  if (k === 'claw') {
    const l = near(2.1).filter((g) => (g.x - h.x) * h.f > -0.35); h.wait.claw = T.clawWait; fx(w, 'claw', h.x + h.f * 0.9, h.y - 1, h.f); noise(w, h.x, h.y, 4, 'scuffle');
    for (const g of l) if (has(w, 'claw.pad')) { knockOut(w, g, true); g.vx = h.f * 3; } else { g.vx = h.f * 3; kill(w, g, 'kill'); } if (h.wounds && w.x.meat < 2 && has(w, 'x.meat') && l.some(down)) { w.x.meat++; h.wounds = 0; fx(w, 'regrow', h.x, h.y - 0.9); fx(w, 'healed', h.x, h.y - 0.9); pair(w, 'x.meat', h.x, h.y - 1); } if (gnaw(w)) return;
    w.lv.doors.forEach((L, i) => { if (!w.doors[i].open && (L.x - h.x) * h.f > -0.2 && Math.abs(L.x - h.x) < 1.6 && Math.abs(L.y - h.y) < 1) { w.doors[i].open = true; w.doors[i].auto = 0; w.doors[i].dir = h.f; fx(w, 'burst', L.x, L.y - 1.1, h.f); noise(w, L.x, L.y, 8, 'door'); } });
    w.lv.panes.forEach((p, i) => { const X = (p.x0 + p.x1) / 2, Y = (p.y0 + p.y1) / 2; if (w.panes[i].st !== 2 && (X - h.x) * h.f > -0.2 && Math.abs(X - h.x) < 1.5 && Math.abs(Y - h.y + 0.9) < 1.3) breakPane(w, i, X, Y, h.f * 7, 0); });
    work(w, k, closeBy(w, k));
    if (has(w, 'claw.tear')) { const s = w.lv.solids.find((q) => q.k === 'wall' && h.y - 0.8 > q.y0 && h.y - 0.8 < q.y1 && (h.f > 0 ? q.x0 > h.x - 0.1 && q.x0 < h.x + 1.2 : q.x1 < h.x + 0.1 && q.x1 > h.x - 1.2)); if (s) { const V = [h.vx, h.vy, h.mighty, h.up]; h.vx = h.f * 9; h.vy = 0; knockThrough(w, { x: h.x, y: h.y, vx: 0, vy: 0 }, s, false); [h.vx, h.vy, h.mighty, h.up] = V; } } return;
  }
  if (k === 'roar') {
    const l = has(w, 'roar.far') ? w.guards.filter((g) => fair(w, g) && Math.abs(g.y - h.y) < 1.6 && Math.abs(g.x - h.x) < 26) : about(w, T.roarReach); h.wait.roar = T.roarWait; fx(w, 'roar', h.x, h.y - 1.4, has(w, 'roar.far') ? 13 : T.roarReach); noise(w, h.x, h.y, 15, 'roar');
    const dog = has(w, 'roar.yield') ? l.find((g) => !g.boss && !g.cop && !shielded(w, g)) : undefined; let n = 0; for (const g of l) { if (shielded(w, g)) continue; if (g === dog && gripped(g)) { if (armed(g)) disarm(w, g); stun(g, 4); g.meek = true; } /* as soon as he's able */ else if (g === dog) { if (armed(g)) disarm(w, g); if (h.g === g.id) letGo(w); clean(g); g.st = 'yield'; g.t = 0; g.quietT = -7; g.aimT = 0; g.vx = 0; g.job = 'none'; fx(w, 'yield', g.x, g.y - 2, 0, g.id); } else if (g.boss) { if (armed(g)) disarm(w, g); stun(g, 4); } else panic(w, g, n++); } howl(w, l); return;
  }
  if (k === 'crawl') { h.crawl = lasts(w, k); h.wait.crawl = h.crawl + T.crawlWait; fx(w, 'crawl', h.x, h.y - 0.9); return; }
  if (k === 'counter') { h.focus--; h.par = lasts(w, k); fx(w, 'counter', h.x, h.y - 0.9); return; }
  if (k === 'guise') {
    const o = w.guards.filter((g) => down(g) && !g.cop && Math.abs(g.x - h.x) < 1.8 && Math.abs(g.y - h.y) < 0.8).sort((a, b) => +a.was.robbed - +b.was.robbed || Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], body = has(w, 'guise.quick') || o; if (h.guise > 0 || h.giant > 0 || h.st !== 'ground' || !body || w.guards.some((g) => upright(g) && sees(w, g) > 0)) return no(); h.focus--; h.guise = T.guiseTime; h.garb = o ? o.id : -1; if (o) o.was.robbed = true; fx(w, 'guise', h.x, h.y - 0.9, 0, o?.id); return;
  }
  if (k === 'roll') { if (h.st !== 'ground' || h.roll > 0) return no(); h.focus--; halt(h); h.roll = lasts(w, k); if (has(w, 'x.trail') && grounded(w, h.x, h.y)) { w.snares.push({ x: h.x, y: h.y }); pair(w, 'x.trail', h.x, h.y - 0.2); } fx(w, 'roll', h.x, h.y - 0.4); noise(w, h.x, h.y, 2, 'steps'); return; }
  const far = has(w, 'nerve.far'), l = near(far ? 5.2 : has(w, 'nerve.two') ? 2.8 : T.nerveReach).filter((g) => !shielded(w, g)); if (!l.length) return no(); h.focus--; h.f = Math.sign(l[0].x - h.x) || h.f; fx(w, 'nerve', l[0].x, l[0].y - 1.5, 0, l[0].id);
  if (far && Math.abs(l[0].x - h.x) > 1.2) spring(w, l[0]); else for (const g of has(w, 'nerve.two') ? l : l.slice(0, 1)) { if (hot(g)) g.aimT = 0; knockOut(w, g, true); }
}
/** He swung, or shot, and you were ready. */
function parry(w: World, g: Guard) {
  const h = w.hero, d = Math.hypot(g.x - h.x, g.y - h.y); fx(w, 'parry', h.x + Math.sign(g.x - h.x) * 0.5, h.y - 1.1, Math.sign(g.x - h.x)); if (!upright(g) || shielded(w, g) || (d > 3.4 && !has(w, 'counter.far'))) return;
  if (d > 3.4) w.ev.push({ k: 'beam', what: 'toss', x: h.x, y: h.y - 1.1, x2: g.x, y2: g.y - 1.3, thing: toHand(w) }); else h.f = Math.sign(g.x - h.x) || h.f; g.vx = Math.sign(g.x - h.x) * 4; knockOut(w, g, true); domino(w, g); if (has(w, 'x.flow')) earn(w);
}
/** Whatever there is. */
const toHand = (w: World) => { const l = TO_HAND[w.lv.sort ?? ''] ?? TO_HAND.bank; return l[(w.stats.used + (w.tick >> 5)) % l.length]; };
/** Who a throw hits: the first in line, and with a ricochet, whoever's nearest to him. */
export function tossMen(w: World, dx: number, dy: number): { s: Shot; ids: number[] } {
  const s = shotLine(w, dx, dy), ids = s.guard >= 0 && upright(w.guards[s.guard]) ? [s.guard] : []; if (ids.length && has(w, 'toss.skip')) { const a = w.guards[ids[0]], n = w.guards.filter((g) => g !== a && fair(w, g) && Math.hypot(g.x - a.x, g.y - a.y) < 9 && clear(w, a.x, a.y - 1.2, g.x, g.y - 1.2)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (n) ids.push(n.id); } return { s, ids };
}
/** Who a web catches. */
export function webMen(w: World, dx: number, dy: number): number[] {
  const h = w.hero, y = h.y - h.h * 0.6, m = Math.hypot(dx, dy) || 1; if (has(w, 'web.burst')) return w.guards.filter((g) => fair(w, g) && inCone(w, h.x, y, dx / m, dy / m, g.x, g.y - 0.9, T.webNear, 0.6) && clear(w, h.x, y, g.x, g.y - 0.9)).map((g) => g.id);
  const ux = dx / m, uy = dy / m, q = webSpot(w, dx, dy), l = w.guards.filter((g) => inReach(w, 'web', g)).map((g) => { const X = g.x - h.x; let off = 9, on = 0; for (const b of [0.3, 0.8, 1.3, 1.7]) { const Y = g.y - b - y, d = Math.abs(X * uy - Y * ux), a = X * ux + Y * uy; if (a > 0 && d < off) { off = d; on = a; } } return { g, off, on }; }).filter((o) => o.off < 0.6).sort((a, b) => a.on - b.on)[0]; return !l || (q && l.on > m + 1.6) ? [] : [l.g.id]; /* short of him, and there's somewhere to hang it */
}
/** Everything a milestone can teach you that works at a tap. */
/** Somewhere by the body with room to stand up. */
export const footing = (w: World, g: Guard) => [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8].map((d) => g.x + d).find((x) => free(w, x, g.y - 0.02, 1.7) && under(w, x, g.y));
/** Who'd get up if you raised the dead from here. The man you've just killed counts, and so does one you've raised before. */
export function raisable(w: World): Guard[] {
  const h = w.hero, all = has(w, 'raise.all'), l = w.guards.filter((g) => g.st === 'dead' && !g.cop && !g.tail && !g.boss && !g.fake && Math.abs(g.x - h.x) < (all ? 8 : 5) && Math.abs(g.y - h.y) < 1.5 && footing(w, g) !== undefined).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)); return all ? l : l.slice(0, 1);
}
/** Would anything happen if you pressed it? Tried out on a copy. If it needs a man, there has to be one in reach. */
export const works = (w: World, k: PowerId) => (w.hero.tool === k || apt(w, k)) && would(w, (c) => pickPower(c, k));
function would(w: World, f: (c: World) => void): boolean { const c = cloneWorld(w); f(c); return !c.ev.some((e) => e.k === 'fx' && e.name === 'empty'); }
/** Everyone who could be made to forget you. */
export const forgetful = (w: World) => watching(w);
export function amnesia(w: World, l: Guard[]) { l.forEach((g, i) => { if (has(w, 'forget.gun') && armed(g)) disarm(w, g); Object.assign(g, { st: 'calm', t: 0, aware: 0, wary: 0, aimT: 0, urge: 0, job: 'none', hold: -1, waitT: 1.6, seen: false, vx: 0, quietT: 0 }); fx(w, 'forgot', g.x, g.y - 1.9, 0, g.id); if (!i) say(w, g, 'What was I doing?'); }); }
/** Up into the light with him. */
export function beamUp(o: Guard) { stun(o, 99); o.gone = T.abductTime + 1.1; o.ox = o.x; o.oy = o.y; o.vx = o.vy = 0; clean(o); o.float = 0; o.seen = false; }
/** A meltdown. Everything in it, and it doesn't pick and choose: friends, prisoners and men already down. */
export function meltdown(w: World, R: number) {
  const h = w.hero, soft = has(w, 'melt.cool'); fx(w, 'melt', h.x, h.y - 0.9, R); noise(w, h.x, h.y, 26, 'blast'); w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && Math.hypot(clamp(h.x, p.x0, p.x1) - h.x, clamp(h.y - 0.9, p.y0, p.y1) - h.y + 0.9) < R) breakPane(w, i, p.x0, h.y - 0.9, Math.sign(p.x0 - h.x) * 9, -2); });
  if (soft) { for (const g of w.guards) if (fair(w, g) && Math.hypot(g.x - h.x, g.y - h.y) < R && clear(w, h.x, h.y - h.h * 0.6, g.x, g.y - 0.9)) ram(w, g, (Math.sign(g.x - h.x) || 1) * 10, -5); return; }
  const hit = (o: { x: number; y: number }) => Math.hypot(o.x - h.x, o.y - h.y) < R && clear(w, h.x, h.y - h.h * 0.6, o.x, o.y - 0.7);
  for (const g of w.guards) if (g.st !== 'dead' && g.st !== 'away' && g.gone <= 0 && !shielded(w, g) && hit(g)) { g.vx = Math.sign(g.x - h.x) * 5; g.vy = -3; kill(w, g, 'burn'); }
  for (const q of w.hostages) if ((q.st === 'held' || q.st === 'free') && hit(q)) { w.stats.oops++; killHostage(w, q); }
}
function marvel(w: World, k: PowerId) {
  const h = w.hero, no = () => fx(w, 'empty', h.x, h.y - 1);
  if (k === 'recall' && w.mark) {
    if (!ready(h, k) || ['dead', 'mantle', 'stairs'].includes(h.st) || !free(w, w.mark.x, w.mark.y - 0.01, 1.1)) return no(); if (h.g >= 0) letGo(w); fx(w, k, h.x, h.y - 0.9, 1); const m = w.mark, X = h.x, Y = h.y; Object.assign(h, { x: m.x, px: m.x, y: m.y, py: m.y, peak: m.y, vx: 0, vy: 0, st: 'ground', t: 0, g: -1, pipe: -1, leapt: false, glide: 0, rush: 0, roll: 0, tool: null }); h.wait.recall = T.recallWait; if (!has(w, 'recall.keep')) w.mark = null; fx(w, k, h.x, h.y - 0.9, 1); trade(w, X, Y);
    if (has(w, 'recall.bang')) { fx(w, 'slam', h.x, h.y); noise(w, h.x, h.y, 9, 'thud'); for (const g of w.guards) if (fair(w, g) && Math.hypot(g.x - h.x, g.y - h.y) < 4.5 && clear(w, h.x, h.y - 0.9, g.x, g.y - 0.9)) stun(g, 4); } return;
  }
  if (k === 'shrink' && h.tiny > 0) { h.tiny = DT / 2; return; } if (!ready(h, k) || ['mantle', 'zip', 'dead', 'strike'].includes(h.st) || ((h.st === 'pin' || h.st === 'choke') && (k !== 'drain' || h.tumble > 0))) return no();
  const near = (R: number, floor = false) => w.guards.filter((g) => fair(w, g) && (floor ? Math.abs(g.y - h.y) < 1.6 && Math.abs(g.x - h.x) < R : Math.hypot(g.x - h.x, g.y - h.y) < R && clear(w, h.x, h.y - h.h * 0.6, g.x, g.y - 0.9))).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)), round = (R: number) => about(w, R);
  if (k === 'recall') { if (h.st !== 'ground' || !grounded(w, h.x, h.y)) return no(); w.mark = { x: h.x, y: h.y }; h.wait.recall = 0.4; fx(w, k, h.x, h.y - 0.1); return; }
  if (k === 'lucky') { h.ammo.lucky!--; h.wait.lucky = 0.8; fx(w, k, h.x, h.y - 1); for (let n = has(w, 'lucky.two') ? 2 : 1; n > 0; n--) surprise(w); return; }
  if (k === 'side') { const p = w.pal; if (!p || p.st === 'dead') return no(); p.hold = !p.hold; fx(w, p.hold ? 'stayput' : 'heel', h.x, h.y - 1); return; }
  if (k === 'pan') {
    if (h.pan > 0) return no(); h.pan = T.panTime; h.wait.pan = h.pan + T.panWait; fx(w, k, h.x + h.f * 0.4, h.y - 1.1); if (!has(w, 'pan.hit')) return;
    const g = w.guards.filter((o) => fair(w, o) && (o.x - h.x) * h.f > -0.2 && Math.abs(o.x - h.x) < 1.7 && Math.abs(o.y - h.y) < 0.6 && clear(w, h.x, h.y - 0.9, o.x, o.y - 0.9)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (g) { g.vx = h.f * 3; fx(w, 'clonk', g.x, g.y - 1.7, 0, g.id); noise(w, g.x, g.y, 7, 'clang'); knockOut(w, g, false); } return;
  }
  if (k === 'clip') { if (h.guise > 0 || h.giant > 0) return no(); h.guise = T.clipTime * (has(w, 'clip.long') ? 2 : 1); h.clip = true; h.gun = false; h.wait.clip = h.guise + T.clipWait; fx(w, k, h.x, h.y - 1); return; }
  if (k === 'trip') { h.wait.trip = T.tripWait; fx(w, k, h.x, h.y - 1.2); for (const i of w.lv.rooms.keys()) { w.blown[i] = T.tripTime * (has(w, 'trip.long') ? 2 : 1); if (w.lights[i]) { w.lights[i] = false; lightsOut(w, i); } } if (has(w, 'trip.jump')) huddle(w); return; }
  if (k === 'drone') { if (w.drone) return no(); const t = T.droneTime * (has(w, 'drone.long') ? 2 : 1); w.drone = { x: h.x, y: h.y - 1, px: h.x, py: h.y - 1, t, cd: 0.3, hit: false }; h.ammo.drone!--; h.wait.drone = t + T.droneWait; fx(w, k, h.x, h.y - 1.2); return; }
  if (k === 'sham') {
    if (h.sham > 0) return rise(w); if (h.st !== 'ground' || !grounded(w, h.x, h.y)) return no(); h.sham = T.shamTime; h.wait.sham = T.shamWait; h.vx = h.pan = 0; halt(h); h.gun = false; h.guise = 0; fx(w, k, h.x, h.y - 0.4);
    const l = w.guards.filter((g) => upright(g) && !g.risen && !g.cop && g.mind <= 0 && g.gone <= 0 && g.st !== 'yield' && g.st !== 'stun' && g.st !== 'threat' && Math.hypot(g.x - h.x, (g.y - h.y) * 3) < T.shamReach).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
    l.forEach((g, i) => { const go = !i || has(w, 'sham.all'); Object.assign(g, { st: go ? 'search' : 'calm', t: 0, aware: 0, wary: 0, aimT: 0, blind: 0, urge: +go, job: 'none', told: w.tick, delay: 0.7 + i * 0.25, waitT: 1.6, seen: false, vx: 0, tx: h.x, ty: h.y }); if (!i) say(w, g, 'Is he dead?'); }); return;
  }
  if (k === 'stop') { if (h.stop > 0) return no(); h.stop = lasts(w, k); h.wait.stop = h.stop + T.stopWait; fx(w, k, h.x, h.y - 0.9); return; }
  if (k === 'forget') {
    const l = forgetful(w); if (h.st === 'pin' || h.st === 'choke' || !l.length) return no(); h.wait.forget = T.forgetWait; h.hid = Math.max(h.hid, 1.6); fx(w, k, h.x, h.y - 1);
    amnesia(w, l); if (has(w, 'forget.new')) w.k.hired = { ids: l.map((g) => g.id), t: T.hired, said: 1.2 }; return;
  }
  if (k === 'regrow') { if (!h.wounds) return no(); regrow(w); return; }
  if (k === 'bull') { if (h.st !== 'ground' || h.rush > 0) return no(); h.rush = lasts(w, k); h.wait.bull = h.rush + T.bullWait; h.roll = 0; fx(w, k, h.x, h.y - 0.8); noise(w, h.x, h.y, 9, 'steps'); return; }
  if (k === 'snare') { if (h.st !== 'ground' || !grounded(w, h.x, h.y)) return no(); h.focus--; for (const d of has(w, 'snare.pack') ? [0, 1.7, -1.7] : [0]) if (under(w, h.x + d, h.y) && clear(w, h.x, h.y - 0.4, h.x + d, h.y - 0.4)) w.snares.push({ x: h.x + d, y: h.y }); fx(w, k, h.x, h.y - 0.1); return; }
  if (k === 'drain') {
    const g = near(has(w, 'drain.far') ? 7 : 2.2)[0]; if (!g) return no(); h.wait.drain = T.drainWait; h.f = Math.sign(g.x - h.x) || h.f; w.ev.push({ k: 'beam', what: 'drain', x: g.x, y: g.y - 1.2, x2: h.x, y2: h.y - 1.1 }); fx(w, k, h.x, h.y - 1); if (has(w, 'drain.sip')) knockOut(w, g, true); else kill(w, g, 'kill'); if (h.wounds) h.wounds--; refill(w, g); return;
  }
  if (k === 'quick') { if (!draw(w)) no(); return; }
  if (k === 'melt') {
    h.wait.melt = T.meltWait; meltdown(w, T.meltReach * (has(w, 'melt.wide') ? 1.8 : 1)); if (has(w, 'x.china') && h.st === 'ground' && sinkIn(w)) { w.x.core = 9; pair(w, 'x.china', h.x, h.y - 0.9); } return;
  }
  if (k === 'magnet') {
    const l = round(pulls(w)).filter(armed), men = has(w, 'magnet.men') ? near(pulls(w)) : [], c = cable(w) && w.lv.out!.crane!, pull = !!c && Math.hypot(c.x - h.x, w.place!.ly - h.y) < pulls(w) * 1.3; if (!l.length && !men.length && !pull && !loose(w).length && !lugs(w).length) return no(); if (pull) dropLoad(w); h.ammo.magnet!--; fx(w, k, h.x, h.y - 1, pulls(w)); noise(w, h.x, h.y, 5, 'clang');
    for (const g of l) { const X = h.x - g.x, Y = h.y - 1.1 - g.y + 1.2, u = Math.min(1, reach(w, g.x, g.y - 1.2, X, Y)); w.ev.push({ k: 'beam', what: 'gun', x: g.x, y: g.y - 1.2, x2: g.x + X * u * (u < 1 ? 0.96 : 1), y2: g.y - 1.2 + Y * u * (u < 1 ? 0.96 : 1), ...(u < 1 ? { thing: 'wall' } : {}) }); disarm(w, g); /* it gets as far as the wall */ if (u < 1) continue; h.scrap++; h.tool = 'magnet'; h.gun = false; } lug(w); for (const g of men) { offFlight(w, g); stun(g, 2.8); g.vx = Math.sign(h.x - g.x) * Math.sqrt(17 * Math.max(0, Math.abs(g.x - h.x) - 1)); } reclaim(w); return;
  }
  if (k === 'lift') { const l = has(w, 'lift.long') ? near(24, true) : round(T.liftReach); if (!l.length) return no(); h.wait.lift = T.liftWait; fx(w, k, h.x, h.y - 1, has(w, 'lift.long') ? 13 : T.liftReach); for (const g of l) { const n = T.floatTime * (has(w, 'lift.long') ? 2 : 1); if (armed(g)) disarm(w, g); offFlight(w, g); stun(g, n + 4); g.float = n; g.vx = 0; } if (has(w, 'lift.float')) { w.k.drift = T.floatTime * 1.6; fx(w, 'adrift', h.x, h.y - 0.9); } return; }
  if (k === 'grow') { const low = (h.st === 'ground' ? [0] : [0, 0.2, 0.4]).find((d) => free(w, h.x, h.y + d - 0.001, 1.7)); if (low === undefined) return no(); h.y += low; if (h.st === 'fly') { toAir(h); h.leapt = false; } /* and down he comes */ h.giant = lasts(w, k); h.tiny = 0; h.wait.grow = h.giant + T.growWait; fx(w, k, h.x, h.y - 0.9); noise(w, h.x, h.y, 10, 'thud'); return; }
  if (k === 'shrink') { h.tiny = lasts(w, k); h.giant = 0; h.wait.shrink = h.tiny + T.shrinkWait; fx(w, k, h.x, h.y - 0.5); return; }
  if (k === 'raise') {
    const l = raisable(w); if (!l.length) return no(); h.wait.raise = T.raiseWait; fx(w, k, h.x, h.y - 0.9);
    for (const g of l) { g.x = g.px = footing(w, g)!; g.risen = true; g.found = true; clean(g); stun(g, 0); g.mind = has(w, 'raise.long') ? 90 : T.raiseTime; g.cd = 0.9; g.top = g.y; g.bond = 0; fx(w, 'rise', g.x, g.y - 1, 0, g.id); } return;
  }
}
/** The lights have gone, and nobody wants to be on his own. */
function huddle(w: World) {
  const on = new Set<number>(); let n = 0; for (const g of w.guards) {
    if (!upright(g) || g.cop || g.boss || g.risen || g.mind > 0 || g.gone > 0 || g.stair >= 0 || g.kind === 'taker' || !['calm', 'curious', 'search'].includes(g.st)) continue;
    const far = (o: Guard) => Math.hypot(o.x - g.x, (o.y - g.y) * 2), o = w.guards.filter((q) => q !== g && upright(q) && !q.cop && !q.risen && q.gone <= 0).sort((a, b) => far(a) - far(b))[0]; if (!o || far(o) < 2.5 || on.has(o.id)) continue; // he's got company, or it's on its way
    on.add(g.id); Object.assign(g, { st: 'search', job: 'none', t: 0, urge: 1, delay: 0.4 + (g.id % 3) * 0.25, tx: o.x, ty: o.y, told: w.tick, scared: true }); if (n++ < 2) say(w, g, n > 1 ? 'Where is everyone?' : 'Hello?');
  }
}
/** What can be in the box: anything that works at once. What you hit with it is your own lookout. */
export const BOX: PowerId[] = ['field', 'speed', 'hide', 'hush', 'roar', 'lift', 'grow', 'counter', 'bull', 'forget'];
/** Between nothing and one. Nobody could have told you what, but it's the same again if you play it back. */
export function roll(w: World): number { w.seed = (((w.seed * 7919 + w.tick) % 2147483646) + 1) * 16807 % 2147483647; return (w.seed % 9973) / 9973; }
export function surprise(w: World) {
  const h = w.hero; roll(w); const at = w.seed % BOX.length;
  for (let i = 0; i < BOX.length; i++) { // nobody near to float, say: try the next thing
    const k = BOX[(at + i) % BOX.length], { kit, focus, free } = h, wait = { ...h.wait }, ammo = { ...h.ammo }, n = w.ev.length; h.kit = [k]; h.focus = 1; h.free = false; h.wait = {}; h.ammo[k] = 1; pickPower(w, k); Object.assign(h, { kit, focus, wait, ammo, free });
    if (w.ev.slice(n).some((e) => e.k === 'fx' && e.name === 'empty')) { w.ev.length = n; continue; } fx(w, 'boxed', h.x, h.y - 1, BOX.indexOf(k)); return;
  }
}
function regrow(w: World) { const h = w.hero; h.wounds = 0; h.wait.regrow = T.regrowWait; if (has(w, 'regrow.hide')) h.skin = Math.max(h.skin, 1); fx(w, 'regrow', h.x, h.y - 0.9); }
/** Men who share a fate, and the things you've left on the floor. */
function fates(w: World) {
  for (const g of w.guards) if (g.bond && (down(g) || (g.st === 'stun' && g.t > 0.3 && g.gone <= 0))) {
    const l = w.guards.filter((o) => o !== g && o.bond === g.bond), b = g.bond, end = down(g); for (const o of l) { if (!upright(o) || (!end && o.st === 'stun')) continue; if (end) o.bond = 0; w.ev.push({ k: 'beam', what: 'link', x: g.x, y: g.y - 0.9, x2: o.x, y2: o.y - 1 }); if (g.st === 'dead') kill(w, o, 'kill'); else if (end) { sleep(w, o); if (o.st === 'ko' && g.tied) o.tied = true; } else stun(o, g.t); if (end && has(w, 'link.quiet') && !g.tied && o.stair < 0 && (o.st as string) !== 'stun' && Math.abs(g.x - o.x) > 0.9) { const d = g.x - o.x; o.vx = Math.sign(d) * Math.min(17, Math.sqrt(18 * Math.abs(d)) + 1.5); o.vy = -3.2; o.y -= 0.02; o.flung = 1.1; o.mate = g.id; fx(w, 'yanked', o.x, o.y - 0.9, Math.sign(d), o.id); } }
    if (end && !w.guards.some((o) => o !== g && o.bond === b && upright(o))) g.bond = 0;
  }
  for (let i = w.snares.length - 1; i >= 0; i--) { const q = w.snares[i], g = w.guards.find((o) => fair(w, o) && o.stair < 0 && Math.abs(o.x - q.x) < 0.35 && Math.abs(o.y - q.y) < 0.4); if (!g) continue; w.snares.splice(i, 1); g.x = q.x; g.vx = 0; fx(w, 'snagged', g.x, g.y - 1, 0, g.id); noise(w, g.x, g.y, 5, 'scuffle'); if (g.boss) { stun(g, 4); continue; } knockOut(w, g, true); if (g.st === 'ko') { g.snag = g.tied = true; if (has(w, 'snare.hide')) hang(w, g, 'net'); } }
  for (const g of w.guards) if (g.mate >= 0) { const o = w.guards[g.mate], d = o.x - g.x; if (Math.abs(d) < 0.55 || d * g.vx <= 0 || g.flung <= 0) { if (Math.abs(d) < 1.4) { g.vx *= 0.12; g.flung = 0; fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 5, 'thud'); } g.mate = -1; } }
  for (const g of w.guards) if (g.was.reeled) { const h = w.hero, d = g.x - h.x; if (g.st !== 'stun' || h.st === 'dead') g.was.reeled = false; else if (Math.abs(d) < 1.25 && Math.abs(g.y - h.y) < 1.3) { g.was.reeled = false; h.f = Math.sign(d) || h.f; fx(w, 'swing', h.x, h.y - 1.2); fx(w, 'punch', g.x, g.y - 1.4, 1, g.id); noise(w, g.x, g.y, 4, 'scuffle'); knockOut(w, g, true); g.vx = h.f * 4; g.vy = -2; g.y -= 0.02; } }
}
/** Whoever the wolf can get to. */
export const prey = (w: World, x: number, y: number) => w.guards.filter((g) => fair(w, g) && g.stair < 0 && g.st !== 'yield' && Math.abs(g.y - y) < 0.7 && Math.abs(g.x - x) < 16 && !w.lv.solids.some((s) => s.k === 'wall' && s.y1 > y - 0.5 && s.y0 < y - 0.1 && s.x0 < Math.max(x, g.x) && s.x1 > Math.min(x, g.x))).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
/** Bees. */
export function swarm(w: World, g: Guard, dir: number) { clean(g); if (armed(g)) disarm(w, g); stun(g, T.beesTime + 0.2); g.bees = T.beesTime; g.f = dir; say(w, g, 'Bees! BEES!'); }
function stung(w: World, g: Guard): boolean {
  g.bees -= DT; if (g.bees <= 0) { g.bees = 0; g.vx = 0; if (has(w, 'bees.out')) knockOut(w, g, true); return true; }
  if (g.stair >= 0) { // down, and fast
    const s = w.lv.stairs[g.stair]; if (g.sdir > 0) { g.sdir = -1; g.go = 1 - g.go; } g.go = Math.min(1, g.go + DT / 0.6); g.moving = true; g.f = Math.sign(s.x0 - s.x1); [g.x, g.y] = along(s, 1 - g.go); g.top = g.y; if (g.go >= 1) g.stair = -1; return true;
  }
  if (!free(w, g.x + g.f * 0.15, g.y - 0.05, 1.6)) { const i = w.lv.doors.findIndex((d, n) => !w.doors[n].open && Math.abs(d.x - g.x) < 0.7 && Math.abs(d.y - g.y) < 0.6); if (i >= 0) openDoor(w, i, g.f, 5); else g.f = -g.f; } else if (!under(w, g.x + g.f * 0.5, g.y)) g.f = -g.f;
  g.vx = g.f * 4.6; g.moving = true; if (has(w, 'bees.more')) for (const o of w.guards) if (o !== g && fair(w, o) && !gripped(o) && o.st !== 'yield' && Math.abs(o.x - g.x) < 1 && Math.abs(o.y - g.y) < 0.8) { swarm(w, o, -g.f); break; } return true;
}
/** Up in the light, then gone, then back where he was with no idea. */
function taken(w: World, g: Guard): boolean {
  if (down(g) || g.st === 'pinned' || g.st === 'held') { g.gone = 0; return false; } g.gone -= DT; g.seen = false; g.vx = g.vy = 0;
  if (g.gone > T.abductTime) { const t = T.abductTime + 1.1 - g.gone; g.y -= DT * (0.9 + t * t * t * 46); return true; } if (g.st !== 'away') { g.st = 'away'; g.x = g.px = -900; g.y = g.py = 900; return true; } if (g.gone > 0) return true;
  g.gone = 0; g.x = g.px = g.ox; g.y = g.py = g.top = g.oy; clean(g); g.meek = false; g.mind = 0; g.st = 'calm'; g.t = 0; g.aware = g.wary = 0; g.waitT = 1.5; g.job = 'none'; g.aimT = 0; fx(w, 'returned2', g.x, g.y - 1, 0, g.id); if (touchdown(w, g)) return true; if (has(w, 'x.freight')) { g.ice = has(w, 'ice.deep') ? 20 : T.iceTime; stun(g, g.ice); g.was.numb = has(w, 'abduct.out'); pair(w, 'x.freight', g.x, g.y - 1); } else if (has(w, 'abduct.out')) knockOut(w, g, true); else say(w, g, ['They were very polite.', 'I can\u2019t feel my legs.', 'They asked about my mother.', 'I\u2019ve seen the moon.'][(g.id + w.tick) % 4]); return true;
}
/** Tap a power: some work at once, the rest become what the next drag does. */
/** Take it back. Everything that has happened since goes, except that you remember it. */
function rewind(w: World) {
  const h = w.hero, n = has(w, 'rewind.long') ? 360 : 180, s = w.past.find((q) => q.tick >= w.tick - n); if (!ready(h, 'rewind') || !s || h.st === 'dead' || w.over) { fx(w, 'empty', h.x, h.y - 1); return; }
  const at = [h.x, h.y], wait = { ...h.wait, rewind: T.rewindWait }, c = cloneWorld(s), { tick, ev } = w, lap = has(w, 'x.lap') ? [...w.past.filter((q) => q.tick >= s.tick).map((q): [number, number] => [q.hero.x, q.hero.y]), [h.x, h.y] as [number, number]] : [];
  if (has(w, 'rewind.self')) { if (h.st === 'pin' || h.st === 'choke') letGo(w); Object.assign(h, c.hero, { g: -1, grip: -1, st: ['ground', 'air', 'cling', 'climb', 'fly'].includes(c.hero.st) ? c.hero.st : 'ground' }); if (!free(w, h.x, h.y - 0.001, h.h)) h.h = 1.1; } else { Object.assign(h, c.hero); Object.assign(w, c, { hero: h, tick, ev, ghost: false }); }
  h.px = h.x; h.py = h.y; h.wait = wait; h.inv = Math.max(h.inv, 0.4); w.past = []; if (lap.length > 2) { w.decoy = { x: lap[0][0], y: lap[0][1], f: Math.sign(lap[1][0] - lap[0][0]) || h.f, t: lap.length / 4 + 1.5 }; w.x.lap = { pts: lap, t: 0 }; pair(w, 'x.lap', h.x, h.y - 0.9); } fx(w, 'rewind', at[0], at[1] - 0.9); fx(w, 'rewind', h.x, h.y - 0.9, 1);
}
/** Your copy: it draws whoever sees it, until one of them gets close enough to know better. */
function standIn(w: World) {
  const d = w.decoy; if (!d) { w.x.lap = null; return; } d.t -= DT; if (w.x.lap) { const l = w.x.lap, p = l.pts, i = Math.min(p.length - 1, Math.floor((l.t += DT) * 4)), n = Math.min(p.length - 1, i + 1), k = i === n ? 0 : l.t * 4 - i; if (Math.abs(p[n][0] - p[i][0]) > 0.02) d.f = Math.sign(p[n][0] - p[i][0]); d.x = p[i][0] + (p[n][0] - p[i][0]) * k; d.y = p[i][1] + (p[n][1] - p[i][1]) * k; } else if (w.drone && has(w, 'x.strings')) leadOn(w, d); else if (has(w, 'decoy.walk')) { const x = d.x + d.f * 1.6 * DT; if (free(w, x, d.y - 0.01, 1.6) && grounded(w, x, d.y)) d.x = x; else d.f *= -1; }
  let end = d.t <= 0 || (!!w.place && clearance(w, d.x, d.y) < 0.02); for (const g of w.guards) if (upright(g) && g.stair < 0 && g.st !== 'stun' && g.st !== 'yield' && g.st !== 'threat' && fooled(w, g)) { if (g.st === 'fight') { g.lx = d.x; g.ly = d.y; } else { if (g.st !== 'search') say(w, g, 'There he is!'); g.st = 'search'; g.job = 'none'; g.t = 0; g.urge = 1; g.delay = 0; g.tx = d.x; g.ty = d.y; } if (Math.hypot(g.x - d.x, g.y - d.y) < 1.1) { if (parcelled(w)) { if (d.t > 2.4) { d.t = 2.4; say(w, g, 'Is that ticking?'); } g.f = Math.sign(d.x - g.x) || g.f; continue; } end = true; if (!has(w, 'decoy.flash')) say(w, g, 'What the\u2014'); } }
  if (!end) return; w.decoy = null; fx(w, 'pop', d.x, d.y - 1); if (has(w, 'decoy.flash')) { fx(w, 'flash', d.x, d.y - 1); for (const g of w.guards) if (fair(w, g) && Math.hypot(g.x - d.x, g.y - d.y) < 4 && clear(w, d.x, d.y - 1, g.x, g.y - 1)) stun(g, 5); }
}
/** What's any use to a man tied to a chair. 'go' does what it always does, and the ropes don't survive it; 'cut' is spent on the ropes; 'aim' takes you out of them; 'help' takes no hands, and only buys you time to wriggle. */
export const SLIPS: Partial<Record<PowerId, 'go' | 'cut' | 'aim' | 'help'>> = { phase: 'go', shrink: 'go', grow: 'go', claw: 'go', melt: 'go', bull: 'go', sham: 'go', herd: 'go', chair: 'go', goo: 'go', haunt: 'help', shark: 'help', crane: 'help', laser: 'cut', blade: 'cut', rang: 'cut', ice: 'cut', blast: 'cut', tele: 'cut', force: 'cut', hard: 'cut', inch: 'cut', blink: 'aim', shadow: 'aim', swap: 'aim', speed: 'help', hide: 'help', hush: 'help', stop: 'help', voice: 'help', mind: 'help', hex: 'help', talk: 'help', roar: 'help', soul: 'help', lift: 'help', bees: 'help', ape: 'help', wolf: 'help', regrow: 'help', abduct: 'help', huff: 'help', volt: 'help', shunt: 'help', mate: 'help' };
function pickPower(w: World, k: PowerId) {
  const h = w.hero; if (!h.kit.includes(k) || h.st === 'dead') return; const no = () => fx(w, 'empty', h.x, h.y - 1);
  if (h.st === 'bound') {
    const how = SLIPS[k]; if (!how) return no(); if (how === 'go' || how === 'cut') { if (!ready(h, k) || (AMMO[k] && !h.ammo[k])) return no(); Object.assign(h, { st: 'ground', h: 1.7, t: 0, pull: 0 }); fx(w, 'freed', h.x, h.y - 0.9); }
    if (how === 'cut') { h.wait[k] = 1; if (POWERS[k].from === 'gadget') h.ammo[k]!--; if (trained(k)) h.focus -= costs(k); fx(w, 'snipped', h.x, h.y - 0.7); noise(w, h.x, h.y, k === 'blast' ? 13 : 2, k === 'blast' ? 'blast' : 'click'); return; }
    if (k === 'chair') { takeChair(w); const q = w.chairs[w.chairs.length - 1]; if (h.tool === k && q) { h.tool = null; sit(w, q.id); } return; } // he never even gets up
  }
  if (k === 'fly') {
    if (h.st === 'fly') { toAir(h); h.leapt = false; return; } if (h.fuel < 0.12 || !['ground', 'air', 'cling', 'climb', 'hang', 'swim'].includes(h.st)) return no(); if (!has(w, 'fly.owl')) noise(w, h.x, h.y, 6, 'whoosh');
    if (h.st === 'ground') h.y -= 0.02; halt(h); h.st = 'fly'; h.t = 0; h.pipe = -1; h.vx *= 0.5; h.vy = -1; h.h = 1.4; if (!free(w, h.x, h.y, 1.4)) h.h = 1.1; fx(w, 'fly', h.x, h.y - 0.5); return;
  }
  if (k === 'skin' || k === 'sense') return; if (k === 'chair') return takeChair(w); if (k === 'soul' && h.soul) return home(w, true); if (POWERS[k].use === 'tap' && (h.seat >= 0 ? UP : h.mount >= 0 ? OFF : []).includes(k)) { if (!w.ghost && !works(w, k)) return no(); if (!onFeet(w)) return; } if (k === 'box' && h.box) return unbox(w);
  if (k === 'bomb') {
    if (w.charge) { const c = w.charge; w.charge = null; blow(w, c.x, c.y); return; } if (parcelled(w)) { const d = w.decoy!; h.ammo.bomb!--; w.decoy = null; w.x.lap = null; pair(w, 'x.parcel', d.x, d.y - 0.9); blow(w, d.x, d.y - 0.9); return; }
    const g = h.ammo.bomb && has(w, 'x.sticky') ? sticksTo(w) : null; if (!h.ammo.bomb || (!g && !['ground', 'cling', 'climb', 'stairs'].includes(h.st))) return no(); if (g) { h.ammo.bomb--; w.charge = { x: g.x, y: g.y - 1.1, on: g.id }; w.ev.push({ k: 'beam', what: 'toss', x: h.x, y: h.y - 1, x2: g.x, y2: g.y - 1.1, thing: 'charge' }); fx(w, 'plant', g.x, g.y - 1.1); pair(w, 'x.sticky', g.x, g.y - 1.1); return; }
    h.ammo.bomb--; w.charge = { x: h.x + (h.st === 'cling' ? h.side * 0.25 : 0), y: h.y - (h.st === 'cling' ? 0.8 : 0.12) }; fx(w, 'plant', w.charge.x, w.charge.y); return;
  }
  if (k === 'laugh' && w.k.balloon) return popIt(w); if (k === 'behind' && w.k.tail) return wonder(w, k); if (h.tool === k && h.grip < 0) { h.tool = null; fx(w, 'pick', h.x, h.y - 1); return; } // put it away, ready or not
  if (k === 'magnet' && h.scrap) { h.tool = k; h.gun = false; fx(w, 'pick', h.x, h.y - 1); return; }
  if (AMMO[k] && !h.ammo[k] && !(k === 'shrink' && h.tiny > 0) && !owed(w, k)) return no();
  if (k === 'phase') { if (!ready(h, k)) return no(); h.phase = lasts(w, k); h.wait.phase = h.phase + T.phaseWait; fx(w, 'phase', h.x, h.y - 0.9); return; }
  if (trained(k) && h.focus < costs(k)) return no(); if (k === 'soul') return leaveBody(w);
  if (k === 'claw' || k === 'roar' || k === 'crawl' || (trained(k) && !['toss', 'snare', 'talk', 'quick', 'behind', 'inch', 'flurry'].includes(k))) return moves(w, k);
  if (TAPS.includes(k)) return wonder(w, k);
  if (['magnet', 'lift', 'grow', 'shrink', 'raise', 'regrow', 'melt', 'recall', 'bull', 'snare', 'quick', 'drain', 'lucky', 'forget', 'stop', 'sham', 'side', 'pan', 'clip', 'trip', 'drone'].includes(k)) return marvel(w, k);
  if (k === 'speed' || k === 'hide' || k === 'field') {
    if (!ready(h, k)) return no(); const n = lasts(w, k); if (k === 'speed') h.haste = n; if (k === 'hide') h.hid = n; if (k === 'field') { h.field = n; if (has(w, 'field.push')) for (const g of w.guards) if (fair(w, g) && Math.hypot(g.x - h.x, g.y - h.y) < 3.5 && clear(w, h.x, h.y - 0.9, g.x, g.y - 0.9)) ram(w, g, (Math.sign(g.x - h.x) || 1) * 12, -5); }
    h.wait[k] = n + (k === 'speed' ? T.speedWait : k === 'hide' ? T.hideWait : T.fieldWait); fx(w, k, h.x, h.y - 0.9); return;
  }
  if (k === 'hush') { if (!ready(h, k)) return no(); h.hush = lasts(w, k); h.wait.hush = h.hush + T.hushWait; fx(w, 'hush', h.x, h.y - 0.9); return; }
  if (k === 'decoy') { h.ammo.decoy!--; if (!grounded(w, h.x, h.y)) { h.ammo.decoy!++; return no(); } w.decoy = { x: h.x, y: h.y, f: h.f, t: T.decoyTime }; fx(w, 'decoy', h.x, h.y - 0.9); return; }
  if (k === 'rewind') return rewind(w);
  if (k === 'tele' && h.grip >= 0) { h.grip = -1; return; }
  if (!ready(h, k)) return no(); h.grip = -1; h.tool = h.tool === k ? null : k; h.gun = false; fx(w, 'pick', h.x, h.y - 1);
}
export const boomSize = (w: World) => { const b = has(w, 'bomb.big') ? 1.5 : 1; return has(w, 'bomb.flash') ? { kill: 0, push: 7 } : { kill: T.boomKill * b, push: T.boomPush * b }; };
/** The charge goes off. Walls, doors, glass, men and anyone else standing too close. */
export function blow(w: World, x: number, y: number, soft?: boolean) {
  const h = w.hero, R = soft === undefined ? boomSize(w) : { kill: soft ? 0 : T.boomKill, push: T.boomPush }, flash = !R.kill && !soft, d = (o: { x: number; y: number }) => Math.hypot(o.x - x, o.y - 0.8 - y); fx(w, flash ? 'flash' : 'boom', x, y, R.push);
  if (flash) { for (const g of w.guards) if (fair(w, g) && d(g) < R.push && clear(w, x, y - 0.3, g.x, g.y - 1.4)) stun(g, 5); noise(w, x, y, 12, 'blast'); return; }
  const V = [h.vx, h.vy, h.mighty, h.up]; for (const s of w.lv.solids) if ((s.k === 'wall' ? y > s.y0 && y < s.y1 + 0.1 : s.k === 'slab' && has(w, 'bomb.big') && y > s.y0 - 1.2 && y < s.y1 + 1.2) && x > s.x0 - R.kill && x < s.x1 + R.kill) { h.vx = Math.sign(s.x0 - x) * 9; h.vy = 9; knockThrough(w, { x, y: y + 0.6, vx: 0, vy: 0 }, s, s.k === 'slab'); } [h.vx, h.vy, h.mighty, h.up] = V;
  w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && Math.hypot(clamp(x, p.x0, p.x1) - x, clamp(y, p.y0, p.y1) - y) < R.push) breakPane(w, i, p.x0, y, Math.sign(p.x0 - x) * 9, -2); });
  w.lv.doors.forEach((L, i) => { if (!w.doors[i].open && d(L) < R.push) { w.doors[i].open = true; w.doors[i].auto = 0; w.doors[i].dir = Math.sign(L.x - x) || 1; w.stats.burst++; fx(w, 'burst', L.x, L.y - 1.1, w.doors[i].dir); } });
  for (const g of w.guards) { if (g.st === 'dead' || !(d(g) < R.push)) continue; if (d(g) < R.kill) { g.vx = Math.sign(g.x - x) * 6; g.vy = -4; kill(w, g, 'burn'); } else if ((soft ? fair(w, g) : upright(g) && g.gone <= 0) && clear(w, x, y - 0.3, g.x, g.y - 0.9)) ram(w, g, (Math.sign(g.x - x) || 1) * 10, -5); }
  if (!soft) wreckCar(w, x, y, R.push * 0.8); if (!soft) for (const q of extras(w, 'laser')) if (Math.hypot(q.x - x, q.y - y) < R.kill) { fx(w, 'zapped', q.x, q.y); takeItem(w, q.id); }
  for (const q of w.hostages) if ((q.st === 'held' || q.st === 'free') && d(q) < R.kill) { w.stats.oops++; killHostage(w, q); } if (d(h) < R.kill) hurt(w, Math.sign(h.x - x) || 1); for (const p of palsNear(w, x, y, R.kill)) hitPal(w, p, Math.sign(p.x - x) || 1, 9); noise(w, x, y, 40, 'blast');
}
/** Where the line would catch, and who it would catch on the way. */
export interface Line { x: number; y: number; x2: number; y2: number; ok: boolean; guard: number }
export function hookLine(w: World, dx: number, dy: number): Line {
  const h = w.hero, m = Math.hypot(dx, dy) || 1, L = T.hookReach * (has(w, 'hook.far') ? 1.8 : 1), X = (dx / m) * L, Y = (dy / m) * L, x = h.x, y = h.y - h.h * 0.7; let t = reach(w, x, y, X, Y), guard = -1; const wall = t < 1;
  if (has(w, 'hook.yank')) for (const g of w.guards) if (fair(w, g)) { const k = segBox(x, y, X, Y, { x0: g.x - 0.35, x1: g.x + 0.35, y0: g.y - 1.8, y1: g.y }); if (k < t) { t = k; guard = g.id; } }
  return { x, y, x2: x + X * t, y2: y + Y * t, ok: guard >= 0 || (wall && t * L > 1), guard };
}
/** Everyone a throw would hit: the first in line, then with a handful, the next two nearest the line. */
export function bladeMen(w: World, dx: number, dy: number): { s: Shot; ids: number[] } {
  const s = shotLine(w, dx, dy), ids = s.guard >= 0 && w.guards[s.guard].st !== 'ko' ? [s.guard] : [], a = Math.atan2(dy, dx); if (!has(w, 'blade.fan')) return { s, ids };
  const l = w.guards.filter((g) => fair(w, g) && !ids.includes(g.id) && Math.hypot(g.x - s.x, g.y - s.y) < 15 && clear(w, s.x, s.y, g.x, g.y - 1)).map((g) => { const b = Math.atan2(g.y - 1 - s.y, g.x - s.x); return { id: g.id, d: Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) }; }).filter((q) => q.d < 0.42).sort((p, q) => p.d - q.d); return { s, ids: [...ids, ...l.map((q) => q.id)].slice(0, 3) };
}
/** Would it work on him from here? */
export function inReach(w: World, k: PowerId, g: Guard): boolean {
  const h = w.hero; if (!fair(w, g) || g.mind > 0 || g.st === 'yield' || g.frog > 0 || (k === 'mind' && fast(g)) || ((k === 'hex' || k === 'abduct') && (g.boss || g.fake)) || ((k === 'link' || k === 'talk') && (g.boss || g.fake || g.cop)) || (k === 'talk' && (['fight', 'threat', 'stun'].includes(g.st) || gripped(g) || g.shy > 0 || g.stoop > 0 || g.sip > 0 || g.nook !== -1 || !!mine(w) || !!chatOf(w, g)))) return false;
  const y = h.y - h.h * 0.8, D = Math.hypot(g.x - h.x, g.y - 1 - y), line = () => clear(w, h.x, y, g.x, g.y - 1.3) || clear(w, h.x, y, g.x, g.y - 0.5); if (k === 'talk') return Math.hypot(g.x - h.x, g.y - h.y) < T.aimed && facing(w, g); if (k === 'swap' && has(w, 'swap.far')) return true; if (k === 'abduct') return !w.k.beam && skyward(w, g); if (k === 'wolf') return kennel(w) && tracked(w, g); if (k === 'bees') return smelt(w, g); if (k === 'ape') return g.ape <= 0 && smelt(w, g);
  if (k === 'sink' && Math.abs(g.x - h.x) < 3 && Math.abs(g.y - h.y) < H + 0.6) return true; return D < (k === 'mind' ? T.mindFar : k === 'web' ? T.webReach : k === 'lunge' ? T.lungeReach * (has(w, 'lunge.far') ? 1.8 : 1) : T.aimed) && line();
}
/** Who you mean: whoever's nearest that line, or if you don't have to be able to see him, nearest to where you're pointing. */
export function mindAt(w: World, dx: number, dy: number, not = -1): number {
  const h = w.hero, k = h.tool!, thru = k === 'sink' || k === 'wolf' || k === 'bees' || k === 'ape' || k === 'abduct' || (k === 'swap' && has(w, 'swap.far')), y = h.y - (thru ? 1.2 : h.h * 0.8), m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m; let best = -1, bd = 1e9;
  for (const g of w.guards) if (g.id !== not && inReach(w, k, g)) for (let b = 0.2; b < 1.72; b += 0.1) { // anywhere on him will do
    const X = g.x - h.x, Y = g.y - b - y, along = X * ux + Y * uy, off = Math.abs(X * uy - Y * ux), a = Math.atan2(off, along); if (a > (thru ? 0.5 : 0.35) && !(thru && Math.hypot(X - dx, Y - dy) < 1.3)) continue;
    const d = thru ? off + Math.abs(along - m) * 0.35 : a + Math.hypot(X, Y) * 0.012; if (d < bd - 1e-9) { bd = d; best = g.id; }
  } return best;
}
/** You're driving. */
export function possess(w: World, g: Guard) { clean(g); stun(g, 0); g.meek = false; g.mind = has(w, 'mind.lull') ? 2.2 : T.mindTime * (has(w, 'mind.spree') ? 2 : 1); g.cd = 0.4; g.wild = false; fx(w, 'mind', g.x, g.y - 1.6, 0, g.id); }
/** Who else a fate would be shared with. */
export function linkMen(w: World, id: number, to = -1): number[] { const a = w.guards[id]; return !a ? [] : w.guards.filter((g) => g !== a && tieable(w, a, g, to)).sort((p, q) => +(q.id === to) - +(p.id === to) || Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y)).slice(0, has(w, 'link.three') ? 2 : 1).map((g) => g.id); }
/** Left to itself it takes whoever's nearest. Point to somebody, and he can be a good deal further off. */
const tieable = (w: World, a: Guard, g: Guard, to = -1) => fair(w, g) && !g.boss && !g.fake && !g.cop && g.st !== 'yield' && Math.hypot(g.x - a.x, (g.y - a.y) * T.storey) < (g.id === to ? T.bond : 10);
/** Whoever's at this spot that a fate could be tied to, measured from where you are. */
export function fated(w: World, dx: number, dy: number, not = -1): Guard | null { const X = w.hero.x + dx, Y = w.hero.y - 1.2 + dy, one = w.guards[not], far = (g: Guard) => Math.hypot(g.x - X, Math.max(0, Math.abs(g.y - 0.9 - Y) - 0.9)); return w.guards.filter((g) => g !== one && (one ? tieable(w, one, g, g.id) : inReach(w, 'link', g)) && far(g) < 1.5).sort((a, b) => far(a) - far(b))[0] ?? null; }
/** Where a blink would put you: as near as you can stand to where you pointed. */
export function blinkSpot(w: World, dx: number, dy: number): Step {
  const h = w.hero, R = T.blinkReach * (has(w, 'blink.far') ? 1.5 : 1), m = Math.hypot(dx, dy) || 1, L = Math.min(m, R), B = w.lv.building, o = has(w, 'x.trip') && w.hole && !w.hole.out ? w.hole : null; if (o) { const X = o.x - h.x, Y = o.y + 0.9 - h.y, k = clamp((X * dx + Y * dy) / (m * m), 0, (R + 1.5) / m); if (Math.hypot(X - dx * k, Y - dy * k) < 1.15 && Math.hypot(X, Y) < R + 1.5 && free(w, o.x, o.y + 0.6, 1.1)) return { x: o.x, y: o.y + 0.6, ok: true, why: '' }; }
  for (let i = 0; i < 24; i++) { const d = L * (1 - i / 24), x = h.x + (dx / m) * d, y = h.y - 0.1 + (dy / m) * d; if (d < 0.8) break; for (const u of [0, 0.35, 0.8, 1.3]) for (const s of [u, -u]) if (free(w, x, y + s, 1.7) && (y + s) <= Math.max(h.y, B.y1 + w.lv.deep)) { let Y = y + s; for (let n = 0; n < 24 && !grounded(w, x, Y) && free(w, x, Y + 0.05, 1.7); n++) Y += 0.05; return { x, y: Y, ok: true, why: '' }; } }
  return { x: h.x + (dx / m) * L, y: h.y + (dy / m) * L, ok: false, why: '' };
}
/** Smoke goes where you point, or as far that way as it can fly. */
export function smokeSpot(w: World, dx: number, dy: number): Puff { const h = w.hero, y = h.y - 0.9, k = Math.min(1, reach(w, h.x, y, dx, dy)) * 0.97; return { x: h.x + dx * k, y: y + dy * k, r: T.smokeR * (has(w, 'smoke.wide') ? 1.5 : 1), t: T.smokeTime * (has(w, 'smoke.wide') ? 1.6 : 1) }; }
function puff(w: World, p: Puff) { w.smoke = [...w.smoke, p]; fx(w, 'smoke', p.x, p.y, p.r); noise(w, p.x, p.y, 3, 'hiss'); }
export const voiceReach = (w: World) => (w.hero.hush > 0 && has(w, 'x.pin') ? 99 : T.voiceLoud * (has(w, 'voice.loud') ? 1.8 : 1));
export interface Step { x: number; y: number; ok: boolean; why: string; /** Inside this bit of furniture. */ nook?: number }
/** Where a shadow step this way comes out: the nearest place to stand that's out of the light. */
export function shadowSpot(w: World, dx: number, dy: number): Step {
  const h = w.hero, cx = h.x + dx, cy = h.y - 0.9 + dy; if (lightAt(w, h.x, h.y) === 'lit' && !has(w, 'shadow.dim')) return { x: cx, y: cy + 0.9, ok: false, why: 'You\u2019re in the light' };
  if (has(w, 'x.bed') && (h.ammo.peek ?? 0) > 0 && h.giant <= 0 && h.tiny <= 0) { const q = speaking(w, cx, cy); if (q) return { x: q.x, y: q.y1, ok: true, why: '', nook: q.i }; }
  let best: Step | null = null, bd = 1e9, lit = false;
  for (let i = 0; i <= 12; i++) for (const s of i ? [-1, 1] : [1]) {
    const x = cx + s * i * 0.2; if (i * 0.2 >= bd) continue;
    for (const b of w.lv.solids) { // stand on top of whatever is below the cursor here
      if (x + HW <= b.x0 || x - HW >= b.x1 || b.y0 < cy - 0.4 || b.y0 > cy + 3.2) continue; const y = b.y0, d = i * 0.2 + Math.abs(y - 0.9 - cy) * 0.3; if (d >= bd || !free(w, x, y - 0.001, 1.7) || !clear(w, x, cy, x, y - 0.1)) continue;
      if (lightAt(w, x, y) === 'lit' && !has(w, 'x.night')) { lit = true; continue; } best = { x, y, ok: true, why: '' }; bd = d;
    }
  }
  return best ?? { x: cx, y: cy + 0.9, ok: false, why: lit ? 'Too bright' : 'Nowhere to stand' };
}
export interface Grab { kind: 'gun' | 'man' | 'switch' | 'door' | 'pane' | 'load' | 'item' | 'rope' | 'thing'; id: number; x: number; y: number }
/** It gets dark when you arrive. */
export function nightfall(w: World) { const h = w.hero, i = has(w, 'x.night') ? roomAt(w.lv, h.x, h.y - 0.8) : -1; if (i < 0) return; w.blown[i] = T.voltDark; if (w.lights[i]) { w.lights[i] = false; lightsOut(w, i); } fx(w, 'zapped', h.x, h.y - 2); }
/** Everything telekinesis could get hold of from here. */
export function grabs(w: World): Grab[] {
  const h = w.hero, ey = h.y - h.h * 0.8, out: Grab[] = [], add = (kind: Grab['kind'], id: number, x: number, y: number, off = 0) => { const d = Math.hypot(x - h.x, y - ey); if (d < (has(w, 'tele.far') ? 20 : T.teleReach) && d > 0.4 && (has(w, 'tele.far') || clear(w, h.x, ey, x - Math.sign(x - h.x) * off, y))) out.push({ kind, id, x, y }); }, heavy = has(w, 'tele.heavy'), lift = heavy || has(w, 'tele.lift');
  for (const g of w.guards) { if (!upright(g) || g.risen || g.gone > 0 || ally(w, g)) continue; if (g.kind !== 'thug' && g.st !== 'yield' && !heavy) add('gun', g.id, g.x + g.f * 0.25, g.y - 1.1); else if (lift) add('man', g.id, g.x, g.y - 1); }
  for (const q of extras(w, 'tele')) add(q.kind === 'rope' ? 'rope' : 'item', q.id, q.x, q.y);
  { const c = w.lv.out?.crane; if (c && cable(w)) add('load', 0, c.x, w.place!.ly + 0.15); } w.show?.flies.forEach((f, i) => { if (!f.st) add('load', i + 1, w.lv.show!.flies[i].x, f.y - 0.2); }); w.lv.rooms.forEach((r, i) => { if (w.blown[i] <= 0) add('switch', i, r.sw, r.y1 - 1.35); }); w.lv.doors.forEach((d, i) => add('door', i, d.x, d.y - 1.2, 0.2)); w.lv.panes.forEach((p, i) => { if (w.panes[i].st === 0 && !boarded(w, i)) add('pane', i, (p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2); }); if (has(w, 'x.moving')) for (const q of movable(w)) add('thing', q.i, q.x, (q.y0 + q.y1) / 2, 0.2); return out;
}
export function grabAt(w: World, dx: number, dy: number): Grab | null {
  const h = w.hero, a = Math.atan2(dy, dx), X = h.x + dx, Y = h.y - 1.2 + dy, l = grabs(w); let best: Grab | null = null, bd = 0.3;
  if (!l.some((q) => q.kind === 'man' && Math.abs(q.x - X) < 0.45 && Math.abs(q.y - Y) < 1)) { const s = l.find((q) => { const t = q.kind === 'thing' ? things(w.lv).find((o) => o.i === q.id) : null; return !!t && X > t.x0 - 0.15 && X < t.x1 + 0.15 && Y > t.y0 - 0.15 && Y < t.y1 + 0.15; }); if (s) return s; } // right on the furniture is the furniture, whoever's stood behind it
  for (const q of l) { const b = Math.atan2(q.y - (h.y - h.h * 0.8), q.x - h.x), d = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) + Math.hypot(q.x - h.x, q.y - h.y) * 0.004 - (q.kind === 'gun' || q.kind === 'man' ? 0.16 : q.kind === 'item' || q.kind === 'rope' ? 0.12 : q.kind === 'thing' ? -0.05 : 0); if (d < bd) { bd = d; best = q; } } return best;
}
/** Send a man flying. He takes others, glass and doors with him. */
export function ram(w: World, g: Guard, vx: number, vy: number) {
  if (g.st === 'held' || g.st === 'pinned') letGo(w); const hat = g.helm; if (g.stair >= 0 && !shielded(w, g)) offFlight(w, g, hat ? 1.7 : 0.45); knockOut(w, g, false); if (!down(g) && !(hat && !g.helm)) return; launch(g, vx, vy); w.stats.rammed++;
}
export function launch(g: Guard, vx: number, vy: number) { g.y -= 0.05; g.vx = vx; g.vy = vy; g.flung = 2; g.was.tossed = Math.max(1, g.was.tossed); g.tied = false; }
/** Flying or running flat out into someone. */
function ramCheck(w: World, min: number) {
  const h = w.hero, sp = Math.hypot(h.vx, h.vy); if (sp < min) return;
  for (const g of w.guards) if (upright(g) && !g.risen && g.gone <= 0 && !ally(w, g) && !luggage(w, g) && Math.abs(g.x - h.x) < HW * 2 + 0.15 && h.y > g.y - 1.85 && h.y - h.h < g.y && clear(w, h.x, h.y - 0.5, g.x, g.y - 0.9)) { if (repel(w, g)) return; fx(w, 'pounce', g.x, g.y - 0.9, sp, g.id); noise(w, g.x, g.y, 6, 'scuffle'); ram(w, g, h.vx * 1.35, h.vy * 0.8 - 4); }
}
export function inCone(w: World, x: number, y: number, ux: number, uy: number, X: number, Y: number, R: number, half: number): boolean {
  const dx = X - x, dy = Y - y, d = Math.hypot(dx, dy); if (d > R) return false; if (d > 1.1 && Math.acos(clamp((dx * ux + dy * uy) / d, -1, 1)) > half) return false; if (half < 3 && d <= 1.1 && dx * ux + dy * uy < 0) return false;
  return !w.lv.solids.some((s) => segBox(x, y, dx * 0.97, dy * 0.97, s) <= 1) && halts(w, x, y, dx * 0.97, dy * 0.97, true) >= 1;
}
export const CONE = { ice: 0.38, jet: 0.2, blast: 0.5 };
/** Who the breath or the blast would catch. A blast takes doors with it; breath doesn't. */
export function cone(w: World, k: 'ice' | 'blast'): { R: number; half: number; one: boolean } {
  if (k === 'ice') { const all = has(w, 'ice.wide') || has(w, 'ice.snap'); return { R: has(w, 'ice.deep') || !all ? T.iceReach : T.iceNear, half: all ? CONE.ice : CONE.jet, one: !all }; }
  const n = w.x.bank, c = has(w, 'blast.ring') ? { R: 6.5, half: 4, one: false } : has(w, 'blast.wide') ? { R: T.blastReach, half: CONE.blast, one: false } : { R: 5, half: 0.36, one: false }; return n ? { ...c, R: c.R + n * 0.8, half: Math.min(4, c.half + n * 0.06) } : c;
}
export function coneMen(w: World, k: 'ice' | 'blast', dx: number, dy: number): number[] {
  const h = w.hero, m = Math.hypot(dx, dy) || 1, x = h.x, y = h.y - h.h * 0.6;
  const c = cone(w, k), l = w.guards.filter((g) => fair(w, g) && inCone(w, x, y, dx / m, dy / m, g.x, g.y - 0.9, c.R, c.half) && ((k === 'blast' && has(w, 'blast.wide')) || clear(w, x, y, g.x, g.y - 0.9)));
  if (c.one) l.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).splice(1); return l.map((g) => g.id);
}
export interface Laser extends Leg { guards: number[]; hostages: number[]; doors: number[]; glass: [number, number, number][]; pre?: Leg }
/** Only walls and floors stop it. */
export function laserLine(w: World, dx: number, dy: number): Laser { const h = w.hero, m = Math.hypot(dx, dy) || 1, L = 40; return scorch(w, h.x, h.y - h.h * 0.92, (dx / m) * L, (dy / m) * L); }
function scorch(w: World, x: number, y: number, X: number, Y: number, twice = false): Laser {
  let t = 1; for (const s of w.lv.solids) if (s.k !== 'wall' || !has(w, 'laser.cut')) t = Math.min(t, segBox(x, y, X, Y, s));
  const man = (o: Guard): Rect => { const lie = o.st === 'pinned' || (o.st === 'ko' && !o.tied), a = lie ? 0.7 : 0.27; return { x0: o.x - a, x1: o.x + a, y0: o.y - (lie ? 0.35 : o.tied ? 1.1 : 1.75), y1: o.y }; }, host = (q: Hostage): Rect => ({ x0: q.x - 0.22, x1: q.x + 0.22, y0: q.y - (q.st === 'held' || q.hide ? 1.05 : 1.65), y1: q.y });
  if (!has(w, 'laser.pierce') && !has(w, 'laser.melt')) { // to begin with, the first thing in the way takes all of it
    w.doors.forEach((d, i) => { if (!d.open) t = Math.min(t, segBox(x, y, X, Y, doorBox(w, i))); }); for (const o of w.guards) if (o.st !== 'dead') t = Math.min(t, segBox(x, y, X, Y, man(o)) + 1e-6); for (const q of w.hostages) if (q.st === 'held' || q.st === 'free') t = Math.min(t, segBox(x, y, X, Y, host(q)) + 1e-6);
  }
  const p = twice ? null : through(w, x, y, X, Y), at = p && p.k < t ? p.k : -1; if (at >= 0) t = at;
  const hit = (b: Rect) => segBox(x, y, X, Y, b) < t, r: Laser = { x, y, x2: x + X * t, y2: y + Y * t,
    guards: w.guards.filter((o) => o.st !== 'dead' && hit(man(o))).map((o) => o.id), hostages: w.hostages.filter((q) => (q.st === 'held' || q.st === 'free') && hit(host(q))).map((q) => q.id),
    doors: w.doors.flatMap((d, i) => (!d.open && hit(doorBox(w, i)) ? [i] : [])), glass: w.lv.panes.flatMap((p, i): [number, number, number][] => { if (w.panes[i].st === 2) return []; const k = segBox(x, y, X, Y, p); return k < t ? [[i, x + X * k, y + Y * k]] : []; }) };
  if (!p || at < 0) return r; const a = scorch(w, p.x + Math.sign(X) * 0.03, p.y, X * (1 - at), Y * (1 - at), true), both = (a: number[], b: number[]) => [...new Set([...a, ...b])]; return { ...a, guards: both(r.guards, a.guards), hostages: both(r.hostages, a.hostages), doors: both(r.doors, a.doors), glass: [...r.glass, ...a.glass], pre: { x, y, x2: r.x2, y2: r.y2 } };
}
/** Every gun you're wearing, at one man. */
function fling(w: World, dx: number, dy: number) {
  const h = w.hero, s = shotLine(w, dx, dy), m = Math.hypot(dx, dy) || 1, g = w.guards[s.guard]; if (!h.scrap || !canCast(h)) return; if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx); const late = lead(w, s, 'gun'); for (let i = 0; i < Math.min(5, h.scrap); i++) w.ev.push({ k: 'beam', what: 'gun', x: s.x, y: s.y + (i % 3 - 1) * 0.14, x2: s.x2 + (i % 2) * 0.2, y2: s.y2 + (i % 3 - 1) * 0.2, late });
  h.scrap = 0; h.tool = null; using(w, 'magnet'); fx(w, 'fling', h.x, h.y - 1.2, h.f); pierce(w, s, dx / m, dy / m); noise(w, s.x2, s.y2, 8, 'clang'); if (g && upright(g) && !g.risen && !shielded(w, g)) { fx(w, 'pounce', g.x, g.y - 1, 9, g.id); ram(w, g, (dx / m) * 13, (dy / m) * 6 - 4); } else if (g && upright(g)) knockOut(w, g, false);
}
/** Use the chosen power. (dx,dy) is in metres from the hero, or a speed for a throw. */
function castPower(w: World, dx: number, dy: number, to = -1) {
  if (w.hero.tool === 'magnet') return fling(w, dx, dy); if (w.hero.tool === 'goo') return canCast(w.hero) ? spew(w, dx, dy) : undefined; const h = w.hero, k = h.tool; if (!k || !canCast(h) || (!ready(h, k) && !owed(w, k)) || (AMMO[k] && !h.ammo[k] && k !== 'chair' && !owed(w, k))) return; if (k === 'abduct' && w.k.beam) { if (!deliver(w, dx)) fx(w, 'empty', h.x, h.y - 1); return; }
  if (k === 'chair') return shove(w, dx); if ((h.seat >= 0 ? UP : h.mount >= 0 ? OFF : []).includes(k)) { if (!w.ghost && !would(w, (c) => castPower(c, dx, dy, to))) { fx(w, 'empty', h.x, h.y - 1); return; } if (!onFeet(w)) return; } if (AIMS.includes(k)) return wonderCast(w, k, dx, dy, to); if (k === 'volt') return electrify(w, dx, dy);
  if (k === 'shadow') {
    const s = shadowSpot(w, dx, dy); if (!s.ok) { fx(w, 'empty', h.x, h.y - 1); return; } fx(w, 'shadow', h.x, h.y - 0.8); if (s.nook !== undefined) return tuckIn(w, s.nook); h.x = h.px = s.x; h.y = h.py = s.y; h.vx = h.vy = 0; h.st = 'ground'; h.h = 1.7; h.pipe = -1; h.leapt = false; h.peak = h.y; fx(w, 'shadow', h.x, h.y - 0.8); h.wait.shadow = T.shadowWait; h.tool = null;
    nightfall(w);
    if (has(w, 'shadow.strike')) { const g = w.guards.filter((q) => fair(w, q) && Math.abs(q.y - h.y) < 0.6 && Math.abs(q.x - h.x) < 1.7 && clear(w, h.x, h.y - 0.9, q.x, q.y - 0.9)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (g) { h.f = Math.sign(g.x - h.x) || h.f; knockOut(w, g, true); h.wait.shadow = T.spent; } }
  } else if (k === 'hook') {
    const l = hookLine(w, dx, dy), it = l.guard < 0 ? aimed(w, k, dx, dy) : []; if (it.length) { h.wait.hook = T.hookWait; w.ev.push({ k: 'beam', what: 'line', x: l.x, y: l.y, x2: it[0].x, y2: it[0].y }); fx(w, 'hook', h.x, h.y - 1); noise(w, h.x, h.y, 3, 'click'); if (Math.abs(dx) > 0.1) h.f = Math.sign(dx); work(w, k, it); return; } if (!l.ok) { fx(w, 'empty', h.x, h.y - 1); return; } h.wait.hook = T.hookWait; w.ev.push({ k: 'beam', what: 'line', x: l.x, y: l.y, x2: l.x2, y2: l.y2 }); fx(w, 'hook', h.x, h.y - 1); noise(w, h.x, h.y, 3, 'click'); if (Math.abs(dx) > 0.1) h.f = Math.sign(dx);
    if (l.guard >= 0) { const g = w.guards[l.guard], d = Math.abs(g.x - h.x), s = Math.sign(h.x - g.x) || 1; h.wait.hook = T.spent; if (armed(g)) disarm(w, g); offFlight(w, g); stun(g, 2.6); g.was.reeled = has(w, 'hook.hang') && g.st === 'stun'; g.vx = s * Math.sqrt(17 * Math.max(0, d - 1)); if (Math.abs(g.y - h.y) < 0.6) g.y -= 0.02; return; }
    if (has(w, 'x.vanish')) puff(w, smokeSpot(w, 0, 0)); halt(h); h.st = 'zip'; h.t = 0; h.pipe = -1; h.leapt = true; h.mx1 = l.x2; h.my1 = l.y2; h.h = 1.1; h.y -= 0.02;
  } else if (k === 'smoke') {
    if (!h.ammo.smoke) return; h.ammo.smoke--; h.wait.smoke = 0.4; puff(w, smokeSpot(w, dx, dy)); if (Math.abs(dx) > 0.1) h.f = Math.sign(dx); if (!h.ammo.smoke) h.tool = null;
  } else if (k === 'blade') {
    if (!h.ammo.blade) return; const it = aimed(w, k, dx, dy), { s, ids } = bladeMen(w, dx, dy), m = Math.hypot(dx, dy) || 1, unseen = has(w, 'x.nowhere') && smoky(w, h.x, h.y - 0.9); if (h.stop > 0 && has(w, 'x.hang')) return hung(w, s, ids, dx / m, unseen); h.ammo.blade--; h.wait.blade = 0.45; landed(w, s, ids); if (h.st !== 'cling' && Math.abs(dx) > 0.1) h.f = Math.sign(dx); fx(w, 'blade', h.x, h.y - 1.2); const late = lead(w, s, 'blade'); noise(w, h.x, h.y, 2, 'click'); pierce(w, s, dx / m, dy / m); if (s.pre) snip(w, s.pre.x, s.pre.y, s.pre.x2, s.pre.y2); snip(w, s.x, s.y, s.x2, s.y2); severs(w, s.x, s.y, s.x2, s.y2); work(w, k, it);
    if (!ids.length || ids[0] !== s.guard) w.ev.push({ k: 'beam', what: 'blade', x: s.x, y: s.y, x2: s.x2, y2: s.y2, late });
    for (const i of ids) { const g = w.guards[i]; w.ev.push({ k: 'beam', what: 'blade', x: s.x, y: s.y, x2: g.x, y2: g.y - 1.2, late }); fx(w, 'punch', g.x, g.y - 1.2, 1, g.id); if (has(w, 'blade.edge')) { g.vx = (dx / m) * 2; kill(w, g, 'kill'); } else if (g.ice > 0 || unseen || ['calm', 'curious', 'search', 'yield'].includes(g.st)) { if (unseen) pair(w, 'x.nowhere', g.x, g.y - 1.2); knockOut(w, g, true); } else more(g, T.bladeStun); }
    if (ids.length && has(w, 'blade.back') && !h.fetched) { h.fetched = true; h.ammo.blade++; const g = w.guards[ids[0]]; if (s.pre) w.ev.push({ k: 'beam', what: 'blade', x: g.x, y: g.y - 1.2, x2: s.x, y2: s.y, late: 0.2 }); w.ev.push({ k: 'beam', what: 'blade', x: s.pre?.x2 ?? g.x, y: s.pre?.y2 ?? g.y - 1.2, x2: h.x + h.f * 0.3, y2: h.y - 1.2, late: s.pre ? 0.28 : 0.2 }); fx(w, 'back', h.x, h.y - 1.8); } if (!h.ammo.blade) h.tool = null;
  } else if (k === 'mind') {
    const i = mindAt(w, dx, dy); if (i < 0) { fx(w, 'empty', h.x, h.y - 1); return; } const g = w.guards[i]; h.wait.mind = T.mindWait; h.tool = null; possess(w, g);
  } else if (k === 'web') {
    const ids = webMen(w, dx, dy), high = h.st === 'hang' || h.st === 'cling', it = ids.length ? [] : aimed(w, k, dx, dy), q = ids.length || it.length ? null : webSpot(w, dx, dy); if (!ids.length && !it.length && !q) { fx(w, 'empty', h.x, h.y - 1); return; } h.wait.web = T.webWait; h.tool = null; fx(w, 'web', h.x, h.y - 1); noise(w, h.x, h.y, 2, 'click'); const strand = (x: number, y: number) => w.ev.push({ k: 'beam', what: 'web', x: h.x, y: h.y - h.h * 0.7, x2: x, y2: y });
    if (it.length) { strand(it[0].x, it[0].y); work(w, k, it); } if (q) { strand(q.x, q.y0 + 0.2); strand(q.x, q.y1 - 0.2); string(w, q); }
    for (const i of ids) { const g = w.guards[i]; strand(g.x, g.y - 1); if (high && has(w, 'x.spider')) { sleep(w, g); hang(w, g, 'silk'); if (g.st === 'ko') g.web = Math.max(g.web, 1); } else wrap(w, g); }
  } else if (k === 'blink') {
    const s = blinkSpot(w, dx, dy); if (!s.ok) { fx(w, 'empty', h.x, h.y - 1); return; } fx(w, 'blink', h.x, h.y - 0.8); if (has(w, 'x.static')) crackle(w); Object.assign(h, { x: s.x, px: s.x, y: s.y, py: s.y, vx: 0, vy: 0, st: grounded(w, s.x, s.y) ? 'ground' : 'air', h: 1.7, pipe: -1, leapt: false, peak: s.y, coyote: 0.3, tool: null }); h.wait.blink = T.blinkWait; if (h.stop > 0 && has(w, 'x.every')) { h.wait.blink = 0; h.tool = 'blink'; pair(w, 'x.every', h.x, h.y - 0.9); } fx(w, 'blink', h.x, h.y - 0.8, 1); noise(w, h.x, h.y, 3, 'zap');
    if (has(w, 'blink.hit')) { const g = w.guards.filter((q) => fair(w, q) && Math.abs(q.y - h.y) < 1 && Math.abs(q.x - h.x) < 1.8 && clear(w, h.x, h.y - 0.9, q.x, q.y - 0.9)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (g) { h.f = Math.sign(g.x - h.x) || h.f; fx(w, 'punch', g.x, g.y - 1.2, 1, g.id); knockOut(w, g, true); } }
  } else if (k === 'rocket') {
    if (!h.ammo.rocket) return; const s = shotLine(w, dx, dy), m = Math.hypot(dx, dy) || 1; h.ammo.rocket--; h.wait.rocket = 0.6; if (h.st !== 'cling' && Math.abs(dx) > 0.1) h.f = Math.sign(dx); if (!h.ammo.rocket) h.tool = null; reveal(w); { const o = s.pre ?? s; fx(w, 'rocket', o.x, o.y); if (has(w, 'x.ride') && h.st !== 'bound') return hop(w, o.x, o.y, dx / m, dy / m); } const late = lead(w, s, 'rocket'); w.ev.push({ k: 'beam', what: 'rocket', x: s.x, y: s.y, x2: s.x2, y2: s.y2, late }); blast(w, s.x2 - (dx / m) * 0.15, s.y2 - (dy / m) * 0.15);
  } else if (k === 'bang') {
    if (!h.ammo.bang) return; const q = smokeSpot(w, dx, dy), R = T.bangReach * (has(w, 'bang.wide') ? 1.8 : 1); h.ammo.bang--; h.wait.bang = 0.5; if (Math.abs(dx) > 0.1) h.f = Math.sign(dx); if (!h.ammo.bang) h.tool = null; fx(w, 'bang', h.x, h.y - 1); fx(w, 'flash', q.x, q.y); noise(w, q.x, q.y, 12, 'blast');
    for (const g of w.guards) if (fair(w, g) && Math.hypot(g.x - q.x, g.y - 1 - q.y) < R && clear(w, q.x, q.y, g.x, g.y - 1.4)) { if (has(w, 'bang.guns') && armed(g)) disarm(w, g); stun(g, 5); }
  } else if (k === 'link') {
    const i = mindAt(w, dx, dy), l = linkMen(w, i, to); if (i < 0 || !l.length) { fx(w, 'empty', h.x, h.y - 1); return; } h.wait.link = T.linkWait; h.tool = null; if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx); const a = w.guards[i], b = w.tick + 1; a.bond = b; fx(w, 'link', h.x, h.y - 1); for (const j of l) { const o = w.guards[j]; o.bond = b; w.ev.push({ k: 'beam', what: 'link', x: a.x, y: a.y - 1, x2: o.x, y2: o.y - 1 }); }
  } else if (k === 'talk') {
    const g = w.guards[mindAt(w, dx, dy)], hot = (o: Guard) => ['fight', 'threat', 'stun', 'yield'].includes(o.st); if (!g || hot(g) || h.focus < 1) { fx(w, 'empty', h.x, h.y - 1); return; } h.focus--; h.tool = null; if (Math.abs(g.x - h.x) > 0.3 && h.st !== 'cling') h.f = Math.sign(g.x - h.x); fx(w, 'talk', h.x, h.y - 1.8); { const foe = has(w, 'talk.row') ? opponent(w, g) : null; strikeUp(w, -1, g, foe ? tell(w, g) : lines(w, g), foe ? foe.id : -1); }
  } else if (k === 'wolf') {
    const g = w.guards[mindAt(w, dx, dy)]; if (!g) { fx(w, 'empty', h.x, h.y - 1); return; } h.wait.wolf = T.wolfWait; h.tool = null; if (h.st === 'ground') h.f = Math.sign(g.x - h.x) || h.f; unleash(w, g);
  } else if (k === 'hex' || k === 'abduct' || k === 'bees' || k === 'ape') {
    const g = w.guards[mindAt(w, dx, dy)]; if (!g) { fx(w, 'empty', h.x, h.y - 1); return; } h.tool = null; if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx);
    if (k === 'abduct') return abduct(w, g); const all = has(w, 'hex.many') ? w.guards.filter((o) => o === g || (fair(w, o) && !o.boss && !o.fake && o.frog <= 0 && Math.hypot(o.x - g.x, o.y - g.y) < 3.2)) : [g];
    if (k === 'hex') { h.wait.hex = T.hexWait; w.x.hexed = w.tick; w.ev.push({ k: 'beam', what: 'hex', x: h.x, y: h.y - 1.2, x2: g.x, y2: g.y - 1 }); for (const o of all) { fx(w, 'hexed', o.x, o.y - 0.9, 0, o.id); clean(o); if (has(w, 'hex.stay')) { knockOut(w, o, true); if (o.st === 'ko') { o.found = o.tied = true; o.frog = 1; } } else { stun(o, T.hexTime); o.frog = T.hexTime; o.vx = 0; } } for (const o of all) if (o.frog > 0) croak(w, o); fx(w, 'hex', h.x, h.y - 1); return; }
    if (k === 'ape') { h.wait.ape = T.apeWait; letGoApe(w, g); fx(w, 'ape', h.x + h.f * 0.3, h.y - 1.1, h.f); noise(w, h.x, h.y, 3, 'chatter'); return; } h.wait.bees = T.beesWait; hive(w, g); fx(w, 'hive', h.x + h.f * 0.4, h.y - 1.2); noise(w, h.x, h.y, 3, 'buzz');
  } else if (k === 'lunge') {
    const g = w.guards[mindAt(w, dx, dy)]; if (!g) { fx(w, 'empty', h.x, h.y - 1); return; } if (has(w, 'x.yoyo')) w.x.yoyo = { x: h.x, y: h.y, st: h.st, side: h.side }; const sly = has(w, 'lunge.chain') && ['calm', 'curious', 'search'].includes(g.st); h.wait.lunge = sly ? 0.4 : T.lungeWait; if (h.hunt > 0) h.ammo.lunge!++; h.hunt = sly ? T.huntTime : 0; h.tool = null; if (h.dread > 0 && has(w, 'x.reflex')) { h.wait.lunge = 0; h.tool = 'lunge'; pair(w, 'x.reflex', h.x, h.y - 0.9); } fx(w, 'lunge', h.x, h.y - 0.8); spring(w, g, true);
  } else if (k === 'toss') {
    const { s, ids } = tossMen(w, dx, dy), m = Math.hypot(dx, dy) || 1; if (h.focus < 1) return; h.focus--; if (h.st !== 'cling' && Math.abs(dx) > 0.1) h.f = Math.sign(dx); if (handy(w)) return pitch(w, s.pre ? { ...s.pre, guard: -1, hostage: -1, glass: [] } : s, dx / m, dy / m, s.pre ? -1 : ids[1] ?? -1); fx(w, 'toss', h.x, h.y - 1.2); pierce(w, s, dx / m, dy / m); noise(w, s.x2, s.y2, 4, 'click'); const thing = toHand(w), late = lead(w, s, 'toss', thing); let x = s.x, y = s.y; if (!ids.length) w.ev.push({ k: 'beam', what: 'toss', x, y, x2: s.x2, y2: s.y2, thing, late }); h.tool = null;
    for (const i of ids) { const g = w.guards[i], cold = ['calm', 'curious', 'search'].includes(g.st); w.ev.push({ k: 'beam', what: 'toss', x, y, x2: g.x, y2: g.y - 1.3, thing, late }); x = g.x; y = g.y - 1.3; if (repel(w, g)) continue; fx(w, 'punch', x, y, 1, g.id); if (g.ice > 0 || (cold && has(w, 'toss.hard'))) knockOut(w, g, true); else { const had = armed(g); if (had) disarm(w, g); stun(g, had ? 1.6 : 2.6); if (upright(g)) say(w, g, w.tick % 2 ? `Was that a ${thing}?` : `A ${thing}?!`); } }
  } else if (k === 'swap') {
    const to = swapAt(w, dx, dy); if (to.q >= 0) return changePlaces(w, to.q); const i = to.g, g = w.guards[i], y = h.st === 'cling' ? h.y - 0.01 : h.y; if (i < 0 || !free(w, h.x, y - 0.001, 1.2)) { fx(w, 'empty', h.x, h.y - 1); return; } h.wait.swap = T.swapWait; h.tool = null; const x = h.x, was = h.st, on = g.stair;
    fx(w, 'swapped', g.x, g.y - 1); fx(w, 'swapped', x, y - 1, 0, g.id); h.x = h.px = g.x; h.y = h.py = g.y; h.vx = h.vy = 0; h.h = 1.7; h.st = 'ground'; h.pipe = -1; h.leapt = false; h.peak = h.y; if (on >= 0) { const s = w.lv.stairs[on]; Object.assign(h, { st: 'stairs', stair: on, rungs: false, mx0: g.x, sdir: g.sdir || 1, t: clamp((s.y0 - g.y) / (s.y0 - s.y1), 0.02, 0.98), push: 0 }); g.stair = -1; } g.x = g.px = x; g.y = g.py = y; g.top = was === 'fly' || was === 'air' || was === 'cling' ? y : g.y; g.vx = g.vy = 0; if (has(w, 'swap.daze') && was !== 'bound') { const top = ceiling(w, g.x, g.y); g.y -= Math.min(1.35, top === null ? 1.35 : Math.max(0, g.y - top - 1.72)); g.top = g.y; g.flung = 0.7; } if (has(w, 'swap.daze') || was === 'bound') sleep(w, g); else stun(g, 2.4); if (was === 'bound' && down(g)) g.tied = true; // his turn in the chair
  } else if (k === 'coin') {
    const p = smokeSpot(w, dx, dy), s = shotLine(w, dx, dy), serve = has(w, 'x.serve') && s.guard >= 0 && w.guards[s.guard].st !== 'ko', g = (serve || has(w, 'coin.hard')) && s.guard >= 0 ? w.guards[s.guard] : null, X = g ? g.x : p.x, Y = g ? g.y - 1.5 : p.y; h.wait.coin = T.coinWait; if (h.st !== 'cling' && Math.abs(dx) > 0.1) h.f = Math.sign(dx); { const o = g && s.pre ? s : null; w.ev.push({ k: 'beam', what: 'toss', x: o ? o.x : h.x, y: o ? o.y : h.y - 1.2, x2: X, y2: Y, thing: 'coin', late: o ? lead(w, o, 'toss', 'coin') : 0 }); } fx(w, 'coin', X, Y);
    if (g) { fx(w, 'clonk', X, Y, 0, g.id); if (upright(g) && !g.risen && !shielded(w, g)) { if (g.ice > 0 || (serve && ['calm', 'curious', 'search'].includes(g.st))) knockOut(w, g, true); else more(g, 2.5); } } if (has(w, 'x.serve')) { pair(w, 'x.serve', h.x + h.f * 0.4, h.y - 1.4); fx(w, 'served', h.x + h.f * 0.4, h.y - 1.4, h.f); noise(w, h.x, h.y, 4, 'clang'); } let y = Y; while (y < Y + 12 && !under(w, X, y)) y += 0.1; w.money = under(w, X, y) && !w.lv.out?.road && !w.lv.out?.rail && y < (w.lv.out?.mech?.street ?? 1e9) - 0.5 ? { x: X, y } : null; noise(w, X, y - 0.1, has(w, 'coin.loud') ? T.coinLoud * 2 : T.coinLoud, 'coin');
  } else if (k === 'voice') {
    const x = h.x + dx, y = h.y - 0.9 + dy; if (h.hush > 0 && has(w, 'x.pin')) pair(w, 'x.pin', x, y); noise(w, x, y + 0.6, voiceReach(w), 'voice'); fx(w, 'voice', x, y, threw(w, x, y)); w.stats.voices++; h.wait.voice = T.voiceWait; h.tool = null;
  } else if (k === 'laser') {
    const it = aimed(w, k, dx, dy), s = laserLine(w, dx, dy), m = Math.hypot(dx, dy) || 1; work(w, k, it); h.wait.laser = T.laserWait; h.hid = 0; if (h.st !== 'cling' && Math.abs(dx) > 0.1) h.f = Math.sign(dx); fx(w, 'laser', h.x, h.y - h.h * 0.92); lead(w, s, 'laser'); w.ev.push({ k: 'beam', what: 'laser', x: s.x, y: s.y, x2: s.x2, y2: s.y2 }); if (s.pre) snip(w, s.pre.x, s.pre.y, s.pre.x2, s.pre.y2); snip(w, s.x, s.y, s.x2, s.y2); severs(w, s.x, s.y, s.x2, s.y2);
    for (const i of s.doors) { const L = w.lv.doors[i]; w.doors[i].open = true; w.doors[i].auto = 0; w.doors[i].dir = Math.sign(dx) || 1; fx(w, 'burst', L.x, L.y - 1.1, w.doors[i].dir); }
    for (const [i, x, y] of s.glass) breakPane(w, i, x, y, (dx / m) * 6, (dy / m) * 6);
    const melt = has(w, 'laser.melt'); if (melt) { for (const i of s.guards) { const g = w.guards[i]; if (ally(w, g) || g.risen || steamed(w, g)) continue; if (armed(g)) disarm(w, g); if (has(w, 'laser.flash') && fair(w, g)) stun(g, 4); } noise(w, h.x, h.y, 10, 'zap'); return; }
    for (const i of s.guards) { const g = w.guards[i]; if (steamed(w, g)) continue; if (g.stair >= 0) g.top = w.lv.stairs[g.stair].y0; g.tied = false; g.aimT = 0; g.vx = (dx / m) * 2; w.stats.burnt++; kill(w, g, 'burn'); } for (const i of s.hostages) { w.stats.oops++; killHostage(w, w.hostages[i]); }
    for (const g of w.guards) if (upright(g) && !g.desperate && (g.st === 'yield' || sees(w, g) > 0)) { g.desperate = true; if (g.st === 'yield') turn(w, g); } noise(w, h.x, h.y, 10, 'zap');
  } else if (k === 'ice') {
    const ids = coneMen(w, k, dx, dy), m = Math.hypot(dx, dy) || 1; h.wait.ice = T.iceWait; if (h.st !== 'cling' && Math.abs(dx) > 0.1) h.f = Math.sign(dx); fx(w, 'ice', h.x + (dx / m) * 0.4, h.y - h.h * 0.85, Math.atan2(dy, dx)); noise(w, h.x, h.y, 7, 'ice'); freeze(w, h.x, h.y - h.h * 0.6, dx / m, dy / m, cone(w, k).R); work(w, k, aimed(w, k, dx, dy));
    for (const i of ids) { const g = w.guards[i]; g.ice = has(w, 'ice.deep') ? 20 : T.iceTime; g.bees = 0; stun(g, g.ice); g.vx = 0; }
  } else if (k === 'blast') {
    const ids = coneMen(w, k, dx, dy), m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, x = h.x, y = h.y - h.h * 0.6; const C = cone(w, k), wide = has(w, 'blast.wide'), ring = has(w, 'blast.ring'); h.wait.blast = T.blastWait; h.hid = 0; if (h.st !== 'cling' && Math.abs(dx) > 0.1) h.f = Math.sign(dx); fx(w, 'blast', x + ux * 0.5, y + uy * 0.5, Math.atan2(dy, dx));
    w.lv.doors.forEach((L, i) => { if (!w.doors[i].open && wide && inCone(w, x, y, ux, uy, L.x, L.y - 1.1, C.R, C.half + 0.1)) { w.doors[i].open = true; w.doors[i].auto = 0; w.doors[i].dir = Math.sign(ux) || 1; fx(w, 'burst', L.x, L.y - 1.1, w.doors[i].dir); } });
    w.lv.panes.forEach((p, i) => { const X = (p.x0 + p.x1) / 2, Y = (p.y0 + p.y1) / 2; if (w.panes[i].st !== 2 && wide && inCone(w, x, y, ux, uy, X, Y, C.R, C.half + 0.1)) breakPane(w, i, X, Y, ux * 12, uy * 12); });
    plough(w, ux, uy, C.R); const banked = w.x.bank; if (banked) { w.x.bank = 0; pair(w, 'x.bank', x, y); fx(w, 'banked', x, y, banked); }
    for (const i of ids) { const g = w.guards[i], p = T.blastPush * (1 + banked * 0.2) * (1 - Math.hypot(g.x - x, g.y - 0.9 - y) / 18); if (g.st === 'dead') continue;
      if (g.ice > 0 && has(w, 'x.hail')) { w.stats.shattered++; const X = g.x, Y = g.y; kill(w, g, 'shatter'); for (const o of w.guards) if (o !== g && fair(w, o) && o.ice <= 0 && Math.hypot(o.x - X, o.y - Y) < 4.5 && clear(w, X, Y - 0.9, o.x, o.y - 0.9)) ram(w, o, (Math.sign(o.x - X) || 1) * 8, -4); continue; }
      if (ring) ram(w, g, (Math.sign(g.x - x) || 1) * p, -5); else ram(w, g, ux * p, uy * p * 0.6 - 4); }
    noise(w, x, y, has(w, 'blast.hush') ? 5 : 16, 'blast'); if (has(w, 'blast.jump') && (h.st === 'air' || h.st === 'fly' || uy > 0.6)) { const vx = h.vx - ux * 9, vy = Math.min(h.vy, 0) - uy * 13; if (h.st === 'ground') h.y -= 0.002; toAir(h); h.vx = vx; h.vy = vy; h.leapt = true; }
  } else if (k === 'tele' && h.grip >= 0) {
    const g = w.guards[h.grip]; h.grip = -1; h.wait.tele = T.spent; w.stats.thrown++; ram(w, g, dx, dy); fx(w, 'blast2', g.x, g.y - 0.9);
  } else if (k === 'tele') {
    const q = grabAt(w, dx, dy); if (!q) { fx(w, 'empty', h.x, h.y - 1); return; } h.wait.tele = T.teleWait; fx(w, 'tele', q.x, q.y, q.kind === 'gun' ? 1 : q.kind === 'man' ? 2 : 0, q.id);
    if (q.kind === 'man') { const g = w.guards[q.id]; if (repel(w, g)) return; if (armed(g)) disarm(w, g); offFlight(w, g); grab(g, 'lift'); g.job = 'none'; h.grip = g.id; h.wait.tele = 0.15; say(w, g, 'Put me down!'); }
    if (q.kind === 'gun') { const g = w.guards[q.id]; h.rounds += 2; disarm(w, g); h.wait.tele = T.snatchWait; if (has(w, 'tele.strip')) for (const o of w.guards) if (armed(o) && fair(w, o) && o.st !== 'yield' && Math.hypot(o.x - g.x, o.y - g.y) < 6) { fx(w, 'tele', o.x, o.y - 1.1, 1, o.id); disarm(w, o); h.wait.tele = T.spent; } }
    if (q.kind === 'switch') { w.lights[q.id] = !w.lights[q.id]; fx(w, 'switch', q.x, q.y); if (!w.lights[q.id]) lightsOut(w, q.id); }
    if (q.kind === 'door') { const d = w.doors[q.id], L = w.lv.doors[q.id]; if (!d.open) openDoor(w, q.id, Math.sign(L.x - h.x), 1.5); else if (![h, ...w.guards, ...w.hostages].some((b) => Math.abs(b.x - L.x) < 0.45 && Math.abs(b.y - L.y) < 1)) { d.open = false; fx(w, 'door', L.x, L.y - 1); } }
    if (q.kind === 'thing') return heft(w, q.id); if (q.kind === 'load') { if (q.id) drop(w, q.id - 1); else dropLoad(w); } if (q.kind === 'item' || q.kind === 'rope') work(w, k, extras(w, k).filter((o) => o.id === q.id && (o.kind === 'rope') === (q.kind === 'rope')));
    if (q.kind === 'pane') { w.panes[q.id].st = 1; fx(w, 'slide', q.x, q.y); noise(w, q.x, q.y, 1, 'slide'); }
  } else if (k === 'force' && h.st === 'pin') {
    const g = w.guards[h.g]; h.g = -1; h.st = 'ground'; h.t = 0; h.h = 1.1; h.vx = 0; if (g.st === 'pinned') knockOut(w, g, false); if (Math.abs(dx) > 0.3) h.f = Math.sign(dx);
    if (dy < 0) g.y -= 0.05; g.vx = dx; g.vy = dy; g.flung = 2; g.was.tossed++; w.stats.thrown++; using(w, 'force'); fx(w, 'leap', g.x, g.y); fx(w, 'swing', h.x, h.y - 1);
  }
}
/** Where a thrown man ends up. */
export function throwForecast(w: World, vel: [number, number]): Forecast {
  const c = cloneWorld(w), id = c.hero.st === 'pin' ? c.hero.g : c.hero.grip, g = c.guards[id], up = c.guards.map(upright), out: Forecast = { fatal: c.hero.st === 'pin' && g.was.tossed > 0 && g.st !== 'dead', pts: [[g.x, g.y - 0.3]], end: 'land', guard: -1, noises: [], x: g.x, y: g.y, vel };
  step(c, { mx: 0, my: 0, cast: vel });
  for (let i = 0; i < 130; i++) { out.pts.push([g.x, g.y - 0.3]); const o = c.guards.find((q) => q.id !== id && up[q.id] && down(q)); if (o) { out.end = 'pin'; out.guard = o.id; out.x = o.x; out.y = o.y; return out; } if (g.flung <= 0) break; step(c, { mx: 0, my: 0 }); }
  if (g.st === 'dead') out.end = 'dead'; out.x = g.x; out.y = g.y; return out;
}
/** Is he looking down the barrel? He can't tell it's empty until you prove it. */
export function covered(w: World, g: Guard): boolean {
  const h = w.hero; return h.gun && (h.st === 'fly' || h.st === 'ground' || h.st === 'air' || h.st === 'cling' || h.st === 'stairs' || h.st === 'tie') && Math.hypot(h.x - g.x, h.y - g.y) < T.holdUpMax && (clear(w, h.x, h.y - h.h * 0.8, g.x, g.y - 1.3) || clear(w, h.x, h.y - h.h * 0.5, g.x, g.y - 0.8));
}
/** He's on his own, he can see you, and he has read the papers. */
function dreads(w: World, g: Guard): boolean {
  const h = w.hero; return h.st !== 'dead' && h.hid <= 0 && !h.box && Math.hypot(h.x - g.x, h.y - g.y) < 8 && clear(w, g.x, g.y - 1.5, h.x, h.y - h.h * 0.6) && !w.guards.some((o) => o !== g && !o.cop && !o.tail && upright(o) && o.st !== 'yield' && Math.abs(o.y - g.y) < 1 && Math.abs(o.x - g.x) < 7 && clear(w, g.x, g.y - 1.4, o.x, o.y - 1.4));
}
/** No Kill Rule: everyone he works with is asleep, and he's heard you'll do the same for him. Sunday's villain has more to lose. */
const lastUp = (w: World, g: Guard) => w.titles.includes('nokill') && w.lv.goal?.k !== 'lord' && !law(w) && !g.cop && !g.fake && !g.risen && !g.desperate && g.mind <= 0 && w.guards.some((o) => o.put > 0) && crooks(w).every((o) => o === g || down(o) || o.risen || o.st === 'yield');
/** A bat is no use at this range, and he knows it. */
function giveUp(w: World, g: Guard): boolean {
  if (g.stair < 0 && !shielded(w, g) && lastUp(w, g)) {
    if (g.st !== 'fight' && g.st !== 'threat') w.stats.spotted++; if (armed(g)) { disarm(w, g); w.stats.disarmed--; } Object.assign(g, { st: 'yield', t: 0, quietT: 0, aimT: 0, vx: 0, job: 'none', aware: 0, wary: 1 }); say(w, g, ['Just me, then?', 'Do they do breakfast?', 'Fine. Is there a telly?', 'Can I ring my mum?'][g.id % 4]); fx(w, 'yield', g.x, g.y - 1.6, 0, g.id); return true;
  }
  const scared = w.rep < 0 && dreads(w, g); if (shielded(w, g) || w.city.includes('grim') || g.kind !== 'thug' || g.desperate || g.stair >= 0) return false;
  if (!scared && (w.rep > 0 || g.knows || !covered(w, g) || Math.hypot(w.hero.x - g.x, w.hero.y - g.y) < T.holdUp)) return false;
  if (g.st !== 'fight') w.stats.spotted++; g.st = 'yield'; g.t = 0; g.quietT = 0; g.aimT = 0; g.vx = 0; g.job = 'none'; g.aware = 0; g.wary = 1; say(w, g, scared ? 'Oh God. It\u2019s you.' : 'Whoa! OK! OK!'); fx(w, 'yield', g.x, g.y - 1.6, 0, g.id); return true;
}

/** The leap a push of (dx,dy) with this much power turns into, for where the hero is now. */
export function leapVel(w: World, dx: number, dy: number, power: number): [number, number] {
  const h = w.hero, m = Math.hypot(dx, dy) || 1;
  const s = (T.leapMin + (T.leapMax - T.leapMin) * clamp(power, 0, 1)) * (h.tool === 'force' && (has(w, 'force.break') || has(w, 'force.slam')) ? T.forceLeap : 1) * (h.wounds ? T.woundLeap : 1);
  let vx = (dx / m) * s, vy = (dy / m) * s;
  if (h.st === 'cling') { if (vx * h.side > -2.5) vx = -h.side * 2.5; }
  else if (h.st === 'hang') vy = Math.max(vy, 1);
  else if (gliding(h)) return [vx, vy]; // wherever you point, down off a ledge included
  else if (h.st !== 'climb' && h.st !== 'stairs' && h.st !== 'fly' && h.st !== 'zip' && !(h.tool === 'force' && has(w, 'force.through') && dy / m > 0.6) && vy > -1.5) vy = -1.5;
  return [vx, vy];
}

export function hurt(w: World, dir: number, n = 1, volts = false) {
  const h = w.hero; if (h.inv > 0 || h.phase > 0 || h.st === 'dead' || w.over) return; // once you're away, you're away
  if (h.field > 0) { fx(w, 'blocked', h.x - dir * 0.9, h.y - 1, dir); return; }
  if (w.lv.training && !w.lab) { h.inv = 0.9; fx(w, 'blocked', h.x, h.y - 1, dir); return; }
  if (h.giant > 0 && has(w, 'grow.tough')) { fx(w, 'blocked', h.x, h.y - 1, dir); return; }
  if (h.pan > 0 && dir * h.f < 0) { h.pan = 0; h.inv = 0.7; fx(w, 'clonk', h.x + h.f * 0.4, h.y - 1.1); noise(w, h.x, h.y, 8, 'clang'); return; }
  if (dolled(w)) return; if (h.skin > 0) { h.skin--; h.inv = 0.9; fx(w, 'blocked', h.x, h.y - 1, dir); noise(w, h.x, h.y, 12, 'clang'); touchy(w); return; } if (w.lab) return bump(w, dir);
  h.guise = 0; unbox(w); untuck(w); if (h.soul) home(w, false); if (h.sham > 0) { h.sham = 0; h.h = 1.7; } h.wounds += w.woes.includes('thin') ? Math.max(n, 2) : n; if (h.st === 'untie' || h.st === 'work' || h.st === 'tie' || h.st === 'mend') h.st = 'ground'; h.inv = 0.9; fx(w, volts ? 'zapped' : 'blood', h.x, h.y - 1, dir);
  if (h.wounds >= 2 && h.kit.includes('regrow') && has(w, 'regrow.last') && h.ammo.regrow) { h.ammo.regrow--; regrow(w); h.inv = 1.6; return; }
  if (h.wounds >= 2) {
    if (h.st === 'choke' || h.st === 'pin') letGo(w);
    h.st = 'dead'; h.t = 0; h.vx = dir * 3; h.vy = -3; h.h = 0.6; w.over = 1; fx(w, 'death', h.x, h.y, dir);
  } else { fx(w, 'wound', h.x, h.y, dir); lose(w, 'untouched'); if (has(w, 'p.rage')) regain(w); }
}
/** The bottom step, both of you. */
function bottom(w: World) {
  const h = w.hero, s = w.lv.stairs[h.stair], g = w.guards[h.g]; h.tumble = 0; h.stair = -1; h.x = s.x0; h.y = h.peak = s.y0; h.vx = h.vy = 0; if (g) { g.x = h.x; g.y = h.y; if (s.ladder) fallen(w, g); else g.top = h.y; }
  fx(w, 'thump', h.x, h.y); noise(w, h.x, h.y, 8, 'thud');
}
export function letGo(w: World) {
  const h = w.hero, g = w.guards[h.g]; if (h.tumble > 0) bottom(w); h.g = -1; if (['pin', 'choke', 'strike', 'tie', 'untie', 'work'].includes(h.st)) { h.st = 'ground'; h.t = 0; } // whatever his hands were doing, they've stopped
  if (g && (g.st === 'pinned' || g.st === 'held')) { const again = g.braced > 0; g.low = again ? T.upAgain : 0.55; stun(g, again ? T.upAgain : 1.1); g.was.keen = again; g.vx = 0; g.braced = T.braced; }
}
/** He's not falling for that twice: come at his face and he catches you and puts you back where you came from. Come from behind, or drop on him, and he can't. The third time, he doesn't even wait to be up. */
export const ready4 = (w: World, g: Guard) => { const h = w.hero; return g.braced > 0 && g.flat <= 0 && (g.st === 'stun' ? g.was.keen && stuckFor(g) <= 0 && g.float <= 0 : (g.st === 'fight' || g.st === 'threat') && (h.x - g.x) * g.f > -0.1) && g.stair < 0 && !h.maul && !h.hung && h.tool !== 'force' && h.hid <= 0 && h.vy < Math.abs(h.vx); };
function heave(w: World, g: Guard) {
  const h = w.hero, d = Math.sign(h.x - g.x) || -g.f; if (g.st === 'stun') { turn(w, g); g.low = 0; } h.st = 'air'; h.g = -1; h.h = 1.1; h.t = 0; h.coyote = 0; h.leapt = false; h.vx = d * T.heaveX; h.vy = T.heaveY; h.peak = h.y; h.mighty = h.up = 0; g.f = d; g.vx = 0; if (g.kind === 'thug' || g.kind === 'look') g.aimT = 0; g.cd = Math.max(g.cd, 0.2); // his hands are full for a moment, but he hasn't forgotten where he was pointing it
  fx(w, 'heave', g.x, g.y - 1, d, g.id); noise(w, g.x, g.y, 6, 'scuffle', g.id); say(w, g, ['You\u2019ve done that one.', 'Off you go.', 'I was ready for that.'][(g.id + w.tick) % 3]);
}
/** Put down by his own friends. */
export const floored = (w: World, g: Guard) => knockOut(w, g, false, false);
/** Put down by your friend. It's your name in the paper. */
export function clout(w: World, g: Guard, quiet: boolean, lethal: boolean) {
  if (!quiet && !lethal && g.st === 'fight' && g.kind !== 'look') { stun(g, 1.6); return; } if (lethal) { kill(w, g, 'kill', false); if (isDying(w, 'guard', g.id)) w.dying!.mine = true; } else knockOut(w, g, quiet, false);
  if (down(g)) { g.put = 2; w.stats.felled++; lose(w, 'pacifist'); if (g.st === 'dead') blood(w); }
}
/** An officer's baton. Only ever knocks people out, and it's the police who did it. */
export function baton(w: World, g: Guard) {
  if (g.st === 'fight' && g.kind !== 'look') { stun(g, 1.6); return; } knockOut(w, g, false, false); if (g.st === 'ko') { g.tied = g.found = true; fx(w, 'cuffed', g.x, g.y - 0.6, 0, g.id); checkWin(w); }
}
/** A henchman's shot. It goes past you and yours, and it's your name in the paper. */
export function gunshot(w: World, x: number, y: number, ax: number, ay: number, g: Guard, hit: boolean) {
  const a = hit ? 0 : 0.09 * (g.id % 2 ? 1 : -1), c = Math.cos(a), s = Math.sin(a), X = ax * c - ay * s, Y = ax * s + ay * c, L = hit ? Math.hypot(g.x - x, g.y - 1.1 - y) : 30, t = hit ? 1 : reach(w, x, y, X * L, Y * L);
  w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && segBox(x, y, X * L, Y * L, p) < t) breakPane(w, i, (p.x0 + p.x1) / 2, y, X * 6, 0); }); w.ev.push({ k: 'shot', x: x + X * 0.55, y: y + Y * 0.55, x2: x + X * L * t, y2: y + Y * L * t, g: -2, hit }); noise(w, x, y, 60, 'shot');
  if (!hit) return; g.vx = Math.sign(X) * 2.5; if (g.cop && vest(w, g, Math.sign(X))) return; if (g.cop) { kill(w, g, 'shotdead', false); w.stats.copLost--; if (isDying(w, 'guard', g.id)) { w.dying!.mine = true; w.stats.copDown++; return; } w.stats.copKill++; anger(w, 2); return; } kill(w, g, 'shotdead', false); if (isDying(w, 'guard', g.id)) w.dying!.mine = true; if (down(g)) { w.stats.felled++; lose(w, 'pacifist'); if (g.st === 'dead') blood(w); }
}
/** Lethal Protector: he's got somebody in here with him. */
export const merciless = (w: World, g: { x: number; y: number; cop?: boolean }) => joined(w.titles, 'protector') && !g.cop && w.hostages.some((q) => (q.st === 'held' || q.st === 'free') && roomAt(w.lv, q.x, q.y - 0.8) >= 0 && roomAt(w.lv, q.x, q.y - 0.8) === roomAt(w.lv, g.x, g.y - 0.8));
/** Nobody drops through a staircase: he slides to the bottom of it. Off a ladder, he falls. */
export function offStairs(w: World, g: Guard) { if (g.stair < 0) return; const s = w.lv.stairs[g.stair]; g.top = s.ladder ? g.y : s.y0; g.vy = 0; if (w.hero.g !== g.id) g.slip = g.stair; g.stair = -1; }
/** Down a ladder without touching the rungs. */
/** Hands on the rails, all the way down. */
function slides(w: World, q: { x: number; y: number }, s: Stair) { const up = s.y0 - q.y; if (w.tick % 6 === 0 && up > 0.3 && up < (s.y0 - s.y1) * RUNGS) fx(w, 'rungs', q.x, q.y - 1.2); }
function plummet(w: World, g: Guard, s: Stair) { g.vy = Math.min(g.vy + T.gravity * DT, 26); const t = Math.max(0, (s.y0 - g.y - g.vy * DT) / (s.y0 - s.y1)); [g.x, g.y] = along(s, t); g.moving = false; if (t <= 0) { g.vy = 0; g.stair = g.slip = -1; fallen(w, g); } }
export function knockOut(w: World, g: Guard, quiet: boolean, mine = true) {
  if (g.risen) return lie(w, g); if (mine && g.tail) { if (!quiet) ambush(w, g); reveal(w); return knockOut(w, g, quiet, false); } if (mine && merciless(w, g)) return kill(w, g, 'kill');
  if (repel(w, g)) return; const sly = mine && joined(w.titles, 'boogey') && !(['held', 'pinned'].includes(g.st) ? g.knew : knows(g)) && !watched(w, g), d = dodge(w, g), by = comic(w, g) ? 2 : 1; if (d) { if (d !== true) knockOut(w, d, quiet, mine); return; }
  if (g.ice > 0 && !has(w, 'ice.hold')) { w.stats.shattered++; return kill(w, g, 'shatter', mine); } g.ice = 0;
  if (g.was.onto && !quiet && mine) w.stats.brawl++;
  if (g.helm && g.was.onto && !quiet && g.mind <= 0) { // it takes the first hard knock for him, but only if he saw it coming, and only if he's himself
    g.helm = false; if (w.hero.g === g.id && w.hero.st === 'pin') { w.hero.g = -1; w.hero.st = 'ground'; w.hero.t = 0; } reveal(w); g.mind = 0; stun(g, 1.8); fx(w, 'clonk', g.x, g.y - 1.7, 0, g.id); return;
  }
  if (!quiet && mine) ambush(w, g); offStairs(w, g);
  if (law(w)) w.stats.copDown++; if (g.cop) { w.stats.copDown++; lose(w, 'badge'); if (!quiet || w.guards.some((o) => o !== g && o.cop && upright(o) && sees(w, o))) anger(w, 1); }
  if (mine) reveal(w); g.mind = g.gas = 0; g.wild = g.meek = false; still(g); g.st = 'ko'; g.t = 0; g.found = false; g.stair = -1; g.aimT = 0; g.aware = 0; fx(w, quiet ? 'sleep' : 'ko', g.x, g.y - 0.5, 0, g.id); if (w.show) fell(w, g, false); g.nap = 0; if (mine) { g.put = 2; g.by = by; w.stats.felled++; w.lead = 1; lose(w, 'pacifist'); if (sly) w.snuff = [...w.snuff, { x: g.x, y: g.y, r: 0 }]; } g.nap = nap(w, g); checkWin(w);
}
/** Boogeyman: one after another, away from where he was standing. */
function snuffing(w: World) {
  if (!w.snuff.length) return; w.snuff = w.snuff.map((q) => ({ ...q, r: q.r + 15 * DT })).filter((q) => q.r < 70); w.lv.rooms.forEach((r, i) => { if (!w.lights[i] || !w.snuff.some((q) => q.y > r.y0 && q.y < r.y1 + 0.6 && q.r > Math.max(0, r.x0 - q.x, q.x - r.x1) + 1)) return; w.lights[i] = false; fx(w, 'snuff', (r.x0 + r.x1) / 2, r.y0 + 0.5, i); lightsOut(w, i, true); });
}
/** Whatever was going on with him has stopped. */
const still = (g: Guard) => { g.float = g.bees = g.ape = g.row = g.boo = 0; };
/** In a police station they're all police. */
export const law = (w: World) => w.lv.jail === 'cells';
/** Striking gives you away, unless you've got good at it. */
export const reveal = (w: World) => { unbox(w); if (!has(w, 'x.boo')) w.hero.hid = 0; if (w.hero.guise > 0) { w.hero.guise = 0; fx(w, 'unhide', w.hero.x, w.hero.y - 1); } };
/** A title goes the moment you break it, not when the paper comes out. */
export function lose(w: World, t: TitleId) { if (w.titles.includes(t)) { w.titles = w.titles.filter((q) => q !== t); w.broke = [...w.broke, t]; fx(w, 'broke', w.hero.x, w.hero.y - 1, w.broke.length - 1); } }
/** Nobody who says he doesn't kill people gets to do that. */
const blood = (w: World) => { lose(w, 'nokill'); lose(w, 'therapy'); };
export function kill(w: World, g: Guard, why: string, mine = true) {
  if (g.risen) return lie(w, g); if (mine && g.tail && g.st !== 'dead') { reveal(w); lose(w, 'pacifist'); blood(w); return kill(w, g, why, false); }
  if (g.st === 'dead' || repel(w, g)) return; const d = dodge(w, g); if (d) { if (d !== true) kill(w, d, why, mine); return; }
  if (isDying(w, 'guard', g.id)) { if (['crush', 'drown', 'mauled'].includes(why) || w.dying!.t > T.dying - 0.6) return; w.dying = null; } else if (!g.fake && why !== 'road' && why !== 'plummet' && spare(w, 'guard', g.id, mine)) return lay(w, g, mine);
  if (law(w) && mine) { if (g.st === 'ko') w.stats.copDown = Math.max(0, w.stats.copDown - 1); w.stats.copKill++; } if (g.cop) { if (mine) { if (g.st === 'ko') w.stats.copDown = Math.max(0, w.stats.copDown - 1); w.stats.copKill++; anger(w, 2); } else if (g.st !== 'ko') w.stats.copLost++; lose(w, 'badge'); } else if (mine) witness(w, w.hero.x, w.hero.y, false); if (!g.cop && !g.tail && why !== 'crush' && why !== 'plummet' && why !== 'drown' && why !== 'road' && why !== 'bled' && why !== 'mauled' && (g.st === 'ko' || g.st === 'yield')) w.stats.executed++; if (mine) { g.by = comic(w, g) ? 2 : 1; w.stats.felled++; w.lead = 2; lose(w, 'pacifist'); reveal(w); blood(w); if (w.titles.includes('nomercy')) for (const o of w.guards) if (o !== g && fair(w, o) && o.st !== 'yield' && o.st !== 'stun' && Math.hypot(o.x - g.x, o.y - g.y) < 11 && clear(w, o.x, o.y - 1.5, g.x, g.y - 0.9)) { stun(o, 1.8); fx(w, 'curious', o.x, o.y, 0, o.id); } } g.ice = g.mind = 0; g.wild = g.meek = false; still(g); g.st = 'dead'; g.t = 0; g.found = false; offStairs(w, g); g.aware = 0; fx(w, why, g.x, g.y - 0.4, 0, g.id); if (w.show) fell(w, g, true); checkWin(w);
}
/** Everyone is down. Hostages still tied up are safe now, so they don't hold things up. The round goes on until the player says so. */
/** Back to being dead. */
function lie(w: World, g: Guard) { g.risen = false; g.mind = 0; g.st = 'dead'; g.t = 0; g.aimT = 0; g.stair = -1; fx(w, 'thump', g.x, g.y); checkWin(w); }
export function checkWin(w: World) { if (!w.lab && !w.over && !w.cleared && crooks(w).every((g) => down(g) || g.risen)) { w.cleared = w.tick; fx(w, 'clear', w.hero.x, w.hero.y); } }

/** How long you can stay up, the way you've grown it. */
/** Seconds in the air, to begin with. */
export const FLY = 2.2;
const flyTime = (w: World) => (has(w, 'fly.owl') ? 6 : has(w, 'fly.far') ? T.flyTime : FLY);
/** Gliding on to someone who has no idea. */
function swoop(w: World) {
  const h = w.hero; for (const g of w.guards) if (fair(w, g) && !luggage(w, g) && !['fight', 'threat', 'stun'].includes(g.st) && Math.abs(g.x - h.x) < HW * 2 + 0.2 && h.y > g.y - 2.1 && h.y - h.h < g.y && clear(w, h.x, h.y - 0.5, g.x, g.y - 0.9)) knockOut(w, g, true);
}
export function toAir(h: Hero, keepPeak = false) { h.st = 'air'; h.sprung = false; h.mighty = h.up = 0; h.t = 0; h.h = 1.1; if (!keepPeak) h.peak = h.y; }
function land(w: World, drop: number) {
  const h = w.hero, soft = h.glide > 0 && has(w, 'glide.far'), heavy = h.giant > 0 && h.leapt && has(w, 'x.load'); h.glide = 0; h.hung = h.maul = false; h.st = 'ground'; h.t = 0; h.leapt = h.leapt && Math.abs(h.vx) > 0.5;
  h.h = free(w, h.x, h.y - 0.001, 1.7) ? 1.7 : 1.1;
  if (h.tool === 'force' && has(w, 'force.slam') && drop > 2.6) { // the landing
    const quake = has(w, 'force.quake');
    fx(w, 'slam', h.x, h.y); noise(w, h.x, h.y, 10, 'thud'); for (const g of w.guards) if (fair(w, g) && Math.abs(g.y - h.y) < 0.5 && Math.abs(g.x - h.x) < (quake ? 5 : 3) && clear(w, h.x, h.y - 0.5, g.x, g.y - 0.5)) if (quake) { const s = Math.sign(g.x - h.x) * 4; knockOut(w, g, false); g.vx = s; } else { stun(g, 1.6); g.vx = Math.sign(g.x - h.x) * 4; }
  }
  const r = soft || has(w, 'p.legs') || (h.hid > 0 && has(w, 'hide.hush')) ? 0 : landNoise(drop); fx(w, 'land', h.x, h.y, drop); noise(w, h.x, h.y, r, 'thud'); if (w.x.core > 0) fallout(w); else if (heavy && sinkIn(w, 1.1)) pair(w, 'x.load', h.x, h.y - 0.2);
}
export const landNoise = (drop: number) => (drop < H + 0.6 ? 0 : drop < 2 * H + 0.6 ? 5 : 10);

function tryMantle(w: World, dir: number, reachUp: number): boolean {
  const h = w.hero, x = h.x + dir * 0.75;
  for (let up = 0; up <= reachUp; up += 0.1) {
    const y = h.y - up;
    if (free(w, x, y - 0.001, 1.65)) {
      // settle on to the ledge below
      let fy = y; for (let k = 0; k < 5 && !grounded(w, x, fy); k++) fy += 0.1;
      if (!grounded(w, x, fy)) return false;
      const t = touching(w, x, fy + 0.03, 0.03); if (t) fy = t.box.y0;
      if (!free(w, x, fy - 0.001, 1.65) || fy > h.y + 0.3) return false; for (let q = 0; q <= 0.75; q += 0.05) if (!free(w, h.x + dir * q, fy - 0.001, 1.1)) return false; // nothing in the way: no climbing through a shut window
      h.mx0 = h.x; h.my0 = h.y; h.mx1 = x; h.my1 = fy; h.st = 'mantle'; h.t = 0; h.f = dir; h.vx = h.vy = 0; return true;
    }
  }
  return false;
}
/** A pipe on the wall you're holding: use it. */
function shin(w: World, side: number) { const h = w.hero, p = w.lv.pipes.findIndex((q) => q.side === side && Math.abs(q.x - h.x) < 0.6 && h.y > q.y0 + 0.3 && h.y <= q.y1 - 0.05); if (p < 0) return false; h.st = 'climb'; h.pipe = p; h.vx = h.vy = 0; h.t = 0; h.f = side; h.peak = h.y; h.leapt = false; return true; }
export function latch(w: World, side: number) { const h = w.hero; h.still = 0; h.hung = h.maul = false; if (shin(w, side)) { fx(w, 'cling', h.x + side * 0.3, h.y - 0.8); return; } h.st = 'cling'; h.side = side; h.vx = h.vy = 0; h.t = 0; h.f = side; h.peak = h.y; h.still = 0; h.hung = h.maul = false; h.h = 1.4; if (!free(w, h.x, h.y, 1.4)) h.h = 1.1; fx(w, 'cling', h.x + side * 0.3, h.y - 0.8); }
/** Upside down, by the hands and feet. */
export function stick(h: Hero) { h.st = 'hang'; h.t = 0; h.coyote = 0.4; h.h = 1.1; h.vx = h.vy = 0; h.leapt = false; h.pipe = -1; h.peak = h.y; h.hung = h.maul = false; }
const wallBeside = (w: World, h: Hero, dir: number) => {
  // enough wall to hold on to: check at chest and knee
  const a = touching(w, h.x + dir * 0.14, h.y - 0.75, 0.3), b = touching(w, h.x + dir * 0.14, h.y - 0.1, 0.3);
  return !!(a || b);
};
const stairAt = (w: World, x: number, y: number, up: boolean) =>
  w.lv.stairs.reduce((b, s, i) => { const d = (q: Stair) => Math.abs((up ? q.x0 : q.x1) - x); return Math.abs((up ? s.y0 : s.y1) - y) < 0.3 && d(s) < 0.95 && (b < 0 || d(s) < d(w.lv.stairs[b])) ? i : b; }, -1);
const pipeAt = (w: World, x: number, y: number) => w.lv.pipes.findIndex((p) => Math.abs(p.x - x) < 0.55 && y > p.y0 + 0.3 && y <= p.y1 + 0.1);
export const stairsNear = (w: World) => ({ up: w.hero.st === 'ground' && stairAt(w, w.hero.x, w.hero.y, true) >= 0, down: w.hero.st === 'ground' && stairAt(w, w.hero.x, w.hero.y, false) >= 0 });

/** Is there anything left to do? Nobody left standing is as good as done, except to a bomb, or something that doesn't need anybody at the wheel. */
export const settled = (w: World) => w.done > 0 || (w.cleared > 0 && w.lv.goal?.k !== 'bomb' && w.lv.goal?.k !== 'stop' && !escaped(w));
/** Everyone's down and nobody's coming, so there's no getaway to make. */
export const quiet = (w: World) => !!w.cleared && settled(w) && !w.over && !w.dying && !(w.cops && (w.cops.here || w.cops.in || w.cops.eta > 0)) && !hunted(w);
/** On your last chance you stay, unless there's nobody left to stay for. */
const stuck = (w: World) => !w.lv.jail && w.titles.includes('last') && !settled(w) && !escaped(w) && !(w.hostages.length > 0 && (w.lv.goal?.k === 'free' || w.lv.goal?.k === 'keep') && w.dying?.k !== 'hostage' && w.hostages.every((q) => q.st === 'dead'));
/** You don't get to walk away from a clock you've started. */
const ticking = (w: World) => w.fuse > 0 && !w.done && w.lv.goal?.k === 'bomb';
const mayLeave = (w: World) => !w.lv.sealed && !stuck(w) && !ticking(w) && !(w.titles.includes('home') && !w.cleared && w.hostages.some((q) => q.st === 'held'));
function pounceCheck(w: World): boolean {
  const h = w.hero; if (Math.hypot(h.vx, h.vy) < T.pounceSpeed && !h.hung) return false;
  for (const g of w.guards) {
    const apart = Math.abs(g.x - h.x) > HW * 2 + 0.12 || h.y < g.y - 1.85 || h.y - h.h > g.y; if (g.id === w.k.off) { if (apart || (h.vy > 0 && h.y < g.y - 0.5)) w.k.off = -1; /* or straight up and back down on him */ else continue; }
    if (apart || !upright(g) || g.risen || g.gone > 0 || ally(w, g) || (g.spat > 0 && has(w, 'x.trip'))) continue;
    if (!clear(w, h.x, h.y - 0.5, g.x, g.y - 0.9)) continue; if (repel(w, g)) return true; if (nudged(w, g) || (g.float > 0 && g.puck > 0)) continue; if (h.tiny > 0 && h.vy > 1 && h.y < g.y - 0.7 && has(w, 'x.paper')) { fx(w, 'pounce', g.x, g.y - 1.4, 11, g.id); fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 6, 'thud'); pair(w, 'x.paper', h.x, h.y - 0.3); knockOut(w, g, true); h.vy = -5.5; h.vx *= 0.5; h.peak = h.y; h.leapt = true; return true; } if (ready4(w, g)) { if ((g.x - h.x) * h.vx < 0) continue; /* you're on your way out */ heave(w, g); return true; }
    if (g.ice > 0) { knockOut(w, g, false); noise(w, g.x, g.y, 8, 'scuffle'); continue; }
    const on = g.stair, s = w.lv.stairs[on], part = s ? (s.y0 - g.y) / (s.y0 - s.y1) : 0; g.knew = knows(g); ambush(w, g); if (on >= 0) { g.top = s.ladder ? g.y : s.y0; g.stair = -1; } // off the stairs isn't off a ledge, but off a ladder is
    h.glide = 0; h.st = 'pin'; h.t = 0; h.g = g.id; h.hits = 0; h.h = 0.8; h.vx *= 0.85; h.vy *= 0.6; h.leapt = false; h.peak = Math.min(h.peak, h.y);
    if (free(w, g.x, h.y, 0.8)) h.x = g.x;
    grab(g, 'pinned'); h.f = Math.sign(h.vx) || h.f;
    fx(w, 'pounce', g.x, g.y - 0.9, Math.hypot(h.vx, h.vy), g.id); noise(w, g.x, g.y, 4, 'scuffle'); const spr = h.maul === 'spring', over = !spr && (h.maul || (h.hung && has(w, 'crawl.drop'))); h.maul = h.hung = false; if (spr) { w.k.carry = { id: g.id, d: T.carryFar, f: Math.sign(h.vx) || h.f, t: 0 }; if (on >= 0) w.k.carry.d = 0; } if (over) { knockOut(w, g, true); if (down(g) && h.g === g.id) { h.st = 'ground'; h.t = 0; h.g = -1; h.vx = 0; } }
    if (on >= 0 && h.st === 'pin' && part > 0.12) { h.tumble = Math.min(1, part); h.stair = on; h.vx = h.vy = 0; } // and down you both go
    return true;
  }
  return false;
}

/** You've got it, or it's off. */
export function takeItem(w: World, i: number) { const q = w.loot[i]; if (w.items[i]) return; w.items[i] = true; fx(w, 'item', q.x, q.y - 0.6); if (w.lv.goal?.k === 'stop') { if (w.air) vent(w, i); else fx(w, 'panel', q.x, q.y - 1.1, w.items.filter((o) => !o).length); } cut(w, i); }
/** Whoever's still tied up nearest to him, if he can see them. */
const neighbour = (w: World, q: Hostage) => w.hostages.filter((o) => o !== q && o.st === 'held' && !w.hostages.some((p) => p !== q && p.st === 'free' && p.help === o.id) && Math.abs(o.y - q.y) < 0.6 && Math.abs(o.x - q.x) < 12 && clear(w, q.x, q.y - 0.8, o.x, o.y - 0.8)).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0]?.id ?? -1;
/** The ropes are off. */
export function unbind(w: World, q: Hostage, mine = true) {
  const h = w.hero; if (q.st !== 'held') return; w.stats.untied++; if (mine) witness(w, h.x, h.y, true); if (w.titles.includes('home')) q.help = neighbour(w, q);
  if (w.rep < 0 || w.titles.includes('butcher')) { fx(w, 'scream', q.x, q.y - 1.2, 0, q.id); noise(w, q.x, q.y, 8, 'shout'); } q.st = 'free'; q.wait = 0.5; q.t = 0; fx(w, 'freed', q.x, q.y - 1.4, 0, q.id); checkWin(w);
}
/** Off he goes. */
function exeunt(w: World) {
  const h = w.hero, flies = h.st === 'fly' || h.st === 'swim', v = Math.max(8.4, Math.abs(h.vx)); if (Math.abs(h.x - (w.lv.building.x0 + w.lv.building.x1) / 2) > 90) return;
  h.f = w.gone; h.roll = h.rush = 0; h.vx = toward(h.vx, w.gone * v, 30 * DT); h.x += h.vx * DT; if (flies) { h.vy = toward(h.vy, h.st === 'fly' ? -1.5 : 0, 9 * DT); h.y += h.vy * DT; return; }
  if (under(w, h.x, h.y) && h.vy >= 0) { h.st = 'ground'; h.vy = 0; h.h = 1.7; h.leapt = false; } else { h.st = 'air'; h.vy = Math.min(h.vy + T.gravity * DT, 26); const y = h.y; h.y += h.vy * DT; for (const s of w.lv.solids) if (h.vy > 0 && h.x > s.x0 && h.x < s.x1 && y <= s.y0 + 0.02 && h.y >= s.y0) { h.y = s.y0; h.vy = 0; } }
  h.peak = h.y;
}
function stepHero(w: World, c: Cmd) {
  if (w.place?.left) return adrift(w); if (w.place?.sw) return swept(w); const h = w.hero; h.t += DT; if (h.inv > 0) h.inv -= DT; if (h.coyote > 0) h.coyote -= DT;
  if (w.gone && h.st !== 'dead') return exeunt(w);
  const mx = Math.abs(c.mx) < 0.15 ? 0 : c.mx, dir = Math.sign(mx);

  if (h.mount >= 0 && h.st !== 'ground' && h.st !== 'air') dismount(w); if (h.seat >= 0 && h.st !== 'ground' && h.st !== 'air') getUp(w);
  if (c.leap && bumping(w)) { /* hold on */ } else if (c.leap && h.seat >= 0 && h.jet > 0) squirt(w, c.leap); else if (c.leap && canLeap(h)) {
    w.stats.leaps++; if (h.mount >= 0) { dismount(w); h.y -= 0.3; } if (h.seat >= 0) getUp(w, -Math.sign(c.leap[0]) * 3);
    w.k.off = h.st === 'pin' ? h.g : -1; if (h.st === 'pin') letGo(w);
    const stood = h.st === 'ground' || h.st === 'pin', up = h.st === 'hang'; h.roll = h.rush = 0; h.vx = c.leap[0]; h.vy = c.leap[1];
    toAir(h); h.leapt = true; h.coyote = 0; h.pipe = -1; h.mighty = h.tool === 'force' && has(w, 'force.break') ? 3 : 0; if (h.mighty) using(w, 'force'); if (Math.abs(h.vx) > 0.3) h.f = Math.sign(h.vx);
    h.hung = up; if (stood) h.y -= 0.002; h.glide = 0;
    if (gliding(h)) { const m = Math.hypot(h.vx, h.vy) || 1; h.vy = (h.vy / m) * T.glideSpeed * (h.vy < 0 ? 0.35 : 1); h.vx = (h.vx / m) * T.glideSpeed; h.glide = lasts(w, 'glide'); h.dive = stood && h.vy > 0 ? h.vy : 0; h.maul = true; h.peak = h.y; h.wait.glide = h.glide + T.glideWait; h.tool = null; using(w, 'glide'); fx(w, 'glide', h.x, h.y - 0.8); } else fx(w, 'leap', h.x, h.y, Math.hypot(h.vx, h.vy)); if (h.tow === 1 && w.x.ride) { h.vx += w.x.ride.ux * 3; h.vy += w.x.ride.uy * 3; } h.tow = 0;
    if (h.tiny > 0 && has(w, 'x.bee') && w.x.bee <= 0 && w.lv && h.st === 'air') { h.st = 'fly'; w.x.bee = P.bee; h.leapt = false; h.vx *= 0.7; h.vy *= 0.7; fx(w, 'buzz', h.x, h.y - 0.3); pair(w, 'x.bee', h.x, h.y - 0.3); } else w.x.bee = 0;
  }
  if (c.use) use(w, c.use[0], c.use[1]);

  switch (h.st) {
    case 'ground': {
      const a = Math.abs(mx), sp = a <= 0.6 ? T.walk * (a / 0.6) : T.walk + (T.run * (w.titles.includes('swift') ? 1.15 : 1) - T.walk) * ((a - 0.6) / 0.4);
      if (h.haste > 0 && has(w, 'speed.ram')) ramCheck(w, 7); if (h.mount >= 0) { astride(w, dir); break; } if (h.seat >= 0) { coast(w, c, dir); break; }
      if (h.rush > 0) {
        h.rush -= DT; h.vx = h.f * T.bullSpeed; h.leapt = false; const m = move(w, h, h.h, true); if (w.tick % 14 === 0) { fx(w, 'run', h.x, h.y); noise(w, h.x, h.y, 7, 'steps'); }
        for (const g of w.guards) if (upright(g) && !g.risen && g.gone <= 0 && !ally(w, g) && Math.abs(g.y - h.y) < 0.8 && (g.x - h.x) * h.f > -0.3 && Math.abs(g.x - h.x) < 1 && clear(w, h.x, h.y - 0.9, g.x, g.y - 0.9)) { fx(w, 'pounce', g.x, g.y - 0.9, 9, g.id); if (shielded(w, g)) { knockOut(w, g, false); h.rush = 0; } else ram(w, g, h.f * 13, -5); }
        if (m.wall && m.hit) { const q = m.hit; if (q.kind === 'd') { w.doors[q.id].open = true; w.doors[q.id].dir = h.f; w.doors[q.id].auto = 0; const L = w.lv.doors[q.id]; fx(w, 'burst', L.x, L.y - 1.1, h.f); noise(w, L.x, L.y, 10, 'door'); } else if (q.kind === 'p') breakPane(w, q.id, h.x, h.y - 0.6, h.f * 7, 0); else if (has(w, 'bull.wall') && (q.box as Solid).k === 'wall' && !(c.my < -0.3 && has(w, 'x.ramp') && wallBeside(w, h, h.f))) { const V = [h.vy, h.mighty, h.up]; h.vx = h.f * 9; knockThrough(w, h, q.box as Solid, false); [h.vy, h.mighty, h.up] = V; } else if ((q.box as Solid).k === 'gate') { bend(w, q.box as Solid); h.vx = h.f * 9; } else if (has(w, 'x.ramp') && wallBeside(w, h, h.f)) { h.rush = 0; h.y -= 0.02; latch(w, h.f); if ((h.st as HeroState) !== 'climb') { w.x.ramp = 1.1; pair(w, 'x.ramp', h.x, h.y - 0.9); } break; } else { h.rush = 0; fx(w, 'thump', h.x, h.y); } }
        if (h.rush <= 0) h.vx = h.f * 3; if (!grounded(w, h.x, h.y)) { h.rush = 0; toAir(h); h.leapt = false; } break;
      }
      if (h.roll > 0) { if (has(w, 'roll.far') && Math.round(h.roll * 60) % 6 === 0) w.smoke = [...w.smoke, { x: h.x, y: h.y - 0.55, r: 0.95, t: 1, dust: true }]; h.roll -= DT; h.h = 1.1; h.vx = h.f * T.rollSpeed; h.leapt = false; const m = move(w, h, 1.1, true); if (m.wall && m.hit?.kind === 'd') openDoor(w, m.hit.id, h.f, 4); nick(w); if (has(w, 'roll.trip')) for (const g of w.guards) if (fair(w, g) && g.st !== 'stun' && Math.abs(g.x - h.x) < 0.7 && Math.abs(g.y - h.y) < 1) { fx(w, 'punch', g.x, g.y - 0.6, 1, g.id); stun(g, 3); } if (h.roll <= 0) h.vx = h.f * 3; if (!grounded(w, h.x, h.y)) { h.roll = 0; toAir(h); h.leapt = false; } break; }
      const want = dir * (h.box && has(w, 'x.derby') ? (has(w, 'box.run') ? Math.min(sp * 1.9, 9) : Math.min(sp * 1.4, 7)) : h.box && !has(w, 'box.run') ? Math.min(sp, T.boxWalk) : sp) * (h.haste > 0 ? T.speedRun : 1) * (h.wounds ? 0.88 : 1);
      if (dir) { h.f = dir; h.vx = toward(h.vx, want, T.accel * DT); h.leapt = false; } else h.vx = toward(h.vx, 0, (h.leapt ? T.slide : T.accel) * DT);
      if (h.tiny > 0) h.h = 0.5; else if (h.box) h.h = 1; else if (h.soul) h.h = 0.9; else if (h.h < 1.7 && free(w, h.x, h.y - 0.001, 1.7)) h.h = 1.7;
      if (Math.abs(c.my) > 0.55 && Math.abs(c.my) > a * 0.8) {
        const s = stairAt(w, h.x, h.y, c.my < 0);
        if (s >= 0) { h.st = 'stairs'; h.stair = s; h.rungs = false; h.sdir = c.my < 0 ? 1 : -1; h.t = c.my < 0 ? 0 : 1; h.vx = 0; h.mx0 = h.x; h.push = 1; break; }
        const p = c.my < 0 ? pipeAt(w, h.x, h.y) : w.lv.pipes.findIndex((q) => Math.abs(q.x - h.x) < 0.7 && Math.abs(q.y0 - h.y) < 0.2);
        if (p >= 0) { h.st = 'climb'; h.pipe = p; h.vx = h.vy = 0; if (c.my > 0) { h.y += 0.4; h.x = w.lv.pipes[p].x - w.lv.pipes[p].side * 0.02; } h.peak = h.y; break; }
      }
      if (h.crawl > 0 && c.my < -0.55 && h.t > 0.2) { toAir(h); h.y -= 0.02; h.vy = -10.5; h.leapt = false; break; } // hop up to the ceiling
      if (h.phase > 0 && c.my > 0.7 && has(w, 'phase.floor')) { const t = touching(w, h.x, h.y + 0.03, 0.03); if (t?.kind === 's' && (t.box as Solid).k === 'slab' && free(w, h.x, t.box.y1 + 1.12, 1.1)) { h.y = t.box.y1 + 1.12; toAir(h); h.peak = h.y; h.leapt = false; fx(w, 'phase', h.x, h.y - 0.5); break; } }
      const ox = h.x; h.vy = 0;
      if (h.leapt && !dir && h.vx && !grounded(w, h.x + h.vx * DT + Math.sign(h.vx) * -HW * 0.6, h.y)) h.vx = 0; // a slide stops at an edge
      if (h.vx && craft(w.lv) && lip(w, h.x + h.vx * DT + Math.sign(h.vx) * HW * 0.6, h.y)) { h.vx = 0; if (w.tick % 40 === 0) fx(w, 'brink', h.x, h.y); }
      if (h.giant > 0) for (const g of w.guards) if (upright(g) && !g.risen && g.gone <= 0 && !ally(w, g) && dir && Math.abs(g.y - h.y) < 0.6 && (g.x - h.x) * dir > -0.2 && Math.abs(g.x - h.x) < 1.15 && clear(w, h.x, h.y - 0.9, g.x, g.y - 0.9)) { fx(w, 'pounce', g.x, g.y - 0.9, 9, g.id); noise(w, g.x, g.y, 6, 'scuffle'); if (shielded(w, g)) knockOut(w, g, false); else ram(w, g, dir * 11, -5); }
      const m = move(w, h, h.h, false);
      if (h.giant > 0 && m.wall && dir === m.wall && m.hit) { const q = m.hit; if (q.kind === 'd') { w.doors[q.id].open = true; w.doors[q.id].dir = dir; w.doors[q.id].auto = 0; const L = w.lv.doors[q.id]; fx(w, 'burst', L.x, L.y - 1.1, dir); noise(w, L.x, L.y, 10, 'door'); } else if (q.kind === 'p') breakPane(w, q.id, h.x, h.y - 0.6, dir * 7, 0); else if ((q.box as Solid).k === 'wall') { const V = [h.vy, h.mighty, h.up]; h.vx = dir * 9; knockThrough(w, h, q.box as Solid, false); h.vx = dir * 3; [h.vy, h.mighty, h.up] = V; } else if ((q.box as Solid).k === 'gate') bend(w, q.box as Solid); }
      else if (m.wall && dir === m.wall && m.hit?.kind === 'd') { h.push += DT; if (h.push > 0.12) openDoor(w, m.hit.id, dir, 4); } else h.push = 0;
      if (h.crawl > 0 && m.wall && dir === m.wall && m.hit?.kind !== 'd' && wallBeside(w, h, dir)) { h.y -= 0.02; latch(w, dir); break; }
      if (h.leapt && pounceCheck(w)) break;
      const d = Math.abs(h.x - ox); h.step += d;
      if (h.step > (Math.abs(h.vx) > T.walk * 1.3 ? 1.35 : 0.8)) { h.step = 0; const run = Math.abs(h.vx) > T.walk * 1.3; fx(w, h.giant > 0 ? 'stomp' : run ? 'run' : 'step', h.x, h.y); if (h.giant > 0) { noise(w, h.x, h.y, 9, 'thud'); if (has(w, 'grow.quake')) for (const g of w.guards) if (fair(w, g) && Math.abs(g.y - h.y) < 0.6 && Math.abs(g.x - h.x) < 5) stun(g, 1.6); } else if (run && h.tiny <= 0 && !(h.hid > 0 && has(w, 'hide.hush'))) noise(w, h.x, h.y, w.titles.includes('swift') ? 6.5 : 4, 'steps'); }
      if (!grounded(w, h.x, h.y)) { toAir(h); h.coyote = T.coyote; h.leapt = false; }
      break;
    }
    case 'air': {
      if (h.seat >= 0) { coast(w, c, dir); break; }
      if (h.leapt === false && dir) h.vx = toward(h.vx, dir * 3, 14 * DT); else if (h.sprung && dir) h.vx = toward(h.vx, dir * 6.5, 17 * DT);
      if (h.glide > 0) { h.glide -= DT; if (h.vy < 0) h.vy = Math.min(0, h.vy + 2.2 * DT); h.peak = h.y; /* level or down is dead straight; up curves over */ strafe(w); if (has(w, 'glide.through')) for (const g of w.guards) if (fair(w, g) && Math.abs(g.x - h.x) < HW * 2 + 0.2 && h.y > g.y - 1.95 && h.y - h.h < g.y) { fx(w, 'pounce', g.x, g.y - 0.9, 9, g.id); noise(w, g.x, g.y, 4, 'scuffle'); ram(w, g, h.vx * 0.7, -4); } } else if (w.k.drift > 0) h.peak = h.y; else h.vy = Math.min(h.vy + T.gravity * DT, 26);
      const vx = h.vx, vy0 = h.vy, m = move(w, h, h.h, true);
      if (h.y < h.peak) h.peak = h.y;
      if (pounceCheck(w)) break;
      if (h.dive) { if (m.floor && h.glide > 0 && h.t < 0.45) { h.vy = h.dive; if (!m.wall) break; } h.dive = 0; } // along the ledge and off the end of it
      if (m.floor && vy0 > 4 && bouncy(w, h.x, h.y)) { h.y -= 0.01; h.vy = w.air ? -Math.min(9, vy0 * 0.62) : -Math.min(17, vy0 * 0.96 + 1.5); h.peak = h.y; h.glide = 0; fx(w, 'boing', h.x, h.y, vy0); break; } // straight back up
      if (m.floor) { land(w, h.y - h.peak); break; }
      if (m.ceil && h.crawl > 0) { stick(h); fx(w, 'cling', h.x, h.y - 1.1); break; }
      if (h.up && h.vy >= 0) { // up through a ceiling: step off on to the floor beside the hole
        const q = w.holes[h.up - 1]; if (h.y > q.y0 + 1.3) h.up = 0;
        else if (h.y > q.y0 - 0.4) for (const s of [h.f, -h.f]) { const x = s > 0 ? q.x1 + 0.4 : q.x0 - 0.4; if (!free(w, x, q.y0 - 0.001, 1.65) || !grounded(w, x, q.y0)) continue; h.mx0 = h.x; h.my0 = h.y; h.mx1 = x; h.my1 = q.y0; h.st = 'mantle'; h.t = 0; h.f = s; h.vx = h.vy = 0; h.up = 0; break; }
        if ((h.st as HeroState) === 'mantle') break;
      }
      if (c.my < -0.4) { const p = pipeAt(w, h.x, h.y); if (p >= 0 && h.t > 0.15) { h.st = 'climb'; h.pipe = p; h.vx = h.vy = 0; h.t = 0; break; } }
      if (m.wall) {
        const wasFast = Math.abs(vx) > 2;
        if (tryMantle(w, m.wall, 0.9)) break;
        if (wallBeside(w, h, m.wall) && (wasFast || dir === m.wall)) latch(w, m.wall);
      }
      break;
    }
    case 'fly': {
      const m0 = Math.hypot(c.mx, c.my), k = m0 > 1 ? 1 / m0 : 1, fs = has(w, 'fly.ram') || (h.tool === 'force' && has(w, 'x.super')) ? T.flySpeed : w.x.bee > 0 ? 6.4 : 4.6, wx = c.mx * k * fs, wy = (Math.abs(c.my) < 0.15 ? 0 : c.my) * k * fs; h.h = w.x.bee > 0 ? 0.5 : 1.4; h.peak = h.y; w.stats.flown += DT;
      h.vx = toward(h.vx, wx, 26 * DT); h.vy = toward(h.vy, wy, 26 * DT); if (dir) h.f = dir;
      h.mighty = h.tool === 'force' && has(w, 'x.super') ? 9 : 0; if (has(w, 'fly.ram') || h.mighty) ramCheck(w, T.ramSpeed); if (has(w, 'fly.swoop')) swoop(w); const m = move(w, h, h.h, Math.hypot(h.vx, h.vy) > T.glassSpeed); if (m.wall && dir === m.wall && m.hit?.kind === 'd') { h.push += DT; if (h.push > 0.12) openDoor(w, m.hit.id, dir, 4); } else h.push = 0;
      if (h.y < w.lv.bounds.y0 + 3 && h.vy < 0) { h.y = Math.max(h.y, Math.min(h.py, w.lv.bounds.y0 + 3)); h.vy = 0; }
      if (w.x.bee <= 0) h.fuel -= DT / flyTime(w); if (m.floor && c.my > 0.3) { w.x.bee = 0; land(w, 0); h.leapt = false; break; }
      if (h.fuel <= 0 && w.x.bee <= 0) { h.fuel = 0; toAir(h); h.leapt = false; fx(w, 'flyend', h.x, h.y - 0.8); } break;
    }
    case 'cling': {
      h.peak = h.y; if (shin(w, h.side)) break;
      if (w.x.ramp > 0) { h.vx = 0; h.vy = -9.5; const m = move(w, h, h.h, false); h.vy = 0; if (w.tick % 5 === 0) fx(w, 'run', h.x + h.side * 0.2, h.y); if (tryMantle(w, h.side, 0.9)) { w.x.ramp = 0; break; } if (m.ceil || w.x.ramp < 0.05 || !wallBeside(w, h, h.side)) { w.x.ramp = 0; const s = h.side; toAir(h); h.vx = -s * 6; h.vy = m.ceil ? 0 : -3; h.leapt = true; h.f = -s; fx(w, 'leap', h.x, h.y, 6); } break; }
      const at = (dir === h.side && Math.abs(mx) > 0.4) || c.my < -0.4;
      if (at && h.t > 0.12 && tryMantle(w, h.side, 1.75)) break;
      if (dir === -h.side && Math.abs(mx) > 0.7 && h.t > 0.2) { toAir(h); h.vx = -h.side * 1.5; h.leapt = false; break; }
      if (w.lv.out?.road && at && h.t > 0.1) { h.vx = 0; h.vy = -T.climb; move(w, h, h.h, false); h.vy = 0; } // there's something to hold on to all the way up a lorry
      if (h.crawl > 0 && h.t > 0.1 && c.my < 0.4 && (c.my < -0.3 || (dir === h.side && Math.abs(mx) > 0.4))) { // and up
        h.vx = 0; h.vy = -T.crawlSpeed * (has(w, 'crawl.long') ? 1.4 : 1); const m = move(w, h, h.h, false); h.vy = 0; if (m.ceil) { h.y -= h.h - 1.1; stick(h); break; }
      }
      const v = c.my > 0.4 ? T.wallSlide : 0; // you hold on until you choose to slide
      if (v) {
        h.vx = 0; h.vy = v; let m = move(w, h, h.h, false); const out = h.x - h.side * 0.13;
        if (m.floor && free(w, out, h.y + 0.05, h.h)) { h.x = out; h.vy = v; m = move(w, h, h.h, false); } // over a window sill and carry on down
        h.vy = 0; if (m.floor) { land(w, 0); break; } }
      if (!wallBeside(w, h, h.side)) { if (!tryMantle(w, h.side, 1.4)) { toAir(h); h.leapt = false; } }
      break;
    }
    case 'hang': {
      h.h = 1.1; h.peak = h.y; h.vy = 0; if (dir) h.f = dir; h.vx = toward(h.vx, dir * T.crawlSpeed * (has(w, 'crawl.long') ? 1.4 : 1), 40 * DT); const m = move(w, h, 1.1, false);
      if (dir && m.wall === dir) { // under a lintel, through the door if there is one, and back up the other side
        if (m.hit?.kind === 'd') { h.push += DT; if (h.push > 0.1) openDoor(w, m.hit.id, dir, 4); } else for (let d = 0.1; d <= 1.1; d += 0.1) if (free(w, h.x, h.y + d, 1.1) && (free(w, h.x + dir * 0.1, h.y + d, 1.1) || w.lv.doors.some((q, i) => !w.doors[i].open && Math.abs(q.x - h.x) < 0.7 && Math.abs(q.y - h.y) < 3))) { h.y += d; break; }
      } else { h.push = 0; if (!touching(w, h.x, h.y - 1.08, 0.08) && !touching(w, h.x + h.f * 0.4, h.y - 1.05, 0.1)) for (let d = 0.05; d <= 1.15; d += 0.05) if (!free(w, h.x, h.y - d, 1.1)) { h.y -= d - 0.05; break; } }
      if (h.crawl <= 0 || (c.my > 0.5 && h.t > 0.25) || (h.coyote = touching(w, h.x, h.y - 1.08, 0.08) ? 0.4 : h.coyote - DT) <= 0) { toAir(h); h.vx = 0; h.leapt = false; h.hung = true; } break;
    }
    case 'climb': {
      const p = w.lv.pipes[h.pipe], lid = h.phase > 0 ? -1 : w.lv.panes.findIndex((q, i) => q.flat && w.panes[i].st === 0 && p.x > q.x0 - 0.3 && p.x < q.x1 + 0.3 && q.y1 < h.y && q.y1 > h.y - 1.9), over = h.phase > 0 ? undefined : w.k.light.find((q) => p.x > q.x0 - 0.3 && p.x < q.x1 + 0.3 && q.y1 < h.y && q.y1 > h.y - 1.9), stop = lid >= 0 ? w.lv.panes[lid].y1 + 1.62 : over ? over.y1 + 1.62 : -1e9; h.x = toward(h.x, p.x - p.side * 0.02, 4 * DT); h.y += Math.abs(c.my) > 0.2 ? Math.sign(c.my) * T.climb * DT : 0; h.f = p.side; if (h.y < stop) h.y = Math.min(stop, h.y + 2 * T.climb * DT); h.peak = h.y; // a skylight's shut till somebody opens it
      const deck = c.my > 0 && w.k.light.find((q) => !q.up && p.x > q.x0 - 0.2 && p.x < q.x1 + 0.2 && h.y >= q.y0 && h.y < q.y0 + 0.2); if (deck) { h.y = deck.y0; land(w, 0); break; }
      if (lid < 0 && !over && h.y <= p.y0 + 0.9 && c.my < 0) { h.mx0 = h.x; h.my0 = h.y; h.mx1 = p.x + p.side * 0.8; h.my1 = p.y0; h.st = 'mantle'; h.t = 0; h.f = p.side; break; }
      if (h.y >= p.y1) { h.y = p.y1; land(w, 0); }
      break;
    }
    case 'stairs': {
      const s = w.lv.stairs[h.stair]; if (Math.abs(c.my) > 0.4) h.sdir = c.my < 0 ? 1 : -1;
      const k = clamp(h.push - DT / 0.12, 0, 1); h.push = k; // ease from where we stood on to the first step
      h.t = h.t - DT + (h.sdir * DT) / lap(s, T.stairTime, h.sdir); if (s.ladder && h.sdir < 0) slides(w, h, s);
      const t = clamp(h.t, 0, 1), [sx, sy] = along(s, t); h.x = sx + (h.mx0 - sx) * k; h.y = sy; h.f = Math.sign(s.x1 - s.x0) * (s.ladder ? 1 : h.sdir); h.vx = s.ladder ? 0 : h.f * 2.5; h.rungs = !!s.ladder && free(w, h.x, h.y, 1.1);
      if (h.t >= 1 || h.t <= 0) { h.st = 'ground'; h.vx = 0; h.y = h.t >= 1 ? s.y1 : s.y0; h.stair = -1; h.push = 0; h.leapt = false; h.t = 0; }
      h.peak = h.y; break;
    }
    case 'mantle': {
      const t = clamp(h.t / 0.24, 0, 1), up = Math.min(1, t * 1.7), ac = Math.max(0, (t - 0.4) / 0.6);
      h.x = h.mx0 + (h.mx1 - h.mx0) * ac; h.y = h.my0 + (h.my1 - h.my0) * up;
      if (t >= 1) { h.x = h.mx1; h.y = h.my1; h.st = 'ground'; h.t = 0; h.leapt = false; h.h = 1.65; h.vx = 0; } break;
    }
    case 'pin': {
      const g = w.guards[h.g]; if (w.k.carry && barge(w)) break;
      if (h.tumble > 0) {
        const s = w.lv.stairs[h.stair], was = h.tumble; h.tumble -= s.ladder ? ((h.vy = Math.min(h.vy + T.gravity * DT, 26)) * DT) / (s.y0 - s.y1) : DT / T.tumble; h.t = 0; if (h.tumble <= 0) { bottom(w); break; }
        [h.x, h.y] = along(s, h.tumble); g.x = h.x; g.y = h.peak = h.y; if (s.ladder) break; g.top = g.y; g.vx = g.vy = 0; if (Math.floor(was * 4) !== Math.floor(h.tumble * 4)) { fx(w, 'thump', h.x, h.y); noise(w, h.x, h.y, 6, 'thud'); } break;
      }
      const fell = !grounded(w, h.x, h.y); if (fell || h.vy < 0) h.vy = Math.min(h.vy + T.gravity * DT, 26);
      tip(w, h); const vx0 = h.vx, m = move(w, h, h.h, true); if (h.y < h.peak) h.peak = h.y;
      if (m.wall && Math.abs(vx0) > 6) { fx(w, 'thump', h.x + m.wall * 0.3, h.y - 0.6); }
      if (m.floor) {
        const drop = h.y - h.peak;
        if (drop > 0.5 && fell) { fx(w, 'thump', h.x, h.y); noise(w, h.x, h.y, Math.max(4, landNoise(drop)), 'thud'); if (drop > 2 * H - 0.8) { kill(w, g, 'crush'); } }
        h.peak = h.y; h.vx = toward(h.vx, 0, 26 * DT);
      }
      if (!fell && !m.floor) h.vx = toward(h.vx, 0, 26 * DT);
      g.x = h.x; g.y = h.y; g.vx = g.vy = 0; if (m.floor) fallen(w, g);
      if ((c.hit || c.use) && h.still <= 0) {
        h.still = T.punchGap; h.hits++; fx(w, 'punch', h.x + h.f * 0.3, h.y - 0.4, h.hits, g.id); noise(w, h.x, h.y, 2, 'punch');
        if (g.st === 'pinned') { knockOut(w, g, false); if (down(g)) earn(w, g, 'fist'); } else if (g.st === 'ko' && h.hits >= (h.kit.includes('force') ? 3 : 4)) kill(w, g, 'kill');
      }
      h.still -= DT;
      const calm = Math.abs(h.vx) < 1 && !fell;
      if (calm && dir && Math.abs(mx) > 0.3 && h.t > 0.15) { letGo(w); h.st = 'ground'; h.t = 0; h.h = 1.1; break; }
      if (g.st === 'pinned' && h.t > (g.braced > 0 && calm ? T.wriggle : T.struggle)) { letGo(w); soon(g, 0.5); toAir(h); w.k.off = g.id; h.vx = -h.f * 3; h.vy = -3; h.leapt = true; fx(w, 'thump', h.x, h.y); }
      break;
    }
    case 'strike': {
      const g = w.guards[h.g]; h.vx = toward(h.vx, 0, 40 * DT); move(w, h, h.h, false);
      if (h.push > 0 && h.t >= 0.1) {
        h.push = 0; if (upright(g) && Math.abs(g.x - h.x) < 1.8 && (Math.abs(g.y - h.y) < 1 || g.float > 0)) {
          if (h.tool === 'force') { using(w, 'force'); if (!punt(w, g, h.f)) { fx(w, 'pounce', g.x, g.y - 1.2, 14, g.id); noise(w, g.x, g.y, 7, 'scuffle', g.id); ram(w, g, h.f * T.punch, -4); } h.st = 'ground'; h.t = 0; h.g = -1; break; }
          if ((g.frog > 0 || g.float > 0 || g.stoop > 0) && !merciless(w, g)) { boot(w, g); break; }
          g.hp = g.ice > 0 || merciless(w, g) ? 0 : g.hp - 1; fx(w, 'punch', g.x - h.f * 0.2, g.y - 1.45, 1, g.id); noise(w, g.x, g.y, 6, 'scuffle', g.id);
          if (g.hp <= 0) { knockOut(w, g, false); if (down(g)) earn(w, g, 'fist'); g.vx = h.f * 3; if (g.st === 'ko' && joined(w.titles, 'ball')) launch(g, h.f * 13, -3.6); } else { stun(g, 0.75); g.vx = h.f * 2.2; g.f = -h.f; }
        }
      }
      if (h.t > 0.26) { h.st = 'ground'; h.t = 0; h.g = -1; } break;
    }
    case 'choke': {
      const g = w.guards[h.g]; h.vx = 0;
      if (g.st !== 'held') { h.st = 'ground'; h.g = -1; break; }
      if (h.t >= T.chokeTime) { knockOut(w, g, true); if (down(g)) earn(w, g, 'behind'); noise(w, h.x, h.y, 1, 'thud'); h.st = 'ground'; h.t = 0; h.g = -1; } break;
    }
    case 'tie': {
      const g = w.guards[h.g]; h.vx = 0; if ((g.st !== 'yield' && g.ice <= 0 && !restless(w, g)) || (dir && h.t > 0.25)) { h.st = 'ground'; h.g = -1; break; }
      if (h.t >= (has(w, 'p.knots') ? 0.12 : T.tie)) { if (upright(g)) { const d = dodge(w, g); if (d) { if (d !== true) knockOut(w, d, true); h.st = 'ground'; h.t = 0; h.g = -1; break; } } g.ice = 0; g.helm = false; g.st = 'ko'; g.put ||= 1; g.nap = 0; g.tied = true; g.t = 0; g.found = false; g.aware = 0; h.st = 'ground'; h.t = 0; h.g = -1; fx(w, 'tied', g.x, g.y - 1, 0, g.id); if (!g.cop) witness(w, h.x, h.y, true); checkWin(w); } break;
    }
    case 'untie': {
      const q = w.hostages[h.g]; h.vx = 0; if (q.st !== 'held' || (dir && h.t > 0.25)) { h.st = 'ground'; h.g = -1; break; }
      if (h.t >= (has(w, 'p.knots') ? 0.12 : w.rep > 0 ? T.untie / 2 : T.untie) * (w.titles.includes('butcher') ? 2.5 : 1)) { h.st = 'ground'; h.t = 0; h.g = -1; unbind(w, q); } break;
    }
    case 'mend': { h.vx = 0; const q = patient(w); if (!q) { h.st = afloat(w) ? 'swim' : 'ground'; break; } if (h.t >= T.mend) { h.st = afloat(w) ? 'swim' : 'ground'; h.t = 0; mended(w); } break; }
    case 'work': {
      h.vx = 0; if (h.g === JAM) { const q = tailpipe(w); if (!q || (dir && h.t > 0.25)) { h.st = 'ground'; h.g = -1; } else if (h.t >= T.jam) { h.st = 'ground'; h.t = 0; h.g = -1; jam(w); } break; }
      if (w.items[h.g] || !w.loot[h.g] || (dir && h.t > 0.25)) { h.st = 'ground'; h.g = -1; break; }
      if (h.t >= (w.lv.goal?.k === 'bomb' || w.lv.goal?.k === 'stop' || (w.lv.goal?.v === 'lord' && h.g < (w.lv.goal.proof ?? 99)) ? T.defuse : 0.35)) { const i = h.g; h.st = 'ground'; h.t = 0; h.g = -1; takeItem(w, i); } break;
    }
    case 'zip': {
      if (h.tow) { towed(w); break; }
      const dx = h.mx1 - h.x, dy = h.my1 - (h.y - 0.55), d = Math.hypot(dx, dy) || 1, sp = T.hookSpeed * (has(w, 'hook.far') ? 1.35 : 1); if (d < 0.6 || h.t > 1.6) { toAir(h); h.vx = (dx / d) * 5; h.vy = Math.min(0, (dy / d) * 5); break; }
      h.vx = (dx / d) * sp; h.vy = (dy / d) * sp; h.h = 1.1; h.peak = h.y; const m = move(w, h, 1.1, true);
      if (pounceCheck(w)) { if (has(w, 'hook.kick') && w.guards[h.g]?.st === 'pinned') { knockOut(w, w.guards[h.g], false); if (h.wait.hook !== undefined) h.wait.hook = T.spent; } if (w.x.yoyo && (h.st as HeroState) === 'ground' && h.g < 0) { h.st = 'zip'; h.tow = 4; h.t = 0; h.h = 1.1; fx(w, 'yoyo', h.x, h.y - 0.9); w.ev.push({ k: 'beam', what: 'line', x: h.x, y: h.y - 0.9, x2: w.x.yoyo.x, y2: w.x.yoyo.y - 0.9 }); pair(w, 'x.yoyo', h.x, h.y - 0.9); } break; }
      if (m.wall) { if (!tryMantle(w, m.wall, 1.3)) { if (wallBeside(w, h, m.wall)) latch(w, m.wall); else toAir(h); } } else if (m.floor) land(w, 0); else if (m.ceil) { toAir(h); h.vx = (dx / d) * 4; } break;
    }
    case 'swim': {
      const sea = w.lv.out!.sea!, top = sea + 0.8; h.h = h.tiny > 0 ? 0.5 : 1.1; h.peak = h.y; h.vx = toward(h.vx, mx * T.swim, 16 * DT); h.vy = toward(h.vy, Math.abs(c.my) < 0.2 ? 0 : c.my * T.swim, 18 * DT); if (dir) h.f = dir;
      const m = move(w, h, h.h, false); if (h.y < top) { h.y = top; h.vy = Math.max(0, h.vy); } h.step += Math.hypot(h.vx, h.vy) * DT; if (h.step > 2.2 && h.y < top + 0.1) { h.step = 0; fx(w, 'ripple', h.x, sea); }
      if (h.y < sea + 1.3 && (m.wall || c.my < -0.4) && tryMantle(w, m.wall || h.f, 2.1)) { fx(w, 'drip', h.x, sea); break; }
      if (c.my < -0.4) { const p = pipeAt(w, h.x, h.y); if (p >= 0 && h.t > 0.15) { h.st = 'climb'; h.pipe = p; h.vx = h.vy = 0; h.t = 0; break; } }
      if (!wet(w, h.x, h.y - 0.55)) toAir(h); break;
    }
    case 'dead': {
      h.vy = Math.min(h.vy + T.gravity * DT, 26); const m = move(w, h, 0.5, false); if (m.floor) h.vx = toward(h.vx, 0, 12 * DT); break;
    }
  }
  plunge(w); h.x = clamp(h.x, w.lv.bounds.x0 + 0.5, w.lv.bounds.x1 - 0.5); const B = w.lv.building, side = Math.sign(h.x - (B.x0 + B.x1) / 2), rim = h.x <= w.lv.bounds.x0 + 0.5 || h.x >= w.lv.bounds.x1 - 0.5, ride = moving(w.lv), end = rim || (!ride && h.st === 'ground' && Math.abs(h.vx) < 0.2 && w.lv.exits.some((e) => Math.abs(e.y - h.y) < 0.6 && (h.x - e.x) * side > 0.2 && Math.abs(h.x - e.x) < 4)), off = end && !(ride && side === heading(w.lv)) ? side : 0; // reach the edge of the map and you've gone. Where something stops you short of it, push
  if (h.edge > 0.12 && w.tick % 60 === 0 && !w.over && !w.lv.sealed && (!mayLeave(w) || needed(w))) fx(w, 'stay', h.x, h.y, ticking(w) ? 2 : needed(w) ? 3 : stuck(w) ? 1 : 0);
  h.edge = off && h.st !== 'dead' && (dir === off || (!grounded(w, h.x, h.y) && h.vx * off > 0.5)) ? h.edge + DT : 0; if (((rim && !ride) || h.edge > 0.12) && h.st !== 'dead' && !w.over && mayLeave(w) && !needed(w)) { if (ride) leapOff(w, false); else { w.over = settled(w) || w.lv.jail ? 2 : 3; w.gone = side; fx(w, 'leave', h.x, h.y); } }
}

export function openDoor(w: World, i: number, dir: number, loud: number) {
  const d = w.doors[i], L = w.lv.doors[i]; if (d.open) return; d.open = true; d.dir = dir || 1; d.auto = 0; keyed(w, i); w.hero.push = 0;
  fx(w, 'door', L.x, L.y - 1); noise(w, L.x, L.y, loud, 'door');
}
/** Hanging off the outside of something, with a man's ankles in reach. */
function ankles(w: World): Guard | undefined {
  const h = w.hero; if (!['cling', 'climb', 'hang'].includes(h.st) || h.tiny > 0) return;
  return w.guards.filter((g) => upright(g) && !g.risen && g.gone <= 0 && g.stair < 0 && !ally(w, g) && h.y - g.y > -0.9 && h.y - g.y < 2.3 && Math.abs(g.x - h.x) < 1.7 && clear(w, h.x, g.y - 0.5, g.x, g.y - 0.5) && !w.lv.panes.some((p, i) => !p.flat && w.panes[i].st === 0 && g.y - 0.8 > p.y0 && g.y - 0.8 < p.y1 && (p.x0 - h.x) * (p.x0 - g.x) < 0) && clear(w, h.x, h.y - 0.6, h.x, g.y - 0.5)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
}
/** How far someone dropped at x, y would fall. */
function dropAt(w: World, x: number, y: number): number { for (let d = 0; d < 40; d += 0.2) { if (under(w, x, y + d)) return d; if (wet(w, x, y + d)) return 40; } return 40; }
function yank(w: World, g: Guard) {
  const h = w.hero; h.f = Math.sign(g.x - h.x) || h.f; g.x = g.px = h.x; g.top = g.y; fx(w, 'swing', h.x, g.y - 0.6); fx(w, 'leap', g.x, g.y); noise(w, h.x, g.y, 5, 'scuffle'); g.stair = -1; knockOut(w, g, true); if (!down(g)) return;
  g.y -= 0.02; g.vx = h.st === 'cling' ? -h.side * 1.6 : -h.f * 1.6; g.vy = 1; g.flung = 0.6; w.stats.pulled++; earn(w, g);
}
/** Doing something no colleague would be doing. */
export const odd = (h: Hero) => h.gun || h.leapt || h.giant > 0 || h.haste > 0 || ['untie', 'work', 'tie', 'mend', 'cling', 'climb', 'hang', 'fly', 'zip', 'pin', 'choke', 'strike'].includes(h.st);
/** What he'd shout at the sight of him, if there's anything the matter. */
const wrong = (g: Guard) => (g.frog > 0 || g.mind > 0 ? '' : g.ice > 0 ? 'He\u2019s frozen solid!' : g.web > 0 ? 'What IS that?' : g.float > 0 ? 'Why is he up there?' : g.bees > 0 ? 'Bees!' : g.ape > 0 ? 'Is that a monkey?' : g.st === 'held' || g.st === 'pinned' ? 'Get off him!' : g.st === 'yield' ? 'What are you doing?' : g.st === 'stun' ? 'What\u2019s wrong with him?' : '');
/** Can he make out something over there? */
const spies = (w: World, g: Guard, x: number, y: number, R = 8) => (x - g.x) * g.f > -0.3 && Math.abs(y - g.y) < 1.6 && Math.abs(x - g.x) < (lightAt(w, x, y) === 'dark' ? 1.3 : R) && clear(w, g.x, g.y - 1.5, x, y - 0.8);
/** Off to see what on earth that was. */
export function startle(w: World, g: Guard, x: number, y: number, what: string) { g.st = 'search'; g.job = 'none'; g.t = 0; g.delay = 0.5; g.urge = 0; g.wary = 1; g.tx = x; g.ty = y; say(w, g, what); noise(w, g.x, g.y, 7, 'shout', g.id); }
/** A frog's just a frog, unless you were looking at him when it happened. */
function croak(w: World, o: Guard) { for (const g of w.guards) if (g !== o && upright(g) && !g.cop && !g.tail && !g.risen && g.mind <= 0 && g.frog <= 0 && g.stair < 0 && (g.st === 'calm' || g.st === 'curious' || g.st === 'search') && spies(w, g, o.x, o.y)) startle(w, g, o.x, g.y, 'He\u2019s a FROG!'); }
/** Friends in trouble, and things and people that ought to be there and aren't. */
function alarmed(w: World, g: Guard) {
  const see = (x: number, y: number, R = 8) => spies(w, g, x, y, R), go = (x: number, y: number, what: string) => startle(w, g, x, y, what);
  for (const o of w.guards) { if (o === g || o.cop || o.tail || o.fake || o.was.eyed || o.gone > 0 || o.stair >= 0 || (w.show?.on && onStage(w, o) && !onStage(w, g))) continue; const what = wrong(o); if (what && see(o.x, o.y)) { o.was.eyed = true; return go(o.x, g.y, what); } }
  if (w.lv.goal?.k === 'steal') w.lv.items!.forEach((q, i) => { if (w.items[i] && !w.lost[i] && see(q.x, q.y, 6)) { w.lost[i] = true; go(q.x, q.y, 'It\u2019s gone!'); } });
  w.lv.hostages.forEach((q, i) => { const o = w.hostages[i], k = 10 + i; if (!o || w.lost[k] || o.st === 'held' || o.st === 'dead' || Math.abs(o.x - q.x) + Math.abs(o.y - q.y) < 2 || !see(q.x, q.y, 6)) return; w.lost[k] = true; go(q.x, q.y, 'Where\u2019s the hostage?'); });
}
/** What he's got hold of, when it's the back of a car. */
export const JAM = -7;
export function use(w: World, kind: TargetKind, id: number) {
  const h = w.hero; if (kind === 'exit' && id === -1) { if (quiet(w)) { w.over = 2; fx(w, 'leave', h.x, h.y); } return; }
  if (kind === 'ready') { if (w.siege) order(w, kind, 0); return; } if (!targets(w).some((t) => t.kind === kind && t.id === id)) return; if (kind === 'escort' || kind === 'shove' || kind === 'bolt') return order(w, kind, id);
  if (kind === 'trap' || kind === 'lever' || kind === 'fly') return hands(w, kind, id); if (prisony(kind)) return turnkey(w, kind, id); if (kind === 'meat' || kind === 'gate' || kind === 'cage') return opens(w, kind, id); if (kind === 'valve') { h.f = Math.sign(w.lv.out!.blimp!.cells[id].x - h.x) || h.f; vent(w, id); return; } if (kind === 'drop') { dropLoad(w); return; } if (kind === 'goat') { mount(w, id); return; } if (kind === 'chair') { sit(w, id); return; } if (kind === 'wire') return ride(w); if (kind === 'tramp') return pickUp(w, id); if (kind === 'door' && h.soul) { slam(w, id); return; } if (kind === 'possess') { const g = w.guards[id]; h.ammo.mind!--; pair(w, 'x.snatch', g.x, g.y - 1); possess(w, g); return; }
  if (kind === 'jam') { const q = tailpipe(w)!; h.st = 'work'; h.g = JAM; h.t = 0; h.vx = 0; h.gun = false; h.f = w.lv.parcel!.car.f; if (free(w, q.x - h.f * 0.62, h.y - 0.001, h.h)) h.x = q.x - h.f * 0.62; fx(w, 'untie', h.x, h.y - 0.5); return; }
  if (kind === 'mend') { const q = patient(w)!; h.st = 'mend'; h.t = 0; h.vx = h.vy = 0; h.g = -1; h.gun = false; h.tool = null; h.f = Math.sign(q.x - h.x) || h.f; fx(w, 'untie', h.x, h.y - 0.7); return; }
  if (kind === 'pull') { yank(w, w.guards[id]); return; } if (kind === 'laces') { const g = w.guards[id]; g.was.laced = true; h.f = Math.sign(g.x - h.x) || h.f; fx(w, 'laced', g.x, g.y - 0.1, 0, g.id); return; }
  if (kind === 'switch' && w.blown[id] > 0) { fx(w, 'empty', w.lv.rooms[id].sw, w.lv.rooms[id].y1 - 1.3); return; }
  if (kind === 'door') {
    const d = w.doors[id], L = w.lv.doors[id];
    if (!d.open) openDoor(w, id, Math.sign(L.x - h.x), 1.5);
    else if (!w.guards.some((g) => Math.abs(g.x - L.x) < 0.45 && Math.abs(g.y - L.y) < 1)) { d.open = false; fx(w, 'door', L.x, L.y - 1); }
  } else if (kind === 'switch') { w.lights[id] = !w.lights[id]; const r = w.lv.rooms[id]; fx(w, 'switch', r.sw, r.y1 - 1.3); if (!w.lights[id]) lightsOut(w, id); }
  else if (kind === 'pane') { w.panes[id].st = 1; const p = w.lv.panes[id]; fx(w, 'slide', p.x0, (p.y0 + p.y1) / 2); noise(w, p.x0, p.y1, 1, 'slide'); }
  else if (kind === 'hostage') { h.st = 'untie'; h.g = id; h.t = 0; h.vx = 0; h.f = Math.sign(w.hostages[id].x - h.x) || h.f; fx(w, 'untie', h.x, h.y - 0.7); }
  else if (kind === 'tie') { h.st = 'tie'; h.g = id; h.t = 0; h.vx = 0; h.f = Math.sign(w.guards[id].x - h.x) || h.f; fx(w, 'untie', h.x, h.y - 0.7); }
  else if (kind === 'finish') { const g = w.guards[id]; g.tied = false; h.st = 'pin'; h.t = 0; h.g = id; h.hits = h.kit.includes('force') ? 2 : 1; /* the super-strong only need to do it once */ h.h = 0.8; h.x = g.x; h.vx = h.vy = 0; h.still = 0.12; h.peak = h.y; }
  else if (kind === 'item') { h.st = 'work'; h.g = id; h.t = 0; h.vx = 0; h.f = Math.sign(w.loot[id].x - h.x) || h.f; fx(w, 'untie', h.x, h.y - 0.7); }
  else if (kind === 'exit') { if (moving(w.lv)) leapOff(w); else if (!w.over) { w.over = settled(w) || w.lv.jail ? 2 : 3; w.gone = Math.sign(h.x - (w.lv.building.x0 + w.lv.building.x1) / 2) || 1; fx(w, 'leave', h.x, h.y); } }
  else {
    const g = w.guards[id]; h.f = Math.sign(g.x - h.x) || h.f; h.g = id; h.t = 0;
    if (repel(w, g)) return;
    g.knew = knows(g); h.boot = g.frog > 0 || g.stoop > 0 ? 1 : g.float > 0 ? 2 : 0; if (silentOk(h, g) && h.tool !== 'force' && g.frog <= 0 && g.float <= 0) { h.boot = 0; h.st = 'choke'; grab(g, 'held'); g.vx = 0; h.f = g.f; const x = g.x - g.f * 0.42; if (free(w, x, h.y - 0.001, h.h)) h.x = x; fx(w, 'grab', g.x, g.y - 1.3); }
    else { h.st = 'strike'; h.push = 1; h.vx = h.f * 3; fx(w, 'swing', h.x, h.y - 1.2); }
  }
}

// ---------------------------------------------------------------- the gunmen

export function lightsOut(w: World, room: number, spooky = false) {
  const r = w.lv.rooms[room]; let asked = false;
  for (const g of w.guards) if ((g.st === 'calm' || g.st === 'curious') && roomAt(w.lv, g.x, g.y - 0.8) === room && !dozing(w, g)) {
    g.job = 'light'; g.jobId = room; g.st = 'curious'; g.t = 0; g.tx = r.sw; g.ty = r.y1; g.urge = 0; g.delay = 0.8;
    if (!asked) say(w, g, spooky ? ['Not funny.', 'Is it him?', 'Kevin?', 'I want to go home.', 'Who did that?'][g.id % 5] : g.wary ? 'Lights again?' : 'Lights?'); g.wary = Math.max(g.wary, 0.5); asked = true;
  }
}

export const spanOf = (w: World, x: number, y: number) => {
  let best = -1, bd = 1e9;
  w.lv.spans.forEach((s, i) => { const d = Math.abs(clamp(x, s.x0, s.x1) - x) + (s.y >= y - 0.5 ? s.y - y : (y - s.y) * 4); if (d < bd) { bd = d; best = i; } });
  return best;
};
/** Next stair to take to get from one floor span to another; -1 if none is needed or possible. */
export function route(w: World, from: number, to: number, paws = false): { stair: number; dir: number } | null {
  if (from === to) return null;
  const at = (x: number, y: number) => w.lv.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.3 && x <= s.x1 + 0.3);
  const q: { n: number; first: { stair: number; dir: number } | null }[] = [{ n: from, first: null }], seen = new Set([from]);
  while (q.length) {
    const c = q.shift()!;
    for (let i = 0; i < w.lv.stairs.length; i++) {
      const s = w.lv.stairs[i], a = at(s.x0, s.y0), b = at(s.x1, s.y1); if (paws && s.ladder) continue;
      for (const [p, n, d] of [[a, b, 1], [b, a, -1]] as const) if (p === c.n && n >= 0 && !seen.has(n)) {
        const first = c.first ?? { stair: i, dir: d }; if (n === to) return first; seen.add(n); q.push({ n, first });
      }
    }
  }
  return null;
}

/** Nobody follows a man who's just been flattened at the far end. They stop, let it go quiet, then come up one on top of the other. */
function balks(w: World, g: Guard, r: { stair: number; dir: number }, d: number): boolean {
  if (g.cop || g.st === 'calm' || g.st === 'curious' || !(w.ambush[r.stair] > -2)) { g.was.balk = false; return false; }
  const n = w.guards.filter((o) => o.id < g.id && o.was.balk && upright(o)).length; if (Math.abs(d) > 2 + n * 0.8) return false; if (w.ambush[r.stair] + n * 0.3 <= 0) return false;
  if (!g.was.balk) { g.was.balk = true; if (!w.guards.some((o) => o !== g && o.was.balk && upright(o))) say(w, g, r.dir > 0 ? 'He\u2019s at the top!' : 'He\u2019s at the bottom!'); } g.f = Math.sign(d) || g.f; return true;
}
/** Somebody has just gone down at the top or bottom of a staircase. */
function ambush(w: World, g: Guard) { w.lv.stairs.forEach((s, i) => { if (g.stair === i || Math.hypot(g.x - s.x0, g.y - s.y0) < 2.2 || Math.hypot(g.x - s.x1, g.y - s.y1) < 2.2) w.ambush[i] = T.ambush; }); }
/** On the stairs he can still see, aim and swing. A mate going down in front of him tells him all he needs to know. */
function onStairs(w: World, g: Guard): boolean {
  const h = w.hero, rungs = !!w.lv.stairs[g.stair].ladder, hot = g.st === 'fight' || g.st === 'search', near = Math.hypot(h.x - g.x, h.y - g.y), open = h.st !== 'dead' && h.hid <= 0 && !justABox(w, g) && h.guise <= 0 && h.haste <= 0 && h.tiny <= 0 && !(w.decoy && fooled(w, g)) && !passes(w, g) && clear(w, g.x, g.y - 1.55, h.x, h.y - h.h * 0.55), up = () => spot(w, g);
  if (g.st === 'search' && open && near < 5 && (h.st === 'pin' || h.st === 'choke')) up();
  const look = g.st === 'fight' && open && near < 3 ? 2 : sees(w, g); g.seen = look === 2; if (g.seen && g.st !== 'fight') { g.aware = Math.min(1, g.aware + DT / ((hot ? 0.15 : 0.4) * tempo(w).quick)); if (g.aware >= 1 && g.kind !== 'taker') up(); }
  if (g.st === 'fight' && (h.tumble > 0 || g.seen) && g.go > 0.05 && g.go < 0.95) { const s = w.lv.stairs[g.stair], low = h.tumble > 0 || Math.abs(h.y - s.y0) < Math.abs(h.y - s.y1); if (low === g.sdir > 0 && (h.tumble > 0 || Math.abs(h.y - g.y) > 1)) { g.sdir = -g.sdir; g.go = 1 - g.go; } if (h.tumble > 0) { g.lx = s.x0; g.ly = s.y0; } } // you've gone past him: back down
  if (g.st !== 'fight' || !g.seen || g.kind === 'taker' || g.kind === 'look' || rungs) { g.aimT = 0; if (rungs && g.seen) { g.lx = h.x; g.ly = h.y; } return false; } // it takes both hands
  g.lx = h.x; g.ly = h.y; g.f = Math.sign(h.x - g.x) || g.f; if (g.cd > 0) g.cd -= DT;
  if (g.kind === 'thug' || hushed(w, g)) { // swings if you're in reach, and keeps coming either way
    if (g.aimT <= 0 && (g.cd > 0 || near > 1.3 || mock(w, g))) return false; g.aimT += DT; if (g.aimT < swing(w)) return true; g.aimT = 0; g.cd = 0.7; fx(w, 'gswing', g.x, g.y - 1.2);
    if (near < 1.5) { if (h.par > 0) parry(w, g); else if (h.roll <= 0) { fx(w, 'punch', h.x, h.y - 1.2, 1); hurt(w, g.f); if (w.over === 1 && sent(w, g)) w.hit!.shot = true; if (h.field > 0) ram(w, g, -g.f * 11, -4); } } return false;
  }
  const need = T.aimRaise + steadies(g) * steady(w); if (g.cd > 0) return false; if (g.aimT < need - T.aimLock && friendInWay(w, g)) { g.aimT = Math.min(g.aimT, T.aimRaise); return false; }
  g.aimT += DT; if (g.aimT < need - T.aimLock) { const dx = h.x - g.x, dy = h.y - h.h * 0.55 - (g.y - 1.4), m = Math.hypot(dx, dy) || 1; g.adx = dx / m; g.ady = dy / m; }
  if (g.aimT >= need) { shoot(w, g); g.aimT = 0; g.cd = reloads(w, g); } return g.sdir < 0 || g.go >= 0.78; // far enough up that you can get at him too
}
/** Walk towards a place, using doors and stairs. True on arrival (or as near as possible). */
export function goTo(w: World, g: Walker, tx: number, ty: number, speed: number, near = 0.25, paws = false): boolean {
  const from = spanOf(w, g.x, g.y), to = spanOf(w, tx, ty), sp = w.lv.spans[from];
  let gx = clamp(tx, w.lv.spans[to].x0, w.lv.spans[to].x1); const r = route(w, from, to, paws);
  if (from !== to) { if (r) { const s = w.lv.stairs[r.stair]; gx = r.dir > 0 ? s.x0 : s.x1; near = 0.12; } else gx = clamp(tx, sp.x0, sp.x1); }
  const d = gx - g.x;
  if (from !== to && r && 'aware' in g && balks(w, g as Guard, r, d)) { g.vx = 0; return false; }
  if (Math.abs(d) <= near) {
    g.vx = 0; if (from !== to && r) { g.stair = r.stair; g.sdir = r.dir; g.t = g.go = 0; g.x = gx; return false; } return true;
  }
  g.f = Math.sign(d); if ('aware' in g && shy(w, g as Guard, g.f)) return false; g.moving = true;
  for (let i = 0; i < w.doors.length; i++) {
    const D = w.lv.doors[i]; if (Math.abs(D.y - g.y) > 0.5 || (D.x - g.x) * g.f < 0 || Math.abs(D.x - g.x) > 0.75) continue;
    if (!w.doors[i].open && barred(w, g, i)) return false; if (!w.doors[i].open) { g.vx = 0; g.doorT += DT; if (g.doorT > 0.28) { g.doorT = 0; w.doors[i].open = true; w.doors[i].dir = g.f; w.doors[i].auto = 1.3; fx(w, 'door', D.x, D.y - 1); } return false; }
    if (w.doors[i].auto > 0) w.doors[i].auto = 1.3;
  }
  g.vx = g.f * speed; return false;
}

/** Smoke in the way? */
export function veiled(w: World, x: number, y: number, X: number, Y: number): boolean {
  const dx = X - x, dy = Y - y, m = dx * dx + dy * dy || 1; return w.smoke.some((s) => { const k = clamp(((s.x - x) * dx + (s.y - y) * dy) / m, 0, 1); return Math.hypot(x + dx * k - s.x, y + dy * k - s.y) < s.r * 0.85; });
}
/** 2 = sees clearly, 1 = a glimpse at the edge of sight. */
/** How far up someone looks, as a slope: people going about their business don't look at ceilings. */
export const looksUp = (g: Guard) => (g.st === 'fight' || g.st === 'threat' ? 1.3 : g.st === 'calm' ? T.upCalm : T.upWary);
export function sees(w: World, g: Guard): 0 | 1 | 2 {
  const h = w.hero; if (g.tail || resting(w, g) || w.k.tail || g.stoop > 0 || g.shy > 0 || g.ape > 0 || (h.nook >= 0 && !(g.seen && (g.st === 'fight' || g.st === 'threat'))) || h.st === 'dead' || h.st === 'bound' || g.flat > 0 || (w.lv.out && sunk(w)) || h.hid > 0 || h.sham > 0 || justABox(w, g) || kneeling(w) || (h.guise > 0 && !odd(h) && !(h.clip && g.sulk > 0) && ((h.clip ? has(w, 'clip.close') : has(w, 'guise.close')) || Math.hypot(h.x - g.x, h.y - g.y) > (h.clip ? T.clipNear : 1.7))) || (w.decoy && fooled(w, g)) || (h.haste > 0 && has(w, 'speed.blur')) || (h.st === 'fly' && has(w, 'fly.owl') && lightAt(w, h.x, h.y) !== 'lit') || passes(w, g) || hired(w, g) || inIt(w, g)) return 0;
  const ex = g.x + g.f * 0.1, ey = g.y - 1.55, hx = h.x, hy = h.y - h.h * 0.55, dx = hx - ex, dy = hy - ey, d = Math.hypot(dx, dy);
  let range = sightRange(lightAt(w, h.x, h.y), g.kind, g.cop || torches(w) || (g.boss && foe(w) === 'major')); if (g.st === 'fight' || g.st === 'threat') range *= 1.45; if (h.tiny > 0) range *= 0.28; if (h.box) range *= 0.7; if (h.giant > 0) range *= 1.3;
  if (d > range) return 0;
  if (w.smoke.length && veiled(w, ex, ey, hx, hy)) return 0;
  if (g.kind === 'snipe' && g.mind <= 0 && d > 3.2) { // only what the beam's on
    const X = dx * g.f; if (X <= 0 || (g.st !== 'fight' && (g.moving || Math.abs(Math.atan2(dy, X) - g.scan) > 0.05 + (h.h * 0.4) / d))) return 0; return clear(w, ex, ey, hx, hy) || clear(w, ex, ey, hx, h.y - h.h + 0.15) ? 2 : 0;
  }
  if (g.st === 'threat' && g.quietT < 1) return clear(w, g.x, ey, hx, hy) || clear(w, g.x, ey, hx, h.y - h.h + 0.15) ? 2 : 0; // he keeps his eyes on you whichever way he's walking
  const front = dx * g.f, ang = Math.abs(dy) / Math.max(0.01, front), alert = g.st === 'fight' || g.st === 'search';
  if ((d < 0.9 || Math.hypot(dx, h.y - g.y) < 1.1) && g.st === 'fight') return clear(w, ex, ey, hx, hy) ? 2 : 0;
  if (g.st === 'search' && front > 0 && dx * dx < 0.36 && Math.abs(h.y - g.y) < 0.3 && clear(w, ex, ey, hx, hy)) return 2; // nose to nose, and he's looking for you
  if (front <= 0 || ang > (alert ? 1.3 : 1.0) || (dy < 0 && ang > looksUp(g))) return 0;
  if (!clear(w, ex, ey, hx, hy) && !clear(w, ex, ey, hx, h.y - h.h + 0.15)) return 0;
  return ang > (alert ? 1.1 : 0.7) || (d > range * 0.9 && !alert) ? 1 : 2;
}

function friendInWay(w: World, g: Guard, dx = w.hero.x - g.x, dy = w.hero.y - w.hero.h * 0.55 - (g.y - 1.4)): boolean {
  return w.guards.some((o) => o !== g && !o.cop && upright(o) && o.low <= 0 && o.frog <= 0 && !abreast(g, o, dx, dy) && segBox(g.x, g.y - 1.4, dx, dy, { x0: o.x - 0.3, x1: o.x + 0.3, y0: o.y - 1.75, y1: o.y }) < 1); // a man beside him isn't in front of him, and one on the floor isn't in the way
}
/** Lines up on the last place he saw you, if there's nothing solid and nobody he likes in between. Hostages are their own lookout. */
function guess(w: World, g: Guard, turn: boolean): boolean {
  const dx = g.lx - g.x, dy = g.ly - 0.95 - (g.y - 1.4), m = Math.hypot(dx, dy); if (m < 1.2 || m > (g.kind === 'shot' ? T.shotRange : g.kind === 'snipe' ? T.snipeSees : 22) || g.stair >= 0 || !clear(w, g.x, g.y - 1.4, g.lx, g.ly - 0.95) || friendInWay(w, g, dx, dy)) return false;
  if (turn) { g.adx = dx / m; g.ady = dy / m; if (Math.abs(dx) > 0.15) g.f = Math.sign(dx); } return true;
}
/** One line of fire. Hits the first body on it, whoever that is. */
/** At his elbow, so not in front of him: he neither waits for him to move nor hits him. */
const abreast = (g: Guard, o: Guard, dx: number, dy: number) => Math.abs(o.y - g.y) < 0.6 && Math.abs(o.x - g.x) < T.elbow * 2 && ((o.x - g.x) * dx + (o.y - g.y) * dy) / (Math.hypot(dx, dy) || 1) <= T.elbow;
function fire(w: World, g: Guard, ax: number, ay: number, L: number, heavy: boolean, from?: [number, number]) {
  const x = from ? from[0] : g.x + g.adx * 0.55, y = from ? from[1] : g.y - 1.4 + g.ady * 0.55, dx = ax * L, dy = ay * L;
  let t = Math.min(1, reach(w, x, y, dx, dy)), who = -2, host = -1, mate: Pal | null = null; const h = w.hero, soft = !!w.lab && g.mind <= 0, how = soft ? { ball: true } : {}; /* a tennis ball */
  if (h.st !== 'dead' && h.phase <= 0 && !(g.cop && mood(w) > -2)) { const k = segBox(x, y, dx, dy, { x0: h.x - HW, x1: h.x + HW, y0: h.y - h.h, y1: h.y }); if (k < t) { t = k; who = -1; } }
  for (const o of w.guards) if (o !== g && o.st !== 'dead' && o.st !== 'ko' && !(o.cop === g.cop && g.mind <= 0 && (abreast(g, o, ax, ay) || (w.cops?.in && Math.hypot(o.x - g.x, o.y - g.y) < 0.95)))) { const k = segBox(x, y, dx, dy, { x0: o.x - 0.25, x1: o.x + 0.25, y0: o.y - (o.st === 'pinned' || o.low > 0 ? 0.35 : 1.7), y1: o.y }); if (k < t) { t = k; who = o.id; } }
  for (const q of w.hostages) if (q.st === 'held' || q.st === 'free') { const k = segBox(x, y, dx, dy, { x0: q.x - 0.22, x1: q.x + 0.22, y0: q.y - (q.st === 'held' || q.hide ? 1.2 : 1.65), y1: q.y }); if (k < t) { t = k; who = -3; host = q.id; } }
  const pit = w.hole && !w.hole.out ? w.hole : null, near = pit ? clamp(((pit.x - x) * dx + (pit.y - y) * dy) / (dx * dx + dy * dy), 0, t) : 0; if (pit && Math.hypot(x + dx * near - pit.x, y + dy * near - pit.y) < holeSize(w) * 0.6) { pit.lead++; w.ev.push({ k: 'shot', x, y, x2: pit.x, y2: pit.y, g: g.id, hit: false, ...how }); return; } // round the bend and in
  { const [k, p] = inWay(w, x, y, dx, dy); if (p && k < t && (!g.cop || p.sort === 'hood')) { t = k; who = -4; host = -1; mate = p; } }
  const gate = from ? null : through(w, x, y, dx, dy), out = gate && gate.k < t ? gate : null; if (out) t = out.k;
  if (!soft) w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && segBox(x, y, dx, dy, p) < t) breakPane(w, i, (p.x0 + p.x1) / 2, y, ax * 6, 0); });
  if (out) { w.ev.push({ k: 'shot', x, y, x2: x + dx * t, y2: y + dy * t, g: g.id, hit: false, ...how }); return fire(w, g, ax, ay, L * (1 - t), heavy, [out.x + ax * 0.03, out.y]); } if (who === -2 && t < 1 && halts(w, x, y, dx, dy) <= t + 1e-6) fx(w, 'pinged', x + dx * t, y + dy * t);
  w.ev.push({ k: 'shot', x, y, x2: x + dx * t, y2: y + dy * t, g: g.id, hit: who !== -2, ...how, ...(tased(w, g) ? { zap: true } : {}) }); if (soft && who >= 0) { fx(w, 'pat', w.guards[who].x, w.guards[who].y - 1.5, Math.sign(ax), who); return; }
  if (who === -4) hitPal(w, mate, Math.sign(ax), 2);
  else if (who === -1 && h.par > 0 && h.st !== 'dead') parry(w, g);
  else if (who === -1 && h.pan > 0 && ax * h.f < 0 && has(w, 'pan.back')) { h.pan = 0; h.inv = 0.7; fx(w, 'clonk', h.x + h.f * 0.4, h.y - 1.1); noise(w, h.x, h.y, 8, 'clang'); w.ev.push({ k: 'shot', x: x + dx * t, y: y + dy * t, x2: x, y2: y, g: g.id, hit: true }); if (g.st !== 'dead') { w.stats.returned++; g.vx = -Math.sign(ax) * 3; kill(w, g, 'shotdead'); } }
  else if (who === -1 && h.roll > 0) fx(w, 'whiff', h.x, h.y - 1);
  else if (who === -1 && h.field > 0) { fx(w, 'blocked', h.x - Math.sign(ax) * 0.9, y + dy * t, Math.sign(ax)); if (has(w, 'x.bank') && w.x.bank < 6) { w.x.bank++; fx(w, 'bankin', h.x - Math.sign(ax) * 0.9, y + dy * t, w.x.bank); } if (has(w, 'field.back')) { w.ev.push({ k: 'shot', x: x + dx * t, y: y + dy * t, x2: x, y2: y, g: g.id, hit: true }); if (g.st !== 'dead') { w.stats.returned++; g.vx = -Math.sign(ax) * 3; kill(w, g, 'shotdead'); } } }
  else if (who === -1) { hurt(w, Math.sign(ax), heavy && (g.kind === 'snipe' || Math.hypot(h.x - g.x, h.y - g.y) < 2.6) ? 2 : 1, tased(w, g)); if (w.over === 1) { if (g.cop) w.cops!.shot = true; else if (sent(w, g)) w.hit!.shot = true; } }
  else if (host >= 0) wound(w, w.hostages[host], Math.sign(ax));
  else if (who >= 0) { const o = w.guards[who]; if (w.mob && struck(w, o, Math.sign(ax), true)) return; if (o.fake) { pop(w, o); return; } if (o.st === 'pinned' || o.st === 'held') letGo(w); if (o.risen) return lie(w, o); if (o.cop && g.mind <= 0 && vest(w, o, Math.sign(ax))) return; o.vx = Math.sign(ax) * 2.5; if (g.cop && g.mind <= 0 && !o.cop) { w.stats.police++; if (w.titles.includes('badge')) { o.mind = 0; o.st = 'ko'; o.t = 0; o.aimT = 0; o.stair = -1; o.found = true; w.stats.police--; w.stats.arrests++; fx(w, 'zapped', o.x, o.y - 1, 0, o.id); fx(w, 'ko', o.x, o.y - 0.5, 0, o.id); checkWin(w); } else { kill(w, o, 'shotdead', false); if (isDying(w, 'guard', o.id)) w.dying!.law = true; } } else if (o.cop && g.mind <= 0) kill(w, o, 'shotdead', false); else if (g.mind > 0) { w.stats.puppets++; kill(w, o, 'shotdead'); } else { const own = o.mind > 0; w.stats.friendly++; if (own) w.stats.turned++; kill(w, o, 'shotdead', false); say(w, g, own ? 'What was that about?' : 'Oh no.'); } }
}
/** An officer who'd sooner nobody got hurt. */
const tased = (w: World, g: Guard) => g.cop && g.mind <= 0 && w.titles.includes('badge');
export function shoot(w: World, g: Guard) {
  if (w.lab && g.mind <= 0 && !w.lab.balls && !g.was.dud) return flag(w, g); if (g.was.dud) { g.was.dud = false; fx(w, 'empty', g.x + g.f * 0.6, g.y - 1.4); disarm(w, g); say(w, g, ['Where are my\u2026', 'It\u2019s empty!', 'I loaded this!'][(g.id + w.tick) % 3]); return; } w.stats.shots++;
  if (g.kind === 'shot') for (const a of [-0.13, -0.065, 0, 0.065, 0.13]) { const c = Math.cos(a), s = Math.sin(a); fire(w, g, g.adx * c - g.ady * s, g.adx * s + g.ady * c, T.shotRange, true); }
  else fire(w, g, g.adx, g.ady, 40, g.kind === 'snipe');
  if (tased(w, g)) noise(w, g.x, g.y, 6, 'zap', g.id); else if (w.lab && g.mind <= 0) noise(w, g.x, g.y, 3, 'pock', g.id); else noise(w, g.x, g.y, 60, 'shot', g.id);
}
export function killHostage(w: World, q: Hostage) {
  if (q.st === 'dead') return; q.st = 'dead'; q.t = 0; q.vx = 0; if (q.stair >= 0) q.stair = -1; if (spare(w, 'hostage', q.id, w.stats.oops > 0)) return; fx(w, 'hostagedead', q.x, q.y - 0.8, 0, q.id); lose(w, 'home'); checkWin(w);
}
const heldNear = (w: World, g: Guard) => w.hostages.find((q) => q.st === 'held' && Math.abs(q.y - g.y) < 0.6 && Math.abs(q.x - g.x) < 5.5 && clear(w, g.x, g.y - 0.8, q.x, q.y - 0.8));
/** The hostage-taker doesn't fight. He grabs someone and starts counting. */
function threaten(w: World, g: Guard): boolean {
  if (g.kind !== 'taker' || g.st === 'threat') return g.st === 'threat'; const q = heldNear(w, g); if (!q) return false;
  g.st = 'threat'; g.t = threatTime(w, T.threat); g.hold = q.id; g.quietT = 0; g.job = 'none'; g.wary = 1; g.aimT = 0; g.vx = 0; say(w, g, 'Back off! I\u2019ll do it!'); fx(w, 'threat', g.x, g.y - 2, 0, g.id); return true;
}

export function spot(w: World, g: Guard) {
  if (g.tail) return;   if (g.excused && !g.cop) { g.excused = false; g.st = 'search'; g.job = 'none'; g.t = g.urge = 0; g.aware = 0.4; g.tx = g.x; g.ty = g.y; return; } // it was real, wasn't it?
  if (!w.awed && !g.cop && g.st !== 'fight' && g.st !== 'threat' && !g.risen && joined(w.titles, 'legend')) { w.awed = g.excused = true; stun(g, T.awe); g.meek = false; g.aware = 0; g.vx = 0; if (g.stair < 0) g.f = Math.sign(w.hero.x - g.x) || g.f; say(w, g, 'You\u2019re\u2026 real.'); fx(w, 'awed', g.x, g.y - 2, 0, g.id); return; }
  if (w.hero.guise > 0) { w.hero.guise = 0; fx(w, 'unhide', w.hero.x, w.hero.y - 1); }
  if (giveUp(w, g)) return;
  if (g.st !== 'fight' && g.kind === 'taker' && heldNear(w, g)) { w.stats.spotted++; noise(w, g.x, g.y, 8, 'shout', g.id); threaten(w, g); return; }
  const quietly = hushed(w, g); if (g.st !== 'fight' && quietly) { // he'll deal with you himself, and nobody's to know
    fx(w, 'spotted', g.x, g.y - 2, 0, g.id); if (onStage(w, w.hero) && onStage(w, g)) say(w, g, ['You\u2019re not in this scene.', 'Who are you supposed to be?', 'Get off. We\u2019re on.', 'You\u2019re not in the programme.'][(g.id + w.tick) % 4]); else { w.stats.spotted++; say(w, g, ['Psst. Him.', 'Outside. Now.', 'Not in front of everyone.'][(g.id + w.tick) % 3]); noise(w, g.x, g.y, 4, 'shout', g.id); }
  } else if (g.st !== 'fight') { w.stats.spotted++; say(w, g, g.wary ? 'There!' : 'Hey!'); fx(w, 'spotted', g.x, g.y - 2, 0, g.id); noise(w, g.x, g.y, w.titles.includes('ghost') || awake(w, 'hush') ? 60 : 8, 'shout', g.id); }
  if (g.st !== 'fight') g.call = T.callFor; g.st = 'fight'; g.t = 0; g.aware = 1; g.aimT = g.was.balk && g.kind !== 'thug' && g.kind !== 'look' ? T.aimRaise : 0; g.was.balk = false; g.cd = 0; g.job = 'none'; g.wary = 1; g.lx = w.hero.x; g.ly = w.hero.y; g.vx = 0;
}

/** Put him down before he gets this out and nobody else need know. */
function callOut(w: World, g: Guard) {
  g.call = T.callAgain; if (hushed(w, g)) return; if (!hearers(w, g.x, g.y, T.callReach, g.id).some((o) => !o.cop && !o.tail && !o.risen && o.mind <= 0 && ['calm', 'curious', 'search'].includes(o.st))) return;
  say(w, g, ['He\u2019s in here!', 'Over here!', 'I need some help!', 'Get in here!'][(g.id + Math.floor(w.tick / 60)) % 4]); noise(w, g.x, g.y, T.callReach, 'call', g.id);
}
/** On his way somewhere in a hurry, he brings whoever he passes. */
function fetch(w: World, g: Guard) {
  for (const o of w.guards) if (o !== g && upright(o) && !o.cop && !o.tail && !o.boss && !o.risen && o.mind <= 0 && o.stair < 0 && (o.st === 'calm' || o.st === 'curious') && o.kind !== 'taker' && w.tick - o.told > 1500 && Math.abs(o.y - g.y) < 0.6 && Math.abs(o.x - g.x) < 6 && clear(w, g.x, g.y - 1.4, o.x, o.y - 1.4)) { o.told = g.told = w.tick; Object.assign(o, { st: 'search', job: 'none', t: 0, urge: 1, delay: 0.5, wary: 1, tx: g.tx, ty: g.ty }); say(w, g, 'You. With me.'); fx(w, 'curious', o.x, o.y, 0, o.id); }
}
/** He weighs nothing, or he's a frog, or he's bent over. Off he goes. */
function boot(w: World, g: Guard) {
  const h = w.hero, frog = g.frog > 0; fx(w, frog ? 'punt' : 'boot', g.x, g.y - (frog ? 0.25 : 0.8), h.f, g.id); noise(w, g.x, g.y, 3, 'scuffle'); if (!frog && g.float <= 0) { g.stoop = 0; ram(w, g, h.f * 8, -3.5); return; }
  g.vx = h.f * (frog ? 13 : 11.5); g.vy = frog ? -6.5 : -1; g.float = 0; g.spat = 2.4; g.t = Math.max(g.t, 2.5); g.top = g.y; g.f = -h.f; if (frog) g.y -= 0.12;
}
/** Out of the hole, or off the end of a boot, and across the room. It's what he meets on the way that does for him. */
function spatOut(w: World, g: Guard) {
  const frog = g.frog > 0; g.spat -= DT; g.t = Math.max(g.t, 1.5); g.seen = false; g.vy = Math.min(g.vy + T.gravity * 0.55 * DT, 26); g.top = Math.min(g.top, g.y); const vx = g.vx, vy = g.vy, sp = Math.hypot(vx, vy);
  if (sp > 5) for (const o of w.guards) if (o !== g && fair(w, o) && o.spat <= 0 && !o.sucked && Math.abs(o.x - g.x) < 0.7 && g.y > o.y - 1.9 && g.y - 1 < o.y) { fx(w, 'pounce', o.x, o.y - 0.9, sp, o.id); noise(w, o.x, o.y, 6, 'scuffle'); g.spat = 0; ram(w, o, vx * 0.6, Math.min(vy, 0) * 0.5 - 3); ram(w, g, vx * 0.45, -2); return; }
  const m = move(w, g, frog ? 0.4 : 0.9, true); if ((m.wall && Math.abs(vx) > 6.5) || (m.ceil && vy < -7)) { g.spat = 0; fx(w, 'pounce', g.x + Math.sign(vx) * 0.2, g.y - 0.8, sp, g.id); noise(w, g.x, g.y, frog ? 4 : 8, 'thud'); ram(w, g, m.wall ? -vx * 0.12 : vx * 0.6, m.ceil ? 2 : -1); return; }
  if (m.floor && frog) { g.spat = 0; fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 3, 'thud'); knockOut(w, g, true); return; } if (m.floor) { if (vy > 3) { fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 6, 'thud'); } g.vx = toward(g.vx, 0, 15 * DT); g.spat = Math.min(g.spat, Math.abs(g.vx) < 2 ? 0.3 : 9); fallen(w, g); }
  if (g.spat <= 0 && g.st === 'stun') { g.spat = 0; soon(g, 1.6); }
}
/** Somebody else is driving. He goes for the nearest of his friends. */
export function puppet(w: World, g: Guard) {
  g.mind -= DT; g.vx = 0; if (g.cd > 0) g.cd -= DT; const lull = has(w, 'mind.lull') && !g.risen;
  if (g.mind <= 0) { g.mind = 0; g.wild = false; if (g.risen) return lie(w, g); if (lull || g.was.sapped) { g.was.sapped = false; sleep(w, g); return; } clean(g); g.st = 'search'; g.job = 'none'; g.t = 0; g.urge = 0; g.delay = 1.2; g.tx = g.x; g.ty = g.y; g.wary = 1; g.aimT = 0; say(w, g, 'What did I do?'); return; }
  if (lull) { goTo(w, g, g.b - g.x > g.x - g.a ? g.b : g.a, g.y, 0.8); return; }
  const l = w.guards.filter((o) => o !== g && fair(w, o) && o.mind <= 0 && o.st !== 'yield').sort((p, q) => Math.hypot(p.x - g.x, (p.y - g.y) * 3) - Math.hypot(q.x - g.x, (q.y - g.y) * 3)), o = l.find((q) => clear(w, g.x, g.y - 1.4, q.x, q.y - 1)), thug = g.kind === 'thug';
  if (!o || (thug && Math.abs(o.x - g.x) > 1.1)) { g.aimT = 0; const q = o ?? l[0]; if (q) goTo(w, g, q.x, q.y, T.guardRun, thug ? 0.8 : 1.5); return; }
  const dx = o.x - g.x, dy = o.y - 1 - (g.y - 1.4), m = Math.hypot(dx, dy) || 1; g.f = Math.sign(dx) || g.f; g.adx = dx / m; g.ady = dy / m; if (g.cd > 0) return; g.aimT += DT; if (g.aimT < (thug ? swing(w) : 0.55 * tempo(w).quick)) return; g.aimT = 0; g.cd = 0.8; g.wild = true;
  if (thug) { fx(w, 'gswing', g.x, g.y - 1.2); fx(w, 'punch', o.x, o.y - 1.2, 1, o.id); noise(w, g.x, g.y, 6, 'scuffle', g.id); knockOut(w, o, false); } else shoot(w, g);
}

function stepHostage(w: World, q: Hostage) {
  q.moving = false; if (q.st === 'safe') return homeward(w, q);
  if (q.st === 'dead') { q.vy = Math.min(q.vy + T.gravity * DT, 26); move(w, q, 0.4, false); return; }
  if (q.stair >= 0) {
    const s = w.lv.stairs[q.stair]; q.moving = true; q.go += DT / lap(s, 0.95, q.sdir); if (s.ladder && q.sdir < 0) slides(w, q, s); const t = q.sdir > 0 ? Math.min(1, q.go) : Math.max(0, 1 - q.go); [q.x, q.y] = along(s, t); q.f = Math.sign(s.x1 - s.x0) * (s.ladder ? 1 : q.sdir); if (q.go >= 1) { q.stair = -1; q.t = 0; } return;
  }
  q.vx = 0; if ((w.place && flat(w, q) && under(w, q.x, q.y)) || treading(w, q)) return;
  if (q.st === 'free' && !(w.siege && obeys(w, q))) {
    const o = w.hostages[q.help]; if (q.help >= 0 && o.st !== 'held') { q.help = neighbour(w, q); q.busy = 0; }
    if (q.wait > 0) q.wait -= DT;
    else if (q.help >= 0) { q.hide = false; if (goTo(w, q, o.x, o.y, 4, 0.75)) { q.vx = 0; q.f = Math.sign(o.x - q.x) || q.f; q.busy += DT; if (q.busy > 0.7) { q.help = -1; q.busy = 0; unbind(w, o, false); q.help = neighbour(w, q); } } }
    else {
      // won't run past anyone still standing: they duck and wait for you to deal with him
      q.hide = w.guards.some((g) => upright(g) && !g.cop && !g.tail && g.st !== 'yield' && Math.abs(g.y - q.y) < 0.6 && Math.abs(g.x - q.x) < 5 && clear(w, q.x, q.y - 0.8, g.x, g.y - 0.8)); if (q.hide) q.wait = 0.4;
      else if (goTo(w, q, alight(w, q.x).x, alight(w, q.x).y, 4)) { q.st = 'safe'; q.vx = 0; fx(w, 'safe', q.x, q.y - 1.4, 0, q.id); }
    }
  }
  q.vy = Math.min(q.vy + T.gravity * DT, 26); move(w, q, 1.6, false);
}

function stepGuard(w: World, g: Guard) {
  const h = w.hero; w.x.who = g.id; if (w.air && drops(w, g)) { g.seen = g.moving = false; return; } g.moving = false; if (g.braced > 0) g.braced -= DT; if (g.low > 0) g.low -= DT; if (g.gone > 0 && taken(w, g)) return; if (g.st === 'away') return; if (hauled(w, g) && g.st === 'stun') { g.seen = false; return; } if (g.seat >= 0 && seated(w, g)) return; if (g.rope) { if (!upright(g) || g.st === 'stun') g.rope = false; else { g.y += 5 * DT; g.top = g.y; g.vx = g.vy = 0; g.seen = false; if (g.y < g.drop) return; g.y = g.top = g.drop; g.rope = false; fx(w, 'land', g.x, g.y, 4); } } if (g.cop && (g.st === 'pinned' || g.st === 'lift')) anger(w, 1);
  if (g.st === 'pinned') { g.seen = false; return; }
  if (g.st === 'held') { g.seen = false; g.t += DT; return; }
  if (g.st === 'lift') { g.seen = false; g.t += DT; g.vx = g.vy = 0; const y = g.y - DT * 2.6; if (g.t < 0.5 && free(w, g.x, y, 1.7)) g.y = y; g.top = Math.min(g.top, g.y); if (g.t > T.liftTime || h.grip !== g.id) { if (h.grip === g.id) h.grip = -1; stun(g, 1); } return; }
  if (g.st === 'ko' || g.st === 'dead') {
    if (stowed(w, g)) return;
    if (w.hero.g === g.id && h.st === 'pin') return; if (g.nap > 0) { doze(w, g); if (!down(g)) return; }
    if (w.lv.out?.sea !== undefined && floats(w, g)) return;
    if (g.slip >= 0 && g.flung <= 0 && w.lv.stairs[g.slip].ladder) { plummet(w, g, w.lv.stairs[g.slip]); return; }
    if (g.slip >= 0) { const s = w.lv.stairs[g.slip], L = Math.hypot(s.x1 - s.x0, s.y1 - s.y0), t = (s.y0 - g.y) / (s.y0 - s.y1) - ((g.t < 0.25 ? 1.2 : 4.2) * DT) / L; if (g.flung > 0) g.slip = -1; else { g.vx = g.vy = 0; if (t > 0) { [g.x, g.y] = along(s, t); g.top = g.y; if ((w.tick + g.id) % 9 === 0) fx(w, 'slip', g.x, g.y); g.t += DT; return; } g.slip = -1; g.x = s.x0; g.y = g.top = s.y0; g.vx = Math.sign(s.x0 - s.x1) * 1.5; fx(w, 'thump', g.x, g.y); } }
    g.vx = toward(g.vx, 0, 9 * DT); g.vy = Math.min(g.vy + T.gravity * DT, 26); tip(w, g);
    if (g.flung > 0) { // a thrown man takes others with him
      g.flung -= DT; const sp = Math.hypot(g.vx, g.vy); if (!grounded(w, g.x, g.y)) g.vx += Math.sign(g.vx) * 9 * DT; if (sp > 4) for (const o of w.guards) if (o !== g && upright(o) && o.puck <= 0 && (o.flat <= 0 || g.y > o.y - 0.04) && Math.abs(o.x - g.x) < 0.7 && g.y > o.y - 1.9 && g.y - 0.5 < o.y) { knockOut(w, o, false); if (o.st !== 'stun') o.vx = g.vx * 0.5; else o.vx = g.vx * 0.3; g.vx *= 0.6; fx(w, 'pounce', o.x, o.y - 0.9, sp, o.id); noise(w, o.x, o.y, 6, 'scuffle'); }
    }
    { const vy = g.vy, m = move(w, g, 0.4, g.flung > 0); if (g.was.tossed > 1 && g.st === 'ko' && g.flung < 1.85 && (m.floor || m.wall)) { g.was.tossed = 1; kill(w, g, 'kill'); } if (m.floor && g.heavy > 0 && sinks(w, g)) return; if (m.floor) { if (g.flung > 0 && vy > 2) { fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 6, 'thud'); } if (Math.abs(g.vx) < 4) g.flung = 0; fallen(w, g); } } return; // still dangerous while he's skidding
  }
  if (w.siege && raid(w, g)) return; if (w.k.busy.length && dodging(w, g)) return weigh(w, g); tempted(w, g);
  if (petrified(w, g)) { g.seen = false; g.aimT = 0; g.vx = 0; return weigh(w, g); }
  if (g.flat > 0 && g.st !== 'stun') { g.seen = false; g.aimT = 0; g.vx = 0; return weigh(w, g); } // hands on his hat
  if (g.stair >= 0) {
    if (g.st === 'stun' && w.lv.stairs[g.stair].ladder && !fast(g)) { if (!g.vy) g.top = g.y; g.seen = false; plummet(w, g, w.lv.stairs[g.stair]); return; } // nobody holds on through that
    if (g.st === 'stun' && (g.mind <= 0 || fast(g))) { g.vx = g.vy = 0; g.top = g.y; g.seen = false; dazed(w, g); g.vx = 0; return; } // he waits it out where he is, unless it's bees
    const s = w.lv.stairs[g.stair], own = !g.cop && !g.tail && g.mind <= 0 && g.st !== 'yield', stand = own && onStairs(w, g); if (g.stair < 0 || !upright(g)) return; g.moving = !stand; if (!stand) { g.go += DT / lap(s, g.st === 'calm' || g.st === 'curious' ? 1.7 : 0.95, g.sdir); if (s.ladder && g.sdir < 0) slides(w, g, s); }
    const t = g.sdir > 0 ? Math.min(1, g.go) : Math.max(0, 1 - g.go); [g.x, g.y] = along(s, t); if (!g.seen || s.ladder) g.f = Math.sign(s.x1 - s.x0) * (s.ladder ? 1 : g.sdir);
    g.top = g.y; if (g.go >= 1) { g.stair = -1; g.t = 0; if (g.aware >= 1 && own && g.st !== 'fight') spot(w, g); }
    return;
  }
  if (g.boo > 0) { if (g.st === 'stun' && !fast(g) && g.float === 0 && g.mind <= 0) return flee(w, g); g.boo = 0; }
  if (w.k.apes.length && swatting(w, g)) { g.seen = false; return weigh(w, g); } if (w.chats.length && chatOf(w, g)) { attend(w, g); return weigh(w, g); } if (otherwise(w, g)) { g.seen = false; return weigh(w, g); } if (g.was.eyed && !wrong(g)) g.was.eyed = false;
  if (g.cop) { stepCop(w, g); return weigh(w, g); } if (g.tail && g.mind <= 0 && g.st !== 'stun') { if (w.mob && lagOf(w, g)) { stepLag(w, g); if (g.stair < 0 && (g.st as GuardState) !== 'away') weigh(w, g); return; } if (!stepTail(w, g)) weigh(w, g); return; }
  if (g.st === 'fight' || g.st === 'threat') g.was.onto = true; else if (g.st === 'calm' || g.st === 'curious' || g.st === 'search') g.was.onto = false; // a stunned or frozen man keeps whichever he was
  if ((g.yawn > 0 || g.grudge >= 0 || g.agog > 0) && ['calm', 'curious', 'search'].includes(g.st) && settle(w, g)) return weigh(w, g); if (w.mob && sold(w, g)) return weigh(w, g); if (brawl(w, g)) { g.seen = false; return weigh(w, g); }
  if (w.shift.length && g.st === 'calm' && dozing(w, g)) { g.seen = false; routine(w, g); return weigh(w, g); }
  const look = sees(w, g); if (mobbed(w, g, look) || (w.siege && beset(w, g, look)) || (w.courier && legs(w, g, look)) || (w.mob && rioted(w, g, look)) || (w.nick && raises(w, g, look))) { g.seen = look === 2; return weigh(w, g); } g.seen = look === 2; if (look && g.was.balk && g.st === 'search') spot(w, g); if (look && (g.st === 'fight' || g.st === 'threat') && g.kind !== 'thug' && giveUp(w, g)) return weigh(w, g); // just what he was waiting for
  if (g.st !== 'fight' && g.st !== 'stun' && g.st !== 'threat' && g.st !== 'yield') {
    if (look) {
      const d = Math.hypot(h.x - g.x, h.y - g.y), full = (T.noticeNear + (T.noticeFar - T.noticeNear) * clamp((d - 1.5) / 8, 0, 1)) * tempo(w).quick * (w.city.includes('grim') ? 0.7 : 1) * (w.titles.includes('ghost') ? 1.6 : 1) * (w.titles.includes('untouched') ? 0.75 : 1) * (w.shift.length ? absent(w, g) : 1) * (h.box ? 2.6 : 1); // boxes don't, usually
      const before = g.aware; g.aware += (DT / full) * (g.st === 'search' ? 1.6 : g.wary ? 1.25 : 1); if (look === 1) g.aware = Math.min(g.aware, Math.max(before, 0.6));
      if (g.aware >= 0.5 && before < 0.5 && (g.st === 'calm' || g.st === 'curious')) { if (g.st === 'calm') say(w, g, h.box ? 'Did that box move?' : w.titles.includes('ghost') ? ['It\u2019s just the pipes.', 'No such thing.', 'Not tonight. Please.'][(g.id + w.tick) % 3] : 'Who\u2019s there?'); g.st = 'curious'; g.job = 'none'; g.t = 0; g.tx = h.x; g.ty = h.y; g.urge = 0; g.delay = 0.7; }
      if (g.aware >= 1) spot(w, g);
    } else g.aware = Math.max(0, g.aware - DT * 0.45);
    if (g.st === 'calm' && !w.siege) notice(w, g); if (g.st === 'calm' || g.st === 'curious') alarmed(w, g);
    if (g.job !== 'grab' && !w.siege && !sent(w, g)) { const q = w.hostages.find((o) => o.st === 'free' && o.stair < 0 && Math.abs(o.y - g.y) < 0.6 && (o.x - g.x) * g.f > 0 && Math.abs(o.x - g.x) < 7 && clear(w, g.x, g.y - 1.5, o.x, o.y - 0.8)); if (q) { g.job = 'grab'; g.jobId = q.id; g.st = 'search'; g.t = 0; g.delay = 0.35; g.urge = 1; g.wary = 1; g.tx = q.x; g.ty = q.y; say(w, g, 'Hey! Sit down!'); } }
    // bodies
    if (g.job !== 'body' && g.shy <= 0 && g.sip <= 0) for (const b of w.guards) {
      if (!down(b) || b.cop || b.found || Math.abs(b.y - g.y) > 1.6 || (sent(w, g) && !sent(w, b))) continue; if (w.show?.passed.includes(b.id) && w.show.on && !onStage(w, g)) continue; const dx = b.x - g.x, l = lightAt(w, b.x, b.y);
      if (dx * g.f > -0.3 && Math.abs(dx) < (l === 'dark' ? 1.3 : 8) && clear(w, g.x, g.y - 1.5, b.x, b.y - 0.3)) {
        if (acting(w, g, b)) continue; b.found = true; if (b.cup) { say(w, g, ['Long shift.', 'Bless him.', 'Leave him. He was on nights.'][(g.id + b.id) % 3]); g.f = Math.sign(dx) || g.f; if (g.st === 'calm') g.waitT = 2; break; } if (b.tail) { say(w, g, ['Not one of ours.', 'Who\u2019s this?'][g.id % 2]); g.f = Math.sign(dx) || g.f; g.waitT = 2; break; } if (b.was.gored && w.goats.length) { say(w, g, 'The goat got him.'); g.f = Math.sign(dx) || g.f; g.waitT = 2.5; g.was.wise = true; break; }
        g.job = 'body'; g.jobId = b.id; g.st = 'search'; g.t = g.cd = 0; g.delay = 0.4; g.urge = 1; g.wary = 1; g.tx = b.x; g.ty = b.y; if (hushed(w, g)) { say(w, g, b.st === 'dead' ? 'That\u2019s not acting.' : 'Get up. You\u2019re on.'); break; } say(w, g, b.was.robbed ? 'Where are his trousers?' : 'Man down!'); noise(w, g.x, g.y, T.callReach, 'call', g.id); break;
      }
    }
  }
  if (g.kind === 'snipe' && marksman(w, g, look)) return weigh(w, g); if (w.hit && sweeps(w, g)) return weigh(w, g);
  switch (g.st) {
    case 'calm': {
      if ((w.siege && prowl(w, g)) || (w.courier && strolls(w, g))) break;
      if (w.shift.length && !w.siege && routine(w, g)) break;
      const gx = g.goal ? g.b : g.a;
      if (g.waitT > 0) { g.waitT -= DT; g.vx = 0; if (g.waitT <= 0) g.goal ^= 1; }
      else if (goTo(w, g, gx, g.homeY, hurried(w, g) ? T.guardRun : T.guardWalk)) g.waitT = g.wait;
      if (g.kind === 'snipe') { const [lo, hi] = arc(w, g); g.scan = clamp(g.scan, lo, hi); } // it comes round with him
      break;
    }
    case 'curious': {
      if (g.job === 'tea') { sipping(w, g); break; } if (g.stoop > 0) { pockets(w, g); break; }
      g.t += DT; g.vx = 0;
      if (g.delay > 0) { g.delay -= DT; if (g.delay < 0.35 && Math.abs(g.tx - g.x) > 0.2) g.f = Math.sign(g.tx - g.x); g.t = 0; break; }
      if (g.job === 'light') {
        if (w.lights[g.jobId]) { g.job = 'none'; g.st = 'calm'; g.waitT = 0.6; break; }
        if (Math.abs(g.x - g.tx) < 0.35 && Math.abs(g.y - g.ty) < 0.5 && buzzed(w, g)) break; if (w.blown[g.jobId] > 0 && Math.abs(g.x - g.tx) < 0.35 && Math.abs(g.y - g.ty) < 0.5) { say(w, g, 'Power\u2019s out.'); g.job = 'none'; g.st = 'calm'; g.waitT = 1.5; g.wary = 1; break; }
        if (goTo(w, g, g.tx, g.ty, T.guardWalk * 1.15, 0.3)) { w.lights[g.jobId] = true; const r = w.lv.rooms[g.jobId]; fx(w, 'switch', r.sw, r.y1 - 1.3, 0, g.id); g.job = 'none'; g.st = 'calm'; g.waitT = 1.2; }
        break;
      }
      if (g.job === 'window') { shutting(w, g); break; }
      if (g.job === 'door') {
        const L = w.lv.doors[g.jobId]; if (!w.doors[g.jobId].open) { g.job = 'none'; g.st = 'calm'; g.waitT = 0.6; break; }
        if (goTo(w, g, g.tx, g.ty, T.guardWalk * 1.15, 0.2) || g.t > 6) { if (![w.hero, ...w.guards, ...w.hostages].some((b) => Math.abs(b.x - L.x) < 0.45 && Math.abs(b.y - L.y) < 1)) { w.doors[g.jobId].open = false; fx(w, 'door', L.x, L.y - 1); } else w.doors[g.jobId].auto = 1; g.job = 'none'; g.st = 'calm'; g.waitT = 0.8; }
        break;
      }
      if (g.waitT < 100) { const c = cash(w, g); if (goTo(w, g, g.tx, g.ty, T.guardWalk * 1.3, c ? 0.35 : 0.9) || g.t > 9) { g.waitT = 100; g.t = 0; if (c && Math.abs(w.money!.x - g.x) < 0.5) g.stoop = T.stoop; } }
      else { if (Math.floor(g.t / 0.9) % 2 === 1 && Math.floor((g.t - DT) / 0.9) % 2 === 0) g.f = -g.f; if (g.t > 2.6) { g.st = 'calm'; g.waitT = 0.3; say(w, g, 'Nothing.'); } }
      break;
    }
    case 'search': {
      if (g.stoop > 0) { pockets(w, g); break; }
      g.t += DT; g.vx = 0;
      if (g.delay > 0) { g.delay -= DT; if (g.delay < 0.2 && Math.abs(g.tx - g.x) > 0.2) g.f = Math.sign(g.tx - g.x); break; }
      if (g.job === 'body') {
        const b = w.guards[g.jobId]; if (!down(b)) { g.job = 'none'; break; }
        if (goTo(w, g, b.x, b.y, T.guardRun, 0.7)) { g.cd += DT; if (b.st === 'dead') { say(w, g, 'He\u2019s dead.'); g.job = 'none'; g.urge = 0; g.t = 0; g.cd = 0; } else if (g.cd > 2 && b.web > 0) { /* and now there's two of them */ stun(g, T.webTime); g.web = T.webTime; g.job = 'none'; g.urge = 0; g.cd = 0; say(w, g, 'I\u2019m stuck to him!'); } else if (g.cd > 2 && (b.boss || b.tied || w.titles.includes('therapy'))) { /* you've got him, and he stays got */ say(w, g, !b.tied ? 'Out cold.' : (g.id + w.tick) % 2 ? 'Anyone got scissors?' : 'Who taught him knots?'); g.job = 'none'; g.urge = 0; g.t = 0; g.cd = 0; } else if (g.cd > 2) { g.cd = 0; wake(w, b); g.job = 'none'; g.urge = 0; g.t = 0; } }
        break;
      }
      if (g.job === 'grab') {
        const q = w.hostages[g.jobId]; if (q.st !== 'free' || g.t > 9) { g.job = 'none'; g.urge = 0; g.t = 0; g.tx = g.x; break; }
        if (goTo(w, g, q.x, q.y, T.guardRun * 1.1, 0.7) && Math.abs(q.y - g.y) < 0.6 && Math.abs(q.x - g.x) < 1 && q.stair < 0) { q.st = 'held'; q.hide = false; q.vx = 0; g.job = 'none'; g.st = 'calm'; g.waitT = 1.5; g.homeY = g.y; g.a = q.x - 1.2; g.b = q.x + 1.2; say(w, g, 'Stay put.'); fx(w, 'grab', q.x, q.y - 1); }
        break;
      }
      if (!g.urge && h.sham > 0 && Math.abs(g.x - h.x) < 1.5 && Math.abs(g.y - h.y) < 0.6) { if (bait(w, g)) break; g.f = Math.sign(h.x - g.x) || g.f; break; } // has a good look
      if (g.urge && !g.scared && w.tick % 10 === 0 && !sent(w, g)) fetch(w, g);
      if (g.urge) { const c = cash(w, g); if (goTo(w, g, g.tx, g.ty, T.guardRun, c ? 0.35 : 0.8) || g.t > 12) { if (c && Math.abs(w.money!.x - g.x) < 0.5) g.stoop = T.stoop; g.urge = 0; g.t = 0; g.scared = false; } }
      else {
        const p = Math.floor(g.t / 1.7), side = (p + g.id) % 2 ? 1 : -1;
        if (g.t % 1.7 < 0.95) goTo(w, g, g.tx + side * 3, g.y, T.guardWalk * 1.4); else g.f = side;
        if (g.t > 9) { g.st = 'calm'; g.waitT = 0.4; g.aware = 0; say(w, g, 'Lost him.'); if (g.kind !== 'taker') { settleHere(w, g); knockOff(w, g); } } // never quite relaxes: he keeps watch where the trouble was
      }
      break;
    }
    case 'fight': {
      g.vx = 0; if (g.cd > 0) g.cd -= DT;
      if (h.st !== 'dead' && g.kind !== 'look' && (g.call -= DT) <= 0) callOut(w, g);
      if (h.st === 'dead') { g.aimT = 0; g.t += DT; if (g.t > 2) { g.st = 'calm'; g.waitT = 2; g.aware = 0; } break; }
      if (g.kind === 'taker' && threaten(w, g)) break;
      const bare = g.kind === 'thug' || hushed(w, g); if (g.kind === 'look' && !g.radioed && !bare) {
        if (g.aimT === 0) say(w, g, 'He\u2019s here! Send\u2014'); g.aimT += DT; if (Math.abs(h.x - g.x) > 0.2 && look) g.f = Math.sign(h.x - g.x);
        if (g.aimT >= T.radio * tempo(w).quick) { g.radioed = true; g.aimT = 0; g.cd = 0.4; fx(w, 'radio', g.x, g.y - 1.6, 0, g.id); noise(w, h.x, h.y, 60, 'radio', g.id); } break;
      }
      if (bare) {
        if (look && g.kind === 'thug' && giveUp(w, g)) break;
        const dx = h.x - g.x, close = Math.abs(dx) < 1.15 && Math.abs(h.y - g.y) < 1.2;
        if (g.aimT > 0) { g.aimT += DT; if (g.aimT >= swing(w)) { g.aimT = 0; g.cd = 0.7; fx(w, 'gswing', g.x, g.y - 1.2); if (close && dx * g.f > -0.2) { if (h.par > 0) { parry(w, g); break; } if (h.roll > 0) break; fx(w, 'punch', h.x, h.y - 1.2, 1); hurt(w, g.f); if (w.over === 1 && sent(w, g)) w.hit!.shot = true; if (h.field > 0) ram(w, g, -g.f * 11, -4); } } break; }
        if (look) { g.t = 0; g.lx = h.x; g.ly = h.y; }
        if (close && g.cd <= 0 && clear(w, g.x, g.y - 1, h.x, h.y - 0.7)) { g.f = Math.sign(dx) || g.f; if (mock(w, g)) break; g.aimT = DT; break; }
        g.t += DT; if (g.cd <= 0.3 && !(look && Math.abs(dx) < 0.8) && goTo(w, g, g.lx, g.ly, T.thugRun, 0.6) && !look || g.t > 7) { g.st = 'search'; g.t = 0; g.urge = 0; g.delay = 0.3; g.tx = g.x; g.ty = g.y; g.aware = 0.5; say(w, g, hushed(w, g) ? 'Where\u2019d he go?' : 'Come out!'); }
        break;
      }
      const need = T.aimRaise + steadies(g) * steady(w);
      if (g.kind === 'shot' && look && Math.hypot(h.x - g.x, h.y - g.y) > T.shotRange * 0.8 && g.aimT < need - T.aimLock) { g.lx = h.x; g.ly = h.y; goTo(w, g, h.x, h.y, T.guardRun * 0.7, 2); break; } // closes in before firing
      const blind = !look && g.blind > 0 && guess(w, g, g.aimT <= need - T.aimLock);
      if (look || (g.aimT > need - T.aimLock && !blind)) {
        g.t = 0; if (look) { g.lx = h.x; g.ly = h.y; g.blind = g.kind === 'shot' ? 1 : 2; if (Math.abs(h.x - g.x) > 0.15) g.f = Math.sign(h.x - g.x); }
        if (g.cd <= 0 && g.aimT < need - T.aimLock && friendInWay(w, g)) g.aimT = Math.min(g.aimT, T.aimRaise); // won't fire through a friend, until he has already committed
        else if (g.cd <= 0) {
          g.aimT += DT;
          if (g.aimT < need - T.aimLock) { const dx = h.x - g.x, dy = h.y - h.h * 0.55 - (g.y - 1.4), m = Math.hypot(dx, dy) || 1; g.adx = dx / m; g.ady = dy / m; }
          if (g.aimT >= need) { shoot(w, g); g.aimT = 0; g.cd = reloads(w, g); if (w.titles.includes('untouched') && !g.cop && w.over !== 1) { g.cd += T.rattle; say(w, g, g.id % 2 ? 'How?!' : 'I had him!'); } }
        }
      } else if (blind) { // gone dark, but he was right there a moment ago
        if (g.cd <= 0) { g.aimT += DT; if (g.aimT >= need) { shoot(w, g); g.blind--; g.aimT = 0; g.cd = reloads(w, g); if (!g.blind) say(w, g, 'Did I get him?'); } }
      } else {
        g.blind = 0; g.aimT = Math.max(0, g.aimT - DT * 2); g.t += DT;
        if (goTo(w, g, g.lx, g.ly, T.guardRun * (w.titles.includes('pacifist') ? 1.25 : 1), 0.5) || g.t > 8) { g.st = 'search'; g.t = 0; g.urge = 0; g.delay = 0.3; g.tx = g.x; g.ty = g.y; g.aware = 0.5; say(w, g, 'Where\u2019d he go?'); }
      }
      break;
    }
    case 'yield': {
      g.vx = 0; if (h.st === 'dead') { g.st = 'calm'; g.waitT = 2; break; }
      if (g.sworn) { g.quietT = 0; if (g.sermon >= 0 || g.was.pass > 0) preach(w, g); break; } // he's not changing his mind
      if (covered(w, g) || minded(w, g) || lastUp(w, g) || (w.rep < 0 && dreads(w, g))) { g.quietT = 0; if (Math.abs(h.x - g.x) > 0.3) g.f = Math.sign(h.x - g.x); } else g.quietT += DT;
      if (g.quietT >= T.nerve) { g.quietT = 0; g.sermon = -1; g.was.pass = 0; spot(w, g); } // put the gun away, or leave him alone, and he picks the bat back up
      if (g.st === 'yield' && g.sermon < 0 && Math.abs(h.x - g.x) > 0.35 && Math.hypot(h.x - g.x, h.y - g.y) < T.aimed && facing(w, g)) g.f = Math.sign(h.x - g.x); // he keeps his eyes on you
      if (g.st === 'yield' && (g.sermon >= 0 || g.was.pass > 0)) preach(w, g);
      break;
    }
    case 'threat': {
      const q = w.hostages[g.hold]; g.vx = 0; g.quietT += DT; if (look) g.quietT = 0;
      if (h.st === 'dead') { g.st = 'calm'; g.waitT = 2; break; }
      if (!q || q.st !== 'held' || Math.abs(q.x - g.x) > 6) { const n = heldNear(w, g); if (n) { g.hold = n.id; g.t = Math.max(g.t, 3); } else { g.st = 'search'; g.t = 0; g.urge = 0; g.delay = 0; g.tx = g.x; g.ty = g.y; g.aware = 0.5; } break; }
      if (Math.abs(q.x - g.x) > 0.75) goTo(w, g, q.x + Math.sign(g.x - q.x) * 0.55, g.y, T.guardRun, 0.15); if (look) g.f = Math.sign(h.x - g.x) || g.f; // backs towards them, facing you
      if (g.quietT < 1) g.t -= DT; else if (g.quietT > 2.5) g.t = Math.min(threatTime(w, T.threat), g.t + DT); // out of sight and quiet: he stops counting, then calms down
      if (g.quietT > 6) { g.st = 'calm'; g.waitT = 1; g.aware = 0; say(w, g, 'Gone. OK. OK.'); break; }
      if (g.t <= 0 && Math.abs(q.x - g.x) < 1.2) { fx(w, 'execute', g.x, g.y - 1.4); w.stats.shots++; w.ev.push({ k: 'shot', x: g.x, y: g.y - 1.2, x2: q.x, y2: q.y - 0.7, g: g.id, hit: true }); killHostage(w, q); noise(w, g.x, g.y, 60, 'shot', g.id); g.t = 3; say(w, g, 'I told you!'); }
      break;
    }
    case 'stun': { if (g.spat > 0) return spatOut(w, g); if (skate(w, g)) return; dazed(w, g); break; }
  }
  if (g.st !== 'curious' && g.waitT >= 100) g.waitT = 0.3;
  weigh(w, g);
}
/** A moment of being dazed: the same for everybody, wherever he's standing. */
export function dazed(w: World, g: Guard) {
  if (g.mind > 0 && !fast(g)) return puppet(w, g); if (g.mind > 0) g.mind = Math.max(DT / 2, g.mind - DT); if (g.cop && !g.excused && g.mind <= 0) anger(w, 1);
  g.t -= DT; if (g.ice > 0 && (g.ice -= DT) <= 0 && g.was.numb) { clean(g); return knockOut(w, g, true); } if (g.web > 0) { g.web -= DT; g.vx = 0; } if (g.frog > 0) g.frog -= DT;
  if (g.bees > 0 && stung(w, g)) return; if (g.ape > 0 && groping(w, g)) return; g.vx = toward(g.vx, 0, 8 * DT); if (g.t <= 0 && g.mind <= 0) come(w, g);
}
/** He comes round, in whatever frame of mind he went. */
function come(w: World, g: Guard) {
  if (composed(w, g)) { clean(g); return; } clean(g); const gave = g.meek && !g.desperate; g.meek = false; if (gave) { Object.assign(g, { st: 'yield', t: 0, quietT: Math.min(0, g.quietT), vx: 0, excused: false }); return; }
  if (g.cop) { g.st = 'search'; g.job = 'none'; g.t = 0; g.excused = false; } else if (g.tail) { g.st = 'search'; g.t = 0; } else if (g.boss || g.fake || g.risen || nearby(w, g)) spot(w, g); else lost(w, g);
}
/** You're still here: right beside him, or somewhere he'll see you when he looks round. */
function nearby(w: World, g: Guard): boolean {
  const h = w.hero, f = g.f; if (h.hid <= 0 && Math.abs(h.x - g.x) < 2.4 && Math.abs(h.y - g.y) < 1.2) return true; for (const q of [f, -f]) { g.f = q; if (sees(w, g) > 0) return true; } g.f = f; return false;
}
/** You've gone, and he's no idea where. He'll try wherever he saw you last. */
function lost(w: World, g: Guard) {
  const knew = g.aware >= 1 && (g.lx !== 0 || g.ly !== 0); Object.assign(g, { st: 'search', job: 'none', t: 0, urge: knew ? 1 : 0, delay: 0.5, wary: 1, seen: false, aware: 0, aimT: 0, tx: knew ? g.lx : g.x, ty: knew ? g.ly : g.y }); const p = w.place; if (g.excused && p?.halt) { if (p.asked < 3 && w.tick - p.askT > 14) { p.askT = w.tick; say(w, g, ['Why have we stopped?', 'Are we there?', 'No.'][p.asked++]); } return; } say(w, g, knew ? ['Where\u2019d he go?', 'He was right here.'][(g.id + w.tick) % 2] : ['Who did that?', 'What was that?', 'Who\u2019s there?'][(g.id + w.tick) % 3]);
}
/** As far down as there's anything to see: past the edge of whatever he's standing on, or to the far end of it. Any lower and it's his own feet. */
export function brink(w: World, g: Guard, f = g.f): number {
  const y = g.y, l: { x0: number; x1: number }[] = []; let e = g.x, wall = 30; for (const b of [...w.lv.solids, ...w.cars]) if (Math.abs(b.y0 - y) < 0.12) l.push(b); w.lv.panes.forEach((p, i) => { if (p.flat && w.panes[i].st !== 2 && Math.abs(p.y0 - y) < 0.2) l.push(p); });
  for (let on = true; on; ) { on = false; for (const b of l) { const far = f > 0 ? b.x1 : b.x0; if (b.x0 <= e + 0.3 && b.x1 >= e - 0.3 && (far - e) * f > 0.01) { e = far; on = true; } } }
  for (const b of w.lv.solids) if (b.y0 < y - 1.2 && b.y1 > y - 0.6) { const d = ((f > 0 ? b.x0 : b.x1) - g.x) * f; if (d > 0 && d < wall) wall = d; }
  const d = (e - g.x) * f; return wall < d ? Math.min(0.3, Math.atan2(1, wall)) : clamp(Math.atan2(1.4, Math.max(0, d) + 0.1), 0.12, 1.25);
}
/** The angles a sniper covers from where he's standing. Where you start isn't one of them. */
export function arc(w: World, g: Guard): [number, number] {
  const s = w.lv.start, X = (s.x - g.x) * g.f, top = brink(w, g), eye = g.y - 1.55, at = X > 0 ? Math.atan2(s.y - 0.95 - eye, X) : -9, wide = 0.1 + 0.68 / Math.max(1, Math.hypot(X, s.y - eye)); // as wide as you are, from there, and a bit over
  if (at + wide < -0.05 || at - wide > top) return [-0.05, top]; const lo = Math.max(-0.05, at + wide); return top > lo + 0.12 ? [lo, top] : [Math.min(-0.05, at - wide - 0.2), at - wide];
}
const aimAt = (g: Guard, x: number, y: number) => { const dx = x - g.x, dy = y - (g.y - 1.4), m = Math.hypot(dx, dy) || 1; g.adx = dx / m; g.ady = dy / m; };
/** He picks a place with a view and stays in it. Get out of the beam and he's got nothing. Get close and he's got less. */
function marksman(w: World, g: Guard, look: number): boolean {
  if (g.mind > 0 || !['calm', 'curious', 'search', 'fight'].includes(g.st) || (g.st === 'fight' && hushed(w, g))) return false; const h = w.hero, to = (x: number, y: number) => clamp(Math.atan2(y - (g.y - 1.55), Math.max(0.05, (x - g.x) * g.f)), -1.2, 1.4), about = () => { const b = brink(w, g); return b * (0.5 + 0.5 * Math.sin(g.t * 2.1)); };
  if (g.st === 'calm') {
    if (look) { g.waitT = Math.max(g.waitT, 0.9); g.scan = toward(g.scan, to(h.x, h.y - h.h * 0.55), 0.8 * DT); return false; }
    const [lo, hi] = arc(w, g); if (g.waitT <= 0 || w.tick < 2) { g.scan = w.tick < 2 ? hi : clamp(toward(g.scan, 0.3, 1.6 * DT), lo, hi); return false; } const k = 0.5 + 0.5 * Math.cos((clamp(g.waitT / g.wait, 0, 1) * 2 - 1) * Math.PI); g.scan = clamp(toward(g.scan, hi + (lo - hi) * k, 0.6 * DT), lo, hi); return false;
  }
  g.vx = 0; if (g.job !== 'none') { g.job = 'none'; g.urge = 0; }
  if (g.st !== 'fight') {
    g.t += DT; if (look) { g.tx = h.x; g.ty = h.y; g.t = 0; } if (Math.abs(g.tx - g.x) > 0.3) g.f = Math.sign(g.tx - g.x); { const a = to(g.tx, g.ty - 0.8), near = Math.abs(g.tx - g.x) < 0.8; if (near && !look && g.t - DT < 2.6 && g.t >= 2.6) g.f = -g.f; g.scan = toward(g.scan, look ? a : near || a > brink(w, g) ? about() /* nothing to see from here, so he has a look round */ : a, 1.3 * DT); if (!look) g.scan = Math.min(g.scan, brink(w, g)); }
    if (g.t > (g.st === 'curious' ? 3 : 6)) { say(w, g, g.st === 'curious' ? 'Nothing.' : 'Lost him.'); g.st = 'calm'; g.waitT = g.wait; g.t = g.aware = 0; } return true;
  }
  if (g.cd > 0) g.cd -= DT; if (h.st === 'dead') { g.aimT = 0; g.t += DT; if (g.t > 2) { g.st = 'calm'; g.waitT = 2; g.aware = 0; } return true; }
  if ((g.call -= DT) <= 0) callOut(w, g);
  if (look && Math.abs(h.x - g.x) < T.snipeNear && Math.abs(h.y - g.y) < 1.5) { // too long to swing round in here
    g.aimT = 0; g.t = 0; g.lx = h.x; g.ly = h.y; g.f = Math.sign(h.x - g.x) || g.f; aimAt(g, h.x, h.y - h.h * 0.55); g.scan = to(h.x, h.y - h.h * 0.55); const x = g.x - g.f * 0.45; if (free(w, x, g.y - 0.05, 1.6) && under(w, x, g.y)) { g.vx = -g.f * 2.3; g.moving = true; } return true;
  }
  const need = T.aimRaise + T.snipeSteady * steady(w), open = g.aimT < need - T.aimLock, blind = !look && g.blind > 0 && guess(w, g, open);
  if (look) { g.t = 0; g.lx = h.x; g.ly = h.y; g.blind = 1; if (Math.abs(h.x - g.x) > 0.15) g.f = Math.sign(h.x - g.x); if (open) { const dx = h.x - g.x, dy = h.y - h.h * 0.55 - (g.y - 1.4), m = Math.hypot(dx, dy) || 1; g.adx = dx / m; g.ady = dy / m; } }
  if (!g.adx && !g.ady) aimAt(g, g.lx, g.ly - 0.95); g.scan = Math.atan2(g.ady, Math.max(0.05, Math.abs(g.adx)));
  if (look || blind || !open) {
    if (g.cd > 0) return true; if (look && open && friendInWay(w, g)) { g.aimT = Math.min(g.aimT + DT, T.aimRaise); return true; } g.aimT += DT; if (g.aimT < need) return true;
    shoot(w, g); if (!look) g.blind = 0; g.aimT = 0; g.cd = reloads(w, g); if (w.titles.includes('untouched') && !g.cop && w.over !== 1) { g.cd += T.rattle; say(w, g, 'How?!'); } return true;
  }
  g.aimT = Math.max(0, g.aimT - DT * 2); g.t += DT; if (g.t > 4) { g.st = 'search'; g.t = 0; g.tx = g.lx; g.ty = g.ly; g.aware = 0.4; say(w, g, 'He\u2019s down there somewhere.'); } return true;
}
/** Room for all of him, as near as there is any: down if possible. */
export function unfold(w: World, g: Guard) {
  if (free(w, g.x, g.y - 0.01, 1.7)) return; for (let d = 0.1; d < 1.35; d += 0.1) for (const [x, y] of [[0, 1], [1, 0], [-1, 0], [0.7, 0.7], [-0.7, 0.7], [0, -1]]) if (free(w, g.x + x * d, g.y + y * d - 0.01, 1.7)) { g.x += x * d; g.y += y * d - 0.01; return; }
}
function weigh(w: World, g: Guard) {
  if (g.sucked) { g.vy = 0; g.top = g.y; return; } // it's got him
  if (w.lv.out?.sea !== undefined && g.stair < 0 && floats(w, g)) return;
  if (g.float > 0) { // up he goes
    g.float -= DT; g.vx = 0; g.vy = 0; if (nudged(w, g)) return; const y = g.y - DT * 3.2; if (g.st !== 'stun') g.float = 0; else if (free(w, g.x, y, 1.7)) g.y = y; g.top = Math.min(g.top, g.y); if (g.float > 0) return; g.top = g.y + 9; g.float = -1; }
  if (g.float < 0) { g.vy += T.gravity * DT; if (!move(w, g, 1.7, false).floor) return; g.float = 0; g.top = g.y; fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 6, 'thud', g.id); if (g.st === 'stun') { if (g.lead) knockOut(w, g, false); else soon(g, 1.6); } g.lead = false; return; }
  g.vy = Math.min(g.vy + T.gravity * DT, 26); if (g.st === 'stun') tip(w, g); if (move(w, g, 1.7, false).floor && g.stair < 0) fallen(w, g); }

// ---------------------------------------------------------------- one sixtieth of a second

/** Tied to a chair. Work at the ropes while nobody's looking, or snap them and have everybody look. */
function ropes(w: World, c: Cmd): Cmd {
  const h = w.hero, up = () => { h.st = 'ground'; h.h = 1.7; h.t = 0; h.pull = 0; }; h.vx = 0;
  if (c.leap) { up(); fx(w, 'burst', h.x, h.y - 0.7, h.f); fx(w, 'snapped', h.x, h.y - 0.9); noise(w, h.x, h.y, 13, 'smash'); return { mx: 0, my: 0, leap: c.leap }; }
  if (h.pull < 0) h.pull = Math.min(0, h.pull + DT); const on = h.pull >= 0 && (Math.abs(c.mx) > 0.3 || Math.abs(c.my) > 0.3); if (h.pull >= 0) h.pull = on ? 1 : 0;
  if (on) {
    h.st = 'ground'; const g = w.guards.find((o) => upright(o) && o.stair < 0 && o.st !== 'stun' && Math.hypot(o.x - h.x, o.y - h.y) < 11 && sees(w, o) === 2); h.st = 'bound';
    if (g) { h.tie = Math.max(0, h.tie - 0.34); h.pull = -1.1; say(w, g, ['Sit still.', 'Oi. Hands.', 'I can see you.'][w.tick % 3]); fx(w, 'curious', g.x, g.y, 0, g.id); }
    else { if (w.tick % 24 === 0) fx(w, 'wriggle', h.x, h.y - 0.7); if ((h.tie += (DT / (w.lv.trap ? T.trapKnot : T.knot)) * (has(w, 'p.knots') ? 3 : 1)) >= 1) { up(); fx(w, 'freed', h.x, h.y - 0.9); } }
  }
  return { mx: 0, my: 0, pick: c.pick, cast: c.cast };
}
/** Every so often somebody looks in on you. If you're not there, the lights go on and everyone hears about it. */
function checks(w: World) {
  const s = w.lv.start, h = w.hero; if (w.loose || w.stats.spotted) { w.loose = true; return; }
  if (w.checker < 0) { if ((w.check -= DT) > 0) return; w.check = 0; const l = w.guards.filter((g) => upright(g) && g.stair < 0 && g.mind <= 0 && (g.st === 'calm' || g.st === 'curious')).sort((a, b) => Math.hypot(a.x - s.x, (a.y - s.y) * 3) - Math.hypot(b.x - s.x, (b.y - s.y) * 3))[0]; if (!l) return; w.checker = l.id; Object.assign(l, { st: 'search', job: 'none', t: 0, urge: 1, delay: 0.3, tx: s.x + Math.sign(l.x - s.x || 1) * 2.5, ty: s.y }); fx(w, 'checking', l.x, l.y - 2, 0, l.id); return; }
  const g = w.guards[w.checker]; if (!upright(g) || (g.st !== 'search' && g.st !== 'curious')) { w.checker = -1; w.check = 6; return; } if (g.stair >= 0 || Math.abs(g.y - s.y) > 0.6 || Math.abs(g.x - s.x) > 5 || !clear(w, g.x, g.y - 1.5, s.x, s.y - 0.8)) return;
  if (h.st === 'bound' || w.guards.some((o) => o.tied && Math.hypot(o.x - w.lv.start.x, o.y - w.lv.start.y) < 0.6)) { /* or somebody is */ say(w, g, 'Still here. Good.'); w.checker = -1; w.check = (T.checkIn / 2) * tempo(w).wait; g.st = 'calm'; g.urge = 0; g.waitT = 1; return; }
  w.loose = true; say(w, g, w.lv.jail === 'cells' ? 'He\u2019s out! Lock it down!' : 'He\u2019s gone! Find him!'); fx(w, 'loose', g.x, g.y - 1.6, 0, g.id); w.lights.forEach((_, i) => { if (w.blown[i] <= 0) w.lights[i] = true; });
  for (const o of w.guards) if (upright(o) && (o.st === 'calm' || o.st === 'curious')) { o.wary = 1; o.waitT = 0; }
}
export function step(w: World, c: Cmd) {
  const jump = fright(w); w.tick++; w.ev.length = 0; w.plan = !!c.plan;
  w.hero.px = w.hero.x; w.hero.py = w.hero.y; if (w.bead) { stepBead(w, c.cast && [c.cast[0], c.cast[1]], c.pick === 'quick'); stepWreck(w, true); return; }
  const h = w.hero; if (w.lab) stepLab(w); if (h.gunCd > 0) h.gunCd -= DT;
  for (const k of Object.keys(h.wait) as PowerId[]) if (h.wait[k]! > 0) h.wait[k] = h.wait[k]! - DT * (POWERS[k].from === 'occult' ? (lightAt(w, h.x, h.y) === 'lit' ? 0.6 : lightAt(w, h.x, h.y) === 'dark' ? 2 : 1) : 1) * (!AMMO[k] && real(k) && w.titles.includes('super') ? 1.7 : 1); if (h.hunt > 0) h.hunt -= DT; for (let i = 0; i < w.blown.length; i++) if (w.blown[i] > 0) w.blown[i] -= DT;
  if (h.st === 'ground' || h.st === 'stairs') h.fuel = Math.min(1, h.fuel + DT / T.flyRefill);
  stepBox(w); if (h.sham > 0) { const lay = T.shamTime - h.sham; h.sham = Math.max(0.001, h.sham - DT); if (h.sham <= 0.001 || (lay > 0.4 && (Math.abs(c.mx) > 0.3 || Math.abs(c.my) > 0.3 || c.leap || c.use || c.hit || c.cast || c.draw || c.shoot || (c.pick && c.pick !== 'sham')))) rise(w); else if (c.pick !== 'sham') c = { mx: 0, my: 0 }; if (h.sham > 0) h.h = 0.5; }
  if (h.pan > 0 && (h.pan -= DT) <= 0) fx(w, 'unhide', h.x, h.y - 1); if (h.guise <= 0) h.clip = false; if (h.hi > 0) h.hi -= DT; else if (h.guise > 0 && !h.clip && has(w, 'guise.close') && !odd(h)) { const g = w.guards.find((o) => fair(w, o) && !o.cop && o.st !== 'stun' && Math.abs(o.y - h.y) < 0.6 && Math.abs(o.x - h.x) < 2.1 && (h.x - o.x) * o.f > 0); if (g) { h.hi = 3.2; fx(w, 'evening', h.x, h.y - 1.7, (w.tick + g.id) % 5, g.id); greeted(w, g, (w.tick + g.id) % 5); } }
  if (w.show && h.stop <= 0) stepShow(w); if (w.nick && h.stop <= 0) stepNick(w); if (w.mob && h.stop <= 0) stepMob(w); if (w.place && h.stop <= 0) stirs(w, !!(c.mx || c.my || c.leap || c.use || c.hit || c.pick || c.cast || c.draw || c.shoot) || w.ghost); if (w.place?.sw) c = { mx: 0, my: 0 }; if (lecture(w)) c = monologue(w, c); if (h.st === 'bound' && !h.soul) c = ropes(w, c); if (w.v.held > 0 || w.v.line) c = stuckIn(w, c); if (h.soul) c = drift(w, c); if (h.nook >= 0) c = tucked(w, c); if (w.lv.jail && !w.over && !lecture(w)) checks(w);
  if (c.pick) spend(w, c.pick, () => pickPower(w, c.pick!)); if (c.cast && w.hole && !w.hole.out && !h.tool && h.st !== 'dead') spitOut(w, c.cast[0], c.cast[1]); else if (c.cast) spend(w, h.tool, () => castPower(w, ...c.cast!));
  if (c.draw && h.st !== 'dead' && h.st !== 'bound' && has(w, 'p.gun')) { h.gun = !h.gun; h.tool = null; fx(w, h.gun ? 'draw' : 'holster', h.x, h.y - 1.2); }
  if (c.shoot) pull(w, c.shoot[0], c.shoot[1]);
  c = scoped(w, c); if (!follow(w, c)) stepHero(w, c); heroKit(w);
  if (h.gun && h.st === 'ground' && Math.abs(h.vx) < 0.1) { const y = w.guards.find((g) => g.st === 'yield' && Math.abs(g.x - h.x) > 0.3 && covered(w, g)); if (y) h.f = Math.sign(y.x - h.x); }
  if (h.giant > 0 && (h.giant -= DT) <= 0) fx(w, 'unhide', h.x, h.y - 1);
  if (h.tiny > 0 && (h.tiny -= DT) <= 0) { if (free(w, h.x, h.y - 0.001, 1.1)) { h.tiny = 0; if (h.h < 1.1) h.h = 1.1; fx(w, 'unhide', h.x, h.y - 1); if (has(w, 'shrink.big')) { fx(w, 'slam', h.x, h.y); noise(w, h.x, h.y, 9, 'thud'); for (const g of w.guards) if (fair(w, g) && Math.hypot(g.x - h.x, g.y - h.y) < 3.2 && clear(w, h.x, h.y - 0.5, g.x, g.y - 0.9)) ram(w, g, (Math.sign(g.x - h.x) || 1) * 11, -5); } } else h.tiny = DT; }
  if (h.stop > 0) { // nothing else moves, not even the clock
    if ((h.stop -= DT) > 0 && !w.over) { for (const b of [...w.guards, ...w.hostages, ...w.goats, ...w.chairs, ...w.crew, ...(w.pal ? [w.pal] : []), ...(w.drone ? [w.drone] : [])]) { b.px = b.x; b.py = b.y; } if (has(w, 'stop.daze')) for (const g of w.guards) if (!g.dizzy && fair(w, g) && g.mind <= 0 && g.st !== 'yield' && Math.abs(g.x - h.x) < 0.6 && Math.abs(g.y - h.y) < 1.2) { g.dizzy = true; fx(w, 'tagged', g.x, g.y - 1.2, 0, g.id); } if (!w.entered && roomAt(w.lv, h.x, h.y - 0.8) >= 0) w.entered = w.tick; stepWreck(w, true); return; }
    h.stop = 0; fx(w, 'unstop', h.x, h.y - 0.9); release(w); for (const g of w.guards) if (g.dizzy) { g.dizzy = false; if (upright(g)) stun(g, 2.5); }
  }
  w.magic = true; fates(w); if (h.crawl > 0) h.crawl -= DT; if (h.par > 0) h.par -= DT; if (h.guise > 0 && (h.guise -= DT) <= 0) fx(w, 'unhide', h.x, h.y - 1); if (h.haste > 0 && (h.haste -= DT) <= 0) { wallOut(w); if (has(w, 'x.boom')) sonic(w); } if (h.hid > 0 && (h.hid -= DT) <= 0) fx(w, 'unhide', h.x, h.y - 1); if (h.field > 0) h.field -= DT; if (h.phase > 0 && (h.phase -= DT) <= 0) { if (free(w, h.x, h.y - 0.001, Math.min(h.h, 1.1))) { h.phase = 0; fx(w, 'unhide', h.x, h.y - 1); } else h.phase = DT; } // never inside a wall
  for (let i = 0; i < w.ambush.length; i++) if (w.ambush[i] > -9) w.ambush[i] -= DT;
  if (h.haste > 0 && has(w, 'x.live')) for (const g of w.guards) if (fair(w, g) && g.st !== 'stun' && g.st !== 'yield' && Math.abs(g.x - h.x) < 1 && Math.abs(g.y - h.y) < 1.2) { w.ev.push({ k: 'beam', what: 'bolt', x: h.x, y: h.y - 1, x2: g.x, y2: g.y - 1 }); if (has(w, 'volt.out') && w.tick - w.x.flat > 240) { w.x.flat = w.tick; knockOut(w, g, true); } else stun(g, 3.5); fx(w, 'zapped', g.x, g.y - 1, 0, g.id); }
  if (h.phase > 0 && has(w, 'phase.touch')) for (const g of w.guards) if (fair(w, g) && g.ice <= 0 && Math.abs(g.x - h.x) < 0.45 && Math.abs(g.y - h.y) < 1) knockOut(w, g, true);
  for (const s of w.smoke) { s.t -= DT; if (has(w, 'smoke.gas') && !s.steam && !s.dust) for (const g of w.guards) if (fair(w, g) && g.ice <= 0 && Math.hypot(g.x - s.x, g.y - 0.9 - s.y) < s.r && (g.gas += DT) > 1.3) knockOut(w, g, true); } if (w.smoke.some((s) => s.t <= 0)) w.smoke = w.smoke.filter((s) => s.t > 0);
  w.magic = false; snuffing(w); stepWoes(w, jump); mission(w); if (w.over && w.dying) bleed(w); cameras(w); villainy(w); standIn(w); if (h.hush > 0 && (h.hush -= DT) <= 0) fx(w, 'unhide', h.x, h.y - 1);
  if (h.kit.includes('rewind') && !w.ghost && w.tick % 15 === 0 && !w.over && !lecture(w)) { const s = cloneWorld(w); s.past = []; w.past = [...w.past, s].slice(-26); }
  const crawl = (h.haste > 0 || h.dread > 0) && w.tick % Math.round(T.speedSlow) !== 0; // super speed: everyone else gets one tick in six
  w.magic = true; stepWonders(w); stepFeats(w); stepDying(w); stepPairs(w);
  if (!crawl || h.mount >= 0) stepGoats(w); stepChairs(w, crawl); if (!crawl) { stepPal(w); stepDrone(w, (g) => { if (has(w, 'drone.out') && !w.drone!.hit) knockOut(w, g, true); else stun(g, 3); w.drone!.hit = true; if (has(w, 'x.paps')) snap(w, g); }); } w.magic = false; if (w.siege && !crawl) stepSiege(w); if (w.courier && !crawl) stepCourier(w);
  if (w.meets.length && !crawl) stepMeets(w);
  for (const g of w.guards) if (!crawl || g.st === 'pinned' || g.st === 'held') { g.px = g.x; g.py = g.y; stepGuard(w, g); } w.x.who = -1; if (w.zoo && !crawl) stepPens(w); w.magic = true; stepBeasts(w); stepSnags(w); lateSpoils(w); stepWreck(w, crawl); scores(w); gossip(w); if (crawl && !w.over) return;
  police(w); stepHit(w); stepTrap(w); if (w.over) for (const g of w.guards) if (g.risen) lie(w, g); // the dead are counted as dead
  for (const q of w.hostages) { q.px = q.x; q.py = q.y; stepHostage(w, q); }
  if (!w.entered && !early(w) && (roomAt(w.lv, w.hero.x, w.hero.y - 0.8) >= 0 || w.stats.spotted)) w.entered = w.tick;
  w.doors.forEach((d, i) => {
    if (d.auto <= 0 || !d.open) return; d.auto -= DT; const L = w.lv.doors[i];
    if (d.auto <= 0) { const busy = [w.hero, ...w.guards, ...w.hostages].some((b) => Math.abs(b.x - L.x) < 0.5 && b.y > L.y - 2.4 && b.y < L.y + 0.4); if (busy) d.auto = 0.4; else { d.open = false; fx(w, 'door', L.x, L.y - 1); } }
  });
}

/** All the evidence is in: they'll be arrested by morning, and nobody had to touch them. */
export const caught = (w: World) => w.lv.goal?.proof !== undefined && w.items.slice(w.lv.goal.proof).every(Boolean);
/** Is the job done? Everyone down counts, unless there are bombs, or it's still walking. Otherwise it's whatever you came for, and then you have to get out. */
function mission(w: World) {
  if (w.stats.spotted > 1) lose(w, 'ghost'); const k = w.lv.goal?.k, H2 = w.hostages, late = w.place?.crash ?? 0; if (w.over) return; if (k === 'stop' && !w.done && !late) panels(w);
  if (!w.done && ((w.cleared && k !== 'bomb' && k !== 'stop' && !escaped(w)) || caught(w) || (k === 'free' && w.dying?.k !== 'hostage' && H2.some((q) => q.st === 'safe') && H2.every((q) => q.st === 'safe' || q.st === 'dead')) || ((k === 'steal' || k === 'bomb' || k === 'courier' || (k === 'stop' && !late)) && w.items.every(Boolean)) || !!w.siege?.safe || ((k === 'boss' || k === 'lord') && w.guards.some((g) => g.boss) && w.guards.every((g) => !g.boss || down(g))))) { w.done = w.tick; if (!w.cleared) fx(w, 'done', w.hero.x, w.hero.y); if (k === 'stop') stops(w, w.hero.x, w.hero.y); }
  const dt = w.hero.haste > 0 ? DT / T.speedSlow : DT; if ((k !== 'bomb' && k !== 'stop') || w.done || w.lv.training || w.plan) return; if (late) { const far = ahead(w); w.place!.crash += dt; if (vanish(w)) return; if (far > 0 && ahead(w) <= 0) fx(w, 'crunch', w.lv.out!.mech!.f > 0 ? w.lv.building.x1 : w.lv.building.x0, -1); if (w.place!.crash < CRUNCH) return; } else if (!w.fuse) { if (w.stats.spotted) { w.fuse = fuse(w); fx(w, 'armed', w.hero.x, w.hero.y); } return; }
  if (!late) { const a = Math.ceil(w.fuse); w.fuse = Math.max(0, w.fuse - dt); if (Math.ceil(w.fuse) !== a && (a <= 11 || a % 10 === 1)) fx(w, 'fuse', w.hero.x, w.hero.y, a - 1); if (w.fuse > 0) return; if (k === 'stop') { w.place!.crash = dt; fx(w, 'toolate', w.hero.x, w.hero.y); return; } }
  w.boom = true; const B = w.lv.building, h = w.hero; for (const q of k === 'stop' ? [0, 9, 20].map((d) => ({ x: w.lv.out!.mech!.f > 0 ? B.x1 - d : B.x0 + d, y: -d * 0.3 })) : w.lv.items!) fx(w, 'boom', q.x, q.y - 1, 6); for (const g of w.guards) if (!down(g) && g.st !== 'away' && g.x > B.x0 - 1 && g.x < B.x1 + 1) { if (!g.cop && !g.tail) w.stats.friendly++; kill(w, g, 'burn', false); } else if (g.st === 'ko' && g.x > B.x0 - 1 && g.x < B.x1 + 1) { g.st = 'dead'; w.stats[g.cop ? 'copLost' : 'friendly']++; } for (const p of team(w)) if (p.st === 'up' && p.x > B.x0 - 1 && p.x < B.x1 + 1 && (h.x < B.x0 - 1.5 || h.x > B.x1 + 1.5)) hitPal(w, p, 1, 9); for (const q of H2) if (q.st === 'held' || q.st === 'free') killHostage(w, q);
  if (h.field <= 0 && h.phase <= 0 && h.x > B.x0 - 1.5 && h.x < B.x1 + 1.5 && h.y > B.y0 - 1) { h.st = 'dead'; h.t = 0; h.vy = -6; w.over = 1; fx(w, 'death', h.x, h.y, 1); } else w.over = 3;
}

export interface Forecast {
  /** Throwing him again will kill him. */ fatal?: boolean;
  pts: [number, number][]; end: 'land' | 'pin' | 'cling' | 'mantle' | 'fall' | 'dead' | /** Off the thing, and it won't wait. */ 'off'; guard: number; /** Who'll catch you and throw you back, and how far along that is. */ caught?: number; turn?: number; /** On the road: where the thing you'll land on will be by then. */ on?: { n: number; x: number };
  noises: { x: number; y: number; r: number }[]; x: number; y: number; vel: [number, number];
}
/** Where will this leap really go? Runs the actual game forward on a copy, so it cannot disagree with it. */
export function forecast(w: World, vel: [number, number]): Forecast {
  const c = cloneWorld(w), out: Forecast = { pts: [[c.hero.x, c.hero.y - 0.7]], end: 'fall', guard: -1, noises: [], x: 0, y: 0, vel };
  step(c, { mx: 0, my: 0, leap: vel });
  for (let i = 0; i < 150; i++) {
    out.pts.push([c.hero.x, c.hero.y - (c.hero.st === 'ground' ? 0.3 : 0.55)]);
    for (const e of c.ev) if (e.k === 'noise' && (e.what === 'glass' || e.what === 'thud' || e.what === 'smash' || e.what === 'crash' || e.what === 'door' || e.what === 'scuffle')) out.noises.push({ x: e.x, y: e.y, r: e.r }); else if (e.k === 'fx' && e.name === 'heave') { out.caught = e.g; out.turn = out.pts.length; }
    const s = c.hero.st; if (c.place?.off) { out.end = craft(c.lv) ? 'off' : 'dead'; break; }
    if (s !== 'air' && !(s === 'ground' && (c.hero.leapt || c.hero.seat >= 0) && Math.abs(c.hero.vx) > (c.hero.seat >= 0 ? 2.5 : 0.5))) { out.end = s === 'pin' ? 'pin' : s === 'cling' || s === 'climb' ? 'cling' : s === 'mantle' ? 'mantle' : s === 'dead' ? 'dead' : 'land'; out.guard = c.hero.g; if (c.hero.tumble > 0) { const q = c.lv.stairs[c.hero.stair]; out.pts.push([q.x0, q.y0 - 0.55]); c.hero.x = q.x0; c.hero.y = q.y0; } if (s === 'mantle') { c.hero.x = c.hero.mx1; c.hero.y = c.hero.my1; } break; }
    step(c, { mx: 0, my: 0 });
  }
  if (c.lv.out?.road) { const h = c.hero, l = out.end === 'dead' ? [] : c.cars.map((s) => ({ s, d: Math.max(s.x0 - h.x, h.x - s.x1, 0) + Math.max(s.y0 - h.y, h.y - s.y1, 0) })).sort((a, b) => a.d - b.d); if (l[0]?.d < 0.6 && l[0].s.n !== undefined) out.on = { n: l[0].s.n, x: rearOf(c.lv.out.road.cars[l[0].s.n], c.place!.t) }; }
  out.x = c.hero.x; out.y = c.hero.y; return out;
}
/** Something big goes through the glass here. */
export function crash1(w: World, x: number, y: number, f: number) { w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && Math.abs((p.x0 + p.x1) / 2 - x) < 0.5 && p.y1 > y - 1.4 && p.y0 < y) breakPane(w, i, x, y - 0.8, f * 9, 0); }); }
