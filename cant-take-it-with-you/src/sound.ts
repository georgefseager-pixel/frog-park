/**
 * Every sound, made as it's needed. There are no recordings. Nothing here is required:
 * if a phone won't play sound, or it's muted, the game carries on without.
 */
import { BIRD_RATE, birdsong, nextSinger, SINGER_KEYS, type Singer } from './birdsong';
import type { Bleep } from './games/kit';
import { Hums, type Going } from './hums';
import type { Note } from './music';
import type { Cry } from './zombies/mind';

type Spot = { readonly x: number; readonly z: number };
type Burst = {
  /** Seconds from now. */
  readonly at?: number;
  readonly long: number;
  readonly loud: number;
  readonly from: number;
  readonly to?: number;
  /** How narrow the band is. */
  readonly q?: number;
  readonly kind?: BiquadFilterType;
  readonly attack?: number;
};

/** Where someone's mouth puts the sound, for a few dead vowels. */
const VOWELS = [
  [620, 1080, 2400],
  [480, 900, 2300],
  [360, 760, 2200],
] as const;

/** How many times higher, how loud, and how long, next to the lowest. */
const OVERTONES = [
  [1, 1, 1],
  [2.7, 0.6, 0.85],
  [5.2, 0.34, 0.6],
  [9.1, 0.14, 0.4],
] as const;
const ONE = [[1, 1, 1]] as const;
/** A moment's grace, or the very beginning of each sound is lost. */
const SOON = 0.01;

export class Sound {
  #context: AudioContext | null = null;
  #out!: GainNode;
  #noise!: AudioBuffer;
  #wind: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  #ear = { x: 0, z: 0, yaw: 0 };
  #indoors = true;
  #quiet = false;
  #beat = 0;
  #gust = 0;
  #engine: ReturnType<Sound['makeEngine']> | null = null;
  #hums: Hums | null = null;
  #revs = 0;
  #song = 6;

  /** Phones only allow sound once the screen has been touched, and forget again after a call. */
  wake(): void {
    try {
      if (!this.#context) this.#start();
      const context = this.#context!;
      if (context.state !== 'running' && !this.#quiet) void context.resume().catch(() => {});
    } catch {
      // No sound, then.
    }
  }

  #start(): void {
    // Plays alongside music, and keeps quiet when the phone is set to silent.
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
    const context = new AudioContext();
    this.#context = context;
    const squash = context.createDynamicsCompressor();
    // Only catches the loudest, when several things happen at once.
    squash.threshold.value = -9;
    squash.knee.value = 8;
    squash.ratio.value = 12;
    squash.attack.value = 0.002;
    const level = context.createGain();
    level.gain.value = 0.72;
    this.#out = context.createGain();
    this.#out.gain.value = 1.5;
    this.#out.connect(squash).connect(level).connect(context.destination);
    this.#noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = this.#noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    const wind = context.createBufferSource();
    wind.buffer = this.#noise;
    wind.loop = true;
    wind.playbackRate.value = 0.7;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    filter.frequency.value = 260;
    const gain = context.createGain();
    gain.gain.value = 0;
    wind.connect(filter).connect(gain).connect(this.#out);
    wind.start();
    this.#wind = { gain, filter };
    this.#engine = this.makeEngine(context);
    this.#hums = new Hums(context, this.#noise, this.#out);
  }

  /** Four tired cylinders. The notes give it a pitch, the noise makes it rough, and both come in lumps. */
  private makeEngine(context: AudioContext) {
    const gain = context.createGain();
    gain.gain.value = 0;
    const dull = context.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = 600;
    dull.Q.value = 0.8;
    const pan = context.createStereoPanner();
    const lumps = context.createGain();
    lumps.gain.value = 0.62;
    const chug = context.createOscillator();
    chug.type = 'triangle';
    const deep = context.createGain();
    deep.gain.value = 0.38;
    chug.connect(deep).connect(lumps.gain);
    const notes = ([['sawtooth', 0.3], ['square', 0.14], ['sawtooth', 0.12]] as const).map(([type, loud]) => {
      const note = context.createOscillator();
      note.type = type;
      const level = context.createGain();
      level.gain.value = loud;
      note.connect(level).connect(lumps);
      note.start();
      return note;
    });
    const hiss = context.createBufferSource();
    hiss.buffer = this.#noise;
    hiss.loop = true;
    const band = context.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 420;
    band.Q.value = 0.6;
    const rough = context.createGain();
    rough.gain.value = 0.3;
    hiss.connect(band).connect(rough).connect(lumps);
    lumps.connect(dull).connect(gain).connect(pan).connect(this.#out);
    hiss.start();
    chug.start();
    return { gain, dull, pan, notes, chug, rough };
  }

  /** The van's engine, every frame. Null is off. `at` is where it is if you aren't in it, and `hard` how much it's being asked to do. */
  engine(now: { readonly speed: number; readonly hard: number; /** How badly it's running, from 0 to 1. */ readonly worn?: number; readonly at: Spot | null } | null, dt: number): void {
    if (!this.#ready || !this.#engine) return;
    const { gain, dull, pan, notes, chug, rough } = this.#engine;
    const { currentTime } = this.#context!;
    if (!now) {
      gain.gain.setTargetAtTime(0, currentTime, 0.12);
      this.#revs = 0;
      return;
    }
    // Up through the gears.
    const speed = Math.abs(now.speed);
    const gears = [0, 2.1, 4.3, 6.6, Infinity];
    const gear = gears.findIndex((top, i) => i > 0 && speed < top);
    const [from, to] = [gears[gear - 1]!, Math.min(gears[gear]!, 9)];
    const wanted = speed < 0.05 ? 0.08 * now.hard : (gear === 1 ? 0.12 : 0.34) + Math.min((speed - from) / (to - from), 1) * 0.5 + now.hard * 0.1;
    this.#revs += (wanted - this.#revs) * Math.min(1, dt * 5);
    // Knocked about, it hunts up and down, and every so often it misses.
    const { worn = 0 } = now;
    this.#ragged += dt;
    const hunts = worn * (Math.sin(this.#ragged * 9.1) * 0.05 + Math.sin(this.#ragged * 23.7) * 0.045);
    const misses = worn > 0 && Math.sin(this.#ragged * 3.3) * Math.sin(this.#ragged * 7.9 + 1) > 0.86 - worn * 0.3;
    const fire = (36 + this.#revs * 72) * (1 + hunts - (misses ? 0.13 : 0));
    [2, 1, 3.01].forEach((times, i) => notes[i]!.frequency.setTargetAtTime(fire * times, currentTime, 0.04));
    chug.frequency.setTargetAtTime(fire / 2, currentTime, 0.04);
    rough.gain.setTargetAtTime(0.22 + now.hard * 0.3 + worn * 0.5, currentTime, 0.1);
    let [level, top, side] = [0.3 + this.#revs * 0.24 + now.hard * 0.08, 480 + this.#revs * 900, 0];
    if (now.at) {
      const { x, z, yaw } = this.#ear;
      const [dx, dz] = [now.at.x - x, now.at.z - z];
      const away = Math.hypot(dx, dz);
      level = 0.42 * Math.max(0, 1 - away / 42) ** 2 * (this.#indoors ? 0.45 : 1);
      top = (this.#indoors ? 260 : 900) / (1 + away * 0.06);
      side = away > 0.5 ? ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / away) * 0.8 : 0;
    }
    gain.gain.setTargetAtTime(level * (misses ? 0.4 : 1 + worn * 0.25), currentTime, misses ? 0.02 : 0.1);
    dull.frequency.setTargetAtTime(top, currentTime, 0.1);
    pan.pan.setTargetAtTime(side, currentTime, 0.1);
  }

  #ragged = 0;

  /** Everything that's on, every frame. */
  running(dt: number, going: readonly Going[]): void {
    if (this.#ready) this.#hums?.step(dt, going, this.#ear);
  }

  /** What time it is for music, or null if there isn't any sound. */
  get beat(): number | null {
    return this.#ready && this.#hums ? this.#hums.context.currentTime : null;
  }

  /** You, playing something. */
  perform(notes: readonly Note[], from: number): void {
    if (this.#ready) this.#hums?.perform(notes, from);
  }
  fadeOut(seconds: number): void {
    this.#hums?.fadeOut(seconds);
  }

  /** Stops everything, as when the game's put away or for the last look round. */
  hush(quiet: boolean): void {
    this.#quiet = quiet;
    if (quiet) void this.#context?.suspend().catch(() => {});
    else this.wake();
  }

  get #ready(): boolean {
    return this.#context?.state === 'running' && !this.#quiet;
  }

  /** Where you are, for which side things come from. `birds` is how much there is to sing about. */
  listen(dt: number, at: Spot, yaw: number, indoors: boolean, health: number, birds = 0, rain = 0): void {
    this.#ear = { x: at.x, z: at.z, yaw };
    this.#indoors = indoors;
    if (!this.#ready) return;
    const { currentTime } = this.#context!;
    this.#gust += dt;
    const gust = 0.5 + 0.5 * Math.sin(this.#gust * 0.31) * Math.sin(this.#gust * 0.13 + 1);
    this.#wind!.gain.gain.setTargetAtTime((indoors ? 0.045 : 0.15) * (0.45 + gust), currentTime, 0.9);
    this.#wind!.filter.frequency.setTargetAtTime((indoors ? 150 : 250) + gust * 190, currentTime, 1.2);
    this.#pelt(dt, rain, indoors);
    this.#carries = 1 - rain * 0.3;
    if (birds > 0 && (this.#song -= dt) < 0) {
      this.#song = 7 + Math.random() * 13;
      this.#bird(birds * (indoors ? 0.45 : 1));
    }
    // Your own heart, when there isn't much left.
    if (health < 0.3 && (this.#beat -= dt) < 0) {
      this.#beat = 0.62 + health * 1.3;
      const loud = 0.5 * (1 - health / 0.3) + 0.12;
      this.#tone(this.#out, { from: 62, to: 40, long: 0.13, loud });
      this.#tone(this.#out, { from: 54, to: 36, long: 0.12, loud: loud * 0.7, at: 0.19 });
    }
  }

  /** How far off anything can be heard, next to how far it usually can. */
  #carries = 1;
  #rain: { readonly hiss: GainNode; readonly drum: GainNode } | null = null;
  #drip = 0;
  /** All round you out of doors, and on the roof and the windows indoors. */
  #pelt(dt: number, much: number, indoors: boolean): void {
    if (!this.#rain && much < 0.01) return;
    const context = this.#context!;
    const { currentTime } = context;
    if (!this.#rain) {
      const layer = (kind: BiquadFilterType, hertz: number, q: number, rate: number) => {
        const source = context.createBufferSource();
        source.buffer = this.#noise;
        source.loop = true;
        source.playbackRate.value = rate;
        const filter = context.createBiquadFilter();
        filter.type = kind;
        filter.frequency.value = hertz;
        filter.Q.value = q;
        const gain = context.createGain();
        gain.gain.value = 0;
        source.connect(filter).connect(gain).connect(this.#out);
        source.start(0, Math.random());
        return gain;
      };
      this.#rain = { hiss: layer('bandpass', 4200, 0.35, 0.93), drum: layer('bandpass', 620, 0.5, 0.71) };
    }
    const { hiss, drum } = this.#rain;
    hiss.gain.setTargetAtTime(much * (indoors ? 0.022 : 0.13), currentTime, 0.7);
    drum.gain.setTargetAtTime(much * (indoors ? 0.17 : 0.09), currentTime, 0.7);
    // Off the gutter, one at a time.
    if (much < 0.05 || (this.#drip -= dt) > 0) return;
    this.#drip = 0.12 + Math.random() * (indoors ? 0.7 : 0.35);
    const pitch = 700 + Math.random() * 1500;
    this.#tone(this.#out, { long: 0.045, loud: (0.012 + Math.random() * 0.022) * (indoors ? 0.8 : 1.3), from: pitch, to: pitch * 1.7, attack: 0.004 });
  }

  /** Puts a sound somewhere. Quieter and duller with distance, and through walls. */
  #place(at: Spot | null, reach: number, walls = false): AudioNode | null {
    if (!this.#ready) return null;
    if (!at) return this.#out;
    const context = this.#context!;
    const { x, z, yaw } = this.#ear;
    const [dx, dz] = [at.x - x, at.z - z];
    const away = Math.hypot(dx, dz);
    const level = Math.max(0, 1 - away / (reach * this.#carries)) ** 1.6;
    if (level < 0.004) return null;
    const gain = context.createGain();
    gain.gain.value = level * (walls ? 0.75 : 1.35);
    const dull = context.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = (walls ? 1500 : 11000) / (1 + away * 0.1);
    const pan = context.createStereoPanner();
    const right = away > 0.3 ? (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / away : 0;
    pan.pan.value = right * 0.85;
    gain.connect(dull).connect(pan).connect(this.#out);
    return gain;
  }

  #burst(to: AudioNode, { at = 0, long, loud, from, to: end = from, q = 1, kind = 'bandpass', attack = 0.004 }: Burst): void {
    const context = this.#context!;
    const start = context.currentTime + SOON + at;
    const source = context.createBufferSource();
    source.buffer = this.#noise;
    const filter = context.createBiquadFilter();
    filter.type = kind;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(end, 20), start + long);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(loud, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + long);
    source.connect(filter).connect(gain).connect(to);
    source.start(start, Math.random() * 1.5);
    source.stop(start + long + 0.02);
  }

  /** A note that falls away. Phones can't play the lowest ones, so it has some higher ones in it too. */
  #tone(to: AudioNode, { at = 0, long, loud, from, to: end = from, attack = 0.004 }: Burst, type: OscillatorType = 'sine'): void {
    const context = this.#context!;
    const start = context.currentTime + SOON + at;
    for (const [times, share, last] of type === 'sine' ? OVERTONES : ONE) {
      // Too high for anyone to hear.
      if (from * times > 16000) continue;
      const source = context.createOscillator();
      source.type = type;
      source.frequency.setValueAtTime(from * times, start);
      source.frequency.exponentialRampToValueAtTime(Math.min(Math.max(end * times, 20), 20000), start + long * last);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(loud * share, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + long * last);
      source.connect(gain).connect(to);
      source.start(start);
      source.stop(start + long * last + 0.02);
    }
  }

  // Machines ----------------------------------------------------------------------------

  /** A switch, or a plug going in. */
  click(at: Spot): void {
    const to = this.#place(at, 12);
    if (!to) return;
    this.#burst(to, { long: 0.02, loud: 0.5, from: 2600, q: 1.2, attack: 0.001 });
    this.#burst(to, { at: 0.045, long: 0.025, loud: 0.3, from: 1500, q: 1.5, attack: 0.001 });
  }

  /** Something small being fitted into something else, or coming out of it. */
  fitted(at: Spot, out = false): void {
    const to = this.#place(at, 12);
    if (!to) return;
    this.#burst(to, { long: 0.07, loud: 0.26, from: out ? 1900 : 1100, to: out ? 1100 : 1900, q: 1.3, attack: 0.02 });
    this.#burst(to, { at: 0.09, long: 0.03, loud: 0.5, from: 2100, q: 1.4, attack: 0.001 });
    this.#tone(to, { at: 0.09, long: 0.04, loud: 0.16, from: 520, to: 360 }, 'triangle');
  }

  /** Two goes with the cord, and it catches. */
  pullCord(at: Spot): void {
    const to = this.#place(at, 24);
    if (!to) return;
    for (const [when, loud] of [[0, 0.6], [0.42, 0.9]] as const) {
      this.#burst(to, { at: when, long: 0.2, loud: 0.5 * loud, from: 700, to: 2100, q: 1.4, attack: 0.05 });
      for (let i = 0; i < 4; i++) this.#tone(to, { at: when + 0.04 + i * 0.045, long: 0.05, loud: 0.3 * loud, from: 88, to: 60 }, 'triangle');
    }
  }

  /** Fuel or water going from one thing into another, a glug at a time. */
  pour(at: Spot, full: number): void {
    const to = this.#place(at, 12);
    if (!to) return;
    const pitch = 240 + full * 330;
    for (let i = 0; i < 3; i++) {
      const when = i * 0.11 + Math.random() * 0.03;
      this.#tone(to, { at: when, long: 0.085, loud: 0.17, from: pitch * (0.85 + Math.random() * 0.3), to: pitch * 1.5, attack: 0.015 });
      this.#burst(to, { at: when, long: 0.1, loud: 0.1, from: 1500, to: 2400, q: 0.9, attack: 0.03 });
    }
  }

  /** Water going everywhere. */
  spill(at: Spot, lots: number): void {
    const to = this.#place(at, 12);
    if (!to) return;
    const long = 0.35 + lots * 0.5;
    this.#burst(to, { long, loud: 0.2 + lots * 0.15, from: 2600, to: 700, q: 0.6, attack: 0.02 });
    for (let i = 0; i < 7; i++) this.#tone(to, { at: 0.1 + Math.random() * long, long: 0.05, loud: 0.06, from: 420 + Math.random() * 700, to: 900 + Math.random() * 900, attack: 0.006 });
  }

  /** A pack of cards: one dealt, turned or laid down, one finished with, or the whole lot shuffled. */
  card(what: 'deal' | 'turn' | 'lay' | 'done' | 'shuffle'): void {
    const to = this.#place(null, 1);
    if (!to) return;
    const flick = (at: number, loud: number, high = 1) => this.#burst(to, { at, long: 0.03 + Math.random() * 0.02, loud, from: (3000 + Math.random() * 900) * high, to: 1700 * high, q: 1, attack: 0.002 });
    const pat = (loud: number) => this.#burst(to, { at: 0.02, long: 0.045, loud, from: 900, to: 420, q: 0.8 });
    if (what === 'shuffle') {
      // Riffled, and then squared up.
      for (let i = 0; i < 24; i++) flick(0.3 * (i / 24) ** 0.8, 0.06 + 0.05 * (i / 24), 0.9 + (i / 24) * 0.4);
      this.#burst(to, { at: 0.36, long: 0.06, loud: 0.16, from: 1100, to: 500, q: 0.9 });
      return;
    }
    flick(0, what === 'deal' ? 0.09 : 0.15);
    if (what === 'lay') pat(0.16);
    if (what === 'done') pat(0.2), this.#tone(to, { at: 0.03, from: 620, to: 560, long: 0.09, loud: 0.05 });
  }

  /** Rubber on wet glass, and the knock as they turn round. */
  wiper(): void {
    const to = this.#ready && this.#out;
    if (!to) return;
    this.#burst(to, { from: 1100, to: 1900, long: 0.42, loud: 0.035, q: 2.2, attack: 0.16 });
    this.#burst(to, { from: 380, to: 210, long: 0.05, loud: 0.09, q: 1.2 });
  }

  /** A clap, and then it rolling away. `near` is from 0 to 1, and a near one cracks first. */
  thunder(near: number): void {
    const to = this.#ready && this.#out;
    if (!to) return;
    const loud = (0.35 + near * 0.55) * (this.#indoors ? 0.6 : 1);
    if (near > 0.5) for (let i = 0; i < 4; i++) this.#burst(to, { at: i * 0.05 + Math.random() * 0.04, long: 0.16, loud: loud * 0.8 * near, from: 1900 - i * 300, to: 420, q: 0.6, attack: 0.002 });
    // A phone can't play the bottom of it, so there's something higher in every roll.
    let at = near > 0.5 ? 0.08 : 0;
    for (let i = 0; i < 9; i++) {
      const share = (1 - i / 10) * (0.7 + Math.random() * 0.5);
      this.#burst(to, { at, long: 0.9 + Math.random() * 0.8, loud: loud * share, from: 260 + Math.random() * 160, to: 90, q: 0.5, attack: 0.05 + Math.random() * 0.12 });
      this.#burst(to, { at: at + 0.03, long: 1.1, loud: loud * share * 0.9, from: 120, to: 50, q: 0.6, attack: 0.1 });
      at += 0.16 + Math.random() * 0.34;
    }
  }

  /** A dart: leaving your hand, going into the board, or going into the wall. */
  dart(what: 'throw' | 'board' | 'wall', at: Spot): void {
    const to = this.#place(what === 'throw' ? null : at, 7);
    if (!to) return;
    if (what === 'throw') return this.#burst(to, { long: 0.13, loud: 0.07, from: 900, to: 2600, q: 0.9, attack: 0.03 });
    if (what === 'board') {
      this.#burst(to, { long: 0.035, loud: 0.5, from: 1500, to: 600, q: 0.8, attack: 0.001 });
      this.#tone(to, { from: 250, to: 150, long: 0.08, loud: 0.42 });
      return;
    }
    this.#burst(to, { long: 0.05, loud: 0.55, from: 2600, to: 1100, q: 1.1, attack: 0.001 });
    this.#tone(to, { from: 420, to: 260, long: 0.05, loud: 0.3 });
    // And a bit of plaster.
    for (let i = 0; i < 4; i++) this.#burst(to, { at: 0.06 + i * 0.05 + Math.random() * 0.03, long: 0.02, loud: 0.05, from: 3600, q: 2 });
  }

  /** A biro, for as many words as that. */
  scribble(words: number): void {
    const to = this.#place(null, 1);
    if (!to) return;
    for (let i = 0; i < words * 3; i++) this.#burst(to, { at: i * 0.024 + Math.random() * 0.012, long: 0.03 + Math.random() * 0.03, loud: 0.035 + Math.random() * 0.03, from: 2600 + Math.random() * 1900, to: 2100 + Math.random() * 1500, q: 1.5, attack: 0.008 });
  }

  /** Dry soil, and a paper packet. */
  rustle(at: Spot): void {
    const to = this.#place(at, 7);
    if (!to) return;
    for (let i = 0; i < 4; i++) this.#burst(to, { at: i * 0.07 + Math.random() * 0.04, long: 0.07, loud: 0.07, from: 3400 + Math.random() * 1800, to: 1900, q: 1.1, attack: 0.012 });
  }

  /** Something in a pan. */
  sizzle(at: Spot): void {
    const to = this.#place(at, 9);
    if (!to) return;
    this.#burst(to, { long: 0.6, loud: 0.16, from: 5200, to: 4200, q: 0.5, attack: 0.16 });
    for (let i = 0; i < 5; i++) this.#burst(to, { at: Math.random() * 0.5, long: 0.02, loud: 0.1 + Math.random() * 0.2, from: 3000 + Math.random() * 3000, q: 2, attack: 0.001 });
  }

  /** Coffee: grinding first, then steam and a drip. `share` is how far along it is. */
  brew(at: Spot, share: number): void {
    const to = this.#place(at, 12);
    if (!to) return;
    if (share < 0.35) {
      this.#burst(to, { long: 0.42, loud: 0.42, from: 900, to: 1150, q: 0.8, attack: 0.05 });
      this.#tone(to, { long: 0.4, loud: 0.07, from: 148, to: 152, attack: 0.04 }, 'sawtooth');
      return;
    }
    this.#tone(to, { long: 0.42, loud: 0.05, from: 98, to: 101, attack: 0.05 }, 'sawtooth');
    this.#burst(to, { long: 0.5, loud: 0.15, from: 3600, to: 5200, q: 0.5, attack: 0.1 });
    if (share > 0.5) for (let i = 0; i < 3; i++) this.#tone(to, { at: i * 0.13, long: 0.05, loud: 0.07, from: 900 + Math.random() * 300, to: 1500 });
  }

  /** A spring being wound. */
  wind(at: Spot): void {
    const to = this.#place(at, 9);
    if (!to) return;
    for (let i = 0; i < 6; i++) this.#burst(to, { at: i * 0.045, long: 0.016, loud: 0.34, from: 2700 + i * 60, q: 4, attack: 0.001 });
  }

  /** One of the noises a game makes. */
  bleep(at: Spot, bleep: Bleep, pitch = 1, loud = 1): void {
    const to = this.#place(at, 11);
    if (!to) return;
    const beep = (when: number, from: number, to_: number, long: number, level: number, type: OscillatorType = 'square') => this.#tone(to, { at: when, long, loud: level * loud * 0.1, from: from * pitch, to: to_ * pitch, attack: 0.002 }, type);
    switch (bleep) {
      case 'jump': return beep(0, 260, 620, 0.13, 1);
      case 'good': return beep(0, 660, 660, 0.05, 0.9), beep(0.05, 990, 990, 0.1, 0.9);
      case 'better': return [660, 880, 1320].forEach((hertz, i) => beep(i * 0.055, hertz, hertz, i === 2 ? 0.16 : 0.06, 0.9));
      case 'bad': return beep(0, 220, 70, 0.3, 1.2, 'sawtooth');
      case 'over': return [392, 330, 262, 196].forEach((hertz, i) => beep(0.15 + i * 0.15, hertz, hertz, i === 3 ? 0.4 : 0.13, 1));
      case 'tick': return beep(0, 880, 880, 0.03, 0.6);
      case 'thrust': return this.#burst(to, { long: 0.1, loud: 0.12 * loud, from: 480 * pitch, to: 300 * pitch, q: 0.7, attack: 0.01 });
      case 'land': return beep(0, 180, 120, 0.07, 1, 'triangle');
    }
  }

  // You ---------------------------------------------------------------------------------

  /** Putting something on, or taking it off. */
  cloth(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    for (let i = 0; i < 3; i++) this.#burst(to, { at: i * 0.11 + Math.random() * 0.03, long: 0.16, loud: 0.2, from: 1300 + Math.random() * 700, to: 620, q: 0.6, attack: 0.05 });
  }

  /** Your jumper going: lots of threads, one after another and then all at once. */
  rip(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    for (let i = 0; i < 26; i++) {
      const t = i / 26;
      this.#burst(to, { at: 0.03 + 0.34 * t ** 0.8 + Math.random() * 0.006, long: 0.026, loud: 0.34 + t * 0.5, from: 2100 + t * 1900 + Math.random() * 900, to: 1500, q: 1.3, attack: 0.001 });
    }
    this.#burst(to, { at: 0.06, long: 0.34, loud: 0.3, from: 1500, to: 3600, q: 0.7, attack: 0.16 });
  }

  /** In and out, from inside a helmet. `share` is how hard, from 0 to 1. */
  fromHelmet(out: boolean, share: number): void {
    const to = this.#place(null, 1);
    if (!to) return;
    const loud = 0.16 + share * 0.3;
    if (!out) this.#burst(to, { long: 1.15 - share * 0.5, loud, from: 420, to: 1250, q: 1.5, attack: 0.5 - share * 0.25 });
    else {
      this.#burst(to, { long: 1.3 - share * 0.6, loud: loud * 1.15, from: 760, to: 260, q: 1.1, attack: 0.16 });
      this.#tone(to, { at: 0.05, long: 0.5, loud: loud * 0.12, from: 210, to: 168, attack: 0.1 });
    }
  }

  /** `weight` is what you're carrying, in kilograms. `shod` is how loud what you're wearing is, and `wearing` anything that makes a noise of its own. */
  step(running: boolean, weight: number, shod = 1, wearing: 'helmet' | 'flippers' | null = null): void {
    const to = this.#place(null, 1);
    if (!to) return;
    const hard = ((running ? 1.1 : 0.55) + Math.min(weight, 60) * 0.008) * Math.min(shod, 1.3);
    if (wearing === 'helmet') {
      const ring = 540 + Math.random() * 60;
      this.#tone(to, { at: 0.03, from: ring, to: ring * 0.97, long: 0.34, loud: hard * 0.16 }, 'triangle');
      this.#burst(to, { at: 0.02, from: 2400, to: 1500, long: 0.03, loud: hard * 0.3, q: 2.2 });
    } else if (wearing === 'flippers') this.#burst(to, { at: 0.04, from: 1150, to: 480, long: 0.07, loud: hard * 0.9, q: 0.8, attack: 0.002 });
    const wander = 0.9 + Math.random() * 0.2;
    this.#tone(to, { from: 92 * wander, to: 48, long: 0.085, loud: hard * 0.55 });
    this.#burst(to, this.#indoors ? { from: 420 * wander, to: 240, long: 0.06, loud: hard * 0.34, q: 0.8 } : { from: 1500 * wander, to: 900, long: 0.07, loud: hard * 0.22, q: 0.6 });
    // Old floorboards.
    if (this.#indoors && Math.random() < 0.05 + Math.min(weight, 60) * 0.003) this.#creak(to, 0.3);
  }

  #creak(to: AudioNode, loud: number): void {
    const from = 210 + Math.random() * 160;
    for (let i = 0; i < 7; i++) this.#burst(to, { at: i * (0.022 + Math.random() * 0.014), from: from * (1 + i * 0.03), long: 0.045, loud: loud * (1.3 + Math.random() * 1.2), q: 8 });
  }

  /** Hinges. */
  door(at: Spot, near: boolean): void {
    const to = this.#place(at, 12, !near);
    if (!to) return;
    this.#creak(to, 0.6);
    this.#burst(to, { from: 300, to: 520, long: 0.34, loud: 0.1, q: 1.2, attack: 0.1 });
  }

  /** Steel slats, one after another, going round and round. */
  shutter(at: Spot, near: boolean): void {
    const to = this.#place(at, 20, !near);
    if (!to) return;
    for (let i = 0; i < 17; i++) {
      const when = 0.04 + i * 0.062 + Math.random() * 0.012;
      this.#burst(to, { at: when, from: 1500 + Math.random() * 1100, to: 900, long: 0.045, loud: 0.2 + Math.random() * 0.08, q: 2.2 });
      if (i % 2 === 0) this.#tone(to, { at: when, from: 150 + Math.random() * 40, to: 96, long: 0.06, loud: 0.16 });
    }
    this.#burst(to, { from: 420, to: 760, long: 1.1, loud: 0.11, q: 1, attack: 0.2 });
    this.#tone(to, { at: 1.13, from: 118, to: 54, long: 0.24, loud: 0.5 });
    this.#burst(to, { at: 1.13, from: 1800, to: 900, long: 0.09, loud: 0.3, q: 2 });
  }

  /** Cut through, and on the floor. */
  padlock(at: Spot): void {
    const to = this.#place(at, 7);
    if (!to) return;
    this.#burst(to, { from: 2400, to: 900, long: 0.05, loud: 0.5, q: 1.8 });
    this.#tone(to, { from: 620, to: 300, long: 0.05, loud: 0.3 }, 'triangle');
    for (const [i, when] of [0.3, 0.41, 0.47].entries()) this.#burst(to, { at: when, from: 4200 - i * 300, long: 0.03, loud: 0.26 / (i + 1), q: 7 });
  }

  drawer(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#burst(to, { from: 380, to: 760, long: 0.42, loud: 0.13, q: 1.4, attack: 0.08 });
    this.#burst(to, { from: 260, to: 300, long: 0.4, loud: 0.1, q: 5, attack: 0.05 });
    this.#tone(to, { at: 0.4, from: 170, to: 90, long: 0.07, loud: 0.12 });
  }

  /** Something landing. */
  thud(at: Spot, weight: number): void {
    const to = this.#place(at, 9 + weight * 0.4);
    if (!to) return;
    const big = Math.min(weight / 40, 1);
    this.#tone(to, { from: 190 - big * 105, to: 70 - big * 34, long: 0.07 + big * 0.24, loud: 0.3 + big * 0.75 });
    this.#burst(to, { from: 1300 - big * 900, to: 500 - big * 330, long: 0.05 + big * 0.2, loud: 0.3 + big * 0.5, q: 0.7 });
    if (big > 0.35) this.#burst(to, { at: 0.07, from: 320, to: 160, long: 0.22, loud: big * 0.2, q: 2 });
  }

  /** Boots looking for something to push on, going up a fence. `caught` is getting hold of the top of it. */
  scrabble(wood: boolean, caught: boolean): void {
    const to = this.#place(null, 1);
    if (!to) return;
    if (caught) this.#tone(to, { from: wood ? 210 : 130, to: wood ? 96 : 60, long: 0.13, loud: 0.34 });
    for (let i = 0; i < (caught ? 1 : 3); i++) {
      const at = i * (0.07 + Math.random() * 0.03);
      if (wood) this.#tone(to, { at, from: 250 + Math.random() * 90, to: 120, long: 0.06, loud: 0.2 }, 'triangle');
      this.#burst(to, { at, from: wood ? 1500 : 2600, to: wood ? 600 : 1300, long: 0.09, loud: 0.13, q: 1.1, attack: 0.02 });
    }
    if (wood) this.#creak(to, 0.35);
    this.#burst(to, { at: 0.05, from: 640, to: 420, long: 0.2, loud: 0.09, q: 2, attack: 0.04 });
  }

  /** One turn of a screwdriver or a spanner. */
  tool(heavy: boolean): void {
    const to = this.#place(null, 1);
    if (!to) return;
    for (let i = 0; i < 4; i++) this.#burst(to, { at: i * 0.055, from: 2600 + Math.random() * 900, long: 0.022, loud: 0.1, q: 6 });
    if (heavy) this.#tone(to, { at: 0.25, from: 240, to: 130, long: 0.09, loud: 0.22 }, 'triangle');
  }

  /** Shouldering a door, or working at it with a bar. */
  force(bar: boolean): void {
    const to = this.#place(null, 1);
    if (!to) return;
    if (bar) {
      this.#creak(to, 0.8);
      this.#burst(to, { at: 0.2, from: 1700, to: 800, long: 0.06, loud: 0.3, q: 2 });
      return;
    }
    this.#tone(to, { from: 120, to: 46, long: 0.26, loud: 0.85 });
    this.#burst(to, { from: 420, to: 180, long: 0.2, loud: 0.6, q: 0.8 });
    for (let i = 0; i < 4; i++) this.#burst(to, { at: 0.05 + i * 0.035, from: 1500 + Math.random() * 900, long: 0.03, loud: 0.16, q: 3 });
  }

  /** It gives way. */
  burstOpen(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    for (let i = 0; i < 6; i++) this.#burst(to, { at: i * 0.018 + Math.random() * 0.02, from: 900 + Math.random() * 2600, long: 0.05, loud: 0.42, q: 1.6 });
    this.#tone(to, { at: 0.06, from: 105, to: 40, long: 0.34, loud: 0.8 });
  }

  /** `caught` is whether it met anyone. */
  shove(caught: boolean): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#burst(to, { from: 340, to: 820, long: 0.17, loud: 0.2, q: 1.2, attack: 0.06 });
    if (!caught) return;
    this.#tone(to, { at: 0.09, from: 130, to: 60, long: 0.15, loud: 0.6 });
    this.#burst(to, { at: 0.09, from: 500, to: 260, long: 0.12, loud: 0.3, q: 0.8 });
  }

  /** Something heavy going through the air, and the breath that goes with it. */
  swing(tired: boolean): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#burst(to, { at: 0.1, from: 260, to: tired ? 800 : 1500, long: tired ? 0.34 : 0.24, loud: 0.34, q: 1.5, attack: 0.12 });
    this.#burst(to, { at: 0.06, from: 720, to: 480, long: 0.2, loud: 0.1, q: 2, attack: 0.03 });
  }

  /** And finding somebody. */
  blow(hard: number, high: boolean): void {
    const to = this.#place(null, 1);
    if (!to) return;
    const loud = 0.55 + hard * 0.55;
    // The thump of it, the crack on top, and the cloth.
    this.#tone(to, { from: high ? 210 : 150, to: high ? 74 : 48, long: 0.19, loud: loud * 1.15 });
    this.#burst(to, { from: high ? 1900 : 760, to: high ? 600 : 260, long: high ? 0.07 : 0.14, loud: loud * 1.05, q: 0.8 });
    if (high) this.#tone(to, { from: 620, to: 310, long: 0.05, loud: loud * 0.5 }, 'triangle');
    this.#burst(to, { at: 0.05, from: 420, to: 180, long: 0.16, loud: loud * 0.4, q: 0.7 });
  }

  /** What you were hitting them with, going in two. */
  snap(wooden: boolean): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#burst(to, { from: wooden ? 2400 : 4200, to: wooden ? 700 : 1800, long: 0.045, loud: 1.1, q: 1 });
    this.#tone(to, { from: wooden ? 420 : 1480, to: wooden ? 170 : 1210, long: wooden ? 0.08 : 0.5, loud: wooden ? 0.7 : 0.3 }, 'triangle');
    for (let i = 0; i < (wooden ? 6 : 2); i++) this.#burst(to, { at: 0.02 + Math.random() * 0.12, from: 1100 + Math.random() * 2400, long: 0.03, loud: 0.45, q: 2 });
    // And the end of it landing somewhere.
    this.#burst(to, { at: 0.5, from: wooden ? 900 : 2600, to: 400, long: 0.06, loud: 0.4, q: 1.4 });
  }

  /** A boot coming down: on somebody, or on the floor. */
  stomp(hit: boolean): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#tone(to, { from: 142, to: 46, long: 0.2, loud: hit ? 1.25 : 0.8 });
    this.#burst(to, { from: hit ? 560 : 900, to: 190, long: 0.15, loud: 0.95, q: 0.7 });
    if (!hit) return;
    // Cloth, and something giving underneath it.
    this.#burst(to, { at: 0.02, from: 1500, to: 480, long: 0.06, loud: 0.5, q: 1.1 });
    for (let i = 0; i < 3; i++) this.#burst(to, { at: 0.03 + i * 0.022 + Math.random() * 0.01, from: 1900 + Math.random() * 900, long: 0.016, loud: 0.34, q: 4 });
    this.#burst(to, { at: 0.07, from: 360, to: 150, long: 0.2, loud: 0.4, q: 0.7 });
  }

  /** Somebody going down, all of them. */
  fall(at: Spot, near: boolean): void {
    const to = this.#place(at, 16, !near);
    if (!to) return;
    this.#tone(to, { from: 104, to: 38, long: 0.28, loud: 1 });
    this.#burst(to, { from: 460, to: 170, long: 0.2, loud: 0.65, q: 0.7 });
    this.#tone(to, { at: 0.13, from: 130, to: 54, long: 0.16, loud: 0.5 });
    this.#burst(to, { at: 0.14, from: 900, to: 320, long: 0.1, loud: 0.3, q: 0.9 });
    this.#burst(to, { at: 0.3, from: 620, to: 400, long: 0.24, loud: 0.12, q: 0.7, attack: 0.05 });
  }

  /** Hands on you, and cloth pulled tight. */
  grab(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#tone(to, { from: 170, to: 58, long: 0.2, loud: 0.95 });
    for (let i = 0; i < 4; i++) this.#burst(to, { at: i * 0.05, from: 900 + Math.random() * 1500, to: 600, long: 0.11, loud: 0.34, q: 0.8, attack: 0.02 });
  }

  /** You, straining against somebody. */
  struggle(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#burst(to, { from: 700 + Math.random() * 900, to: 500, long: 0.14, loud: 0.26, q: 0.8, attack: 0.02 });
    this.#tone(to, { from: 120, to: 66, long: 0.09, loud: 0.3 });
    if (Math.random() < 0.5) this.#voice(to, 132, 112, 0.2, 0.2, 2, 0.03, 0.06);
  }

  /** One breath, in or out, when you're short of it. */
  breathe(out: boolean, hard: number): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#burst(to, { from: out ? 900 : 1500, to: out ? 520 : 2100, long: out ? 0.42 : 0.32, loud: 0.05 + hard * 0.13, q: 1.1, attack: 0.12 });
  }

  /** Curtain rings along a rail. */
  curtains(at: Spot, near = true): void {
    const to = this.#place(at, 9, !near);
    if (!to) return;
    this.#burst(to, { from: 2600, to: 3900, long: 0.55, loud: 0.2, q: 0.7, attack: 0.08 });
    for (let i = 0; i < 9; i++) this.#burst(to, { at: 0.03 + i * 0.055 + Math.random() * 0.02, from: 4200 + Math.random() * 1500, long: 0.025, loud: 0.12, q: 9 });
  }

  /** A key or a bolt. */
  latch(at: Spot): void {
    const to = this.#place(at, 6);
    if (!to) return;
    this.#burst(to, { from: 2200, to: 1500, long: 0.03, loud: 0.3, q: 3 });
    this.#tone(to, { at: 0.07, from: 320, to: 210, long: 0.05, loud: 0.3 }, 'triangle');
    this.#burst(to, { at: 0.07, from: 1500, to: 900, long: 0.05, loud: 0.34, q: 2 });
  }

  /** A window that hasn't been opened for a while. */
  sash(at: Spot): void {
    const to = this.#place(at, 9);
    if (!to) return;
    this.#tone(to, { from: 210, to: 120, long: 0.07, loud: 0.36 }, 'triangle');
    this.#creak(to, 0.55);
    this.#burst(to, { at: 0.1, from: 520, to: 900, long: 0.36, loud: 0.15, q: 2, attack: 0.08 });
  }

  /** A window going in. */
  glass(at: Spot, near: boolean): void {
    const to = this.#place(at, 34, !near);
    if (!to) return;
    this.#burst(to, { from: 3200, to: 1500, long: 0.16, loud: 1.1, q: 0.5 });
    this.#tone(to, { from: 190, to: 80, long: 0.12, loud: 0.5 });
    // The big bits first, and then the small ones going on a good while after.
    for (let i = 0; i < 26; i++) {
      const at = 0.02 + Math.random() ** 1.8 * 0.95;
      const from = 2400 + Math.random() * 5200;
      this.#tone(to, { at, from, to: from * 0.985, long: 0.05 + Math.random() * 0.16, loud: 0.17 * (1.15 - at) }, 'sine');
      if (i % 3 === 0) this.#burst(to, { at, from: 5200, to: 3600, long: 0.05, loud: 0.3 * (1.1 - at), q: 1.4 });
    }
  }

  /** Glass that holds, for now. */
  rattle(at: Spot, near: boolean): void {
    const to = this.#place(at, 20, !near);
    if (!to) return;
    this.#tone(to, { from: 230, to: 120, long: 0.12, loud: 0.8 });
    this.#burst(to, { from: 820, to: 420, long: 0.1, loud: 0.5, q: 0.9 });
    for (let i = 0; i < 6; i++) this.#burst(to, { at: 0.015 + i * 0.021, from: 3000 + Math.random() * 900, long: 0.018, loud: 0.26 * (1 - i / 7), q: 7 });
  }

  /** A door starting to go: `hurt` is how near it is to giving up. */
  splinter(at: Spot, near: boolean, hurt: number): void {
    const to = this.#place(at, 22, !near);
    if (!to) return;
    for (let i = 0; i < 2 + Math.round(hurt * 4); i++) this.#burst(to, { at: 0.03 + Math.random() * 0.14, from: 800 + Math.random() * 2400, long: 0.05, loud: 0.2 + hurt * 0.36, q: 1.8 });
  }

  /** And gone. It comes down flat. */
  doorFalls(at: Spot, near: boolean): void {
    const to = this.#place(at, 30, !near);
    if (!to) return;
    for (let i = 0; i < 9; i++) this.#burst(to, { at: i * 0.02 + Math.random() * 0.03, from: 700 + Math.random() * 2600, long: 0.07, loud: 0.6, q: 1.3 });
    this.#creak(to, 1);
    this.#tone(to, { at: 0.5, from: 96, to: 36, long: 0.42, loud: 1.4 });
    this.#burst(to, { at: 0.5, from: 620, to: 190, long: 0.34, loud: 1, q: 0.6 });
  }

  /** You've been hit. */
  hurt(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#tone(to, { from: 150, to: 42, long: 0.3, loud: 0.95 });
    this.#burst(to, { from: 620, to: 200, long: 0.18, loud: 0.6, q: 0.7 });
    this.#voice(to, 128, 88, 0.34, 0.34, 1, 0.04, 0.05);
  }

  use(verb: 'Eat' | 'Drink' | 'Bandage'): void {
    const to = this.#place(null, 1);
    if (!to) return;
    for (let i = 0; i < 3; i++) {
      const at = i * 0.3 + Math.random() * 0.05;
      if (verb === 'Eat') this.#burst(to, { at, from: 1500 + Math.random() * 900, to: 700, long: 0.11, loud: 0.17, q: 1 });
      else if (verb === 'Drink') this.#tone(to, { at, from: 330, to: 165, long: 0.1, loud: 0.11, attack: 0.02 });
      else this.#burst(to, { at, from: 2300, to: 3600, long: 0.24, loud: 0.13, q: 0.8, attack: 0.1 });
    }
  }

  /** Works out a few songs ahead of time, while there's something else to look at. */
  prepare(): void {
    if (this.#songs.size) return;
    for (const who of SINGER_KEYS) this.#songs.set(who, Array.from({ length: who === 'sparrows' ? 4 : 2 }, (_, i) => birdsong(who, i + 1)));
  }
  readonly #songs = new Map<Singer, (Float32Array | AudioBuffer)[]>();

  /** One bird or another, somewhere off in a hedge. */
  #bird(loud: number): void {
    const who = nextSinger(Math.random());
    const songs = this.#songs.get(who);
    const { x, z } = this.#ear;
    const way = Math.random() * Math.PI * 2;
    const off = who === 'pigeon' ? 20 : 10 + Math.random() * 8;
    const to = this.#place({ x: x + Math.sin(way) * off, z: z + Math.cos(way) * off }, 34, this.#indoors);
    if (!to || !songs) return;
    const context = this.#context!;
    const i = Math.floor(Math.random() * songs.length);
    let song = songs[i]!;
    if (song instanceof Float32Array) {
      const buffer = context.createBuffer(1, song.length, BIRD_RATE);
      buffer.getChannelData(0).set(song);
      songs[i] = song = buffer;
    }
    const source = context.createBufferSource();
    source.buffer = song;
    // Never quite the same bird twice.
    source.playbackRate.value = 0.95 + Math.random() * 0.1;
    const level = context.createGain();
    level.gain.value = loud * (who === 'pigeon' ? 0.16 : 0.075);
    source.connect(level).connect(to);
    source.start(context.currentTime + SOON);
  }

  /** The van, turning over. It catches after about `seconds`, and the engine takes it from there. */
  ignition(seconds: number, at: Spot | null = null): void {
    this.keyOut();
    const out = this.#place(at, 30);
    if (!out) return;
    const to = (this.#turning = this.#context!.createGain());
    to.connect(out);
    for (let i = 0; i < Math.round(seconds / 0.13); i++) {
      this.#tone(to, { at: i * 0.13, from: 148, to: 112, long: 0.11, loud: 0.26, attack: 0.02 }, 'sawtooth');
      this.#burst(to, { at: i * 0.13, from: 480, to: 300, long: 0.1, loud: 0.18 });
    }
    this.#tone(to, { at: seconds - 0.05, from: 190, to: 70, long: 0.4, loud: 0.4, attack: 0.02 }, 'sawtooth');
    this.#burst(to, { at: seconds - 0.05, from: 900, to: 300, long: 0.35, loud: 0.3, q: 0.6, attack: 0.02 });
  }

  /** And if it's switched off again before that, it stops there. */
  keyOut(): void {
    const turning = this.#turning;
    this.#turning = null;
    if (!turning) return;
    const now = this.#context!.currentTime;
    turning.gain.setValueAtTime(1, now);
    turning.gain.linearRampToValueAtTime(0, now + 0.06);
    setTimeout(() => turning.disconnect(), 200);
  }
  #turning: GainNode | null = null;

  /** A van door, or the two at the back. */
  cabDoor(heavy = false): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#burst(to, { from: 1900, to: 900, long: 0.05, loud: 0.2, q: 2 });
    this.#creak(to, 0.2);
    for (const at of heavy ? [0.34, 0.47] : [0.3]) {
      this.#tone(to, { at, from: 150, to: 60, long: 0.16, loud: 0.5 });
      this.#burst(to, { at, from: 900, to: 260, long: 0.1, loud: 0.45, q: 0.7 });
    }
  }

  /** The van against something that doesn't move. `hard` is from 0 to 1. */
  crash(hard: number): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#tone(to, { from: 130 - hard * 40, to: 42, long: 0.14 + hard * 0.2, loud: 0.45 + hard * 0.7 });
    this.#burst(to, { from: 1200, to: 280, long: 0.12 + hard * 0.25, loud: 0.3 + hard * 0.6, q: 0.6 });
    for (let i = 0; i < 3 + hard * 5; i++) this.#burst(to, { at: 0.03 + i * 0.05 + Math.random() * 0.04, from: 2200 + Math.random() * 2200, long: 0.07, loud: 0.06 + hard * 0.14, q: 9 });
  }

  /** And against somebody: duller, and over at once. */
  ranInto(hard: number): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#tone(to, { from: 105, to: 38, long: 0.24, loud: 0.7 + hard * 0.6 });
    this.#burst(to, { from: 380, to: 130, long: 0.18, loud: 0.5 + hard * 0.4, q: 0.7 });
  }

  /** Something soft going under the wheels: a thump, and the springs. */
  rolledOver(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#tone(to, { from: 78, to: 34, long: 0.2, loud: 0.95 });
    this.#burst(to, { from: 260, to: 90, long: 0.16, loud: 0.55, q: 0.8 });
    this.#burst(to, { at: 0.09, from: 1500, to: 900, long: 0.09, loud: 0.07, q: 6 });
  }

  /** A hand on the outside of the van, heard from in it. */
  cabThump(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    this.#tone(to, { from: 170, to: 64, long: 0.22, loud: 0.85 });
    this.#burst(to, { from: 640, to: 240, long: 0.14, loud: 0.6, q: 1.1 });
    this.#burst(to, { at: 0.02, from: 2600, long: 0.05, loud: 0.1, q: 7 });
  }

  /** Chain and wire. `shut` is the padlock going on. */
  gate(at: Spot, shut: boolean): void {
    const to = this.#place(at, 24);
    if (!to) return;
    for (let i = 0; i < 9; i++) this.#burst(to, { at: i * 0.07 + Math.random() * 0.05, from: 2600 + Math.random() * 2600, long: 0.05, loud: 0.16, q: 8 });
    this.#creak(to, 0.5);
    if (!shut) return;
    this.#tone(to, { at: 0.5, from: 240, to: 110, long: 0.16, loud: 0.4 });
    for (let i = 0; i < 6; i++) this.#burst(to, { at: 0.54 + i * 0.06, from: 3000 + Math.random() * 2400, long: 0.05, loud: 0.13, q: 8 });
    this.#burst(to, { at: 1.06, from: 3400, long: 0.025, loud: 0.4, q: 5 });
  }

  // Them --------------------------------------------------------------------------------

  /** One fist on a door. */
  thump(at: Spot, near: boolean): void {
    const to = this.#place(at, 20, !near);
    if (!to) return;
    this.#tone(to, { from: 128, to: 52, long: 0.2, loud: 1.2 });
    this.#burst(to, { from: 420, to: 220, long: 0.13, loud: 0.95, q: 0.8 });
    for (let i = 0; i < 3; i++) this.#burst(to, { at: 0.03 + i * 0.03, from: 1800 + Math.random() * 600, long: 0.02, loud: 0.1, q: 4 });
  }

  /** A foot being dragged along. */
  shuffle(at: Spot, near: boolean): void {
    const to = this.#place(at, 8, !near);
    if (!to) return;
    this.#burst(to, { from: 820, to: 480, long: 0.26, loud: 0.13, q: 0.7, attack: 0.07 });
    this.#tone(to, { at: 0.2, from: 88, to: 50, long: 0.07, loud: 0.16 });
  }

  /** Each of them has their own voice, by who they were. */
  cry(cry: Cry, who: number, at: Spot, near: boolean): void {
    const to = this.#place(at, cry === 'murmur' ? 17 : 24, !near);
    if (!to) return;
    const low = [84, 142, 78, 70, 128, 98][who % 6]! * (0.93 + Math.random() * 0.14);
    const vowel = Math.floor(Math.random() * VOWELS.length);
    if (cry === 'murmur') this.#voice(to, low, low * 0.82, 1.3 + Math.random() * 0.9, 0.5, vowel, 0.3, 0.16);
    else if (cry === 'notice') this.#voice(to, low * 0.95, low * 1.35, 1.1, 0.8, 1, 0.16, 0.2);
    else if (cry === 'attack') this.#voice(to, low * 1.25, low * 1.6, 0.95, 1.2, 0, 0.12, 0.34);
    else if (cry === 'hurt') this.#voice(to, low * 1.5, low * 0.9, 0.34, 0.6, 0, 0.02, 0.2);
    else if (cry === 'bite') {
      this.#voice(to, low * 1.7, low * 1.1, 0.5, 1.3, 0, 0.03, 0.5);
      for (let i = 0; i < 3; i++) this.#burst(to, { at: 0.04 + i * 0.08, from: 1400 + Math.random() * 600, to: 700, long: 0.07, loud: 0.5, q: 1.2 });
    } else this.#voice(to, low * 1.1, low * 0.55, 1.2, 0.55, 2, 0.03, 0.4);
  }

  /** A throat: a rough buzz and some breath, shaped by a mouth. */
  #voice(to: AudioNode, from: number, end: number, long: number, loud: number, vowel: number, attack: number, rough: number): void {
    const context = this.#context!;
    const start = context.currentTime + SOON;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(loud, start + attack);
    gain.gain.setValueAtTime(loud, start + long * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.001, start + long);
    gain.connect(to);

    const buzz = context.createOscillator();
    buzz.type = 'sawtooth';
    buzz.frequency.setValueAtTime(from, start);
    buzz.frequency.linearRampToValueAtTime((from + end) / 2 + 3, start + long * 0.4);
    buzz.frequency.linearRampToValueAtTime(end, start + long);
    // A cracked voice: the pitch never holds still.
    const shake = context.createOscillator();
    shake.type = 'triangle';
    shake.frequency.value = 21 + Math.random() * 12;
    const depth = context.createGain();
    depth.gain.value = from * rough;
    shake.connect(depth).connect(buzz.frequency);
    const breath = context.createBufferSource();
    breath.buffer = this.#noise;
    const air = context.createGain();
    air.gain.value = 0.35 + rough;
    breath.connect(air);
    const throat = context.createGain();
    throat.gain.value = 0.5;
    buzz.connect(throat);
    VOWELS[vowel]!.forEach((hertz, i) => {
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(hertz * 0.86, start);
      filter.frequency.linearRampToValueAtTime(hertz * (0.95 + Math.random() * 0.1), start + long * 0.5);
      filter.Q.value = 6 + i * 2;
      const level = context.createGain();
      level.gain.value = [1.5, 0.8, 0.28][i]!;
      throat.connect(filter);
      air.connect(filter);
      filter.connect(level).connect(gain);
    });
    for (const source of [buzz, shake]) {
      source.start(start);
      source.stop(start + long + 0.05);
    }
    breath.start(start, Math.random() * 0.8);
    breath.stop(start + long + 0.05);
  }
}
