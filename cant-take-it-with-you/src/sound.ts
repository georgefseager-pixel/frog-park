/**
 * Every sound, made as it's needed. There are no recordings. Nothing here is required:
 * if a phone won't play sound, or it's muted, the game carries on without.
 */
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

  /** Where you are, for which side things come from. */
  listen(dt: number, at: Spot, yaw: number, indoors: boolean, health: number): void {
    this.#ear = { x: at.x, z: at.z, yaw };
    this.#indoors = indoors;
    if (!this.#ready) return;
    const { currentTime } = this.#context!;
    this.#gust += dt;
    const gust = 0.5 + 0.5 * Math.sin(this.#gust * 0.31) * Math.sin(this.#gust * 0.13 + 1);
    this.#wind!.gain.gain.setTargetAtTime((indoors ? 0.045 : 0.15) * (0.45 + gust), currentTime, 0.9);
    this.#wind!.filter.frequency.setTargetAtTime((indoors ? 150 : 250) + gust * 190, currentTime, 1.2);
    // Your own heart, when there isn't much left.
    if (health < 0.3 && (this.#beat -= dt) < 0) {
      this.#beat = 0.62 + health * 1.3;
      const loud = 0.5 * (1 - health / 0.3) + 0.12;
      this.#tone(this.#out, { from: 62, to: 40, long: 0.13, loud });
      this.#tone(this.#out, { from: 54, to: 36, long: 0.12, loud: loud * 0.7, at: 0.19 });
    }
  }

  /** Puts a sound somewhere. Quieter and duller with distance, and through walls. */
  #place(at: Spot | null, reach: number, walls = false): AudioNode | null {
    if (!this.#ready) return null;
    if (!at) return this.#out;
    const context = this.#context!;
    const { x, z, yaw } = this.#ear;
    const [dx, dz] = [at.x - x, at.z - z];
    const away = Math.hypot(dx, dz);
    const level = Math.max(0, 1 - away / reach) ** 1.6;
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
      source.frequency.exponentialRampToValueAtTime(Math.max(end * times, 20), start + long * last);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(loud * share, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + long * last);
      source.connect(gain).connect(to);
      source.start(start);
      source.stop(start + long * last + 0.02);
    }
  }

  // You ---------------------------------------------------------------------------------

  /** `weight` is what you're carrying, in kilograms. */
  step(running: boolean, weight: number): void {
    const to = this.#place(null, 1);
    if (!to) return;
    const hard = (running ? 1.1 : 0.55) + Math.min(weight, 60) * 0.008;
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

  /** The van, turning over and catching. */
  van(): void {
    const to = this.#place(null, 1);
    if (!to) return;
    for (let i = 0; i < 7; i++) {
      this.#tone(to, { at: i * 0.13, from: 74, to: 56, long: 0.11, loud: 0.3, attack: 0.02 }, 'sawtooth');
      this.#burst(to, { at: i * 0.13, from: 480, to: 300, long: 0.1, loud: 0.16 });
    }
    for (let i = 0; i < 44; i++) {
      const at = 0.92 + i * (0.05 - Math.min(i, 20) * 0.0008);
      const loud = 0.34 * Math.min(1, (44 - i) / 20);
      this.#tone(to, { at, from: 62 + Math.min(i, 16), to: 44, long: 0.06, loud }, 'triangle');
      this.#burst(to, { at, from: 210, to: 120, long: 0.05, loud: loud * 0.6, q: 0.7 });
    }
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
