// Every sound is made on the spot from simple tones and noise, so there are no files to load.

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try { this.muted = localStorage.getItem('froggy-muted') === '1'; } catch { /* storage can be blocked */ }
  }

  // Browsers only allow sound after the first touch.
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 0.6;
      this.out.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 0.6;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.sky && !this.air) this.weather(this.sky);
  }

  setMuted(m) {
    this.muted = m;
    try { localStorage.setItem('froggy-muted', m ? '1' : '0'); } catch { /* ignore */ }
    if (this.out) this.out.gain.value = m ? 0 : 0.6;
  }

  get ready() {
    return this.ctx && this.ctx.state === 'running' && !this.muted;
  }

  // One tone that slides from f0 to f1.
  tone({ type = 'sine', f0, f1 = f0, dur, vol, at = 0, vibrato = 0, vibRate = 18 }) {
    const c = this.ctx, t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    if (vibrato) {
      const l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = vibRate;
      lg.gain.value = vibrato;
      l.connect(lg).connect(o.frequency);
      l.start(t); l.stop(t + dur + 0.05);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.out);
    o.start(t); o.stop(t + dur + 0.05);
  }

  hiss({ f0, f1, dur, vol, q = 1.2, at = 0 }) {
    const c = this.ctx, t = c.currentTime + at;
    const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = this.noise;
    bp.type = 'bandpass';
    bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t);
    bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(this.out);
    src.start(t); src.stop(t + dur + 0.05);
  }

  squeak(pitch = 1) {
    if (!this.ready) return;
    this.tone({ type: 'triangle', f0: 520 * pitch, f1: 880 * pitch, dur: 0.11, vol: 0.22 });
  }

  whee(speed, pitch = 1) {
    if (!this.ready) return;
    const k = Math.min(1, speed / 1150);
    this.tone({ f0: 480 * pitch, f1: (700 + 700 * k) * pitch, dur: 0.22 + 0.2 * k, vol: 0.1 + 0.06 * k });
  }

  boing(strength = 1) {
    if (!this.ready) return;
    this.tone({ f0: 180 + 120 * strength, f1: 90, dur: 0.16 + 0.16 * strength, vol: 0.12 + 0.2 * strength, vibrato: 18 * strength, vibRate: 22 });
    this.hiss({ f0: 500, f1: 200, dur: 0.07, vol: 0.08 * strength });
  }

  thud(strength = 0.5) {
    if (!this.ready) return;
    this.tone({ f0: 150, f1: 70, dur: 0.1, vol: 0.2 * strength + 0.05 });
  }

  splash(strength = 1) {
    if (!this.ready) return;
    this.hiss({ f0: 2400, f1: 420, dur: 0.3 + 0.25 * strength, vol: 0.2 + 0.25 * strength });
    this.tone({ f0: 330, f1: 110, dur: 0.16, vol: 0.2 * strength + 0.06 });
    this.tone({ f0: 520, f1: 900, dur: 0.07, vol: 0.07, at: 0.12 });
  }

  plip() {
    if (!this.ready) return;
    this.tone({ f0: 520, f1: 980, dur: 0.07, vol: 0.12 });
    this.hiss({ f0: 2600, f1: 900, dur: 0.12, vol: 0.08 });
  }

  // A soft pop for pressing a button.
  tick() {
    if (!this.ready) return;
    this.tone({ type: 'triangle', f0: 760, f1: 620, dur: 0.05, vol: 0.07 });
  }

  sparkle() {
    if (!this.ready) return;
    [1320, 1760, 2090].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.16, vol: 0.09, at: i * 0.07 }));
  }

  // Wind chimes: a few soft, high notes from a pentatonic scale, as a breeze catches them.
  windChime(vol = 1) {
    if (!this.ready || vol <= 0.02) return;
    const notes = [1568, 1760, 2093, 2349, 2637, 3136];
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const f = notes[Math.floor(Math.random() * notes.length)];
      this.tone({ type: 'sine', f0: f, dur: 0.9, vol: 0.05 * vol, at: i * (0.12 + Math.random() * 0.2) });
    }
  }

  rustle() {
    if (!this.ready) return;
    this.hiss({ f0: 3200, f1: 1200, dur: 0.22, vol: 0.2, q: 0.7 });
    this.tone({ f0: 140, f1: 80, dur: 0.1, vol: 0.14 });
  }

  wobble() {
    if (!this.ready) return;
    this.tone({ type: 'triangle', f0: 900, f1: 300, dur: 0.6, vol: 0.08, vibrato: 60, vibRate: 9 });
  }

  // A little ghost floats up: a squeaky wobbling "wooo" and a falling jingle.
  ghost() {
    if (!this.ready) return;
    this.tone({ type: 'sine', f0: 520, f1: 980, dur: 0.9, vol: 0.09, vibrato: 40, vibRate: 7 });
    [1568, 1319, 1047, 784].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.18, vol: 0.06, at: 0.75 + i * 0.12 }));
  }

  // The steady sound of the weather: rain, a storm, or wind with the snow. Null stops it.
  weather(kind) {
    this.sky = kind;
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    const level = { rain: 0.05, storm: 0.085, snow: 0.03 }[kind] || 0;
    if (!this.air) {
      if (!level) return;
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = this.noise;
      src.loop = true;
      f.type = 'bandpass';
      g.gain.value = 0;
      src.connect(f).connect(g).connect(this.out);
      src.start();
      this.air = { f, g };
    }
    const snow = kind === 'snow';
    this.air.f.frequency.setTargetAtTime(snow ? 420 : 2600, t, 0.5);
    this.air.f.Q.setTargetAtTime(snow ? 1.6 : 0.4, t, 0.5);
    this.air.g.gain.setTargetAtTime(level, t, 1.2);
  }

  thunder(vol = 1) {
    if (!this.ready) return;
    this.hiss({ f0: 2400, f1: 500, dur: 0.18, vol: 0.3 * vol, q: 0.5 });
    this.hiss({ f0: 220, f1: 50, dur: 1.9, vol: 0.5 * vol, q: 0.7, at: 0.08 });
    this.tone({ type: 'sine', f0: 70, f1: 34, dur: 1.4, vol: 0.2 * vol, at: 0.08, vibrato: 12, vibRate: 11 });
  }

  // A tiny sneeze: "ah... choo".
  sneeze(pitch = 1) {
    if (!this.ready) return;
    this.tone({ type: 'triangle', f0: 620 * pitch, f1: 900 * pitch, dur: 0.16, vol: 0.06 });
    this.hiss({ f0: 3200, f1: 1300, dur: 0.16, vol: 0.16, q: 0.8, at: 0.2 });
    this.tone({ type: 'square', f0: 760 * pitch, f1: 380 * pitch, dur: 0.12, vol: 0.035, at: 0.2 });
  }

  cough(pitch = 1) {
    if (!this.ready) return;
    for (const at of [0, 0.17]) {
      this.hiss({ f0: 900, f1: 420, dur: 0.09, vol: 0.2, q: 1.1, at });
      this.tone({ type: 'sawtooth', f0: 300 * pitch, f1: 170 * pitch, dur: 0.09, vol: 0.05, at });
    }
  }

  // A smack across the chops.
  slap() {
    if (!this.ready) return;
    this.hiss({ f0: 2600, f1: 1400, dur: 0.09, vol: 0.45, q: 0.6 });
    this.tone({ type: 'triangle', f0: 320, f1: 140, dur: 0.12, vol: 0.12 });
  }

  // Rising notes for a hatching or a new couple.
  chime(high = 1) {
    if (!this.ready) return;
    [784, 988, 1175, 1568].forEach((f, i) => this.tone({ type: 'triangle', f0: f * high, dur: 0.22, vol: 0.07, at: i * 0.09 }));
  }

  // One beat of the frogs' own little tune: a plucked bass, and a reedy melody over it.
  band(n, vol = 1) {
    if (!this.ready || vol <= 0.05) return;
    const tune = [392, 440, 523, 0, 587, 523, 440, 523, 392, 330, 392, 0, 440, 392, 330, 294];
    const f = tune[n % tune.length], bass = [131, 196, 175, 196][(n >> 1) % 4];
    if (f) this.tone({ type: 'triangle', f0: f, dur: 0.24, vol: 0.09 * vol, vibrato: 5, vibRate: 7 });
    if (n % 2 === 0) this.tone({ type: 'sine', f0: bass, dur: 0.2, vol: 0.12 * vol });
    else this.hiss({ f0: 5200, f1: 3800, dur: 0.05, vol: 0.05 * vol });
  }

  // A rabbit drumming its foot on the ground, far off: two soft low beats.
  drum(vol = 1) {
    if (!this.ready || vol <= 0.02) return;
    [0, 0.16].forEach((at) => {
      this.tone({ f0: 92, f1: 48, dur: 0.14, vol: 0.32 * vol, at });
      this.hiss({ f0: 300, f1: 120, dur: 0.06, vol: 0.12 * vol, at });
    });
  }

  // The alarm bell: a bright clang with a long ring.
  bell() {
    if (!this.ready) return;
    [0, 0.42].forEach((at) => {
      this.tone({ type: 'triangle', f0: 1046, dur: 1.1, vol: 0.13, at });
      this.tone({ f0: 2794, dur: 0.5, vol: 0.05, at });
      this.tone({ f0: 1568, f1: 1550, dur: 0.9, vol: 0.06, at, vibrato: 6, vibRate: 7 });
    });
  }

  // A heavy rabbit foot coming down.
  stomp(strength = 1) {
    if (!this.ready) return;
    this.tone({ f0: 120, f1: 40, dur: 0.2, vol: 0.3 * strength + 0.08 });
    this.hiss({ f0: 900, f1: 200, dur: 0.14, vol: 0.18 * strength });
  }

  // A rabbit's high little squeal.
  squeal(pitch = 1) {
    if (!this.ready) return;
    this.tone({ type: 'triangle', f0: 1500 * pitch, f1: 2300 * pitch, dur: 0.12, vol: 0.08, vibrato: 60, vibRate: 30 });
    this.tone({ type: 'triangle', f0: 2100 * pitch, f1: 1300 * pitch, dur: 0.16, vol: 0.07, at: 0.11 });
  }

  // Gnawing at wood or leaves.
  chew() {
    if (!this.ready) return;
    [0, 0.07, 0.14].forEach((at) => this.hiss({ f0: 3200, f1: 2400, dur: 0.04, vol: 0.09, q: 3, at }));
  }

  // A building giving way.
  crash() {
    if (!this.ready) return;
    this.hiss({ f0: 1800, f1: 160, dur: 0.6, vol: 0.4, q: 0.7 });
    this.tone({ f0: 110, f1: 45, dur: 0.4, vol: 0.3 });
    [0.1, 0.22, 0.31].forEach((at, i) => this.tone({ type: 'triangle', f0: 300 - i * 60, f1: 120, dur: 0.08, vol: 0.08, at }));
  }

  // A pebble hitting its mark.
  tock() {
    if (!this.ready) return;
    this.tone({ type: 'triangle', f0: 900, f1: 500, dur: 0.05, vol: 0.12 });
  }

  // "Rib-bit": two buzzy bursts, the second a little higher.
  croak(pitch = 1, vol = 1) {
    if (!this.ready || vol <= 0.02) return;
    const c = this.ctx;
    [[0, 0.15, 118], [0.2, 0.2, 150]].forEach(([at, dur, f]) => {
      const t = c.currentTime + at;
      const o = c.createOscillator(), lfo = c.createOscillator(), am = c.createGain();
      const lp = c.createBiquadFilter(), g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * pitch, t);
      o.frequency.linearRampToValueAtTime(f * pitch * 1.12, t + dur);
      lfo.type = 'square';
      lfo.frequency.value = 34;
      am.gain.value = 0.5;
      lfo.connect(am.gain);
      lp.type = 'lowpass';
      lp.frequency.value = 1000;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16 * vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(am).connect(lp).connect(g).connect(this.out);
      o.start(t); o.stop(t + dur + 0.05);
      lfo.start(t); lfo.stop(t + dur + 0.05);
    });
  }
}

let buzzOn = true;
try { buzzOn = localStorage.getItem('froggy-buzz') !== '0'; } catch { /* storage can be blocked */ }
export const canBuzz = () => typeof navigator !== 'undefined' && 'vibrate' in navigator;
export const buzzing = () => buzzOn;
export function setBuzz(on) {
  buzzOn = on;
  try { localStorage.setItem('froggy-buzz', on ? '1' : '0'); } catch { /* ignore */ }
  if (on) buzz(30);
}

export function buzz(ms) {
  if (!buzzOn) return;
  try { navigator.vibrate?.(ms); } catch { /* not supported */ }
}
