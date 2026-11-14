// ============================================================
// sound.js — little sounds made in code (no audio files)
// ============================================================

const Sound = {
  ctx: null,
  master: null,
  noise: null,
  volume: 0.8,   // the Volume setting (0..1)

  setVolume(v) {
    this.volume = v;
    if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  },

  // Browsers only allow sound after a click / button press
  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    // Everything goes through "out" (the volume setting) on its way to the speakers
    this.out = this.ctx.createGain();
    this.out.gain.value = this.volume;
    this.out.connect(this.ctx.destination);
    this.master.connect(this.out);

    // One second of white noise, reused for footsteps and wind
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this.startWind();
    this.startAmbience();
  },

  resume() { if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
  setPaused(p) { if (this.master) this.master.gain.setTargetAtTime(p ? 0.15 : 0.6, this.ctx.currentTime, 0.2); },

  // Your footsteps, which sound different on each surface (louder when running):
  // "path" a soft crunch, "grass" a muffled swish, "gravel" a crunchy scrape,
  // "floor" a hollow knock on the storeroom's concrete
  footstep(running, surface) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const k = running ? 1.5 : 1;
    if (surface === "grass") {
      this.noiseBurst(t, 0.2, 380 + Math.random() * 200, 0.8, 0.16 * k, "lowpass");
      this.noiseBurst(t + 0.03, 0.12, 2200, 0.7, 0.03 * k);
      return;
    }
    if (surface === "gravel") {
      for (let i = 0; i < 3; i++) this.noiseBurst(t + i * 0.025, 0.06, 1500 + Math.random() * 1500, 1.5, 0.14 * k);
      return;
    }
    if (surface === "floor") {
      const o = this.ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(150 + Math.random() * 30, t);
      o.frequency.exponentialRampToValueAtTime(80, t + 0.08);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.25 * k, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(g).connect(this.master);
      o.start(t); o.stop(t + 0.12);
      this.noiseBurst(t, 0.03, 2500, 2, 0.08 * k);
      return;
    }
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

  // ---------- night-time ambience ----------
  // Crickets chirping all around (they go quiet when Friggle Fraggle is near:
  // listen for the silence), now and then the ferris wheel creaking, and every
  // minute or so the park's jingle drifting over from it on a broken music box.
  startAmbience() {
    this.amb = this.ctx.createGain();
    this.amb.gain.value = 1;
    this.amb.connect(this.master);
    // A long echo for the music box
    this.echo = this.ctx.createDelay(1);
    this.echo.delayTime.value = 0.38;
    const fb = this.ctx.createGain();
    fb.gain.value = 0.35;
    this.echo.connect(fb).connect(this.echo);
    this.echo.connect(this.amb);
    this.cricketT = 1;
    this.creakT = 20;
    this.jingleT = 25;
    this.calm = 1;
  },

  // Called every frame. calm: 0 (something's near: hush) .. 1, indoors: in the manager's
  // office, wheelPan: which side the ferris wheel is on (-1 left .. 1 right)
  updateAmbience(dt, calm, indoors, wheelPan) {
    if (!this.amb) return;
    this.calm += (calm - this.calm) * Math.min(1, dt * 1.5);
    this.amb.gain.setTargetAtTime(indoors ? 0 : 1, this.ctx.currentTime, 0.3);
    if (this.windGain) this.windGain.gain.setTargetAtTime(indoors ? 0.012 : 0.05, this.ctx.currentTime, 0.5);
    if (indoors) return;
    this.cricketT -= dt;
    if (this.cricketT <= 0) {
      this.cricketT = 0.25 + Math.random() * 0.9;
      if (this.calm > 0.08) this.cricket(Math.random() * 2 - 1, this.calm);
    }
    this.creakT -= dt;
    if (this.creakT <= 0) { this.creakT = 25 + Math.random() * 30; this.creak(wheelPan); }
    this.jingleT -= dt;
    if (this.jingleT <= 0) { this.jingleT = 60 + Math.random() * 50; this.jingle(wheelPan); }
  },

  cricket(pan, vol) {
    const t = this.ctx.currentTime;
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(this.amb);
    const f = 4100 + Math.random() * 900, n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const at = t + i * 0.055;
      const o = this.ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.018 * vol, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0005, at + 0.035);
      o.connect(g).connect(p);
      o.start(at); o.stop(at + 0.04);
    }
  },

  creak(pan) {
    const t = this.ctx.currentTime;
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan * 0.8;
    p.connect(this.amb);
    const o = this.ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(62, t);
    o.frequency.linearRampToValueAtTime(48, t + 1.6);
    const trem = this.ctx.createOscillator();
    trem.frequency.value = 9;
    const tg = this.ctx.createGain();
    tg.gain.value = 12;
    trem.connect(tg).connect(o.frequency);
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = 700; bp.Q.value = 7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.4);
    g.gain.linearRampToValueAtTime(0, t + 1.7);
    o.connect(bp).connect(g).connect(p);
    o.start(t); o.stop(t + 1.8);
    trem.start(t); trem.stop(t + 1.8);
  },

  // "Friggle Fraggle's jingle": a little tune of our own, on a slowly dying music box
  jingle(pan) {
    const t = this.ctx.currentTime;
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan * 0.8;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 2600;
    lp.connect(p);
    p.connect(this.amb);
    p.connect(this.echo);
    const notes = [76, 79, 81, 79, 76, 72, 74, 76, 74, 72, 71, 72, 0, 76, 79, 84, 83, 79, 81];
    let at = t;
    notes.forEach((m, i) => {
      // It's winding down: each note a little slower and flatter
      const step = 0.3 + i * 0.012;
      if (m) {
        const freq = 440 * Math.pow(2, (m - 69) / 12) * (1 - i * 0.0025);
        for (const [mult, v] of [[1, 0.05], [2.01, 0.018], [4.02, 0.008]]) {
          const o = this.ctx.createOscillator();
          o.type = "sine";
          o.frequency.value = freq * mult * (1 + (Math.random() - 0.5) * 0.006);
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0, at);
          g.gain.linearRampToValueAtTime(v, at + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0005, at + 1.1);
          o.connect(g).connect(lp);
          o.start(at); o.stop(at + 1.2);
        }
      }
      at += step;
    });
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
    o.connect(f).connect(g).connect(this.out);
    o.start(t); o.stop(t + 1);
    // Clang (straight to the speakers so it still plays as the world goes quiet)
    [310, 467, 733].forEach((freq) => {
      const c = this.ctx.createOscillator();
      c.type = "triangle"; c.frequency.value = freq;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0, t + 1.1);
      cg.gain.linearRampToValueAtTime(0.1, t + 1.105);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
      c.connect(cg).connect(this.out);
      c.start(t + 1.1); c.stop(t + 2.5);
    });
  },

  // ---------- the intro ----------

  // One mumbled syllable of the manager's made-up voice (low, tired, a bit nasal)
  voiceBlip() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = "square";
    const f = 95 + Math.random() * 45;
    o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * (0.85 + Math.random() * 0.25), t + 0.07);
    const filt = this.ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = 500 + Math.random() * 500;
    filt.Q.value = 2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(filt).connect(g).connect(this.master);
    o.start(t); o.stop(t + 0.09);
  },

  // A low, uneasy drone that swells and fades
  drone() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.6);
    g.gain.linearRampToValueAtTime(0, t + 4.5);
    g.connect(this.master);
    [55, 58.3, 82.4].forEach((f) => {
      const o = this.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 300;
      o.connect(lp).connect(g);
      o.start(t); o.stop(t + 4.6);
    });
  },

  // ---------- the flashlight ----------
  click() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.noiseBurst(t, 0.025, 3500, 3, 0.35);
    this.noiseBurst(t + 0.06, 0.02, 2600, 3, 0.25);
  },

  // ---------- Biggle Baggle ----------
  panned(pan) {
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan || 0;
    p.connect(this.master);
    return p;
  },

  // Light, quick little feet
  biggleStep(pan, vol) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const out = this.panned(pan);
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(190 + Math.random() * 40, t);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.07);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.35 * vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + 0.1);
  },

  // A high, squeaky "hee-hee-hee"
  giggle(pan, vol) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const out = this.panned(pan);
    const base = 700 + Math.random() * 120;
    for (let i = 0; i < 4; i++) {
      const at = t + i * 0.11;
      const o = this.ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(base * (1 + i * 0.06), at);
      o.frequency.exponentialRampToValueAtTime(base * (1.25 + i * 0.06), at + 0.04);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, at + 0.08);
      const vib = this.ctx.createOscillator();
      vib.frequency.value = 38;
      const vg = this.ctx.createGain();
      vg.gain.value = 40;
      vib.connect(vg).connect(o.frequency);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.14 * vol, at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
      o.connect(g).connect(out);
      o.start(at); o.stop(at + 0.1);
      vib.start(at); vib.stop(at + 0.1);
    }
  },

  // Caught in the light: an angry, spitting hiss
  hiss(pan) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const out = this.panned(pan);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = "highpass"; f.frequency.value = 3000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.45, t + 0.03);
    g.gain.setValueAtTime(0.4, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    src.connect(f).connect(g).connect(out);
    src.start(t); src.stop(t + 1);
    // A little throaty growl under it
    const o = this.ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = 160;
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.06, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    o.connect(og).connect(out);
    o.start(t); o.stop(t + 0.65);
  },

  // Its jumpscare: a piercing, shrieking giggle
  biggleShriek() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.5, t + 0.02);
    out.gain.setValueAtTime(0.5, t + 0.78);
    out.gain.linearRampToValueAtTime(0, t + 0.88);
    out.connect(this.out);
    [880, 932, 1320, 1760].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = i % 2 ? "square" : "sawtooth";
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.3);
      o.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.9);
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 14 + i * 3; // a cackling wobble
      const lg = this.ctx.createGain();
      lg.gain.value = f * 0.12;
      lfo.connect(lg).connect(o.frequency);
      const g = this.ctx.createGain();
      g.gain.value = 0.06;
      o.connect(g).connect(out);
      o.start(t); o.stop(t + 0.9);
      lfo.start(t); lfo.stop(t + 0.9);
    });
    this.noiseBurst(t, 0.2, 2500, 0.7, 0.3);
  },

  // ---------- the monster ----------

  // A soft, heavy plush footstep. pan: -1 left .. 1 right, vol: 0..1
  monsterStep(pan, vol) {
    if (!this.ctx || vol <= 0.01) return;
    const t = this.ctx.currentTime;
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = pan;
    panner.connect(this.master);
    // Muffled thud
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(75 + Math.random() * 15, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5 * vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(panner);
    o.start(t); o.stop(t + 0.25);
    // Grass swish
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 700;
    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0, t);
    g2.gain.linearRampToValueAtTime(0.25 * vol, t + 0.02);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(f).connect(g2).connect(panner);
    src.start(t, Math.random() * 0.8, 0.2);
  },

  // Your own heartbeat: lub-dub
  heartbeat(vol) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [[0, 1], [0.16, 0.7]].forEach(([at, k]) => {
      const o = this.ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(58, t + at);
      o.frequency.exponentialRampToValueAtTime(38, t + at + 0.15);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(0.6 * vol * k, t + at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + at + 0.17);
      o.connect(g).connect(this.master);
      o.start(t + at); o.stop(t + at + 0.2);
    });
  },

  // Sting: a harsh, discordant stab of strings when you spot it close by
  stinger() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [233, 247, 349, 370, 494].forEach((f) => {
      const o = this.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.01);
      const filt = this.ctx.createBiquadFilter();
      filt.type = "lowpass"; filt.frequency.value = 2400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.02, t + 0.4);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
      o.connect(filt).connect(g).connect(this.master);
      o.start(t); o.stop(t + 1.7);
    });
    this.noiseBurst(t, 0.25, 1200, 0.5, 0.25);
  },

  // Jumpscare scream: loud, grinding, rising
  screech() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.55, t + 0.03);
    out.gain.setValueAtTime(0.55, t + 0.85);
    out.gain.linearRampToValueAtTime(0, t + 0.97);
    out.connect(this.out); // straight out, ignores the pause volume
    [180, 191, 362, 540, 727].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = i % 2 ? "square" : "sawtooth";
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.9);
      // Wobble
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 23 + i * 7;
      const lg = this.ctx.createGain();
      lg.gain.value = f * 0.06;
      lfo.connect(lg).connect(o.frequency);
      const g = this.ctx.createGain();
      g.gain.value = 0.09;
      o.connect(g).connect(out);
      o.start(t); o.stop(t + 1);
      lfo.start(t); lfo.stop(t + 1);
    });
    // Breathy roar under it
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 0.6;
    const g = this.ctx.createGain();
    g.gain.value = 0.5;
    src.connect(f).connect(g).connect(out);
    src.start(t); src.stop(t + 1);
  },

  // The bite: a wet crunch
  bite() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const out = this.ctx.createGain();
    out.gain.value = 1;
    out.connect(this.out);
    for (let i = 0; i < 7; i++) {
      const at = t + i * 0.012 + Math.random() * 0.01;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noise;
      const f = this.ctx.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = 600 + Math.random() * 2500; f.Q.value = 1;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.5, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.08);
      src.connect(f).connect(g).connect(out);
      src.start(at, Math.random() * 0.8, 0.1);
    }
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(30, t + 0.25);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.8, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + 0.35);
  },

  // Everything goes silent (the blackout), then comes back
  silence(on) {
    if (!this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(on ? 0 : 0.6, this.ctx.currentTime, on ? 0.01 : 0.5);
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
    this.windGain = g;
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
