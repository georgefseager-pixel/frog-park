/** You and the van, whether you're at the wheel or beside it. Joins the rules of driving to what you see, hear and feel. */
import { Euler, MathUtils, Quaternion, Vector3 } from 'three';
import { linesOf, parkedAt, VAN, vanBlock, type VanPose } from '../house/plan';
import type { Thumbs } from '../player/thumbs';
import type { House } from '../scene/house';
import type { Sound } from '../sound';
import { CAB, DRIVING, RAILS, RAMMING, TOUCH } from '../tuning';
import type { World } from '../world/world';
import type { Spot } from '../zombies/nav';
import { IDLE, type Pedals } from './drive';
import { besideVan, Driver, seatIn, type Felt } from './driver';

/** What a blow from outside did. */
export type Blow = 'held' | 'cracked' | 'smashed' | 'through';

/** Ignores a thumb that isn't quite straight, and leaves the middle of the range gentle. */
const eased = (v: number, dead: number, curve: number) => Math.sign(v) * (Math.max(Math.abs(v) - dead, 0) / (1 - dead)) ** curve;

export class Ride {
  readonly driver: Driver;
  /** At the wheel. */
  seated = false;
  /** At home it knows the way, out through the gate or back to its own place, and takes itself. */
  #rails: 'out' | 'in' | null = null;
  #gate = 0;
  #gateOpen = false;
  /** The back doors: how far open they are, and whether they ought to be. */
  #doors = 0;
  opened = false;
  /** How it's sitting, with whatever bounce there is in it. */
  readonly #sits = { y: 0, pitch: 0, roll: 0, dPitch: 0, dRoll: 0 };
  #was = 0;
  /** Which way it last went. */
  #way = 1;
  /** Where you're looking, from straight ahead: right, and up. */
  readonly #look = { x: 0, y: 0, left: 0 };
  #lead = 0;
  #asked: Pedals = IDLE;
  /** Whether you've let go since you last got to the end of the road. */
  #armed = true;
  #big = 0;
  #sinceMirror = 1;
  /** Which way it's going of its own accord, on its way off: 1 is forwards. */
  #off = 0;
  /** Blows each side window has taken, left and then right, and seconds until the next hand comes in. */
  readonly #hits: [number, number] = [0, 0];
  #grab = 0;

  constructor(
    readonly world: World,
    readonly house: House,
    readonly sound: Sound,
  ) {
    this.driver = new Driver(world);
    for (const side of [-1, 1] as const) house.van.cab.hurt(side, 0);
    this.#settle();
    if (house.gates) this.#swingGate();
  }

  get home(): boolean {
    return this.world.site === 'home';
  }

  get speed(): number {
    return this.driver.speed;
  }

  get pose(): VanPose {
    return this.world.van;
  }

  /** Sitting still enough to get out of. */
  get still(): boolean {
    return Math.abs(this.speed) < 0.05;
  }

  /** At home and in its own place, with nothing left to do but get out. */
  get inPlace(): boolean {
    if (!this.home) return true;
    const [now, own] = [this.pose, parkedAt(this.world.plan)];
    return Math.hypot(now.x - own.x, now.z - own.z) < 0.05;
  }

  /** Taking itself in or out, at home. */
  get going(): 'out' | 'in' | null {
    return this.#rails;
  }

  /** Home, and inside the gate. */
  get within(): boolean {
    const { fence } = this.world.plan;
    return !!fence && vanBlock(this.pose).every(([, z]) => z > fence.z0 + 0.3);
  }

  /** You've just driven up to somewhere, and you're still at the wheel. */
  arrive(): void {
    const { fence } = this.world.plan;
    this.driver.run();
    this.sit();
    if (!fence) {
      // Still rolling as you come round the corner.
      this.driver.drive.speed = CAB.rollsIn;
      return;
    }
    // Backing in off the lane, so you see the gate shut behind you.
    const own = parkedAt(this.world.plan);
    const from = { ...own, z: fence.z0 - RAILS.from };
    this.world.clearVan(Array.from({ length: Math.ceil((own.z - fence.z0) / 2) + 1 }, (_, i) => ({ ...own, z: own.z - i * 2 })));
    this.driver.put(from);
    this.driver.drive.speed = -RAILS.back * 0.7;
    this.#was = this.speed;
    this.#rails = 'in';
    this.#gateOpen = true;
    this.#gate = 1;
    this.world.shutGate(false);
    this.#swingGate();
    this.#settle();
  }

  /** Starts it up, and it takes itself out through the gate. Says what's in the way, if anything is. */
  leave(): string | null {
    const inWay = this.world.inVansWay(this.pose, this.world.plan.fence!.z0);
    if (inWay) return inWay;
    this.#rails = 'out';
    this.opened = false;
    this.driver.start();
    return null;
  }

  /** You've thought better of it, and it goes back to its place. */
  goBack(): void {
    if (this.#rails !== 'out' || !this.within) return;
    if (this.driver.running) this.#rails = 'in';
    else {
      this.#rails = null;
      this.driver.stop();
    }
  }

  /** Whether you're on your way, and there's nothing more to be done here. */
  get off(): boolean {
    return this.#off !== 0;
  }

  /** On your way. It goes on by itself from here, the way it was pointing, with the back doors shut. */
  setOff(): void {
    this.opened = false;
    this.driver.run();
    this.#off = this.#way;
  }

  /** Back at the wheel, as you were. At home it's already in its place. */
  resume(running: boolean): void {
    if (running && !this.home) this.driver.run();
    this.sit();
  }

  sit(): void {
    this.seated = true;
    this.opened = false;
    this.#look.x = this.#look.y = this.#lead = 0;
    this.#armed = false;
  }

  /** Gets out. Null if there's no room to. */
  rise(): (Spot & { readonly yaw: number }) | null {
    const spot = besideVan(this.world);
    if (!spot) return null;
    this.driver.park();
    this.seated = false;
    const { x, z } = this.pose;
    // Looking the way you were going and a bit out to the side, or in the yard at home, back at the house.
    const side = (spot.x - x) * Math.cos(this.pose.yaw) - (spot.z - z) * Math.sin(this.pose.yaw);
    const aside = Math.abs(side) > 1 ? Math.sign(side) * 0.45 : 0;
    return { ...spot, yaw: this.home ? this.pose.yaw + Math.PI + aside * 0.3 : this.pose.yaw - aside };
  }

  /** Puts it where it lives, at the end of the drive, with its back to the house. */
  putAway(): void {
    this.driver.put(parkedAt(this.world.plan));
    this.driver.stop();
    this.world.clearVan();
    this.#rails = null;
    this.#gateOpen = false;
    this.#gate = 0;
    this.world.shutGate(true);
    if (this.house.gates) this.#swingGate();
    this.opened = true;
    this.#doors = 1;
    this.#settle();
  }

  /** Once you've said you'd rather stay, going on means letting go first. */
  stay(): void {
    this.#armed = false;
  }

  /** One frame. `thumbs` is only for while you're driving. Returns what was felt, and whether you're on your way out of here. */
  step(dt: number, thumbs: Thumbs | null): Felt & { readonly out: boolean } {
    const { driver } = this;
    if (this.home && !this.#off) return this.#ridden(dt, thumbs);
    const asked: Pedals = this.#off ? { go: this.#off, turn: 0 } : thumbs ? { go: eased(thumbs.push.y, 0.1, 1), turn: eased(thumbs.push.x, 0.1, 1.35) } : IDLE;
    this.#asked = asked;
    if (thumbs) this.#glance(dt, thumbs);
    const ahead = this.still ? (driver.running ? Math.sign(asked.go) : 0) : Math.sign(this.speed);
    const ends = !this.#off && !!ahead && this.#pastTheEnd(ahead);
    if (!asked.go) this.#armed = true;
    const out = ends && !!thumbs && this.#armed;
    // The road only goes on for somebody who's leaving. Otherwise this is as far as it goes, and you can turn round.
    const held = ends && !out;
    if (held && !this.still) driver.park();
    const felt = driver.step(dt, held && asked.go * ahead > 0 ? { ...asked, go: 0 } : asked);
    if (!this.still) this.#way = Math.sign(this.speed);
    this.#bounce(dt, felt);
    this.#grab -= dt;
    return { ...felt, out };
  }

  /** One frame at home, where it drives itself and all you do is look about. */
  #ridden(dt: number, thumbs: Thumbs | null): Felt & { readonly out: boolean } {
    const { driver } = this;
    const { fence } = this.world.plan;
    if (thumbs) this.#glance(dt, thumbs);
    let out = false;
    let felt: Felt = { bump: 0, met: [], over: 0, knocked: 0, shoved: 0, started: false };
    if (this.#rails && driver.running) {
      const own = parkedAt(this.world.plan);
      const outward = this.#rails === 'out';
      this.#asked = { go: outward ? 0.5 : -0.5, turn: 0 };
      if (outward && !this.#gateOpen) this.#openGate(true);
      // It waits for the gate.
      if (!outward || this.#gate === 1) {
        const left = driver.glide(dt, outward ? fence!.z0 - 40 : own.z, outward ? RAILS.out : RAILS.back);
        this.#way = outward ? 1 : -1;
        if (outward) out = vanBlock(this.pose).every(([, z]) => z < fence!.z0 - 0.4);
        else if (!left) {
          this.#rails = null;
          driver.stop();
          this.opened = true;
        }
      } else if (driver.speed) driver.park();
      if (!outward && this.#gateOpen && this.within) this.#openGate(false);
    } else {
      this.#asked = IDLE;
      felt = driver.step(dt, IDLE);
    }
    this.#stepGate(dt);
    this.#bounce(dt, felt);
    return { ...felt, out };
  }

  /** Whether the leading end of it is out of the place, going `ahead`: forwards is 1, and back is -1. */
  #pastTheEnd(ahead: number): boolean {
    const { plan } = this.world;
    const outline = vanBlock(this.pose);
    const way = { x: -Math.sin(this.pose.yaw) * ahead, z: -Math.cos(this.pose.yaw) * ahead };
    const { left, right } = linesOf(plan);
    const exit = plan.exit ?? 1;
    const edge = exit < 0 ? left : right;
    return way.x * exit > 0.2 && outline.some(([x]) => (x - edge) * exit > 0.4);
  }

  /** The right thumb looks about. Let go, and before long you're looking at the road again. */
  #glance(dt: number, thumbs: Thumbs): void {
    const turn = thumbs.takeTurn();
    const look = this.#look;
    look.x = MathUtils.clamp(look.x + turn.x * TOUCH.lookRadiansPerPixel, -CAB.looksAside, CAB.looksAside);
    look.y = MathUtils.clamp(look.y - turn.y * TOUCH.lookRadiansPerPixel, -CAB.looksDown, CAB.looksUp);
    if (thumbs.looking) look.left = CAB.looksBack;
    else if ((look.left -= dt) < 0 && !this.still) {
      look.x = MathUtils.damp(look.x, 0, 5, dt);
      look.y = MathUtils.damp(look.y, 0, 5, dt);
    }
    // Your eyes go where it's turning.
    this.#lead = MathUtils.damp(this.#lead, this.speed < -0.05 ? 0 : this.driver.drive.wheels * 0.34, 4, dt);
  }

  #openGate(open: boolean): void {
    const { gate, z0 } = this.world.plan.fence!;
    this.#gateOpen = open;
    if (open) this.world.shutGate(false);
    this.sound.gate({ x: gate, z: z0 }, !open);
  }

  #stepGate(dt: number): void {
    const goal = this.#gateOpen ? 1 : 0;
    if (this.#gate === goal) return;
    this.#gate = goal > this.#gate ? Math.min(goal, this.#gate + dt / 1.1) : Math.max(goal, this.#gate - dt / 1.4);
    // It doesn't stand in the way until it's shut.
    if (this.#gate === 0) this.world.shutGate(true);
    this.#swingGate();
  }

  /** Out into the lane, away from the van inside. */
  #swingGate(): void {
    const turn = MathUtils.smootherstep(this.#gate, 0, 1) * 1.75;
    this.house.gates!.forEach((leaf, i) => (leaf.rotation.y = (i ? -1 : 1) * turn));
  }

  /** Whether the gate has only just moved, so its shadow has too. */
  get gateMoving(): boolean {
    return this.#gate > 0 && this.#gate < 1;
  }

  // How it feels ------------------------------------------------------------------------

  #settle(): void {
    const { y, pitch, roll } = this.world.vanSits;
    Object.assign(this.#sits, { y, pitch, roll, dPitch: 0, dRoll: 0 });
    this.draw(0);
  }

  /** It sits on tired springs: squatting, diving, and leaning out of corners. */
  #bounce(dt: number, { bump, met, over, shoved }: Felt): void {
    const sits = this.#sits;
    const { drive } = this.driver;
    const to = this.world.vanSits;
    const pull = dt > 0 ? MathUtils.clamp((this.speed - this.#was) / dt, -12, 12) : 0;
    const aside = (this.speed * this.speed * Math.tan(drive.wheels)) / DRIVING.wheelbase;
    this.#was = this.speed;
    if (bump) sits.dPitch -= Math.min(bump, 6) * 0.09 * Math.sign(pull || 1) * -1;
    if (shoved) sits.dPitch += shoved * 0.16;
    if (over) {
      // Up over it and down again.
      sits.y += 0.055;
      sits.dPitch += 0.16 * Math.sign(this.speed || 1);
      sits.dRoll += (Math.random() < 0.5 ? -1 : 1) * 0.34;
    }
    for (const { speed } of met) {
      sits.dPitch += 0.05 + speed * 0.02;
      sits.dRoll += (Math.random() - 0.5) * 0.24;
    }
    const steps = Math.max(1, Math.ceil(dt / 0.012));
    for (let i = 0; i < steps; i++) {
      const t = dt / steps;
      sits.dPitch += ((to.pitch + pull * 0.0042 - sits.pitch) * 130 - sits.dPitch * 11) * t;
      sits.dRoll += ((to.roll - aside * 0.011 - sits.roll) * 110 - sits.dRoll * 9) * t;
      sits.pitch += sits.dPitch * t;
      sits.roll += sits.dRoll * t;
    }
    sits.y = MathUtils.damp(sits.y, to.y, 15, dt);
    this.house.van.cab.sway(dt, aside * 0.4 + sits.dRoll * 2, -pull * 0.35);
  }

  /** Puts the van where it is, doors, wheel and all. `fuel` is how full the tank is. */
  draw(dt: number, aspect = 1, fuel = 0, rain = 0, light = 1): void {
    const { root, cab } = this.house.van;
    this.house.van.batter(this.driver.battered);
    const { y, pitch, roll } = this.#sits;
    const { x, z, yaw } = this.pose;
    // It shakes as it ticks over.
    const hum = this.driver.running ? 0.0011 * (1 + this.driver.worn * 2.2) : 0;
    const shake = () => (Math.random() - 0.5) * 2 * hum;
    root.position.set(x, y + shake(), z);
    root.rotation.set(pitch + shake() * 0.5, yaw, -roll + shake() * 0.7);
    const goal = this.opened ? 1 : 0;
    this.#doors = goal > this.#doors ? Math.min(goal, this.#doors + dt / 0.9) : Math.max(goal, this.#doors - dt / 0.5);
    this.house.van.swing(MathUtils.smootherstep(this.#doors, 0, 1));
    cab.show(this.driver.drive.wheels, this.speed, this.driver.running || this.driver.starting, fuel);
    const backwards = this.seated && (this.speed < -0.05 || this.#asked.go < -0.05);
    this.#big = MathUtils.damp(this.#big, backwards ? 1 : 0, backwards ? 7 : 2.5, dt);
    cab.mirrorAt(this.#big, aspect);
    if (cab.wipe(dt, rain, this.driver.running, light) && this.seated) this.sound.wiper();
    this.#sinceMirror += dt;
  }

  /** Whether the back doors are on the move. */
  get swinging(): boolean {
    return this.#doors > 0 && this.#doors < 1;
  }

  /** The mirror only needs drawing now and then, and more often when it's what you're driving by. */
  get mirrorDue(): boolean {
    if (!this.seated || this.#sinceMirror < (this.#big > 0.3 ? 0.03 : 0.11)) return false;
    this.#sinceMirror = 0;
    return true;
  }

  /** Somewhere along the edge of the bonnet, for steam to come out of. */
  readonly vent = (): Vector3 => {
    const { root } = this.house.van;
    const aside = Math.random() * 1.3 - 0.65;
    return root.localToWorld(Math.random() < 0.6 ? new Vector3(aside, 1.24, -(VAN.long + 1.34)) : new Vector3(aside * 0.7, 0.98, -(VAN.long + 1.56)));
  };

  /** The engine, wherever you're hearing it from. */
  hum(dt: number): void {
    const { driver, sound } = this;
    sound.engine(driver.running ? { speed: this.speed, hard: Math.abs(this.#asked.go), worn: driver.worn, at: this.seated ? null : driver.engineAt } : null, dt);
  }

  /** Where your eyes are, and what they're on. `slump` is how far you've gone over the wheel. */
  eyes(aspect: number, slump = 0): { at: Vector3; turn: Quaternion; fov: number } {
    const { root, cab } = this.house.van;
    root.updateWorldMatrix(true, false);
    const tall = 1 - MathUtils.smoothstep(aspect, 0.5, 1.5);
    const { x, y } = this.#look;
    // Looking over your shoulder means leaning round.
    const lean = MathUtils.clamp(x / CAB.looksAside, -1, 1);
    const at = cab.eye.clone().add(new Vector3(lean * 0.07, -Math.abs(lean) * 0.02 - slump * 0.34, -slump * 0.16));
    const turn = new Quaternion().setFromEuler(new Euler(y - 0.075 - tall * 0.03 - slump * 0.75, -x - this.#lead, slump * 0.5, 'YXZ'));
    return { at: root.localToWorld(at), turn: root.getWorldQuaternion(new Quaternion()).multiply(turn), fov: MathUtils.lerp(CAB.fovLandscape, CAB.fovPortrait, tall) };
  }

  get seat(): { x: number; z: number } {
    return seatIn(this.pose);
  }

  // Them --------------------------------------------------------------------------------

  /** One of them has hit the van from outside. The side windows are all there is between you. */
  struck(from: Spot): Blow {
    const { x, z, yaw } = this.pose;
    const [dx, dz] = [from.x - x, from.z - z];
    const across = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    const along = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    if (Math.abs(across) < 0.9 || along > -1.7 || along < -4.5) return 'held';
    const side = across < 0 ? 0 : 1;
    const hits = ++this.#hits[side];
    this.house.van.cab.hurt(across < 0 ? -1 : 1, Math.min(hits / RAMMING.window, 1));
    if (hits < RAMMING.window) return hits > 2 ? 'cracked' : 'held';
    if (hits === RAMMING.window) {
      this.#grab = RAMMING.grabs * 0.7;
      return 'smashed';
    }
    if (this.#grab > 0) return 'held';
    this.#grab = RAMMING.grabs;
    return 'through';
  }
}
