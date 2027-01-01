/** Everyone else, and what goes on between you and them. Joins their rules to what you see and hear. */
import { type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { linesOf } from './house/plan';
import { typeOf, type TypeKey } from './items/catalogue';
import type { Journey } from './journey';
import type { Sensed } from './life/gauges';
import { Arms } from './player/arms';
import { makeRng } from './rng';
import type { Sound } from './sound';
import { NOISE_METRES, ZOMBIES } from './tuning';
import type { World } from './world/world';
import { Crowd } from './zombies/crowd';
import { Horde } from './zombies/horde';
import { awayFrom, type SavedZombie, type Zombie } from './zombies/mind';
import type { Spot } from './zombies/nav';

export type You = Spot & {
  readonly yaw: number;
  /** Looking into something, so not watching your back. */
  readonly busy: boolean;
  readonly emptyHanded: boolean;
  /** Which rooms you can see into, with -1 for outside, or null while none of them are being drawn. */
  readonly seen: ReadonlySet<number> | null;
};

/** A sound that's worth a mark at the edge of the screen for a moment. */
type Heard = { readonly at: Spot; readonly strength: number; readonly hunting: boolean; readonly seen: boolean; left: number };
const HEARD_SECONDS = 1.3;

export type Hooks = {
  /** One of them has hit you, if it lands. */
  readonly struck: (from: Zombie) => void;
  /** One is about to hit you, and you've got your head in a drawer. */
  readonly caught: (from: Zombie) => void;
};

export class Danger {
  readonly horde: Horde;
  readonly crowd = new Crowd();
  readonly arms = new Arms();
  #you: You;
  #heard: Heard[] = [];
  #weapon: TypeKey | null = null;
  #sinceLook = 1;
  /** Seconds until you can shove or swing again, and whether you've asked to. */
  #rest = 0;
  #asked = false;
  /** One that's on its way, and hasn't got there yet. */
  #blow: { readonly with: TypeKey | null; left: number } | null = null;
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
    this.#you = you;
    const near = (zombie: Zombie) => this.#seen(zombie);
    this.horde = new Horde(
      world,
      makeRng(journey.seed * 71 + journey.trips * 131 + 5),
      {
        strike: hooks.struck,
        cry: (zombie, cry) => {
          sound.cry(cry, zombie.look, zombie, near(zombie));
          if (cry !== 'hurt' && cry !== 'fall') this.#hear(zombie, cry === 'murmur' ? 0.5 : 0.9, zombie.hunting, near(zombie));
          if (cry === 'attack' && this.#you.busy) hooks.caught(zombie);
        },
        thump: (door, zombie) => {
          sound.thump(world.plan.doors[door]!, near(zombie));
          this.#hear(world.plan.doors[door]!, 0.9, zombie.hunting, near(zombie));
        },
      },
      calm ? [] : (journey.zombies ?? []),
    );
    if (!calm) this.horde.warm();
    if (calm || journey.zombies) return;
    if (journey.site === 'street') this.horde.settle(journey.trips, you);
    // Anything near enough will have heard you pull up.
    else if (journey.trips) this.horde.noise({ x: world.plan.gate, z: linesOf(world.plan).back }, NOISE_METRES.startVan);
  }

  save(): SavedZombie[] {
    return this.horde.save();
  }

  /** `often` is for noises that go on and on: how much each one counts towards bringing somebody new. */
  noise(at: Spot, metres: number, often = 1): void {
    this.horde.noise(at, metres, often);
  }

  /** Whether one is in a place you can see into, so nothing muffles it. */
  #seen(zombie: Zombie): boolean {
    return this.#you.seen?.has(this.horde.roomOf(zombie)) ?? false;
  }

  #hear(at: Spot, strength: number, hunting: boolean, seen: boolean): void {
    const reach = 15;
    const level = strength * (1 - awayFrom(at, this.#you) / reach);
    if (level > 0.08) this.#heard.push({ at: { x: at.x, z: at.z }, strength: level, hunting, seen, left: HEARD_SECONDS });
  }

  // You ---------------------------------------------------------------------------------

  /** What you'd fight with: the best thing in the backpack, or nothing but your hands. */
  #findWeapon(): TypeKey | null {
    let best: TypeKey | null = null;
    for (const { type, location } of this.world.store.all()) {
      const { blows } = typeOf(type);
      if (blows && location.place === 'grid' && location.space === 'backpack' && (!best || blows < typeOf(best).blows!)) best = type;
    }
    return best;
  }

  /** What the big button says when one of them is close enough to matter, or null. */
  get move(): 'Shove' | 'Swing' | null {
    return this.#pressing ? (this.#weapon ? 'Swing' : 'Shove') : null;
  }

  get #pressing(): boolean {
    const you = this.#you;
    const near = this.horde.threat(you);
    return (!!near && near.away < ZOMBIES.menace && this.#seen(near.zombie)) || this.horde.before(you, you.yaw, ZOMBIES.fightable).length > 0;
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

  /** Shoves or swings, as soon as you can. */
  fight(): void {
    this.#asked = true;
  }

  #stepFight(dt: number): void {
    this.#rest -= dt;
    const blow = this.#blow;
    if (blow && (blow.left -= dt) <= 0) {
      this.#blow = null;
      this.#land(blow.with);
    }
    if (!this.#asked || this.#rest > 0) return;
    this.#asked = false;
    const weapon = this.#weapon;
    this.#rest = weapon ? ZOMBIES.swingEvery : ZOMBIES.shoveEvery;
    this.#blow = { with: weapon, left: weapon ? 0.19 : 0.13 };
    this.arms.go(weapon ? 'swing' : 'shove');
  }

  #land(weapon: TypeKey | null): void {
    const { horde, sound } = this;
    const { x, z, yaw } = this.#you;
    if (weapon) sound.swing(horde.swing({ x, z }, yaw, typeOf(weapon).blows!) !== 'missed');
    else sound.shove(horde.shove({ x, z }, yaw) > 0);
    this.noise({ x, z }, weapon ? NOISE_METRES.swing : NOISE_METRES.shove);
  }

  // Each frame --------------------------------------------------------------------------

  step(dt: number, you: You, dark: boolean): void {
    this.#you = you;
    if ((this.#sinceLook += dt) > 0.2) {
      this.#sinceLook = 0;
      this.#weapon = this.#findWeapon();
    }
    if (!you.emptyHanded || you.busy) this.#asked = false;
    this.#stepFight(dt);
    if (!this.calm) this.horde.step(dt, { x: you.x, z: you.z, dark, busy: you.busy });
    for (const heard of this.#heard) heard.left -= dt;
    this.#heard = this.#heard.filter(({ left }) => left > 0);
  }

  /** After the camera has moved. */
  draw(dt: number, camera: PerspectiveCamera): void {
    const { horde, sound } = this;
    const you = this.#you;
    const { seen } = you;
    this.crowd.step(
      dt,
      horde,
      (zombie) => seen?.has(horde.roomOf(zombie)) ?? false,
      (zombie) => sound.shuffle(zombie, this.#seen(zombie)),
    );
    const free = you.emptyHanded && !you.busy;
    const wary = free && (this.#pressing || this.chased);
    this.arms.step(dt, camera, free ? this.#weapon : null, wary);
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
  }
}
