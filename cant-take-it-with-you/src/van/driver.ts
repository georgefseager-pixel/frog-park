/** You, at the wheel: the key, the engine, and what the van does to whatever it meets. Nothing here draws. */
import { Vector3 } from 'three';
import { onVan, VAN_OUT, type Plan, type VanPose } from '../house/plan';
import { roomFor } from '../player/walk';
import { BODY, CAB, DRIVING, NOISE_METRES, RAILS, RAMMING } from '../tuning';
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
    this.#turning = DRIVING.startSeconds;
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
    if (!this.world.vanParked) this.world.parkVan(this.drive.pose);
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
      if (!world.vanParked) world.parkVan(drive.pose);
      return { bump: 0, met: [], knocked: 0, started };
    }
    const was = drive.speed;
    const { bump } = drive.step(dt, going, world.vanWay);
    if (drive.speed !== 0 || !world.vanParked) world.rollVan(drive.pose);
    const met = this.horde?.meetVan(drive.pose, drive.speed || was) ?? [];
    for (const { speed } of met) {
      // Run into one slowly and it's like running into a post.
      if (speed < RAMMING.floors) drive.halt();
      else drive.speed *= RAMMING.keeps;
      this.#noise(speed < RAMMING.floors ? NOISE_METRES.thump : NOISE_METRES.hitWithVan);
    }
    if (bump > 0.5) this.#noise(Math.min(NOISE_METRES.scrape + bump * 3, NOISE_METRES.crash));
    const knocked = this.#shove(dt, was);
    this.#rumble(dt);
    return { bump, met, knocked, started };
  }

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
    const { idle, crawl, flatOut } = NOISE_METRES.drive;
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
