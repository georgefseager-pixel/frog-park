/** Everything that goes on making a noise for as long as it's on: engines, fridges, radios and records. */
import { barOf, beatsABar, secondsABeat, type Note, type SongKey } from './music';

export type Hum = 'generator' | 'fridge' | 'arcade' | 'radio' | 'record' | 'film';
/** Something that's going, and where. `walls` is whether there are any between you. */
export type Going = { readonly id: string; readonly hum: Hum; readonly x: number; readonly z: number; readonly walls: boolean; readonly song?: SongKey };
type Ear = { readonly x: number; readonly z: number; readonly yaw: number };

/** How far each can be heard, in metres, and how loud it is up close. */
const HEARD: Readonly<Record<Hum, readonly [reach: number, loud: number]>> = { generator: [26, 0.5], fridge: [6, 0.07], arcade: [6, 0.06], radio: [13, 0.55], record: [16, 0.62], film: [9, 0.34] };
/** How far ahead a tune is got ready, in seconds. */
const AHEAD = 0.7;

type Source = { readonly gain: GainNode; readonly dull: BiquadFilterNode; readonly pan: StereoPannerNode; readonly stop: () => void; readonly tune: { readonly song: SongKey; readonly to: AudioNode; bar: number; next: number } | null; readonly drift: GainNode | null };

export class Hums {
  readonly #sources = new Map<string, Source>();
  #clock = 0;

  constructor(
    readonly context: AudioContext,
    readonly noise: AudioBuffer,
    readonly out: AudioNode,
  ) {}

  /** Every frame, with everything that's on. */
  step(dt: number, going: readonly Going[], ear: Ear): void {
    const { context } = this;
    const { currentTime } = context;
    this.#clock += dt;
    for (const [key, source] of this.#sources) {
      if (going.some((each) => this.#key(each) === key)) continue;
      source.gain.gain.cancelScheduledValues(currentTime);
      source.gain.gain.setTargetAtTime(0, currentTime, 0.07);
      source.stop();
      setTimeout(() => source.pan.disconnect(), 600);
      this.#sources.delete(key);
    }
    for (const each of going) {
      const key = this.#key(each);
      const [reach, loud] = HEARD[each.hum];
      const [dx, dz] = [each.x - ear.x, each.z - ear.z];
      const away = Math.hypot(dx, dz);
      let source = this.#sources.get(key);
      if (!source) {
        if (away > reach) continue;
        this.#sources.set(key, (source = this.#make(each)));
      }
      const level = loud * Math.max(0, 1 - away / reach) ** 1.5 * (each.walls ? 0.42 : 1);
      source.gain.gain.setTargetAtTime(level, currentTime, 0.12);
      source.dull.frequency.setTargetAtTime((each.walls ? 700 : 9000) / (1 + away * 0.12), currentTime, 0.12);
      source.pan.pan.setTargetAtTime(away > 0.4 ? ((dx * Math.cos(ear.yaw) - dz * Math.sin(ear.yaw)) / away) * 0.75 : 0, currentTime, 0.1);
      // It comes and goes, as if from a long way off.
      source.drift?.gain.setTargetAtTime(0.5 + 0.4 * Math.sin(this.#clock * 0.37) * Math.sin(this.#clock * 0.11 + 2), currentTime, 0.4);
      const { tune } = source;
      if (!tune) continue;
      // After a hold-up it carries on from where it was.
      if (tune.next < currentTime) tune.next = currentTime + 0.05;
      while (tune.next < currentTime + AHEAD) {
        const beat = secondsABeat(tune.song);
        for (const note of barOf(tune.song, tune.bar)) this.#play(tune.to, note, tune.next + note.at * beat, note.long * beat);
        tune.next += beatsABar(tune.song) * beat;
        tune.bar++;
      }
    }
  }

  #key({ id, song }: Going): string {
    return `${id} ${song ?? ''}`;
  }

  #make({ hum, song }: Going): Source {
    const { context } = this;
    const gain = context.createGain();
    gain.gain.value = 0;
    const dull = this.#filter('lowpass', 3000);
    const pan = context.createStereoPanner();
    gain.connect(dull).connect(pan).connect(this.out);
    const running: AudioScheduledSourceNode[] = [];
    const level = (to: AudioNode, loud: number) => {
      const node = context.createGain();
      node.gain.value = loud;
      node.connect(to);
      return node;
    };
    const note = (to: AudioNode, type: OscillatorType, hertz: number, loud: number) => {
      const source = context.createOscillator();
      source.type = type;
      source.frequency.value = hertz;
      source.connect(level(to, loud));
      source.start();
      running.push(source);
      return source;
    };
    const hiss = (to: AudioNode, loud: number, rate = 1) => {
      const source = context.createBufferSource();
      source.buffer = this.noise;
      source.loop = true;
      source.playbackRate.value = rate;
      source.connect(level(to, loud));
      source.start(0, Math.random() * 1.5);
      running.push(source);
    };
    let tune: Source['tune'] = null;
    let drift: GainNode | null = null;
    if (hum === 'generator') {
      // One small cylinder, going flat out, in a tin box.
      const box = this.#filter('lowpass', 1500, 1.1);
      box.connect(gain);
      const lumps = level(box, 0.55);
      const beat = context.createOscillator();
      beat.type = 'sawtooth';
      beat.frequency.value = 27;
      const swing = context.createGain();
      swing.gain.value = 0.42;
      beat.connect(swing).connect(lumps.gain);
      beat.start();
      running.push(beat);
      note(lumps, 'sawtooth', 54, 0.34);
      note(lumps, 'square', 108.6, 0.16);
      note(lumps, 'triangle', 217, 0.14);
      const rough = this.#filter('bandpass', 620, 0.7);
      rough.connect(lumps);
      hiss(rough, 0.55);
      const rattle = this.#filter('bandpass', 2600, 3);
      rattle.connect(lumps);
      hiss(rattle, 0.16);
    } else if (hum === 'fridge' || hum === 'arcade') {
      for (const [hertz, loud] of hum === 'fridge' ? [[100, 0.7], [200.4, 0.5], [401, 0.12]] : [[120, 0.5], [240, 0.3], [3920, 0.035]]) note(gain, 'sine', hertz!, loud!);
      if (hum === 'fridge') hiss(this.#to('lowpass', 500, gain), 0.22, 0.6);
      else hiss(this.#to('lowpass', 900, gain), 0.3, 0.8);
    } else if (hum === 'film') {
      // Out of the one small speaker in the front of the television.
      tune = { song: song ?? 'piano', to: this.#to('bandpass', 1100, gain, 0.45), bar: 0, next: context.currentTime + 1.2 };
    } else if (hum === 'radio') {
      const box = this.#to('bandpass', 1350, gain, 0.6);
      hiss(box, 0.2);
      drift = level(this.#to('bandpass', 1100, gain, 0.9), 0.5);
      tune = { song: song ?? 'piano', to: drift, bar: 0, next: context.currentTime + 0.5 };
    } else {
      // An old needle, and not much bass.
      const thin = this.#to('highpass', 150, this.#to('lowpass', 5200, gain));
      hiss(this.#to('bandpass', 3400, gain, 0.5), 0.022);
      tune = { song: song ?? 'piano', to: thin, bar: 0, next: context.currentTime + 1.1 };
      const crackle = context.createBufferSource();
      crackle.buffer = this.#crackle();
      crackle.loop = true;
      crackle.connect(level(gain, 0.5));
      crackle.start();
      running.push(crackle);
    }
    return { gain, dull, pan, tune, drift, stop: () => running.forEach((each) => each.stop(context.currentTime + 0.5)) };
  }

  #scratches: AudioBuffer | null = null;
  #crackle(): AudioBuffer {
    if (this.#scratches) return this.#scratches;
    const { sampleRate } = this.context;
    // As long as it takes to go round twice, and then the same again, as with a real scratch.
    const buffer = this.context.createBuffer(1, Math.round(sampleRate * 3.6), sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < 46; i++) {
      const from = Math.floor(Math.random() * (samples.length - 200));
      const loud = Math.random() ** 3 * 0.5 + 0.03;
      const long = 12 + Math.random() * 60;
      for (let j = 0; j < long * 3; j++) samples[from + j]! += (Math.random() * 2 - 1) * loud * Math.exp(-j / long);
    }
    return (this.#scratches = buffer);
  }

  #filter(type: BiquadFilterType, hertz: number, q = 0.7): BiquadFilterNode {
    const filter = this.context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = hertz;
    filter.Q.value = q;
    return filter;
  }

  #to(type: BiquadFilterType, hertz: number, to: AudioNode, q = 0.7): BiquadFilterNode {
    const filter = this.#filter(type, hertz, q);
    filter.connect(to);
    return filter;
  }

  #stage: GainNode | null = null;
  /** You, playing something: some notes, in seconds from `from`. */
  perform(notes: readonly Note[], from: number): void {
    if (!this.#stage) {
      this.#stage = this.context.createGain();
      // A little louder than a record across the room, and no more.
      this.#stage.gain.value = 0.42;
      this.#stage.connect(this.out);
    }
    for (const note of notes) this.#play(this.#stage, note, from + note.at, note.long);
  }

  /** Whatever's still ringing dies away, in this many seconds. */
  fadeOut(seconds: number): void {
    const stage = this.#stage;
    this.#stage = null;
    if (!stage) return;
    stage.gain.setTargetAtTime(0, this.context.currentTime, seconds / 3);
    setTimeout(() => stage.disconnect(), seconds * 1000 + 400);
  }

  /** Plays one note, on whatever it's for. */
  #play(to: AudioNode, { pitch, loud, voice, off = 0, rough = 0 }: Note, at: number, long: number): void {
    const { context } = this;
    const hertz = 440 * 2 ** ((pitch - 69 + off / 100) / 12);
    const gain = context.createGain();
    gain.connect(to);
    gain.gain.setValueAtTime(0, at);
    /** Comes up in `attack`, and then either holds until it's done or dies away. */
    const shape = (attack: number, holds: boolean, fades: number, most = loud) => {
      gain.gain.linearRampToValueAtTime(most, at + attack);
      if (holds) gain.gain.setValueAtTime(most * 0.85, Math.max(at + long - fades * 0.4, at + attack));
      gain.gain.exponentialRampToValueAtTime(0.0006, at + (holds ? long + fades : Math.max(long, fades)));
      return at + (holds ? long + fades : Math.max(long, fades)) + 0.03;
    };
    const tone = (type: OscillatorType, times: number, share: number, until: number, into: AudioNode = gain, off = 0) => {
      const source = context.createOscillator();
      source.type = type;
      source.frequency.value = hertz * times;
      source.detune.value = off;
      const level = context.createGain();
      level.gain.value = share;
      source.connect(level).connect(into);
      source.start(at);
      source.stop(until);
      return source;
    };
    const rustle = (from: number, q: number, until: number, kind: BiquadFilterType = 'bandpass') => {
      const source = context.createBufferSource();
      source.buffer = this.noise;
      const band = this.#filter(kind, from, q);
      source.connect(band).connect(gain);
      source.start(at, Math.random() * 1.5);
      source.stop(until);
    };
    switch (voice) {
      case 'horn':
      case 'tuba': {
        const until = shape(0.035, true, 0.07, loud * 0.34);
        const lips = this.#to('lowpass', hertz * 2, gain, 1.2);
        lips.frequency.setValueAtTime(hertz * 1.4, at);
        lips.frequency.linearRampToValueAtTime(Math.min(hertz * (voice === 'tuba' ? 4 : 5.5), 5000), at + 0.07);
        tone('sawtooth', 1, 1, until, lips);
        tone('sawtooth', 1, 0.5, until, lips, 7);
        break;
      }
      case 'piano': {
        const until = shape(0.004, false, Math.min(1.1 + 90 / hertz, 2.4), loud * 0.42);
        [[1, 1], [2, 0.42], [3, 0.2], [4.02, 0.1]].forEach(([times, share]) => tone('sine', times!, share!, until));
        break;
      }
      case 'choir': {
        const until = shape(0.28, true, 0.5, loud * 0.5);
        for (const [formant, share] of [[560, 1], [1050, 0.5], [2500, 0.12]] as const) {
          const mouth = this.#to('bandpass', formant, gain, 3);
          for (const off of [-9, 8]) tone('sawtooth', 1, share, until, mouth, off);
        }
        break;
      }
      case 'pluck': {
        const until = shape(0.003, false, 0.75, loud * 0.5);
        tone('triangle', 1, 1, until);
        tone('sine', 2, 0.35, until);
        break;
      }
      case 'strings': {
        // Somebody's fingers. Without the strength to hold a string down, it buzzes and dies.
        const until = shape(0.004, false, (1.9 - rough * 1.1) * Math.min(260 / hertz, 1.3), loud * 0.62);
        const body = this.#to('lowpass', 2400 - rough * 900, gain, 0.8);
        body.frequency.setValueAtTime(4200, at);
        body.frequency.exponentialRampToValueAtTime(900, at + 0.35);
        tone('triangle', 1, 1, until, body);
        tone('sawtooth', 1.001, 0.16, until, body, 3);
        tone('sine', 2, 0.3, until, body);
        rustle(2100, 1.2, at + 0.02 + rough * 0.03);
        break;
      }
      case 'keys': {
        const until = shape(0.005, false, Math.max(long + 0.2, 1), loud * 0.5);
        tone('sine', 1, 1, until);
        tone('triangle', 2, 0.16, until);
        tone('sine', 14, 0.05, at + 0.12);
        break;
      }
      case 'bow': {
        const until = shape(0.05 + rough * 0.05, true, 0.1, loud * 0.5);
        const wood = this.#filter('lowpass', 3600, 0.6);
        wood.connect(gain);
        // What's hollow about a fiddle, and what's sharp about it.
        for (const [hollow, share] of [[470, 1.1], [1150, 0.8], [2700, 0.5]] as const) {
          const band = this.#filter('bandpass', hollow, 1.3);
          const much = context.createGain();
          much.gain.value = share;
          wood.connect(band).connect(much).connect(gain);
        }
        const string = tone('sawtooth', 1, 0.5, until, wood);
        // Somebody good leans on a long note, and lets it waver.
        if (long > 0.35) {
          const waver = context.createOscillator();
          const depth = context.createGain();
          waver.frequency.value = rough ? 3.1 : 5.6;
          depth.gain.setValueAtTime(0, at);
          depth.gain.linearRampToValueAtTime(rough ? 26 * rough : 13, at + Math.min(long, 0.5));
          waver.connect(depth).connect(string.detune);
          waver.start(at);
          waver.stop(until);
        }
        // And somebody who isn't scrapes.
        if (rough) {
          string.detune.setValueAtTime(-90 * rough, at);
          string.detune.linearRampToValueAtTime(0, at + 0.12);
          tone('square', 2.02, 0.1 * rough, until, wood);
          rustle(3100, 1.4, at + 0.05 + long * 0.5 * rough);
        }
        break;
      }
      case 'reed': {
        const until = shape(0.03, true, 0.05, loud * 0.36);
        const box = this.#to('bandpass', Math.max(hertz * 2.5, 500), gain, 0.5);
        tone('sawtooth', 1, 0.8, until, box, -5);
        tone('square', 1, 0.5, until, box, 5);
        break;
      }
      case 'vibes': {
        const until = shape(0.004, false, 1.3, loud * 0.36);
        tone('sine', 1, 1, until);
        tone('sine', 4, 0.14, at + 0.35);
        break;
      }
      case 'bass': {
        const until = shape(0.012, false, 0.5, loud * 0.7);
        tone('sine', 1, 1, until);
        tone('triangle', 2, 0.3, until);
        tone('sine', 3, 0.12, until);
        break;
      }
      case 'guitar': {
        const until = shape(0.006, true, 0.05, loud * 0.28);
        const amp = this.#to('lowpass', 2600, gain, 0.8);
        tone('square', 1, 0.8, until, amp, -6);
        tone('sawtooth', 1, 0.9, until, amp, 6);
        break;
      }
      case 'brush':
        rustle(pitch > 70 ? 7500 : 4200, 0.6, shape(0.02, false, 0.13, loud * 0.5), 'highpass');
        break;
      case 'kick': {
        const until = shape(0.003, false, 0.16, loud * 0.9);
        const drum = tone('sine', 1, 1, until);
        drum.frequency.setValueAtTime(150, at);
        drum.frequency.exponentialRampToValueAtTime(48, at + 0.12);
        break;
      }
      case 'snare':
        rustle(1900, 0.5, shape(0.002, false, 0.15, loud * 0.8));
        break;
    }
  }

  free(): void {
    this.step(0, [], { x: 0, z: 0, yaw: 0 });
  }
}
