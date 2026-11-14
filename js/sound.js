// ============================================================
// sound.js — little sounds made in code (no audio files)
// ============================================================

const Sound = {
  ctx: null,
  master: null,
  noise: null,

  // Browsers only allow sound after a click / button press
  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);

    // One second of white noise, reused for footsteps and wind
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this.startWind();
  },

  resume() { if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
  setPaused(p) { if (this.master) this.master.gain.setTargetAtTime(p ? 0.15 : 0.6, this.ctx.currentTime, 0.2); },

  // A soft crunch on the path. Louder and sharper when running.
  footstep(running) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.7 + Math.random() * 0.3;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = (running ? 900 : 650) + Math.random() * 300;
    filter.Q.value = 1.2;
    const g = this.ctx.createGain();
    const vol = running ? 0.32 : 0.2;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + (running ? 0.12 : 0.16));
    src.connect(filter).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.8, 0.2);
  },

  // Low night wind that slowly rises and falls
  startWind() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;
    const g = this.ctx.createGain();
    g.gain.value = 0.05;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.035;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(filter).connect(g).connect(this.master);
    src.start();
    lfo.start();
  },
};
