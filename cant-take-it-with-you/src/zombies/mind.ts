/** What one zombie knows and does. Nothing here draws, and everything it can sense is handed to it. */
import { SIEGE, ZOMBIES } from '../tuning';
import type { Rng } from '../rng';
import { WALL, WINDOW, type Spot } from './nav';

export type Mood =
  /** Standing about, or ambling nowhere in particular. */
  | 'idle'
  | 'amble'
  /** It heard something. */
  | 'startled'
  | 'seek'
  | 'looking'
  /** It has seen you. */
  | 'chase'
  /** Drawing itself back, throwing itself at you, and having hold of you. */
  | 'coil'
  | 'lunge'
  | 'hold'
  | 'recover'
  /** Beating on a door or a window, and hauling itself over a sill. */
  | 'thump'
  | 'clamber'
  /** Beating on the van, with you in it. */
  | 'beat'
  | 'stagger'
  /** On the floor, and getting up off it. */
  | 'floored'
  | 'rising'
  | 'dead';

export type Cry = 'murmur' | 'notice' | 'attack' | 'hurt' | 'fall' | 'bite';

/** A way over a window sill. */
export type Over = { readonly from: Spot; readonly to: Spot; readonly sill: Sill };
/** The wall under a window: a place in the middle of its thickness, which way is through it, half how thick it is, and how high its top is above the floor. */
export type Sill = Spot & { readonly nx: number; readonly nz: number; readonly half: number; readonly high: number };

/** Having a go at the van: where you are in it, where to stand, and whether it's close enough to hit. */
export type Beating = { readonly seat: Spot; readonly at: Spot; readonly close: boolean };

/** What's round about, as far as a zombie is concerned. */
export type Around = {
  readonly you: Spot;
  /** Whether nothing solid is between its eyes and you. */
  readonly clearTo: (from: Spot) => boolean;
  /** Whether it could get at you from where it is: straight across the floor, or only by reaching. */
  readonly reaches: (from: Spot) => 'walk' | 'over' | null;
  /** How far anything can see at the moment. */
  readonly sight: number;
  /** Where to head next to get somewhere. */
  readonly next: (from: Zombie, goal: Spot) => { readonly at: Spot; readonly gate: number | null } | null;
  /** Somewhere within a few steps to go to. */
  readonly nearby: (from: Spot, far?: number) => Spot | null;
  /** Takes a step, and says where that came to, height and all. */
  readonly walk: (from: Spot, to: Spot) => Spot;
  /** Hits a shut door or a window. Returns whether there's a way through now. */
  readonly thump: (gate: number, zombie: Zombie) => boolean;
  /** If it has come up to the van with you sitting in it: where you are, and whether it's close enough to hit it. */
  readonly beats: (from: Spot) => Beating | null;
  readonly beat: (zombie: Zombie) => void;
  /** How to get over a window sill, if that window can be got through. */
  readonly over: (gate: number, from: Spot) => Over | null;
  /** Gets its hands on you. Whether it has hold of you, rather than another of them. */
  readonly grab: (zombie: Zombie) => boolean;
  readonly bite: (zombie: Zombie) => void;
  readonly cry: (zombie: Zombie, cry: Cry) => void;
  /** You're looking into something, and haven't seen it coming. */
  readonly busy: boolean;
  /** One of them has hold of you already. */
  readonly held: boolean;
};

export type SavedZombie = {
  /** With how high up it is, if that isn't downstairs. */
  readonly at: readonly [x: number, z: number, yaw: number, y?: number];
  readonly look: number;
  /** From before they could be hurt by degrees: how many blows it had had. */
  readonly blows?: number;
  readonly hurt?: number;
  /** Dead, or only on the floor. */
  readonly down?: true;
  readonly floored?: true;
  /** Where it was going, and whether it had seen you. */
  readonly goal?: readonly [number, number, y?: number];
  readonly after?: true;
  /** What sort it is, from 0 to 1. */
  readonly nature?: number;
};

const turnTo = (from: number, to: number, most: number) => {
  const off = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.min(Math.max(off, -most), most);
};

/** How far apart two places are. Someone right overhead isn't close. */
export const awayFrom = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z, (a.y ?? 0) - (b.y ?? 0));

/** How a blow landed, for the one it landed on to show. */
export type Blow = {
  /** Which way it was driven, in the world. */
  readonly way: Spot;
  readonly hard: number;
  /** Where on it: which side of its body, and whether it was the head. */
  readonly side: number;
  readonly high: boolean;
  /** A boot, from above. */
  readonly trod?: true;
};

export class Zombie {
  x: number;
  z: number;
  /** How high the floor is under it. */
  y: number;
  /** Which way it faces: 0 is along z. */
  yaw: number;
  mood: Mood = 'idle';
  /** Seconds left in this mood, or since it began for moods with no end, and how long it was to last. */
  time: number;
  span = 1;
  /** How sure it is that it can see you, up to 1. */
  alarm = 0;
  /** Whether it has seen you, and not only heard something. */
  sure = false;
  goal: Spot | null = null;
  /** How badly hurt it is: at 1, more or less, it stays down. And how unsteady, from the last few blows. */
  hurt = 0;
  dizzy = 0;
  /** Seconds until it loses its footing, with the van leaning on it. Null when it isn't. */
  leant: number | null = null;
  /** The last thing that hit it, and how many have. */
  blow: Blow | null = null;
  struck = 0;
  /** Where the middle of it lies, once it's down. Whoever draws it knows best. */
  lies: Spot | null = null;
  /** How fast it's moving, for its legs. */
  pace = 0;
  /** Which door or window it's at, and how many times it has hit it. */
  gate: number | null = null;
  thumps = 0;
  /** How high it has climbed, in the middle of a window. */
  lift = 0;
  /** The window it has just come in by, while it's still in a heap under it. */
  under: Sill | null = null;
  /** Seconds since it last heard or saw anything. */
  quiet = 0;
  readonly nature: number;
  /** Going backwards, after a shove. */
  #push = { x: 0, z: 0 };
  #murmur: number;
  #stuck = 0;
  #over: Over | null = null;
  #lunge: Spot = { x: 0, z: 0 };
  #sees = false;
  #glance = 0;
  #searches = 0;
  /** Seconds before it'll take any notice of the others again, having given up. */
  #bored = 0;

  constructor(
    at: Spot & { readonly yaw: number },
    /** Which of the people it used to be. */
    readonly look: number,
    readonly rng: Rng,
    nature: number | null = null,
  ) {
    this.x = at.x;
    this.z = at.z;
    this.y = at.y ?? 0;
    this.yaw = at.yaw;
    this.time = 1 + rng() * 5;
    this.#murmur = 3 + rng() * 9;
    this.nature = nature ?? Math.round(rng() * 100) / 100;
  }

  static from({ at: [x, z, yaw, y = 0], look, blows = 0, hurt = blows * 0.22, down, floored, goal, after, nature }: SavedZombie, rng: Rng): Zombie {
    const zombie = new Zombie({ x, z, y, yaw }, look, rng, nature ?? null);
    zombie.hurt = hurt;
    if (goal) zombie.goal = { x: goal[0], z: goal[1], y: goal[2] ?? 0 };
    // It picks up where it was, but never halfway through hurting you.
    zombie.mood = down ? 'dead' : floored ? 'floored' : after && goal ? 'chase' : goal ? 'seek' : 'idle';
    zombie.sure = !!after;
    if (down) zombie.time = 99;
    if (floored) zombie.time = zombie.span = 3;
    return zombie;
  }

  save(): SavedZombie {
    const round = (v: number) => Math.round(v * 1000) / 1000 + 0;
    return {
      at: this.y > 0.01 ? [round(this.x), round(this.z), round(this.yaw), round(this.y)] : [round(this.x), round(this.z), round(this.yaw)],
      look: this.look,
      nature: this.nature,
      ...(this.hurt ? { hurt: round(this.hurt) } : {}),
      ...(this.mood === 'dead' ? { down: true as const } : {}),
      ...(this.prone ? { floored: true as const } : {}),
      ...(this.goal && this.alive ? { goal: [round(this.goal.x), round(this.goal.z), ...((this.goal.y ?? 0) > 0.01 ? [round(this.goal.y!)] : [])] as unknown as readonly [number, number, number?] } : {}),
      ...(this.hunting || this.prone ? { after: true as const } : {}),
    };
  }

  get alive(): boolean {
    return this.mood !== 'dead';
  }

  /** On the floor, but not for good. */
  get prone(): boolean {
    return this.mood === 'floored' || this.mood === 'rising';
  }

  /** On its feet. */
  get up(): boolean {
    return this.alive && !this.prone;
  }

  /** Whether it has seen you and is coming. */
  get hunting(): boolean {
    const { mood } = this;
    return mood === 'chase' || mood === 'coil' || mood === 'lunge' || mood === 'hold' || mood === 'recover' || mood === 'beat' || ((mood === 'thump' || mood === 'clamber') && this.sure);
  }

  /** Whether it's on to you at all. */
  get roused(): boolean {
    return this.alive && this.mood !== 'idle' && this.mood !== 'amble';
  }

  /** How much it can take. */
  get tough(): number {
    return 0.96 + this.nature * 0.34;
  }

  get #quick(): number {
    return 1 - ZOMBIES.varies + this.nature * ZOMBIES.varies * 2;
  }

  /** Something made a noise, near enough to hear. `echo` is for noises the others make, which draw it in but don't keep it going. `hum` is for a low steady one, which it can't follow: it goes to where it first heard that. */
  hear(at: Spot, echo = false, hum = false): void {
    if (!this.alive) return;
    if (echo && (this.#bored > 0 || (this.roused && this.mood !== 'looking'))) return;
    if (hum && this.roused && this.mood !== 'looking') return;
    this.quiet = 0;
    this.#bored = 0;
    if (this.mood === 'clamber') return;
    this.goal = at;
    if (this.mood !== 'idle' && this.mood !== 'amble' && this.mood !== 'looking') return;
    const [least, most] = ZOMBIES.startle;
    this.#become('startled', least + this.rng() * (most - least));
  }

  /** Knocked back. `from` is where you are. */
  knock(from: Spot, seconds: number, speed: number, blow: Partial<Blow> = {}): void {
    if (!this.alive) return;
    const far = Math.max(awayFrom(this, from), 0.01);
    const way = { x: (this.x - from.x) / far, z: (this.z - from.z) / far };
    this.#push = { x: way.x * speed, z: way.z * speed };
    this.blow = { way, hard: speed / ZOMBIES.pushed, side: 0, high: false, ...blow };
    this.struck++;
    this.goal = { x: from.x, z: from.z, y: from.y ?? 0 };
    this.alarm = 1;
    this.sure = true;
    this.quiet = 0;
    // Half over the sill and hit: it goes back where it came from.
    if (this.mood === 'clamber') this.#backOut();
    this.under = null;
    this.#become('stagger', seconds);
  }

  /** Goes over, and will get up again. */
  floor(from: Spot, speed: number, blow: Partial<Blow> = {}): void {
    if (!this.alive) return;
    const [least, most] = ZOMBIES.floored;
    this.knock(from, 1, speed, blow);
    this.dizzy = 0;
    const way = this.blow?.way ?? { x: 0, z: 0 };
    this.lies = { x: this.x + way.x * 0.7, z: this.z + way.z * 0.7, y: this.y };
    this.#become('floored', least + this.rng() * (most - least));
  }

  die(from: Spot, speed: number, blow: Partial<Blow> = {}): void {
    const was = this.prone;
    this.knock(from, 1, was ? speed * 0.2 : speed, blow);
    this.#become('dead', 0);
  }

  /** Gone over by the van. It stays just where it was lying. */
  crush(): void {
    if (this.prone) this.#become('dead', 0);
  }

  /** Hit while it's on the floor already: it only takes longer to get up. A boot doesn't even do that. */
  jolt(from: Spot, blow: Partial<Blow> = {}): void {
    if (!this.prone) return;
    const far = Math.max(awayFrom(this, from), 0.01);
    this.blow = { way: { x: (this.x - from.x) / far, z: (this.z - from.z) / far }, hard: 0.4, side: 0, high: false, ...blow };
    this.struck++;
    this.#become('floored', Math.max(this.mood === 'floored' ? this.time : 0, blow.trod ? 0 : 1.6));
  }

  /** Lets go of you. */
  release(): void {
    if (this.mood === 'hold') this.#become('chase');
  }

  #backOut(): void {
    const over = this.#over;
    if (over) Object.assign(this, { x: over.from.x, z: over.from.z, y: over.from.y ?? 0 });
    this.#over = null;
    this.lift = 0;
  }

  step(dt: number, around: Around): void {
    const was = { x: this.x, z: this.z };
    this.quiet += dt;
    this.#bored -= dt;
    this.dizzy = Math.max(0, this.dizzy - ZOMBIES.steadies * dt);
    this.#live(dt, around);
    const moved = Math.hypot(this.x - was.x, this.z - was.z) / Math.max(dt, 1e-4);
    this.pace += (moved - this.pace) * Math.min(1, dt * 8);
  }

  #become(mood: Mood, time = 0): void {
    this.mood = mood;
    this.time = this.span = time;
    if (mood !== 'thump' && mood !== 'beat') this.thumps = 0;
    if (mood !== 'thump' && mood !== 'clamber') this.gate = null;
    if (mood !== 'stagger') this.leant = null;
  }

  #live(dt: number, around: Around): void {
    switch (this.mood) {
      case 'dead':
        this.time += dt;
        this.#slide(dt, around);
        return;
      case 'floored':
        this.#slide(dt, around);
        if ((this.time -= dt) <= 0) this.#become('rising', ZOMBIES.rises);
        return;
      case 'rising':
        if ((this.time -= dt) > 0) return;
        this.lies = this.under = null;
        this.#become(this.sure ? 'chase' : 'seek');
        return;
      case 'stagger':
        this.#slide(dt, around);
        if ((this.time -= dt) <= 0) this.#become('chase');
        return;
      case 'clamber':
        this.#clamber(dt);
        return;
      default:
    }
    const { you } = around;
    const away = awayFrom(this, you);
    const sees = this.#watch(dt, around, away);
    if ((this.#murmur -= dt) < 0) {
      this.#murmur = (this.hunting ? 2.2 : this.roused ? 4 : 8) + this.rng() * (this.roused ? 4 : 12);
      if (this.mood !== 'hold') around.cry(this, 'murmur');
    }

    switch (this.mood) {
      case 'hold':
        this.#hold(dt, around);
        return;
      case 'coil':
        this.#face(you, dt, 1.4);
        // Still coming, so that backing off at a stroll isn't enough.
        if (away > 1 && !around.busy) this.#put(around.walk(this, { x: this.x + Math.sin(this.yaw) * ZOMBIES.coilSpeed * dt, z: this.z + Math.cos(this.yaw) * ZOMBIES.coilSpeed * dt }));
        if ((this.time -= dt) > 0) return;
        // It goes for where you are now. Be somewhere else by the time it gets there.
        this.#lunge = { x: you.x, z: you.z, y: you.y ?? 0 };
        this.#become('lunge', ZOMBIES.lungeSeconds);
        return;
      case 'lunge': {
        const way = Math.atan2(this.#lunge.x - this.x, this.#lunge.z - this.z);
        this.#face(you, dt, 0.5);
        if (awayFrom(this, this.#lunge) > 0.1) {
          const go = ZOMBIES.lungeSpeed * dt;
          this.#put(around.walk(this, { x: this.x + Math.sin(way) * go, z: this.z + Math.cos(way) * go }));
        }
        const near = awayFrom(this, you);
        if ((near < ZOMBIES.catches || (near < ZOMBIES.over && around.reaches(this) === 'over')) && around.reaches(this)) {
          if (around.grab(this)) {
            const [least, most] = ZOMBIES.bites;
            this.#become('hold', least + this.rng() * (most - least));
            return;
          }
          this.#recover();
          return;
        }
        if ((this.time -= dt) <= 0) this.#recover();
        return;
      }
      case 'recover':
        this.#face(you, dt, 0.6);
        if ((this.time -= dt) <= 0) this.#become('chase');
        return;
      default:
    }

    if (sees && (this.hunting || this.alarm >= 1)) {
      this.sure = true;
      this.#searches = ZOMBIES.searches;
      this.goal = { x: you.x, z: you.z, y: you.y ?? 0 };
      const reaches = away < ZOMBIES.lungeFrom ? around.reaches(this) : null;
      if (reaches === 'walk' || (reaches === 'over' && away < ZOMBIES.over)) {
        this.#become('coil', around.busy ? ZOMBIES.coilSearching : ZOMBIES.coil * (around.held ? 2.2 : 0.8 + this.rng() * 0.5));
        around.cry(this, 'attack');
        return;
      }
      if (this.mood !== 'chase' && this.mood !== 'thump' && this.mood !== 'beat') {
        this.#become('chase');
        around.cry(this, 'notice');
      }
      if (this.mood === 'chase' && around.beats(this)) this.#become('beat', ZOMBIES.thumpEvery * 0.6);
    }

    switch (this.mood) {
      case 'idle':
        if ((this.time -= dt) > 0) return;
        this.goal = around.nearby(this);
        this.#become(this.goal ? 'amble' : 'idle', this.goal ? 14 : 4);
        return;
      case 'amble':
        if ((this.time -= dt) < 0 || this.#towards(dt, ZOMBIES.amble, around) !== 'going') {
          this.goal = null;
          this.#become('idle', 2 + this.rng() * 7);
        }
        return;
      case 'startled':
        if (this.goal) this.#face(this.goal, dt, 0.6);
        if ((this.time -= dt) > 0) return;
        this.#become('seek');
        around.cry(this, 'murmur');
        return;
      case 'seek':
      case 'chase': {
        const going = this.#towards(dt, (this.mood === 'chase' ? ZOMBIES.chase : ZOMBIES.seek) * this.#quick, around);
        if (going === 'going' || going === 'door') return;
        if (sees) return;
        this.goal = null;
        // It only takes a glimpse to set it off again.
        this.alarm = Math.min(this.alarm, 0.6);
        this.#become('looking', ZOMBIES.lookAbout * (0.6 + this.rng() * 0.6));
        return;
      }
      case 'looking':
        this.yaw += Math.sin(this.time * 1.7) * dt * 1.3;
        if ((this.time -= dt) > 0) return;
        // If it knows you were here, it goes through the place.
        if (this.sure && this.#searches-- > 0) {
          this.goal = around.nearby(this, 5);
          if (this.goal) {
            this.#become('seek');
            return;
          }
        }
        this.#lose();
        return;
      case 'thump':
        this.#thump(dt, around);
        return;
      case 'beat': {
        const beating = around.beats(this);
        if (!beating) {
          this.#become('chase');
          return;
        }
        const { seat, at, close } = beating;
        this.#face(seat, dt, 1.4);
        const far = awayFrom(this, at);
        if (far > 0.05) {
          // It may have to keep up.
          const go = Math.min(ZOMBIES.chase * this.#quick * dt, far) / far;
          this.#put(around.walk(this, { x: this.x + (at.x - this.x) * go, z: this.z + (at.z - this.z) * go }));
        }
        if ((this.time -= dt) > 0 || !close) return;
        this.time = this.span = ZOMBIES.thumpEvery * (0.85 + this.rng() * 0.3);
        this.thumps++;
        around.beat(this);
        return;
      }
      default:
    }
  }

  #lose(): void {
    this.alarm = 0;
    this.sure = false;
    this.goal = null;
    this.#bored = ZOMBIES.bored;
    this.#become('idle', 2 + this.rng() * 5);
  }

  #recover(): void {
    const [least, most] = ZOMBIES.recover;
    this.#become('recover', least + this.rng() * (most - least));
  }

  #hold(dt: number, around: Around): void {
    const { you } = around;
    this.#face(you, dt, 3);
    const away = awayFrom(this, you);
    // It drags itself in close, and hangs on.
    if (away > 0.01) {
      const go = Math.min(Math.max(away - ZOMBIES.holdsAt, -0.4 * dt), 2.4 * dt);
      this.#put(around.walk(this, { x: this.x + ((you.x - this.x) / away) * go, z: this.z + ((you.z - this.z) / away) * go }));
    }
    if (away > 1.5) {
      this.#become('chase');
      return;
    }
    if ((this.time -= dt) > 0) return;
    around.cry(this, 'bite');
    around.bite(this);
    if (this.mood === 'hold') this.#become('hold', ZOMBIES.bitesAgain);
  }

  /** Looks for you. Returns whether it can see you now. */
  #watch(dt: number, around: Around, away: number): boolean {
    const { you, sight } = around;
    const near = away < 0.9;
    const way = Math.atan2(you.x - this.x, you.z - this.z);
    const off = Math.abs(Math.atan2(Math.sin(way - this.yaw), Math.cos(way - this.yaw)));
    // Once it's on to you it doesn't lose you just by turning its head.
    const side = this.hunting ? 2.4 : ZOMBIES.sightSide;
    if (away >= (this.hunting ? sight * 1.3 : sight) || (!near && off >= side)) this.#sees = false;
    else if ((this.#glance -= dt) <= 0 || away < 2.5) {
      // Looking takes a moment to work out, so the far ones take it in turns.
      this.#glance = 0.08 + this.rng() * 0.05;
      this.#sees = around.clearTo(this);
    }
    const sees = this.#sees;
    if (sees) {
      this.quiet = 0;
      const share = Math.min(away / sight, 1);
      this.alarm = Math.min(1, this.alarm + dt / (ZOMBIES.noticeNear + (ZOMBIES.noticeFar - ZOMBIES.noticeNear) * share));
    } else if (!this.hunting) this.alarm = Math.max(0, this.alarm - dt * 0.35);
    return sees;
  }

  /** Walks towards its goal, round whatever's in the way. */
  #towards(dt: number, speed: number, around: Around): 'going' | 'there' | 'lost' | 'door' {
    if (!this.goal) return 'lost';
    if (awayFrom(this, this.goal) < 0.45) return 'there';
    const step = around.next(this, this.goal);
    if (!step) return 'lost';
    if (step.gate !== null && awayFrom(this, step.at) < (step.gate >= WINDOW ? 0.4 : 0.62)) {
      if (this.mood === 'amble') return 'lost';
      this.#become('thump', ZOMBIES.thumpEvery * 0.5);
      this.gate = step.gate;
      return 'door';
    }
    const was = { x: this.x, z: this.z, y: this.y };
    this.#go(step.at, dt, speed, around);
    // Wedged against something that isn't on the map, such as another one of them.
    this.#stuck = awayFrom(this, was) < speed * dt * 0.15 ? this.#stuck + dt : 0;
    if (this.#stuck > 2.5) {
      this.#stuck = 0;
      return 'lost';
    }
    return 'going';
  }

  #thump(dt: number, around: Around): void {
    const gate = this.gate!;
    const step = this.goal && around.next(this, this.goal);
    if (!step || step.gate !== gate) {
      // Somebody opened it, or there's another way now.
      this.#become(this.sure ? 'chase' : 'seek');
      return;
    }
    const over = gate >= WINDOW ? around.over(gate, this) : null;
    if (over) {
      this.#over = over;
      this.#become('clamber', gate >= WALL ? SIEGE.topple : SIEGE.clamber);
      this.gate = gate;
      return;
    }
    this.#face(this.#facing(step.at), dt, 1);
    if ((this.time -= dt) > 0) return;
    this.time = this.span = ZOMBIES.thumpEvery * (0.85 + this.rng() * 0.3);
    this.thumps++;
    if (around.thump(gate, this)) {
      if (gate < WINDOW) this.#become(this.sure ? 'chase' : 'seek');
      return;
    }
    const patience = this.sure ? ZOMBIES.givesUpSure : ZOMBIES.givesUp;
    if (this.quiet > patience || (!this.sure && this.quiet > ZOMBIES.hush && this.rng() < ZOMBIES.wanders)) this.#lose();
  }

  /** What to look at while beating on something: past it, to where it's trying to get. */
  #facing(at: Spot): Spot {
    return awayFrom(this, at) > 0.25 ? at : (this.goal ?? at);
  }

  /** Over the sill: up on its belly, hauled across, and then there's nothing under it. It has to pick itself up off the floor. */
  #clamber(dt: number): void {
    const over = this.#over;
    if (!over) {
      this.#become('chase');
      return;
    }
    this.time -= dt;
    const done = Math.min(1 - this.time / this.span, 1);
    const ease = (from: number, to: number) => {
      const t = Math.min(Math.max((done - from) / (to - from), 0), 1);
      return t * t * (3 - 2 * t);
    };
    const across = ease(0.32, 1);
    this.yaw = turnTo(this.yaw, Math.atan2(over.to.x - over.from.x, over.to.z - over.from.z), 4 * dt);
    this.x = over.from.x + (over.to.x - over.from.x) * across;
    this.z = over.from.z + (over.to.z - over.from.z) * across;
    this.y = (over.from.y ?? 0) + ((over.to.y ?? 0) - (over.from.y ?? 0)) * across;
    // High enough to lie across the sill on its belly, or folded over a wall that only comes up to its thighs.
    const lift = over.sill.high - 0.88;
    this.lift = (lift < -0.2 ? lift + 0.1 : Math.max(lift, 0.06)) * ease(0.1, 0.42);
    if (this.time > 0) return;
    this.#over = null;
    this.lift = 0;
    const { nx, nz } = (this.under = over.sill);
    this.blow = { way: { x: nx, z: nz }, hard: 0.35 + this.rng() * 0.2, side: (this.rng() - 0.5) * 0.5, high: true };
    this.lies = { x: this.x + nx * 0.5, z: this.z + nz * 0.5, y: this.y };
    const [least, most] = SIEGE.sprawled;
    this.#become('floored', least + this.rng() * (most - least));
  }

  #face(at: Spot, dt: number, share: number): void {
    if (awayFrom(this, at) < 0.02) return;
    this.yaw = turnTo(this.yaw, Math.atan2(at.x - this.x, at.z - this.z), ZOMBIES.turnSpeed * share * dt);
  }

  #go(at: Spot, dt: number, speed: number, around: Around): void {
    this.#face(at, dt, 1);
    const way = Math.atan2(at.x - this.x, at.z - this.z);
    // It has to turn before it gets going, which is when to slip round it.
    const facing = Math.max(0, Math.cos(way - this.yaw));
    const go = Math.min(speed * facing * facing * dt, awayFrom(this, at));
    this.#put(around.walk(this, { x: this.x + Math.sin(way) * go, z: this.z + Math.cos(way) * go }));
  }

  #put({ x, z, y = this.y }: Spot): void {
    this.x = x;
    this.z = z;
    this.y = y;
  }

  #slide(dt: number, around: Around): void {
    const push = this.#push;
    if (Math.hypot(push.x, push.z) < 0.02) return;
    this.#put(around.walk(this, { x: this.x + push.x * dt, z: this.z + push.z * dt }));
    const left = Math.exp(-4.2 * dt);
    push.x *= left;
    push.z *= left;
  }
}
