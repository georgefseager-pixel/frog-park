// Low-key background music, made in code with the Web Audio API: there are no
// sound files. A slow four-chord round in F (two bars a chord): a soft pad, a
// round bass note at the start of each bar, and a sparse plucked tune that
// wanders up and down a five-note scale, so it never plays the same way twice.
//
// composer() decides the notes and knows nothing about sound (the tests read
// it). Tune plays them on any AudioContext. Music is the switch the game uses:
// it starts on the player's first touch (browsers allow no sound before one),
// fades in and out, and goes quiet while the page is hidden.

export const BPM = 76;
const BEAT = 60 / BPM, BAR = 4 * BEAT, EIGHTH = BEAT / 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// The tune's five notes, F G A C D (as MIDI numbers, from the F above middle C):
// each of them sounds well over all four chords. A step is a place on this
// scale, counted up from that F: step 5 is the next F up.
export const SCALE = [65, 67, 69, 72, 74];
const TOP = 7; // the tune stays between F and the A an octave and a third above it
const noteAt = (step) => SCALE[step % 5] + 12 * Math.floor(step / 5);

// Two bars each. `pad` and `bass` are MIDI notes; `home` is which of the five
// scale notes belong to the chord (the tune lands on one of them on the strong beats).
export const CHORDS = [
  { name: 'F major 7', pad: [53, 57, 60, 64], bass: 41, home: [0, 2, 3] },
  { name: 'D minor 7', pad: [50, 53, 57, 60], bass: 38, home: [0, 2, 3, 4] },
  { name: 'B flat major 7', pad: [46, 50, 53, 57], bass: 34, home: [0, 2, 4] },
  { name: 'C 6/9', pad: [48, 55, 57, 62], bass: 36, home: [1, 2, 3, 4] },
];
// How likely each eighth of a bar is to carry a note of the tune, and how busy
// each bar of the eight-bar round is: the fourth and the eighth are left to breathe.
const CHANCE = [0.85, 0.1, 0.4, 0.15, 0.6, 0.1, 0.35, 0.2];
const BUSY = [1, 0.8, 1, 0.3, 1, 0.8, 0.9, 0.15];
const MOVES = [-2, -1, -1, 1, 1, 2, 0];

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Returns bar(n): what is played in bar n, as a list of
//   { what: 'pad', notes, at, len } | { what: 'low', note, at, loud } | { what: 'pluck', note, at, loud, strong }
// with `at` in seconds from the start of the bar. Call it for n = 0, 1, 2... in order.
export function composer(seed = 1) {
  const rand = mulberry(seed);
  let step = 3;
  return (n) => {
    const chord = CHORDS[(n >> 1) % CHORDS.length], second = n % 2 === 1, out = [];
    if (!second) out.push({ what: 'pad', notes: chord.pad, at: 0, len: 2 * BAR });
    out.push({ what: 'low', note: chord.bass, at: 0, loud: second ? 0.75 : 1 });
    if (second && rand() < 0.5) out.push({ what: 'low', note: chord.bass + 7, at: 2 * BEAT, loud: 0.6 });
    for (let k = 0; k < 8; k++) {
      if (rand() >= CHANCE[k] * BUSY[n % BUSY.length]) continue;
      let move = MOVES[Math.floor(rand() * MOVES.length)];
      if (step + move > TOP || step + move < 0) move = -move;
      step += move;
      const strong = k % 4 === 0;
      if (strong) step = [step, step - 1, step + 1, step - 2, step + 2].find((s) => s >= 0 && s <= TOP && chord.home.includes(s % 5));
      out.push({ what: 'pluck', note: noteAt(step), at: k * EIGHTH + (rand() - 0.5) * 0.016, loud: (strong ? 0.8 : 0.65) + rand() * 0.2, strong });
    }
    return out;
  };
}

export class Tune {
  constructor(ctx, seed = 1) {
    this.ctx = ctx;
    this.next = composer(seed);
    this.bar = 0;
    this.at = null; // when the next bar starts, in the context's time
    // everything meets at `out`, is softened and evened out, and leaves through `volume`
    const out = (this.out = ctx.createGain());
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 5200;
    const even = ctx.createDynamicsCompressor();
    even.threshold.value = -20;
    even.ratio.value = 3;
    even.attack.value = 0.01;
    even.release.value = 0.3;
    this.volume = ctx.createGain();
    out.connect(soften);
    soften.connect(even);
    even.connect(this.volume);
    this.volume.connect(ctx.destination);
    // a dull echo for the plucked notes, three quarters of a beat behind
    const echo = ctx.createDelay(1.5), back = ctx.createGain(), dull = ctx.createBiquadFilter();
    echo.delayTime.value = EIGHTH * 1.5;
    back.gain.value = 0.28;
    dull.type = 'lowpass';
    dull.frequency.value = 1800;
    this.send = ctx.createGain();
    this.send.gain.value = 0.3;
    this.send.connect(echo);
    echo.connect(dull);
    dull.connect(back);
    back.connect(echo);
    dull.connect(out);
  }

  // Writes every bar that starts before `until` (in the context's time).
  play(until) {
    const now = this.ctx.currentTime;
    if (this.at == null || this.at < now - 0.05) this.at = now + 0.12; // the start, or after a stall: never write into the past
    while (this.at < until) {
      for (const e of this.next(this.bar++)) this[e.what](e, this.at + e.at);
      this.at += BAR;
    }
  }

  // A soft held chord: two slightly detuned triangle waves a note, well filtered, swelling in and out,
  // with a faint sine an octave above each, because a phone's speaker carries little below 300 Hz.
  pad({ notes, len }, t) {
    const { ctx } = this, filter = ctx.createBiquadFilter(), gain = ctx.createGain(), upper = ctx.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;
    filter.Q.value = 0.4;
    upper.gain.value = 0.3;
    upper.connect(filter);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.03, t + 1.8);
    gain.gain.setTargetAtTime(0, t + len - 0.3, 0.7);
    for (const note of notes) {
      for (const cents of [-3, 3]) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = hz(note);
        osc.detune.value = cents;
        osc.connect(filter);
        osc.start(t);
        osc.stop(t + len + 4);
      }
      const high = ctx.createOscillator();
      high.frequency.value = hz(note + 12);
      high.connect(upper);
      high.start(t);
      high.stop(t + len + 4);
    }
    filter.connect(gain);
    gain.connect(this.out);
  }

  // A round bass note, with a quieter one an octave up so that small phone speakers can carry it.
  low({ note, loud }, t) {
    const { ctx } = this, gain = ctx.createGain(), upper = ctx.createGain();
    const osc = ctx.createOscillator(), osc2 = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = hz(note);
    osc2.frequency.value = hz(note + 12);
    upper.gain.value = 0.5;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.09 * loud, t + 0.03);
    gain.gain.setTargetAtTime(0, t + 0.03, 0.8);
    osc.connect(gain);
    osc2.connect(upper);
    upper.connect(gain);
    gain.connect(this.out);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + 5);
    osc2.stop(t + 5);
  }

  // A plucked note, like a thumb piano: a sine that dies away, with a brief bright tick two octaves up.
  pluck({ note, loud }, t) {
    const { ctx } = this, gain = ctx.createGain(), tick = ctx.createGain();
    const osc = ctx.createOscillator(), osc2 = ctx.createOscillator();
    t = Math.max(t, ctx.currentTime);
    osc.frequency.value = hz(note);
    osc2.frequency.value = hz(note) * 4;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.15 * loud, t + 0.005);
    gain.gain.setTargetAtTime(0, t + 0.005, 0.24);
    tick.gain.setValueAtTime(0.2, t);
    tick.gain.setTargetAtTime(0, t, 0.045);
    osc.connect(gain);
    osc2.connect(tick);
    tick.connect(gain);
    gain.connect(this.out);
    gain.connect(this.send);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + 1.8);
    osc2.stop(t + 0.4);
  }
}

const LEVEL = 0.9; // how loud "on" is: see the README for what this measures as

export class Music {
  constructor(on = true) {
    this.on = on;
    this.ctx = null;
    this.loud = false;
  }

  // Call this from a touch, a click or a key: browsers allow no sound before one.
  // It is safe to call on every touch: it only acts when the music should be playing and is not.
  wake() {
    if (!this.on) return;
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.tune = new Tune(this.ctx, (Date.now() % 99991) + 1);
      this.tune.volume.gain.value = 0;
      this.timer = setInterval(() => this.feed(), 400);
    }
    if (this.ctx.state !== 'running') this.ctx.resume().then(() => this.swell(), () => {});
    else if (!this.loud) this.swell();
  }

  swell() {
    if (!this.on || this.loud) return;
    this.loud = true;
    this.fade(LEVEL, 1.5);
    this.feed();
  }

  feed() {
    if (this.on && this.ctx && this.ctx.state === 'running') this.tune.play(this.ctx.currentTime + 1.2);
  }

  fade(to, secs) {
    const gain = this.tune.volume.gain, t = this.ctx.currentTime;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(gain.value, t);
    gain.linearRampToValueAtTime(to, t + secs);
  }

  // The switch. Turning it on counts as a touch, so the music can start at once.
  set(on) {
    this.on = on;
    if (on) return this.wake();
    if (!this.ctx) return;
    this.loud = false;
    this.fade(0, 0.4);
    setTimeout(() => { if (!this.on) this.ctx.suspend(); }, 500);
  }

  // The page went out of sight: stop at once. wake() brings it back.
  hush() {
    if (!this.ctx) return;
    this.loud = false;
    this.tune.volume.gain.cancelScheduledValues(this.ctx.currentTime);
    this.tune.volume.gain.setValueAtTime(0, this.ctx.currentTime);
    this.ctx.suspend();
  }
}
