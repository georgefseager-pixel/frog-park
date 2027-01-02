/** Everyone else, and what goes on between you and them. Joins their rules to what you see and hear. */
import { type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { typeOf, type TypeKey } from './items/catalogue';
import type { Journey } from './journey';
import { Breath } from './life/breath';
import type { Sensed } from './life/gauges';
import { Arms } from './player/arms';
import { Leg } from './player/leg';
import { makeRng } from './rng';
import type { Sound } from './sound';
import { FIGHT, NOISE_METRES, WEATHER, ZOMBIES } from './tuning';
import type { World } from './world/world';
import { Crowd } from './zombies/crowd';
import { Horde, type Landed } from './zombies/horde';
import { awayFrom, type SavedZombie, type Zombie } from './zombies/mind';
import { WINDOW, type Spot } from './zombies/nav';

export type You = Spot & {
  readonly yaw: number;
  /** Looking into something, so not watching your back. */
  readonly busy: boolean;
  /** What's in your hands, if it's something to hit people with, and whether they're full of something else. */
  readonly weapon: TypeKey | null;
  readonly laden: boolean;
  /** Carrying a light that's on. */
  readonly lit?: boolean;
  /** How far through a step you are, and how fast you're going. */
  readonly stride: number;
  readonly pace: number;
  /** Which rooms you can see into, with -1 for outside, or null while none of them are being drawn. */
  readonly seen: { has(room: number): boolean } | null;
  /** In the van, and how fast it's going, or null on foot. */
  readonly driving: number | null;
};

/** A sound that's worth a mark at the edge of the screen for a moment. */
type Heard = { readonly at: Spot; readonly strength: number; readonly hunting: boolean; readonly seen: boolean; left: number };
const HEARD_SECONDS = 1.3;

export type Hooks = {
  /** One of them has hold of you. */
  readonly grabbed: (from: Zombie) => void;
  /** And has bitten you, or another has clawed at you while it holds you. */
  readonly hurt: (from: Zombie, how: 'bite' | 'claw') => void;
  /** One is about to go for you, and you've got your head in a drawer. */
  readonly caught: (from: Zombie) => void;
  /** You've hit something, and felt it. Which side it came from is -1 or 1, or 0 for straight down. */
  readonly jarred: (hard: number, side: number) => void;
  /** What you're holding has found somebody, which does it no good. */
  readonly struck: () => void;
  /** A door or a window has just been broken in. */
  readonly broken: (gate: number) => void;
  /** And one's been hit, whether or not it held. */
  readonly splintered: (door: number, through: boolean) => void;
  /** One of them is beating on the van, with you in it. */
  readonly beaten: (by: Zombie) => void;
};

/** One of them with its hands on you, and how close you are to getting it off. */
export type Grip = { readonly zombie: Zombie; struggle: number; since: number };
type Blow = { readonly with: TypeKey | 'boot' | null; readonly side: number; left: number };

export class Danger {
  readonly horde: Horde;
  readonly #hooks: Hooks;
  readonly crowd = new Crowd();
  readonly arms = new Arms();
  readonly leg = new Leg();
  #you: You;
  #heard: Heard[] = [];
  readonly breath = new Breath();
  #grip: Grip | null = null;
  /** Seconds before another one can get hold of you. */
  #clear = 0;
  /** Seconds until you can shove or swing again, and whether you've asked to. */
  #rest = 0;
  #asked: 'swing' | 'shove' | 'stomp' | null = null;
  #askedFor = 0;
  /** One that's on its way, and hasn't got there yet. */
  #blow: Blow | null = null;
  /** What you're stamping on, and for how much longer you're watching your feet. */
  #trodden: { readonly zombie: Zombie; left: number } | null = null;
  #side = 1;
  /** For a moment after a blow lands, nothing moves. */
  #stopped = 0;
  #puff = 0;
  #sensed: Sensed[] = [];

  constructor(
    readonly world: World,
    readonly journey: Journey,
    readonly sound: Sound,
    you: You,
    hooks: Hooks,
    /** For trying things out with nobody about. */
    readonly calm = false,
  ) {
    this.#hooks = hooks;
    this.#you = you;
    const near = (zombie: Zombie) => this.#seen(zombie);
    this.horde = new Horde(
      world,
      makeRng(journey.seed * 71 + journey.trips * 131 + 5),
      {
        grab: (zombie) => this.#grabbed(zombie),
        bite: (zombie) => {
          if (this.#grip?.zombie === zombie) this.#hurt(zombie, 'bite');
        },
        cry: (zombie, cry) => {
          sound.cry(cry, zombie.look, zombie, near(zombie));
          if (cry !== 'hurt' && cry !== 'fall' && cry !== 'bite') this.#hear(zombie, cry === 'murmur' ? 0.5 : 0.9, zombie.hunting, near(zombie));
          if (cry === 'attack' && this.#you.busy) hooks.caught(zombie);
        },
        thump: (gate, zombie, came) => {
          const glass = gate >= WINDOW;
          const at = glass ? world.windows.plans[gate - WINDOW]! : world.plan.doors[gate]!;
          const here = near(zombie) || this.#close(at);
          if (glass) came === 'through' ? sound.glass(at, here) : sound.rattle(at, here);
          else {
            sound.thump(at, here);
            if (came !== 'held') hooks.splintered(gate, came === 'through');
            if (came === 'through') sound.doorFalls(at, here);
            else if (came === 'hurt') sound.splinter(at, here, world.doors.hurtOf(gate));
          }
          if (came === 'through') hooks.broken(gate);
          this.#hear(at, 0.9, zombie.hunting, near(zombie));
        },
        beat: (zombie) => {
          this.#hear(zombie, 0.9, true, near(zombie));
          hooks.beaten(zombie);
        },
      },
      calm ? [] : (journey.zombies ?? []),
    );
    this.horde.mood = journey.mood;
    if (!calm) this.horde.warm();
    if (calm || journey.zombies) return;
    if (journey.site === 'street') this.horde.settle(journey.trips, you);
  }

  save(): SavedZombie[] {
    return this.horde.save();
  }

  /** `often` is for noises that go on and on: how much each one counts towards bringing somebody new. */
  noise(at: Spot, metres: number, often = 1): void {
    this.horde.noise(at, metres, often);
  }

  /** Whether there's one near enough, and somewhere you can see. */
  get inSight(): boolean {
    return this.horde.zombies.some((zombie) => awayFrom(zombie, this.#you) < 9 && this.#seen(zombie));
  }

  /** Whether one is in a place you can see into, so nothing muffles it. */
  #seen(zombie: Zombie): boolean {
    return this.#you.seen?.has(this.horde.roomOf(zombie)) ?? false;
  }

  /** In the room with you, or as good as. */
  #close(at: Spot): boolean {
    return awayFrom(at, this.#you) < 3.2;
  }

  #hear(at: Spot, strength: number, hunting: boolean, seen: boolean): void {
    const reach = 15 * (1 - WEATHER.rainHides * 0.6 * this.horde.weather.rain);
    const level = strength * (1 - awayFrom(at, this.#you) / reach);
    if (level > 0.08) this.#heard.push({ at: { x: at.x, z: at.z, y: at.y ?? 0 }, strength: level, hunting, seen, left: HEARD_SECONDS });
  }

  // You ---------------------------------------------------------------------------------

  /** One of them has reached you. The first gets hold of you, and the rest do what they can. */
  #grabbed(zombie: Zombie): boolean {
    if (this.#you.driving !== null) return false;
    if (this.#grip) {
      this.#hurt(zombie, 'claw');
      return false;
    }
    if (this.#clear > 0) return false;
    this.#grip = { zombie, struggle: 0, since: 0 };
    this.#blow = this.#asked = this.#trodden = null;
    this.#rest = 0;
    this.sound.grab();
    this.noise(this.#you, NOISE_METRES.struggle);
    this.#hooks.grabbed(zombie);
    return true;
  }

  /** Never two at once: you get to see what each one did to you. */
  #hurt(zombie: Zombie, how: 'bite' | 'claw'): void {
    if (this.#sore > 0) return;
    this.#sore = FIGHT.sore;
    this.#hooks.hurt(zombie, how);
  }
  #sore = 0;

  /** Who has hold of you, if anyone has. */
  get grip(): Readonly<Grip> | null {
    return this.#grip;
  }

  /** Whether one has hold of you, or could this moment. */
  get close(): boolean {
    return !!this.#grip || this.#standing;
  }

  /** What the red button says when one of them is close enough to matter, or null. */
  get move(): 'Push off' | 'Shove' | 'Swing' | 'Stomp' | null {
    if (this.#grip) return 'Push off';
    if (!this.#you.weapon && this.#underfoot && !this.#standing) return 'Stomp';
    return this.#pressing ? (this.#you.weapon ? 'Swing' : 'Shove') : null;
  }

  /** And what the smaller one says: the next best thing you could do. */
  get other(): 'Shove' | 'Stomp' | null {
    const { move } = this;
    if (!move || move === 'Push off') return null;
    if (move === 'Stomp') return this.#pressing ? 'Shove' : null;
    if (this.#underfoot && !(move === 'Swing' && this.#standing)) return 'Stomp';
    return move === 'Swing' ? 'Shove' : null;
  }

  /** Whether there's one on the floor in front of you, and one on its feet. */
  get #underfoot(): boolean {
    return !this.#you.laden && this.horde.underfoot(this.#you, this.#you.yaw).length > 0;
  }
  get #standing(): boolean {
    return this.horde.before(this.#you, this.#you.yaw, ZOMBIES.fightable).length > 0;
  }

  /** What you're bringing your foot down on, if you are. */
  get treading(): Spot | null {
    return this.#trodden && this.horde.treadOn(this.#trodden.zombie, this.#you);
  }

  get #pressing(): boolean {
    const you = this.#you;
    const near = this.horde.threat(you, false);
    return (!!near && near.away < ZOMBIES.menace && this.#seen(near.zombie)) || this.horde.before(you, you.yaw, ZOMBIES.fightable, !!you.weapon).length > 0;
  }

  /** Whether one is after you, and close enough that you'd want to let go of things. */
  get chased(): boolean {
    const near = this.horde.threat(this.#you);
    return !!near && near.zombie.hunting && near.away < ZOMBIES.closing;
  }

  /** Whether any of them has an idea where you are. */
  get known(): boolean {
    return this.horde.zombies.some(({ roused }) => roused);
  }

  /** Does whatever the red button says, as soon as you can, or the `other` one. */
  fight(other = false): void {
    if (this.#grip) this.#pushOff(this.#grip);
    else {
      const says = other ? (this.other ?? 'Shove') : this.move;
      this.#asked = says === 'Stomp' ? 'stomp' : says === 'Shove' || !this.#you.weapon ? 'shove' : 'swing';
      this.#askedFor = FIGHT.eager;
    }
  }

  /** Clears a doorway so that its door will shut, if that can be done by leaning on it. */
  slam(door: number): boolean {
    const { breath } = this;
    const caught = this.horde.slam(door, this.#you, 0.55 + 0.45 * breath.strength);
    if (!caught?.length) return !!caught;
    breath.spend(FIGHT.shove);
    this.#rest = FIGHT.shoveRests;
    this.arms.go('shove', 0.38);
    this.sound.shove(true);
    this.noise(this.#you, NOISE_METRES.shove);
    this.#hooks.jarred(0.5, 0);
    return true;
  }

  #pushOff(grip: Grip): void {
    const { breath, sound } = this;
    grip.struggle += FIGHT.push * (0.62 + 0.38 * breath.strength);
    breath.spend(FIGHT.struggle);
    grip.zombie.struck++;
    const { x, z, y = 0 } = this.#you;
    const far = Math.max(awayFrom(grip.zombie, this.#you), 0.01);
    grip.zombie.blow = { way: { x: (grip.zombie.x - x) / far, z: (grip.zombie.z - z) / far }, hard: 0.42, side: Math.random() - 0.5, high: false };
    sound.struggle();
    this.arms.go('heave', 0.24);
    if (grip.struggle < 1) return;
    this.#grip = null;
    this.#clear = FIGHT.clear;
    this.horde.push(grip.zombie, { x, z, y }, 0.55 + 0.45 * breath.strength);
    sound.shove(true);
    this.arms.go('shove', 0.5);
    this.#rest = 0.25;
  }

  #stepFight(dt: number): void {
    this.#rest -= dt;
    this.#clear -= dt;
    this.#sore -= dt;
    const { breath, arms } = this;
    const grip = this.#grip;
    if (grip) {
      grip.since += dt;
      grip.struggle = Math.max(0, grip.struggle - FIGHT.slips * dt);
      if (grip.zombie.mood !== 'hold' && grip.since > 0.1) {
        this.#grip = null;
        this.#clear = FIGHT.clear;
      }
      return;
    }
    if (this.#trodden && (this.#trodden.left -= dt) < 0) this.#trodden = null;
    const blow = this.#blow;
    if (blow && (blow.left -= dt) <= 0) {
      this.#blow = null;
      this.#land(blow);
    }
    // Ask a moment too soon and it still counts, but not a whole swing ahead.
    if ((this.#askedFor -= dt) < 0) this.#asked = null;
    if (!this.#asked || this.#rest > 0) return;
    const { weapon } = this.#you;
    const tired = breath.spent;
    const slow = tired ? FIGHT.slow : 1;
    const swings = this.#asked === 'swing' && !!weapon;
    const [under] = this.#asked === 'stomp' ? this.horde.underfoot(this.#you, this.#you.yaw) : [];
    const stomps = this.#asked === 'stomp';
    this.#asked = null;
    if (stomps) {
      // It may have got up.
      if (!under) return;
      const to = this.horde.treadOn(under, this.#you);
      const away = awayFrom(to, this.#you);
      // Further off, you have to get there first.
      const wait = Math.max(away - FIGHT.stompFrom - 0.3, 0) / FIGHT.stompSteps;
      const lands = FIGHT.stompLands * slow + wait;
      this.#rest = lands + FIGHT.stompRests * slow;
      this.#blow = { with: 'boot', side: 0, left: lands };
      this.#trodden = { zombie: under, left: lands + 0.3 };
      this.leg.go(wait, lands - wait, Math.min(Math.max(away, 0.34), FIGHT.stompFrom), to === under.lies ? 0.24 : 0.1);
      return;
    }
    if (!swings) {
      breath.spend(FIGHT.shove);
      this.#rest = (FIGHT.shoveLands + FIGHT.shoveRests) * slow;
      this.#blow = { with: null, side: 0, left: FIGHT.shoveLands * slow };
      arms.go('shove', 0.38 * slow);
      return;
    }
    const you = this.#you;
    const [target] = this.horde.before(you, you.yaw, ZOMBIES.swingReach + typeOf(weapon).weapon!.reach, true);
    this.#side = -this.#side;
    const side = target?.prone ? 0 : this.#side;
    this.#rest = Infinity;
    this.#blow = { with: weapon, side, left: FIGHT.drawBack * slow };
    arms.go(side === 0 ? 'overhead' : side < 0 ? 'forehand' : 'backhand', (FIGHT.drawBack / 0.34) * slow);
    this.sound.swing(tired);
  }

  #land({ with: weapon, side }: Blow): void {
    const { horde, sound, breath } = this;
    const { x, z, y = 0, yaw } = this.#you;
    const at = { x, z, y };
    const { strength, spent } = breath;
    if (weapon === 'boot') {
      const hit = horde.stomp(at, yaw, strength);
      breath.spend(FIGHT.stomp);
      sound.stomp(!!hit);
      this.noise(at, NOISE_METRES.stomp);
      this.#stopped = hit ? 0.07 : 0;
      this.#hooks.jarred(hit ? 0.8 : 0.4, 0);
      return;
    }
    if (!weapon) {
      const caught = horde.shove(at, yaw, strength);
      sound.shove(caught.length > 0);
      this.noise(at, NOISE_METRES.shove);
      if (caught.length) this.#hooks.jarred(0.35, 0);
      return;
    }
    const slow = spent ? FIGHT.slow : 1;
    const made = typeOf(weapon).weapon!;
    const hit: Landed = horde.swing(at, yaw, made, strength, side || (Math.random() < 0.5 ? 1 : -1));
    const { heavy = 1 } = made;
    breath.spend(FIGHT.swing * heavy);
    // Miss, and it takes you with it.
    this.#rest = (hit ? FIGHT.swingRests : FIGHT.missRests) * slow * Math.sqrt(heavy);
    this.noise(at, hit ? NOISE_METRES.blow : NOISE_METRES.swing);
    if (!hit) return;
    const hard = made.pushes * strength * (hit.did === 'hit' ? 0.8 : 1.1);
    sound.blow(hard, hit.high);
    this.#stopped = 0.05 + hard * 0.05;
    this.#hooks.jarred(hard, side);
    this.#hooks.struck();
  }

  /** You can hear yourself when you're out of breath. */
  #pant(dt: number): void {
    const { level } = this.breath;
    if (level > 0.5) {
      this.#puff = 0;
      return;
    }
    const was = Math.floor(this.#puff * 2);
    this.#puff += dt * (1.7 - level * 1.3);
    const now = Math.floor(this.#puff * 2);
    if (now !== was) this.sound.breathe(now % 2 === 0, 1 - level * 1.6);
  }

  // Each frame --------------------------------------------------------------------------

  step(dt: number, you: You, dark: boolean): void {
    this.#you = you;
    if (you.laden || you.busy) this.#asked = this.#trodden = null;
    this.breath.step(dt, you.pace > 0.4, this.journey.life.lively);
    this.#pant(dt);
    this.#stepFight(dt);
    this.#stopped = Math.max(0, this.#stopped - dt);
    if (!this.calm) this.horde.step(this.#slow(dt), { x: you.x, z: you.z, y: you.y ?? 0, dark, lit: !!you.lit, busy: you.busy, held: !!this.#grip, driving: you.driving });
    for (const heard of this.#heard) heard.left -= dt;
    this.#heard = this.#heard.filter(({ left }) => left > 0);
  }

  /** The moment something lands, everything hangs there. */
  #slow(dt: number): number {
    return this.#stopped > 0 ? dt * 0.06 : dt;
  }

  /** After the camera has moved. `mirror` is what's looking back, if you're in the van. */
  draw(dt: number, camera: PerspectiveCamera, mirror: PerspectiveCamera | null = null): void {
    const { horde, sound } = this;
    const you = this.#you;
    const { seen } = you;
    this.crowd.step(
      this.#slow(dt),
      camera,
      mirror,
      horde,
      (zombie) => seen?.has(horde.roomOf(zombie)) ?? false,
      (zombie) => sound.shuffle(zombie, this.#seen(zombie)),
      (zombie) => sound.fall(zombie, this.#seen(zombie)),
    );
    const free = !you.laden && !you.busy;
    const wary = free && (this.#pressing || this.chased);
    const weapon = free ? you.weapon : null;
    const bearing = !free ? 'away' : this.#grip ? 'held' : !weapon ? 'away' : this.breath.spent ? 'tired' : wary ? 'ready' : 'carrying';
    this.arms.step(this.#slow(dt), camera, weapon, bearing, you.stride, this.#grip ? 1 : 0);
    const on = this.treading;
    this.leg.step(this.#slow(dt), { x: you.x, y: you.y ?? 0, z: you.z }, on ? Math.atan2(you.x - on.x, you.z - on.z) : you.yaw);
    this.#sensed = this.#sense(camera);
  }

  /** Which way trouble is: noises you might not have heard, and anyone after you that you can't see. */
  get sensed(): readonly Sensed[] {
    return this.#sensed;
  }

  #sense(camera: PerspectiveCamera): Sensed[] {
    const turn = camera.getWorldQuaternion(new Quaternion());
    const right = new Vector3(1, 0, 0).applyQuaternion(turn);
    const ahead = new Vector3(0, 0, -1).applyQuaternion(turn);
    // Looking straight down, the top of the screen is ahead.
    const down = Math.abs(ahead.y) > 0.8;
    if (down) ahead.set(0, 1, 0).applyQuaternion(turn);
    const you = this.#you;
    const wayTo = ({ x, z }: Spot) => Math.atan2((x - you.x) * right.x + (z - you.z) * right.z, (x - you.x) * ahead.x + (z - you.z) * ahead.z);
    const side = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect) * 0.9;
    const found: Sensed[] = [];
    for (const zombie of this.horde.zombies) {
      if (!zombie.hunting) continue;
      const away = awayFrom(zombie, you);
      const way = wayTo(zombie);
      if (away > 9 || (!down && Math.abs(way) < side && this.#seen(zombie))) continue;
      found.push({ way, strength: 0.35 + 0.65 * (1 - away / 9), hunting: true });
    }
    for (const { at, strength, hunting, seen, left } of this.#heard) {
      const way = wayTo(at);
      // You can see where that came from.
      if (!down && seen && Math.abs(way) < side) continue;
      found.push({ way, strength: strength * Math.min(left / (HEARD_SECONDS * 0.7), 1), hunting });
    }
    // One mark for each direction.
    found.sort((a, b) => b.strength - a.strength);
    return found.filter((each, i) => found.slice(0, i).every((other) => Math.cos(each.way - other.way) < 0.88)).slice(0, 3);
  }

  free(): void {
    this.crowd.root.removeFromParent();
    this.arms.root.removeFromParent();
    this.leg.root.removeFromParent();
  }
}
