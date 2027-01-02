/** You, at the wheel: the key, the engine, and what the van does to whatever it meets. Nothing here draws. */
import { Vector3 } from 'three';
import { onVan, VAN_OUT, type Plan, type VanPose } from '../house/plan';
import { roomFor } from '../player/walk';
import { BATTERED, BODY, CAB, DRIVING, NOISE_METRES, PLOUGHING, RAILS, RAMMING } from '../tuning';
import type { World } from '../world/world';
import type { Horde } from '../zombies/horde';
import type { Zombie } from '../zombies/mind';
import type { Spot } from '../zombies/nav';
import { Drive, IDLE, type Pedals } from './drive';

/** What you'd have felt. */
export type Felt = {
  /** How fast it was going when it hit something that didn't move. */
  readonly bump: number;
  /** Anyone it ran into, and how hard. */
  readonly met: readonly { readonly zombie: Zombie; readonly speed: number }[];
  /** Things knocked out of the way. */
  readonly knocked: number;
  /** How many times a wheel has just gone over somebody. */
  readonly over: number;
  /** How hard it has just hit some furniture, from 0 to 1. */
  readonly shoved: number;
  /** The engine has just caught. */
  readonly started: boolean;
};

export class Driver {
  readonly drive: Drive;
  #engine: 'off' | 'starting' | 'on' = 'off';
  #turning = 0;
  #hum = 0;
  #seen = 0;

  constructor(
    readonly world: World,
    /** Who's about to hear it, and get in the way of it. */
    public horde: Horde | null = null,
  ) {
    this.drive = new Drive(world.van);
  }

  /** What running them over has done to it, from 0 to 1. */
  get battered(): number {
    return this.#battered;
  }
  set battered(share: number) {
    this.#battered = Math.min(Math.max(share, 0), 1);
    const { worn } = this;
    this.drive.strength = { top: 1 - worn * (1 - BATTERED.top), pulls: 1 - worn * (1 - BATTERED.pulls) };
  }
  #battered = 0;

  /** How badly it's running for it, from 0 to 1. A few dents make no difference. */
  get worn(): number {
    return Math.max((this.#battered - BATTERED.tells) / (1 - BATTERED.tells), 0);
  }

  /** How long it takes to catch. */
  get catches(): number {
    return DRIVING.startSeconds * (1 + this.worn * (BATTERED.starts - 1));
  }

  get running(): boolean {
    return this.#engine === 'on';
  }

  get starting(): boolean {
    return this.#engine === 'starting';
  }

  get speed(): number {
    return this.drive.speed;
  }

  /** Turns the key. It takes a moment, and everyone hears it. */
  start(): void {
    if (this.#engine !== 'off') return;
    this.#engine = 'starting';
    this.#turning = this.catches;
    this.#noise(NOISE_METRES.startVan);
  }

  /** Already running, as when you've just driven in. */
  run(): void {
    this.#engine = 'on';
  }

  stop(): void {
    this.#engine = 'off';
    this.park();
  }

  /** Stands still where it is, engine or no engine. */
  park(): void {
    this.drive.halt();
    if (!this.world.vanParked) this.#stand();
  }

  /** It has come to rest. Anything that ended up under it is stood beside it. */
  #stand(): void {
    this.world.parkVan(this.drive.pose);
    if (this.#shoved) this.world.clearVan();
    this.#shoved = false;
  }

  /** Put somewhere else by something other than driving. */
  put(at: VanPose): void {
    Object.assign(this.drive, at);
    this.world.rollVan(at);
  }

  step(dt: number, pedals: Pedals): Felt {
    const { drive, world } = this;
    let started = false;
    if (this.#engine === 'starting' && (this.#turning -= dt) <= 0) {
      this.#engine = 'on';
      started = true;
    }
    const going = this.#engine === 'on' ? pedals : IDLE;
    if (drive.speed === 0 && Math.abs(going.go) < 0.06) {
      this.#rumble(dt);
      // The wheel still turns, standing still.
      drive.step(dt, { go: 0, turn: going.turn }, []);
      if (!world.vanParked) this.#stand();
      return { bump: 0, met: [], over: 0, knocked: 0, shoved: 0, started };
    }
    const was = drive.speed;
    const { bump } = drive.step(dt, going, world.vanWay);
    if (drive.speed !== 0 || !world.vanParked) world.rollVan(drive.pose);
    const { met, leaning, over } = this.horde?.meetVan(drive.pose, drive.speed || was, dt) ?? { met: [], leaning: 0, over: 0 };
    for (const { speed } of met) {
      this.battered += speed < RAMMING.floors ? BATTERED.leant : BATTERED.hit + BATTERED.faster * speed;
      if (speed >= RAMMING.floors) this.#slowBy(RAMMING.keeps);
      this.#noise(speed < RAMMING.floors ? NOISE_METRES.thump : NOISE_METRES.hitWithVan);
    }
    if (over) {
      this.battered += BATTERED.rolled * over;
      this.#slowBy(RAMMING.rolls ** over);
      this.#noise(NOISE_METRES.thump);
    }
    // It never stops for them, but it has to push its way through a crowd.
    if (leaning) drive.speed = Math.sign(drive.speed) * Math.min(Math.abs(drive.speed), RAMMING.pushes / (1 + RAMMING.each * (leaning - 1)));
    if (bump > 0.5) this.#noise(Math.min(NOISE_METRES.scrape + bump * 3, NOISE_METRES.crash));
    const knocked = this.#shove(dt, was);
    const shoved = this.#plough(dt, was);
    this.#rumble(dt);
    return { bump, met, over, knocked, shoved, started };
  }

  /** Loses some of its speed to something, but never so much that it's stuck there. */
  #slowBy(keeps: number): void {
    const fast = Math.abs(this.drive.speed);
    this.drive.speed = Math.sign(this.drive.speed) * Math.max(fast * keeps, Math.min(fast, RAMMING.pushes));
  }

  /** Furniture it has run into gets shoved off to one side, and the heavier it is the more that costs. Returns how hard it hit any. */
  #plough(dt: number, speed: number): number {
    const { world, drive } = this;
    for (const [id, left] of this.#shoving) {
      if (left > dt) this.#shoving.set(id, left - dt);
      else this.#shoving.delete(id);
    }
    const fast = Math.abs(speed);
    if (fast < 0.05) return 0;
    const [cos, sin] = [Math.cos(drive.yaw), Math.sin(drive.yaw)];
    let hard = 0;
    for (const id of world.againstVan(0.03 + fast * dt)) {
      if (world.unsquash(id)) {
        this.#shoving.set(id, PLOUGHING.again);
        continue;
      }
      if (this.#shoving.has(id)) continue;
      const { low, high } = world.boxOf(id);
      const [dx, dz] = [(low.x + high.x) / 2 - drive.x, (low.z + high.z) / 2 - drive.z];
      const [across, along] = [dx * cos - dz * sin, dx * sin + dz * cos];
      const ahead = speed > 0 ? along < VAN_OUT.front + 0.3 : along > VAN_OUT.back - 0.3;
      const side = across < 0 ? -1 : 1;
      // Ahead of the van and out to whichever side is nearer, or only out, if it's beside it.
      const [on, out] = [ahead ? -Math.sign(speed) * (fast * 1.1 + 0.5) : 0, side * (1.1 + fast * 0.3)];
      world.shove(id, new Vector3(out * cos + on * sin, 0.5 + Math.min(fast, 5) * 0.12, -out * sin + on * cos), new Vector3(0, -side * Math.sign(speed) * (0.6 + fast * 0.2), 0));
      this.#shoving.set(id, PLOUGHING.again);
      this.#shoved = true;
      const weight = world.store.weightOf(id);
      if (ahead) this.#slowBy(1 - Math.min(weight / PLOUGHING.heavy, 1) * PLOUGHING.costs);
      hard = Math.max(hard, Math.min((0.25 + fast / 6) * (0.4 + weight / 60), 1));
      this.#noise(Math.min(NOISE_METRES.scrape + fast * 2 + weight * 0.15, NOISE_METRES.crash));
    }
    return hard;
  }
  /** Furniture that's on its way already, and how long until it can be shoved again. */
  readonly #shoving = new Map<string, number>();
  /** Whether it has shoved any since it last stood still. */
  #shoved = false;

  /** Takes itself along the drive at home to `z`, and stops just there. Returns how far there is still to go. */
  glide(dt: number, z: number, top: number): number {
    const { drive, world } = this;
    const left = z - drive.z;
    const far = Math.abs(left);
    const want = Math.min(top, Math.sqrt(2 * RAILS.brakes * far) + 0.02) * Math.sign(left) * -Math.cos(drive.yaw);
    drive.wheels = 0;
    const rate = Math.abs(want) > Math.abs(drive.speed) ? RAILS.pulls : RAILS.brakes * 1.6;
    drive.speed += Math.min(Math.max(want - drive.speed, -rate * dt), rate * dt);
    const gone = -drive.speed * Math.cos(drive.yaw) * dt;
    if (far < 0.01 || Math.abs(gone) >= far) {
      drive.z = z;
      drive.halt();
      world.parkVan(drive.pose);
      return 0;
    }
    drive.z += gone;
    world.rollVan(drive.pose);
    this.#shove(dt, drive.speed);
    return far - Math.abs(gone);
  }

  /** How far off it can be heard at the moment. */
  get loud(): number {
    if (this.#engine !== 'on') return 0;
    const more = 1 + this.worn * (BATTERED.louder - 1);
    const { idle, crawl, flatOut } = { idle: NOISE_METRES.drive.idle * more, crawl: NOISE_METRES.drive.crawl * more, flatOut: NOISE_METRES.drive.flatOut * more };
    const speed = Math.abs(this.drive.speed);
    if (speed < 0.05) return idle;
    if (speed < DRIVING.crawl) return idle + ((crawl - idle) * speed) / DRIVING.crawl;
    return crawl + ((flatOut - crawl) * (speed - DRIVING.crawl)) / (DRIVING.top - DRIVING.crawl);
  }

  /** Creeping along, it's too low to tell where it's got to. */
  get humming(): boolean {
    return Math.abs(this.drive.speed) < DRIVING.crawl * 1.15;
  }

  #rumble(dt: number): void {
    if (!this.running) return;
    this.#hum += dt;
    const { every, share } = NOISE_METRES.drive;
    if (this.#hum < every) return;
    this.#hum = 0;
    this.#noise(this.loud, share * every, this.humming);
  }

  #noise(metres: number, share = 1, hum = false): void {
    this.horde?.noise(this.engineAt, metres, share, null, hum);
  }

  get engineAt(): { x: number; z: number } {
    return onVan(this.drive.pose, 0, -3.4);
  }

  /** Knocks small things out of the way. Looked for a few times a second, which is often enough. */
  #shove(dt: number, speed: number): number {
    this.#seen += dt;
    if (this.#seen < 0.08 || Math.abs(speed) < 0.05) return 0;
    this.#seen = 0;
    const { world, drive } = this;
    const found = world.underVan(drive.pose);
    for (const id of found) {
      const { location } = world.store.get(id);
      if (location.place !== 'world') continue;
      const [x, , z] = location.at;
      const across = (x - drive.x) * Math.cos(drive.yaw) - (z - drive.z) * Math.sin(drive.yaw);
      // Out to whichever side is nearer.
      const side = across < 0 ? -1 : 1;
      const out = (VAN_OUT.half + 0.35 - Math.abs(across)) * 2.2 + 0.6;
      world.knockAside(id, new Vector3(side * Math.cos(drive.yaw) * out, 1.5, -side * Math.sin(drive.yaw) * out));
    }
    return found.length;
  }
}

/** Where you sit, as seen from above. */
export const seatIn = (van: VanPose): { x: number; z: number } => onVan(van, CAB.seat, -2.95);

/**
 * Beside the van, where there's room to stand: by the driver's door if you can, or the other one,
 * or wherever you can squeeze out. Null if there's no getting out of it at all.
 */
export function besideVan(world: World, van: VanPose = world.van): Spot | null {
  const ground = world.groundAt(0);
  const off = VAN_OUT.half + BODY.radius + 0.06;
  for (const [across, along] of [[off, -3.15], [-off, -3.15], [off, -2.2], [-off, -2.2], [off, -1], [-off, -1], [0, 0.45], [0, VAN_OUT.front - 0.4]] as const) {
    const { x, z } = onVan(van, across, along);
    if (within(world.plan, x, z) && roomFor(ground.blocks, x, z, BODY.radius)) return { x, z };
  }
  return null;
}

/** Not out past the end of the road, or the far side of the fence. */
function within({ left, right, fence }: Plan, x: number, z: number): boolean {
  if (fence) return x > fence.x0 && x < fence.x1 && z > fence.z0 && z < fence.z1;
  return x > left + 0.3 && x < right - 0.3;
}

/** What part of the van a place on it is: you load it from behind, and get in at either side of the front. */
export function partOf(van: VanPose, x: number, z: number): 'back' | 'cab' | 'side' {
  const [dx, dz] = [x - van.x, z - van.z];
  const along = dx * Math.sin(van.yaw) + dz * Math.cos(van.yaw);
  if (along > -0.25) return 'back';
  return along < -2.1 ? 'cab' : 'side';
}
