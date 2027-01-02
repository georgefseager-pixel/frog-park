/**
 * Everything that's switched on, moment by moment: what it uses up, what it looks and sounds like, and what
 * it does to the room. The rules are in `items/workings.ts`. This is what carries them out.
 */
import { Color, Vector3 } from 'three';
import type { Danger } from './danger';
import { Handling } from './handling';
import { roomAt, storeyOf } from './house/plan';
import type { Going, Hum } from './hums';
import { nameOf, typeOf, type Works } from './items/catalogue';
import { siteOf, type Item } from './items/store';
import type { Journey } from './journey';
import type { Glow } from './scene/daylight';
import { Live, type Session } from './scene/live';
import type { SongKey } from './music';
import type { Sound } from './sound';
import { LIFE, NOISE_METRES, POWER } from './tuning';
import type { Hands } from './world/hands';
import type { WorldView } from './world/view';
import type { World } from './world/world';

const HUMS: Partial<Record<Works['does'], Hum>> = { power: 'generator', cool: 'fridge', play: 'arcade', music: 'record', wireless: 'radio', show: 'film' };
/** How loud each is to anyone listening out for you. */
const CARRIES: Partial<Record<Hum, number>> = { generator: NOISE_METRES.runGenerator, radio: NOISE_METRES.radio, record: NOISE_METRES.radio };

/** What goes with each film. */
const SCORES: Readonly<Record<string, SongKey>> = { ferry: 'piano2', teeth: 'choir', aunt: 'jazz2', letters: 'piano', orbit: 'choir2', gold: 'folk2', bridge: 'brass', otters: 'folk', patrol: 'brass2', whelk: 'jazz', allotment: 'country' };

/** What's in each jukebox, and how long it is before the next one comes round, in seconds. */
const JUKEBOXES: Readonly<Record<string, readonly SongKey[]>> = { ruby: ['rock', 'soul', 'jazz2', 'rock2'], lagoon: ['country', 'blues', 'soul', 'jazz'] };
const PLAYS_FOR = 64;

export type Thumb = { readonly left: boolean; readonly right: boolean; readonly fire: boolean };

export class Powered {
  readonly handling: Handling;
  readonly live: Live;
  /** What each thing looked like when it was last drawn. */
  readonly #shown = new Map<string, string>();
  readonly #glows = new Map<string, { readonly key: string; readonly glow: Glow }>();
  #hours = 0;
  #noted = 0;
  #drone = 0;

  constructor(
    readonly journey: Journey,
    readonly world: World,
    readonly view: WorldView,
    readonly hands: Hands,
    readonly danger: Danger,
    readonly sound: Sound,
    readonly tell: (words: string) => void,
  ) {
    this.handling = new Handling(journey);
    this.live = new Live(world, journey.works, this.handling, (on) => (bleep, pitch) => sound.bleep(this.spotOf(on), bleep, pitch));
    // Anything that only runs while you're at it isn't running now, whatever was going on when the game was closed.
    for (const id of [...journey.store.going]) if (journey.store.get(id).on && !typeOf(journey.store.get(id).type).works?.verbs) journey.works.turnOff(id);
    for (const id of journey.store.going) this.#shown.set(id, this.#look(id));
  }

  get #store() {
    return this.journey.store;
  }
  get #works() {
    return this.journey.works;
  }

  /** Where something is, or you, if you have it. */
  spotOf(id: string): { x: number; y: number; z: number } {
    const { location } = this.#store.get(id);
    return location.place === 'world' ? { x: location.at[0], y: location.at[1], z: location.at[2] } : this.#you;
  }
  #you = { x: 0, y: 0, z: 0 };

  #look(id: string): string {
    return this.#works.state(id).join();
  }

  /** Draws something again if it looks any different now. */
  look(id: string): void {
    if (!this.#store.has(id)) {
      this.#shown.delete(id);
      return;
    }
    const now = this.#look(id);
    // One that's never been looked at before could have been drawn with anything in it.
    if (now === this.#shown.get(id)) return;
    this.#shown.set(id, now);
    const { place } = this.#store.get(id).location;
    if (place === 'world') this.view.moved(id);
    else if (place === 'hands') this.hands.redraw();
  }

  /** `seen` is where you are and where you're looking from. Returns what to light the place with. */
  step(dt: number, you: { readonly x: number; readonly y: number; readonly z: number }, eye: Vector3, yaw: number, hour: number, thumb: Thumb): { readonly glows: readonly Glow[]; readonly beaten: Session | null } {
    this.#you = { x: you.x, y: you.y, z: you.z };
    this.#pass(dt);
    for (const id of new Set([...this.#shown.keys(), ...this.#store.going])) this.look(id);
    const { session } = this.live;
    const beaten = this.live.step(dt, hour, eye, thumb) ? session : null;
    if (beaten) this.#store.mark(beaten.keeps, { best: beaten.machine.best });
    this.#hum(dt);
    return { glows: this.#light(eye, yaw), beaten };
  }

  /** Uses things up, and says when something has stopped. */
  #pass(dt: number): void {
    this.#hours += dt / LIFE.secondsPerHour;
    this.#noted += dt / LIFE.secondsPerHour;
    if (this.#hours < 0.002) return;
    const quiet = this.#noted < POWER.noted;
    if (!quiet) this.#noted = 0;
    for (const { id, stuff } of this.journey.run(this.#hours, this.journey.here, quiet)) {
      const { type, variation } = this.#store.get(id);
      const { name } = nameOf(type, variation);
      this.tell(stuff === 'fuel' ? 'The generator’s out of fuel' : stuff === 'wind' ? `The ${name.toLowerCase()} has stopped` : `The ${name.toLowerCase()}’s batteries are flat`);
      if (stuff === 'fuel') this.sound.keyOut();
    }
    this.#hours = 0;
  }

  /** Everything on that's here, rather than at home while you're out. */
  *#working(): Generator<Item> {
    for (const id of this.#store.going) {
      const item = this.#store.get(id);
      const { location } = item;
      const here = location.place === 'hands' || (location.place === 'grid' && location.space === 'backpack') || (location.place === 'world' && siteOf(location) === this.world.site);
      if (here && this.#works.working(id)) yield item;
    }
  }

  #hum(dt: number): void {
    const { plan } = this.world;
    const { x, y, z } = this.#you;
    const room = roomAt(plan, x, z, y + 0.1);
    const going: Going[] = [];
    this.#drone -= dt;
    const due = this.#drone <= 0;
    if (due) this.#drone = POWER.drone.every;
    for (const { id, type } of this.#working()) {
      const hum = HUMS[typeOf(type).works!.does];
      // A games console doesn't hum, and nor does anything that goes on batteries, unless it's meant to.
      if (!hum || (hum === 'arcade' && !typeOf(type).works!.shines)) continue;
      const at = this.spotOf(id);
      const song = hum === 'record' || hum === 'radio' || hum === 'film' ? this.#songOn(id) : undefined;
      // Nobody hears a film with the television off.
      if (hum === 'film' && !this.handling.screenFor(id, true)) continue;
      going.push({ id, hum, x: at.x, z: at.z, walls: roomAt(plan, at.x, at.z, at.y + 0.1) !== room || storeyOf(at.y) !== storeyOf(y), ...(song && { song }) });
      const metres = CARRIES[hum];
      if (due && metres) this.danger.noise(at, metres, POWER.drone.share);
    }
    this.sound.running(dt, going);
  }

  /** What's on a record player, or what the radio's picked up. */
  #songOn(id: string): SongKey {
    const film = this.#store.partsOf(id).find((part) => part?.type === 'film' || part?.type === 'boxSet');
    if (film) return SCORES[typeOf(film.type).variations[film.variation]!.look] ?? 'piano';
    const { type, variation } = this.#store.get(id);
    const jukebox = type === 'jukebox' ? JUKEBOXES[typeOf(type).variations[variation]!.look] : null;
    if (jukebox) return jukebox[Math.floor((this.journey.life.hours * LIFE.secondsPerHour) / PLAYS_FOR) % jukebox.length]!;
    const record = this.#store.partsOf(id).find((part) => part?.type === 'record');
    if (!record) return this.#store.get(id).variation ? 'choir' : 'piano';
    return typeOf('record').variations[record.variation]!.look as SongKey;
  }

  #light(eye: Vector3, yaw: number): Glow[] {
    const glows: Glow[] = [];
    const kept = new Set<string>();
    for (const item of this.#working()) {
      const { id, type, location } = item;
      const { works, variations } = typeOf(type);
      if (!works!.shines) continue;
      const shines = { ...works!.shines, colour: variations[item.variation]!.glow ?? works!.shines.colour };
      if (location.place === 'hands') {
        // Out in front of you, moving as you do.
        const from = eye.clone().add(new Vector3(-Math.sin(yaw) * 0.45, -0.3, -Math.cos(yaw) * 0.45));
        glows.push({ id, room: -1, from, to: null, strength: shines.strength, spread: 1, near: 0.2, reach: shines.reach, colour: new Color(shines.colour) });
        continue;
      }
      if (location.place !== 'world' || this.world.isMoving(id)) continue;
      kept.add(id);
      const key = [...location.at, ...location.turn].join();
      let known = this.#glows.get(id);
      if (known?.key !== key) this.#glows.set(id, (known = { key, glow: this.#glowOf(id, shines) }));
      glows.push(known.glow);
    }
    for (const id of this.#glows.keys()) if (!kept.has(id)) this.#glows.delete(id);
    return glows;
  }

  /** Lamps shine down and all round. Screens shine at whoever's in front of them. */
  #glowOf(id: string, { colour, strength, reach, forward }: NonNullable<Works['shines']>): Glow {
    const { low, high } = this.world.boxOf(id);
    const middle = low.clone().add(high).multiplyScalar(0.5);
    const room = roomAt(this.world.plan, middle.x, middle.z, low.y + 0.1);
    const shared = { id, room, strength, reach, colour: new Color(colour) };
    if (forward) {
      const { at, out } = this.live.faceOf(id);
      return { ...shared, from: at.clone().addScaledVector(out, 0.34), to: at.clone().addScaledVector(out, 2).setY(at.y - 0.9), spread: 0.95, near: 0.12 };
    }
    const from = middle.setY(low.y + (high.y - low.y) * 0.84);
    return { ...shared, from, to: from.clone().setY(from.y - 1).add(new Vector3(0.01, 0, 0.01)), spread: 1.3, near: 0.24 };
  }

  free(): void {
    this.sound.running(0, []);
    this.live.free();
  }
}
