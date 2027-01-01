/** What one zombie knows and does. Nothing here draws, and everything it can sense is handed to it. */
import { ZOMBIES } from '../tuning';
import type { Rng } from '../rng';
import type { Spot } from './nav';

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
  | 'windup'
  | 'recover'
  | 'thump'
  | 'stagger'
  | 'down';

export type Cry = 'murmur' | 'notice' | 'attack' | 'hurt' | 'fall';

/** What's round about, as far as a zombie is concerned. */
export type Around = {
  readonly you: Spot;
  /** Whether nothing solid is between its eyes and you. */
  readonly clearTo: (from: Spot) => boolean;
  /** How far anything can see at the moment. */
  readonly sight: number;
  /** Where to head next to get somewhere. */
  readonly next: (from: Spot, goal: Spot) => { readonly at: Spot; readonly gate: number | null } | null;
  /** Somewhere close by to amble to. */
  readonly nearby: (from: Spot) => Spot | null;
  readonly walk: (from: Spot, to: Spot) => Spot;
  /** Leans on a shut door. Returns whether it opened. */
  readonly push: (gate: number, from: Spot) => boolean;
  readonly thump: (gate: number, zombie: Zombie) => void;
  /** Reaches you. */
  readonly strike: (zombie: Zombie) => void;
  readonly cry: (zombie: Zombie, cry: Cry) => void;
  /** You're looking into something, and haven't seen it coming. */
  readonly busy: boolean;
};

export type SavedZombie = {
  readonly at: readonly [x: number, z: number, yaw: number];
  readonly look: number;
  readonly blows?: number;
  readonly down?: true;
  /** Where it was going, and whether it had seen you. */
  readonly goal?: readonly [number, number];
  readonly after?: true;
};

const turnTo = (from: number, to: number, most: number) => {
  const off = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.min(Math.max(off, -most), most);
};

export const awayFrom = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);

export class Zombie {
  x: number;
  z: number;
  /** Which way it faces: 0 is along z. */
  yaw: number;
  mood: Mood = 'idle';
  /** Seconds left in this mood, or since it began for moods with no end. */
  time: number;
  /** How sure it is that it can see you, up to 1. */
  alarm = 0;
  goal: Spot | null = null;
  blows = 0;
  /** How fast it's moving, for its legs. */
  pace = 0;
  /** Which door it's at, and how many times it has hit it. */
  gate: number | null = null;
  thumps = 0;
  /** Seconds since it last heard or saw anything. */
  quiet = 0;
  /** Going backwards, after a shove. */
  #push = { x: 0, z: 0 };
  #murmur: number;
  #stuck = 0;

  constructor(
    at: Spot & { readonly yaw: number },
    /** Which of the people it used to be. */
    readonly look: number,
    readonly rng: Rng,
  ) {
    this.x = at.x;
    this.z = at.z;
    this.yaw = at.yaw;
    this.time = 1 + rng() * 5;
    this.#murmur = 3 + rng() * 9;
  }

  static from({ at: [x, z, yaw], look, blows = 0, down, goal, after }: SavedZombie, rng: Rng): Zombie {
    const zombie = new Zombie({ x, z, yaw }, look, rng);
    zombie.blows = blows;
    if (goal) zombie.goal = { x: goal[0], z: goal[1] };
    // It picks up where it was, but never halfway through hitting you.
    zombie.mood = down ? 'down' : after && goal ? 'chase' : goal ? 'seek' : 'idle';
    if (down) zombie.time = 99;
    return zombie;
  }

  save(): SavedZombie {
    const round = (v: number) => Math.round(v * 1000) / 1000 + 0;
    return {
      at: [round(this.x), round(this.z), round(this.yaw)],
      look: this.look,
      ...(this.blows ? { blows: this.blows } : {}),
      ...(this.mood === 'down' ? { down: true as const } : {}),
      ...(this.goal && this.mood !== 'down' ? { goal: [round(this.goal.x), round(this.goal.z)] as const } : {}),
      ...(this.hunting ? { after: true as const } : {}),
    };
  }

  get up(): boolean {
    return this.mood !== 'down';
  }

  /** Whether it has seen you and is coming. */
  get hunting(): boolean {
    return this.mood === 'chase' || this.mood === 'windup' || this.mood === 'recover' || (this.mood === 'thump' && this.alarm >= 1);
  }

  /** Whether it's on to you at all. */
  get roused(): boolean {
    return this.up && this.mood !== 'idle' && this.mood !== 'amble';
  }

  /** Something made a noise, near enough to hear. */
  hear(at: Spot): void {
    if (!this.up) return;
    this.quiet = 0;
    if (this.mood === 'stagger' || this.mood === 'windup' || this.mood === 'recover') {
      this.goal = at;
      return;
    }
    if (this.hunting || this.mood === 'seek' || this.mood === 'startled' || this.mood === 'thump') {
      this.goal = at;
      return;
    }
    this.goal = at;
    const [least, most] = ZOMBIES.startle;
    this.#become('startled', least + this.rng() * (most - least));
  }

  /** Knocked back. `from` is where you are. */
  knock(from: Spot, seconds: number, speed: number): void {
    if (!this.up) return;
    const far = Math.max(awayFrom(this, from), 0.01);
    this.#push = { x: ((this.x - from.x) / far) * speed, z: ((this.z - from.z) / far) * speed };
    this.goal = { x: from.x, z: from.z };
    this.alarm = 1;
    this.quiet = 0;
    this.#become('stagger', seconds);
  }

  fall(from: Spot): void {
    this.knock(from, 1, ZOMBIES.pushed * 0.8);
    this.#become('down', 0);
  }

  step(dt: number, around: Around): void {
    const was = { x: this.x, z: this.z };
    this.quiet += dt;
    this.#live(dt, around);
    const moved = Math.hypot(this.x - was.x, this.z - was.z) / Math.max(dt, 1e-4);
    this.pace += (moved - this.pace) * Math.min(1, dt * 8);
  }

  #become(mood: Mood, time = 0): void {
    this.mood = mood;
    this.time = time;
    if (mood !== 'thump') {
      this.gate = null;
      this.thumps = 0;
    }
  }

  #live(dt: number, around: Around): void {
    if (this.mood === 'down') {
      this.time += dt;
      this.#slide(dt, around);
      return;
    }
    if (this.mood === 'stagger') {
      this.#slide(dt, around);
      if ((this.time -= dt) <= 0) this.#become('chase');
      return;
    }
    const { you } = around;
    const away = awayFrom(this, you);
    const sees = this.#watch(dt, around, away);
    if ((this.#murmur -= dt) < 0) {
      this.#murmur = (this.roused ? 4 : 8) + this.rng() * (this.roused ? 5 : 12);
      around.cry(this, 'murmur');
    }

    if (this.mood === 'windup') {
      this.#face(you, dt, 1.2);
      // Still coming, so that only stepping back smartly gets you out of it.
      if (away > 0.7) this.#go(you, dt, ZOMBIES.lean, around);
      if ((this.time -= dt) > 0) return;
      if (away < ZOMBIES.lands && around.clearTo(this)) around.strike(this);
      this.#become('recover', ZOMBIES.recover);
      return;
    }
    if (this.mood === 'recover') {
      this.#face(you, dt, 0.8);
      if ((this.time -= dt) <= 0) this.#become('chase');
      return;
    }
    if (this.hunting || this.alarm >= 1) {
      if (sees) {
        this.goal = { x: you.x, z: you.z };
        if (away < ZOMBIES.reach) {
          this.#become('windup', around.busy ? ZOMBIES.windUpSearching : ZOMBIES.windUp);
          around.cry(this, 'attack');
          return;
        }
      }
      if (this.mood !== 'chase' && this.mood !== 'thump') {
        this.#become('chase');
        around.cry(this, 'notice');
      }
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
        const going = this.#towards(dt, this.mood === 'chase' ? ZOMBIES.chase : ZOMBIES.seek, around);
        if (going === 'going' || going === 'door') return;
        if (sees) return;
        this.goal = null;
        // It only takes a glimpse to set it off again.
        this.alarm = Math.min(this.alarm, 0.6);
        this.#become('looking', ZOMBIES.lookAbout);
        return;
      }
      case 'looking':
        this.yaw += Math.sin(this.time * 1.7) * dt * 1.1;
        if ((this.time -= dt) > 0) return;
        this.alarm = 0;
        this.#become('idle', 2 + this.rng() * 5);
        return;
      case 'thump':
        this.#thump(dt, around);
    }
  }

  /** Looks for you. Returns whether it can see you now. */
  #watch(dt: number, around: Around, away: number): boolean {
    const { you, sight } = around;
    const near = away < 0.9;
    const way = Math.atan2(you.x - this.x, you.z - this.z);
    const off = Math.abs(Math.atan2(Math.sin(way - this.yaw), Math.cos(way - this.yaw)));
    // Once it's on to you it doesn't lose you just by turning its head.
    const side = this.hunting ? 2.4 : ZOMBIES.sightSide;
    const sees = away < (this.hunting ? sight * 1.3 : sight) && (near || off < side) && around.clearTo(this);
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
    if (step.gate !== null && awayFrom(this, step.at) < 0.62) {
      if (this.mood === 'amble') return 'lost';
      this.#become('thump', ZOMBIES.thumpEvery * 0.6);
      this.gate = step.gate;
      return 'door';
    }
    const was = { x: this.x, z: this.z };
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
      this.#become(this.alarm >= 1 ? 'chase' : 'seek');
      return;
    }
    this.#face(step.at, dt, 1);
    if ((this.time -= dt) > 0) return;
    this.time = ZOMBIES.thumpEvery * (0.85 + this.rng() * 0.3);
    this.thumps++;
    around.thump(gate, this);
    if (this.thumps >= ZOMBIES.thumps && around.push(gate, this)) this.#become(this.alarm >= 1 ? 'chase' : 'seek');
    else if (this.quiet > ZOMBIES.givesUp || (this.quiet > ZOMBIES.hush && this.rng() < ZOMBIES.wanders)) {
      this.goal = null;
      this.alarm = 0;
      this.#become('idle', 3);
    }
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
    const far = awayFrom(this, at);
    const go = Math.min(speed * facing * facing * dt, far);
    Object.assign(this, around.walk(this, { x: this.x + Math.sin(way) * go, z: this.z + Math.cos(way) * go }));
  }

  #slide(dt: number, around: Around): void {
    const push = this.#push;
    if (Math.hypot(push.x, push.z) < 0.02) return;
    Object.assign(this, around.walk(this, { x: this.x + push.x * dt, z: this.z + push.z * dt }));
    const left = Math.exp(-4.2 * dt);
    push.x *= left;
    push.z *= left;
  }
}
