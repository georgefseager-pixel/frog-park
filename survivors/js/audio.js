'use strict';
// Tiny synthesized sound effects (placeholders), throttled so hordes don't turn into noise.
const Sfx = {
  ctx: null, master: null, muted: false, last: {}, gemPitch: 0, gemT: 0,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.35;
    this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 0.5;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.35; Music.sync(); },
  throttle(name, ms) {
    const now = performance.now();
    if (this.last[name] && now - this.last[name] < ms) return false;
    this.last[name] = now; return true;
  },
  tone(freq, dur, type = 'square', vol = 0.2, slideTo = 0, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.2, freq = 2000, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.02);
  },
  hit() { if (this.throttle('hit', 55)) this.noise(0.05, 0.12, 3000); },
  kill() { if (this.throttle('kill', 70)) this.tone(220, 0.08, 'triangle', 0.1, 90); },
  gem() {
    if (!this.throttle('gem', 35)) return;
    const now = performance.now();
    this.gemPitch = now - this.gemT < 400 ? Math.min(this.gemPitch + 1, 14) : 0;
    this.gemT = now;
    this.tone(700 * Math.pow(1.06, this.gemPitch), 0.07, 'sine', 0.12);
  },
  hurt() { if (this.throttle('hurt', 120)) this.tone(160, 0.18, 'square', 0.18, 60); },
  levelUp() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'square', 0.12, 0, i * 0.07)); },
  coin() { this.tone(1320, 0.06, 'square', 0.05); this.tone(1760, 0.08, 'square', 0.05, 0, 0.05); },
  chest() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.14, 0, i * 0.08)); },
  pick() { this.tone(880, 0.12, 'triangle', 0.15, 1320); },
  boom() { this.noise(0.5, 0.35, 900); this.tone(90, 0.5, 'sine', 0.3, 30); },
  twinkle() { if (this.throttle('twinkle', 80)) { this.tone(1320, 0.09, 'triangle', 0.07, 1760); this.tone(1980, 0.16, 'sine', 0.05, 2640, 0.06); } },
  smooch() { if (this.throttle('smooch', 90)) { this.tone(900, 0.06, 'sine', 0.08, 1400); this.tone(1400, 0.1, 'sine', 0.06, 1800, 0.05); } },
  heartbreak() { if (this.throttle('heartbreak', 90)) { this.noise(0.12, 0.14, 1500); this.tone(500, 0.2, 'triangle', 0.08, 180); } },
  eek() { if (this.throttle('eek', 110)) { this.tone(1500, 0.05, 'square', 0.04, 2200); this.tone(2000, 0.07, 'square', 0.03, 2600, 0.05); } },
  rattle() { if (this.throttle('rattle', 90)) { this.noise(0.04, 0.1, 4200); this.noise(0.04, 0.08, 3200, 0.06); this.noise(0.05, 0.07, 2600, 0.12); } },
  croak() { if (this.throttle('croak', 200)) { this.tone(170, 0.1, 'sawtooth', 0.13, 95); this.tone(150, 0.14, 'square', 0.08, 80, 0.09); } },
  lick() { if (this.throttle('lick', 90)) this.tone(420, 0.07, 'sine', 0.07, 1300); },
  buzz() { if (this.throttle('buzz', 250)) { this.tone(190, 0.25, 'sawtooth', 0.03, 210); this.tone(205, 0.25, 'sawtooth', 0.025, 185, 0.02); } },
  woof() { if (this.throttle('woof', 300)) { this.tone(260, 0.09, 'sawtooth', 0.12, 150); this.tone(220, 0.12, 'square', 0.07, 120, 0.1); } },
  flutter() { if (this.throttle('flutter', 120)) this.noise(0.08, 0.05, 900); },
  zap() { if (this.throttle('zap', 80)) { this.noise(0.15, 0.15, 6000); this.tone(1200, 0.12, 'sawtooth', 0.06, 200); } },
  warn() { this.tone(110, 0.6, 'sawtooth', 0.15, 80); this.tone(116, 0.6, 'sawtooth', 0.15, 84, 0.05); },
  die() { this.tone(300, 1.2, 'sawtooth', 0.2, 40); },
  yell(pitch = 1, len = 4) { // a squeaky shout; longer phrases get a few more syllables
    const n = Math.min(4, Math.max(2, Math.round(len / 4)));
    for (let i = 0; i < n; i++) { const f = (i % 2 ? 760 : 600) * pitch; this.tone(f, 0.08, 'square', 0.05, f * (i === n - 1 ? 0.8 : 1.15), i * 0.09); }
  },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.15, 0, i * 0.12)); },
};
