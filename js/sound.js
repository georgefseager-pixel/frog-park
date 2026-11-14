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

  // A short burst of filtered noise (the building block for crinkly sounds)
  noiseBurst(at, dur, freq, q, vol, type) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = type || "bandpass";
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(at, Math.random() * 0.7, dur + 0.05);
  },

  // Picking up litter: a quick crinkle into the bag
  pickup() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      this.noiseBurst(t + i * 0.03 + Math.random() * 0.015, 0.04, 2500 + Math.random() * 2500, 2, 0.22);
    }
  },

  // Emptying the bin bag: lid clunk, a long plastic rustle, the litter tumbling
  // in (a few tinny clinks if there was enough of it), and a soft thump.
  binEmpty(pieces) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Lid lifting
    this.thump(t, 220, 0.12, 0.25);
    // Plastic rustle: lots of tiny crinkles, louder in the middle
    for (let i = 0; i < 40; i++) {
      const at = t + 0.08 + (i / 40) * 0.7 + Math.random() * 0.02;
      const swell = Math.sin((i / 40) * Math.PI);
      this.noiseBurst(at, 0.03 + Math.random() * 0.04, 1800 + Math.random() * 3500, 1.5, 0.08 + swell * 0.22);
    }
    // Things sliding out of the bag
    this.noiseBurst(t + 0.25, 0.5, 600, 0.7, 0.12);
    // Cans clinking
    const clinks = Math.min(4, Math.floor(pieces / 2));
    for (let i = 0; i < clinks; i++) this.clink(t + 0.35 + Math.random() * 0.4);
    // Landing in the bottom of the bin, then the lid dropping shut
    this.thump(t + 0.55, 90, 0.25, 0.5);
    this.thump(t + 0.92, 180, 0.1, 0.35);
  },

  thump(at, freq, dur, vol) {
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, at);
    o.frequency.exponentialRampToValueAtTime(freq * 0.5, at + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(g).connect(this.master);
    o.start(at);
    o.stop(at + dur + 0.05);
    this.noiseBurst(at, 0.05, 400, 1, vol * 0.4, "lowpass");
  },

  clink(at) {
    const o = this.ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = 1700 + Math.random() * 1400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.06, at + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.18);
    o.connect(g).connect(this.master);
    o.start(at);
    o.stop(at + 0.2);
  },

  // One stroke of a scrubbing brush (alternates up / down strokes)
  scrubUp: false,
  scrub() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.scrubUp = !this.scrubUp;
    this.noiseBurst(t, 0.11, this.scrubUp ? 3200 : 2400, 1.1, 0.16);
    this.noiseBurst(t + 0.02, 0.06, 6000, 2, 0.05); // fizzy suds
  },

  // Cleaned! A little sparkly twinkle
  sparkle() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [1568, 2093, 2637, 3136, 2637].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = this.ctx.createGain();
      const at = t + i * 0.07;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.07, at + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
      o.connect(g).connect(this.master);
      o.start(at);
      o.stop(at + 0.55);
    });
  },

  // Quota met: a cheery park-tannoy chime (that's ever so slightly out of tune)
  quotaMet() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523, 659, 784, 1040].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      o.detune.value = i === 3 ? -30 : 0;
      const g = this.ctx.createGain();
      const at = t + i * 0.16;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.14, at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.9);
      o.connect(g).connect(this.master);
      o.start(at);
      o.stop(at + 1);
    });
  },

  // The main gate creaking open, then clanging behind you
  gate() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(140, t);
    o.frequency.linearRampToValueAtTime(95, t + 0.9);
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.1);
    g.gain.linearRampToValueAtTime(0.0, t + 0.95);
    o.connect(f).connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + 1);
    // Clang (straight to the speakers so it still plays as the world goes quiet)
    [310, 467, 733].forEach((freq) => {
      const c = this.ctx.createOscillator();
      c.type = "triangle"; c.frequency.value = freq;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0, t + 1.1);
      cg.gain.linearRampToValueAtTime(0.1, t + 1.105);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
      c.connect(cg).connect(this.ctx.destination);
      c.start(t + 1.1); c.stop(t + 2.5);
    });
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
