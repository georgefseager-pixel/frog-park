// ============================================================
// sound.js — tiny made-up sound effects (no audio files)
// ============================================================
// Everything is synthesised with WebAudio: soft pops, wooden tocks,
// knife thunks, a service bell, little footsteps and a dash whoosh.

const Sound = {
  ctx: null,
  master: null,
  muted: false,

  init() {
    if (this.ctx) { this.ctx.resume && this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.6;
    this.master.connect(this.ctx.destination);
    // a short burst of noise, reused for every noisy sound
    const len = this.ctx.sampleRate * 0.5;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.6;
  },

  _tone(type, f0, f1, dur, vol, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  },

  _noise(dur, vol, filterType, freq, q = 1, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuf;
    f.type = filterType; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start(t, Math.random() * 0.3);
    s.stop(t + dur + 0.02);
  },

  pickup() { this._tone("sine", 520, 880, 0.09, 0.25); },
  putdown() { this._tone("triangle", 300, 160, 0.08, 0.3); this._noise(0.04, 0.15, "bandpass", 1800, 2); },
  crate() { this._noise(0.12, 0.25, "bandpass", 900, 1.5); this._tone("sine", 600, 900, 0.07, 0.15, 0.03); },
  chop() { this._noise(0.05, 0.5, "lowpass", 1400); this._tone("square", 140, 70, 0.05, 0.12); },
  chopped() { this._tone("sine", 660, 660, 0.08, 0.2); this._tone("sine", 990, 990, 0.14, 0.2, 0.08); },
  bin() { this._tone("triangle", 180, 60, 0.18, 0.35); this._noise(0.1, 0.2, "lowpass", 600); },
  plate() { this._tone("sine", 1800, 1700, 0.12, 0.08); this._tone("triangle", 400, 250, 0.06, 0.2); },
  bell() {
    for (const [f, v] of [[1568, 0.22], [3136, 0.06], [2350, 0.05]]) this._tone("sine", f, f * 0.995, 1.1, v);
  },
  nope() { this._tone("square", 200, 150, 0.1, 0.08); },
  dash() { this._noise(0.22, 0.25, "bandpass", 1200, 0.7); },
  step(onTile) { this._noise(0.035, onTile ? 0.06 : 0.045, "lowpass", onTile ? 2200 : 900); },
  door() { this._tone("triangle", 220, 140, 0.15, 0.12); this._noise(0.12, 0.06, "lowpass", 500); },
  // a shop-door chime when someone comes in
  chime() { this._tone("sine", 1318, 1318, 0.5, 0.12); this._tone("sine", 1046, 1046, 0.7, 0.12, 0.16); },
  // "hey!" — a customer calling you over
  call() { this._tone("triangle", 620, 760, 0.1, 0.18); this._tone("triangle", 760, 980, 0.14, 0.18, 0.12); },
  order() { this._noise(0.08, 0.15, "highpass", 3000); this._tone("sine", 880, 880, 0.06, 0.15, 0.08); this._tone("sine", 1175, 1175, 0.1, 0.15, 0.15); },
  coins() { for (let i = 0; i < 4; i++) this._tone("square", 1800 + i * 300, 2400 + i * 300, 0.07, 0.06, i * 0.07); },
  munch() { this._noise(0.06, 0.12, "bandpass", 700, 2); },
  angry() { this._tone("sawtooth", 220, 140, 0.35, 0.1); },
  receipt() { for (let i = 0; i < 5; i++) this._noise(0.025, 0.12, "highpass", 2500, 1, i * 0.035); },
  wash() { this._noise(0.3, 0.12, "bandpass", 1600, 0.6); this._tone("sine", 900 + Math.random() * 600, 1400 + Math.random() * 600, 0.05, 0.05, 0.1); },
  squeak() { this._tone("triangle", 900 + Math.random() * 300, 1500 + Math.random() * 400, 0.12, 0.12); },
  splat() { this._noise(0.25, 0.5, "lowpass", 500); this._tone("sine", 160, 50, 0.3, 0.3); this._tone("triangle", 1400, 2400, 0.15, 0.08, 0.05); },
  pop() { this._tone("sine", 400, 900, 0.08, 0.2); this._tone("sine", 700, 1300, 0.08, 0.15, 0.08); },
  sizzle() { this._noise(0.25, 0.05, "highpass", 4000); },
  warn() { this._tone("square", 880, 880, 0.08, 0.06); },
  suspicious() { this._tone("triangle", 330, 300, 0.25, 0.1); this._tone("triangle", 392, 360, 0.3, 0.1, 0.12); },
  siren() { for (let i = 0; i < 4; i++) { this._tone("square", 700, 950, 0.25, 0.08, i * 0.5); this._tone("square", 950, 700, 0.25, 0.08, i * 0.5 + 0.25); } },
  chain() { for (let i = 0; i < 5; i++) this._noise(0.04, 0.2, "bandpass", 3500 + Math.random() * 2000, 4, i * 0.05); this._tone("triangle", 260, 200, 0.12, 0.15, 0.25); },
  encourage() { this._noise(0.05, 0.4, "highpass", 2500); this._tone("square", 300, 520, 0.12, 0.1, 0.03); },
  sigh() { this._tone("sine", 420, 220, 0.6, 0.12); },
  help() { this._tone("triangle", 700, 900, 0.15, 0.1); this._tone("triangle", 900, 650, 0.25, 0.1, 0.15); },
  freezer() { this._noise(0.4, 0.12, "lowpass", 300); this._tone("sine", 90, 60, 0.35, 0.15); },
};
