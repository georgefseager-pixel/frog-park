/** All sound is made in code. Nothing to download. */
export class Sound {
  private c: AudioContext | null = null; private out!: GainNode; private nb!: AudioBuffer; private layers: GainNode[] = []; private low!: BiquadFilterNode; vol = 0.8; private beat = 0; private next = 0; private tension = 0;
  private airy: { o: OscillatorNode[]; g: GainNode; u: GainNode } | null = null; /** Rain on the way in. */ private rainy: { g: GainNode; f: BiquadFilterNode } | null = null; private stale = false; /** Somebody left the music on. */ club = false;
  /** Called on every touch. Phones often won't restart audio after you've been in another tab, or say they have and stay silent, so the first touch back starts afresh. */
  unlock() {
    if (this.c && this.stale) { const old = this.c; this.c = null; this.layers = []; this.rainy = null; this.stale = false; try { void old.close().catch(() => {}); } catch { /* already closed */ } }
    if (this.c) { if (this.c.state !== 'running') void this.c.resume().catch(() => {}); return; }
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!A) return;
    const c = (this.c = new A()); const comp = c.createDynamicsCompressor(); this.low = c.createBiquadFilter(); this.low.type = 'lowpass'; this.low.frequency.value = 18000; this.out = c.createGain(); this.out.gain.value = this.vol; this.out.connect(this.low).connect(comp).connect(c.destination);
    this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const hum = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); hum.buffer = this.nb; hum.loop = true; f.type = 'lowpass'; f.frequency.value = 170; g.gain.value = 0.16; hum.connect(f).connect(g).connect(this.out); hum.start();
    for (let i = 0; i < 2; i++) { const l = c.createGain(); l.gain.value = 0; l.connect(this.out); this.layers.push(l); } this.next = c.currentTime + 0.1; void c.resume();
  }
  setVol(v: number) { this.vol = v; if (this.c) this.out.gain.setTargetAtTime(v, this.c.currentTime, 0.02); }
  hush(on: boolean) { if (!this.c) return; if (on) { this.stale = true; void this.c.suspend().catch(() => {}); } else void this.c.resume().catch(() => {}); }
  /** How hard it's coming down, and how much wall it's coming through. */
  rain(v: number, cut = 7000) {
    const c = this.c; if (!c || c.state !== 'running' || (!this.rainy && v <= 0)) return; if (!this.rainy) { const s = c.createBufferSource(), h = c.createBiquadFilter(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; h.type = 'highpass'; h.frequency.value = 420; f.type = 'lowpass'; f.frequency.value = cut; g.gain.value = 0; s.connect(h).connect(f).connect(g).connect(this.out); s.start(); this.rainy = { g, f }; }
    this.rainy.g.gain.setTargetAtTime(v, c.currentTime, 0.2); this.rainy.f.frequency.setTargetAtTime(cut, c.currentTime, 0.12);
  }
  /** An airship's engines, and the wind if you're out in it. */
  aloft(v: number, wind: number) {
    const c = this.c; if (!c || c.state !== 'running' || (!this.airy && v + wind <= 0)) return; if (!this.airy) { const g = c.createGain(), f = c.createBiquadFilter(), o = [44, 44.7, 66.4].map((q, i) => { const s = c.createOscillator(); s.type = i < 2 ? 'sawtooth' : 'triangle'; s.frequency.value = q; s.connect(f); s.start(); return s; }), s = c.createBufferSource(), b = c.createBiquadFilter(), u = c.createGain(); f.type = 'lowpass'; f.frequency.value = 170; g.gain.value = 0; f.connect(g).connect(this.out); s.buffer = this.nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = 480; b.Q.value = 0.7; u.gain.value = 0; s.connect(b).connect(u).connect(this.out); s.start(); this.airy = { o, g, u }; }
    const t = c.currentTime, q = this.airy; q.g.gain.setTargetAtTime(v * 0.085, t, 0.25); q.u.gain.setTargetAtTime(wind, t, 0.3); q.o.forEach((s, i) => s.frequency.setTargetAtTime([44, 44.7, 66.4][i] * (0.45 + 0.55 * v), t, 0.4));
  }
  get state() { return this.c?.state ?? 'none'; }
  slow(on: boolean, f = 620) { if (this.c) this.low.frequency.setTargetAtTime(on ? f : 18000, this.c.currentTime, on ? 0.05 : 0.02); }
  private n(dur: number, type: BiquadFilterType, f0: number, f1: number, gain: number, q = 1, at = 0) {
    const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  private o(type: OscillatorType, f0: number, f1: number, dur: number, gain: number, at = 0, to?: AudioNode) {
    const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(g).connect(to ?? this.out); s.start(t); s.stop(t + dur + 0.02);
  }
  /** Catching up on a saved call: say nothing. */
  off = false;
  play(k: string, v = 0) {
    if (this.off || !this.c || this.c.state !== 'running') return; const r = Math.random();
    switch (k) {
      case 'step': this.n(0.05, 'lowpass', 500 + r * 150, 200, 0.07); break;
      case 'run': this.n(0.07, 'lowpass', 900 + r * 200, 200, 0.17); this.o('sine', 95, 60, 0.06, 0.12); break;
      case 'leap': this.n(0.3, 'bandpass', 420, 1500, 0.35, 0.9); this.o('sine', 130, 260, 0.13, 0.16); break;
      case 'land': this.n(0.1, 'lowpass', 700, 120, 0.18 + Math.min(0.5, v * 0.05)); this.o('sine', 100, 42, 0.14, 0.2 + Math.min(0.6, v * 0.06)); break;
      case 'glass': this.n(0.05, 'highpass', 2500, 5000, 0.8); this.n(0.5, 'highpass', 4200, 7000, 0.4); for (let i = 0; i < 12; i++) { const f = 2200 + Math.random() * 4600; this.o('sine', f, f * 0.98, 0.07 + Math.random() * 0.16, 0.055, 0.02 + Math.random() * 0.75); } break;
      case 'pounce': { const q = Math.min(1, v / 14); this.o('sine', 160 - q * 20, 30, 0.26 + q * 0.22, 0.7 + q * 0.4); this.n(0.1 + q * 0.09, 'lowpass', 1300 + q * 900, 150, 0.55 + q * 0.35); this.n(0.045, 'bandpass', 2600, 900, 0.4, 2); if (q > 0.8) this.n(0.5, 'lowpass', 420, 60, 0.4, 1, 0.03); break; }
      case 'punch': this.o('sine', 170 - r * 30, 48, 0.12, 0.65); this.n(0.07, 'bandpass', 1500 + r * 500, 420, 0.65, 1.2); if (v > 1) this.n(0.1, 'lowpass', 900, 200, 0.3, 4, 0.02); break;
      case 'dull': this.n(0.05, 'lowpass', 500, 160, 0.3); this.o('sine', 210, 150, 0.05, 0.16); break;
      case 'punt': this.n(0.07, 'lowpass', 1000, 220, 0.65); this.o('sine', 190, 70, 0.1, 0.5); [0.07, 0.17].forEach((t, i) => this.o('sawtooth', 150 + i * 60, 90 + i * 60, 0.09, 0.22, t)); break;
      case 'boot': this.n(0.09, 'lowpass', 900, 160, 0.7); this.o('sine', 150, 48, 0.14, 0.6); this.n(0.3, 'bandpass', 500, 1300, 0.25, 1, 0.06); break;
      case 'laced': [0, 0.09].forEach((t) => this.n(0.05, 'highpass', 2600, 4200, 0.22, 1, t)); break;
      case 'tripped': this.o('sine', 520, 900, 0.1, 0.12); this.o('sine', 900, 260, 0.22, 0.12, 0.1); break;
      case 'pocket': this.o('triangle', 1900, 1900, 0.06, 0.16); this.o('triangle', 2500, 2500, 0.14, 0.14, 0.07); break;
      case 'tink': this.o('triangle', 3300, 3000, 0.07, 0.1); this.o('triangle', 5100, 4800, 0.04, 0.05); break;
      case 'ting': { const f = 2300 + Math.random() * 700; this.o('triangle', f, f, 0.18, 0.12); this.o('sine', f * 2.4, f * 2.4, 0.1, 0.04); break; }
      case 'clank': this.n(0.05, 'bandpass', 2100, 1600, 0.4, 2); this.o('square', 340 + Math.random() * 90, 260, 0.05, 0.08); break;
      case 'thunk': this.n(0.06, 'lowpass', 800, 220, 0.4); break;
      case 'crockery': this.n(0.16, 'highpass', 2500, 4300, 0.45); for (let i = 0; i < 4; i++) this.o('triangle', 1900 + Math.random() * 1900, 1700, 0.05, 0.09, 0.02 + i * 0.045); break;
      case 'thunder': this.n(0.09, 'highpass', 1800, 900, 0.5); this.n(0.5, 'lowpass', 2400, 160, 1); this.n(2.6, 'lowpass', 520, 45, 1, 1, 0.05); this.n(1.7, 'lowpass', 260, 60, 0.9, 1, 0.55); this.o('sine', 62, 26, 2.2, 0.85); break;
      case 'lightning': this.n(0.12, 'highpass', 5200, 3200, 0.16); break;
      case 'hic0': this.n(0.42, 'bandpass', 480, 1500, 0.12, 2); break;
      case 'hic': this.o('triangle', 330, 980, 0.07, 0.34); this.o('triangle', 760, 300, 0.05, 0.2, 0.075); this.n(0.03, 'lowpass', 900, 300, 0.4, 1, 0.07); break;
      case 'cured': this.n(0.55, 'bandpass', 900, 380, 0.12, 1.4); break;
      case 'stir': this.o('sawtooth', 118, 96, 0.28, 0.09); break;
      case 'toot': { const f = 880 * 2 ** ([0, 3, 7, 3, 5, 3, 2, -1, 0, 3, 7, 8, 7, 5, 3, 2][v % 16] / 12); this.o('sine', f * 0.97, f, 0.3, 0.075); this.o('sine', f * 2, f * 2, 0.16, 0.008); this.n(0.22, 'bandpass', f, f, 0.03, 9); break; }
      case 'lurk': this.n(0.5, 'bandpass', 900, 2400, 0.16, 1.5); this.o('sawtooth', 70, 128, 0.5, 0.12); break;
      case 'sprung': this.o('square', 1900, 700, 0.03, 0.2); [310, 743, 1180].forEach((q, i) => this.o('triangle', q, q * 0.94, 0.5 - i * 0.1, 0.2 / (i + 1), 0.015)); this.n(0.06, 'highpass', 3000, 1600, 0.4); break;
      case 'untrapped': this.o('triangle', 520, 300, 0.18, 0.12); this.n(0.08, 'bandpass', 1400, 700, 0.18, 2); break;
      case 'chime': [98, 197, 294, 415, 587].forEach((q, i) => this.o(i > 2 ? 'triangle' : 'sine', q, q * 0.997, 2.6 - i * 0.4, 0.34 / (i * 0.7 + 1))); this.n(0.04, 'bandpass', 1600, 700, 0.3, 1); break;
      case 'copied': this.o('sawtooth', 210, 260, 0.5, 0.05); this.n(0.55, 'bandpass', 900, 1500, 0.12, 5); this.o('sine', 1320, 1320, 0.12, 0.14, 0.55); break;
      case 'squeal': [1870, 2410, 2935].forEach((q, i) => this.o('sawtooth', q, q * 0.86, 1.15, 0.05 - i * 0.01)); this.n(1.15, 'bandpass', 3400, 2100, 0.22, 6); break;
      case 'jolt': this.n(0.4, 'lowpass', 900, 80, 0.9); this.o('sine', 90, 34, 0.5, 0.7); [0.05, 0.13, 0.2].forEach((q) => this.n(0.05, 'bandpass', 800, 400, 0.4, 2, q)); break;
      case 'juggle': this.o('sine', 380, 900, 0.16, 0.2); this.n(0.35, 'highpass', 4200, 5200, 0.09); break;
      case 'kick': this.n(0.06, 'lowpass', 1500, 300, 0.6); this.o('sine', 240, 80, 0.12, 0.5); this.o('sine', 300, 1100, 0.3, 0.16, 0.03); break;
      case 'giggle': for (let i = 0; i < 4; i++) this.o('triangle', 520 + (i % 2) * 90 - i * 24, 420 - i * 20, 0.07, 0.13, i * 0.1); break;
      case 'winch': for (let i = 0; i < 7; i++) this.n(0.025, 'bandpass', 1500 + i * 130, 900, 0.22, 4, i * 0.12); break;
      case 'harpoon': this.n(0.14, 'lowpass', 2600, 300, 0.7); this.o('square', 150, 50, 0.12, 0.3); this.n(0.4, 'bandpass', 2400, 1200, 0.16, 3, 0.05); break;
      case 'ping': this.o('triangle', 2100, 1700, 0.35, 0.2); this.o('sine', 3140, 2900, 0.25, 0.1); break;
      case 'hooked': this.n(0.07, 'bandpass', 1200, 500, 0.5, 1.4); this.o('sawtooth', 90, 180, 0.7, 0.12, 0.05); break;
      case 'spotlit': this.o('square', 330, 330, 0.09, 0.16); this.o('square', 330, 330, 0.09, 0.16, 0.14); this.n(0.05, 'lowpass', 1800, 400, 0.5); break;
      case 'shimmer': [660, 990, 1320].forEach((q, i) => this.o('sine', q, q * 1.5, 1.2, 0.08, i * 0.08)); break;
      case 'fizzle': this.o('sine', 1200, 260, 0.35, 0.14); break;
      case 'cosh': this.n(0.1, 'bandpass', 1500, 500, 0.4, 1); this.o('sine', 260, 90, 0.09, 0.3); break;
      case 'snuff': this.n(0.05, 'lowpass', 1100, 200, 0.55); this.o('sine', 120, 46, 0.16, 0.4); this.o('sawtooth', 100, 38, 0.5, 0.05, 0.02); break;
      case 'clunk': this.n(0.05, 'lowpass', 1300, 260, 0.5); this.o('sine', 150, 62, 0.08, 0.32); break;
      case 'catch': this.n(0.05, 'bandpass', 950, 520, 0.45); this.o('square', 250, 180, 0.04, 0.1); break;
      case 'gulp': this.o('sine', 240, 420, 0.07, 0.16); break;
      case 'whip': this.n(0.16, 'bandpass', 700, 2600, 0.32, 1.4); break;
      case 'gust': this.n(0.4, 'bandpass', 500, 1500, 0.45, 0.8); this.o('sine', 90, 45, 0.3, 0.4); break;
      case 'tock': this.o('square', 1050, 900, 0.022, 0.1); this.o('sine', 260, 200, 0.05, 0.14); break;
      case 'swing': case 'grab': this.n(0.12, 'bandpass', 800, 1700, 0.2); break;
      case 'ko': this.o('sine', 128, 36, 0.3, 0.7, 0.02); this.n(0.09, 'lowpass', 1200, 160, 0.45); this.n(0.04, 'bandpass', 2300, 800, 0.3, 2); break;
      case 'sleep': this.n(0.22, 'lowpass', 420, 120, 0.2); break;
      case 'kill': case 'crush': case 'shotdead': this.o('triangle', 82, 26, 0.5, 0.75); this.n(0.16, 'lowpass', 900, 100, 0.6); break;
      case 'shot': this.n(0.035, 'highpass', 1500, 800, 1); this.n(0.42, 'lowpass', 4200, 150, 1); this.o('square', 190, 34, 0.17, 0.5); this.n(1.1, 'lowpass', 700, 70, 0.25, 1, 0.06); break;
      case 'rungs': this.n(0.13, 'bandpass', 1500, 900, 0.1, 3); break;
      case 'slip': this.n(0.05, 'lowpass', 420, 120, 0.28); break;
      case 'plummet': this.o('sine', 70, 28, 0.22, 0.2, 1.7); this.n(0.16, 'lowpass', 320, 60, 0.2, 1, 1.7); break; // a long way off, and a while later
      case 'thump': this.o('sine', 85, 34, 0.24, 0.7); this.n(0.12, 'lowpass', 500, 90, 0.5); break;
      // somebody hitting the floor, or a wall: the harder the lower
      case 'body': case 'bodywall': { const q = Math.min(1, v / 14); this.o('sine', 118 - q * 34, 34, 0.12 + q * 0.2, 0.1 + q * 0.8); this.n(0.07 + q * 0.08, 'lowpass', 480 + q * 700, 90, 0.08 + q * 0.6); if (k === 'bodywall') this.n(0.09, 'bandpass', 760, 260, 0.1 + q * 0.5, 1.4); break; }
      case 'door': this.n(0.09, 'bandpass', 380, 240, 0.32, 3); this.n(0.03, 'highpass', 1800, 1500, 0.12, 1, 0.06); break;
      // furniture
      case 'splinter': this.n(0.05, 'highpass', 1300, 700, 0.5 + v * 0.3); this.n(0.28, 'bandpass', 700 + r * 300, 190, 0.5 + v * 0.35, 1.2); this.o('square', 170 + r * 60, 60, 0.1, 0.2 + v * 0.12); for (let i = 0; i < 4; i++) this.n(0.035, 'bandpass', 500 + Math.random() * 900, 300, 0.16 + v * 0.1, 3, 0.1 + i * 0.07 + Math.random() * 0.05); break;
      case 'clang': [210 + r * 60, 487 + r * 90, 811].forEach((q, i) => this.o('triangle', q, q * 0.96, 0.4 - i * 0.09, (0.13 + v * 0.1) / (i + 1))); this.n(0.09, 'bandpass', 1700, 500, 0.5, 1.4); for (let i = 0; i < 3; i++) this.n(0.03, 'bandpass', 2300, 1500, 0.2, 4, 0.13 + i * 0.09); break;
      case 'pages': this.n(0.09, 'lowpass', 1500, 300, 0.45); for (let i = 0; i < 6; i++) this.n(0.07, 'highpass', 1900 + Math.random() * 1500, 3600, 0.1 + v * 0.06, 0.8, 0.05 + i * 0.07); break;
      case 'flump': this.n(0.16, 'lowpass', 900, 130, 0.6); this.o('sine', 105, 46, 0.14, 0.35); this.n(0.3, 'bandpass', 1500, 700, 0.12, 0.8, 0.06); break;
      case 'fizz': this.n(0.05, 'highpass', 2200, 5200, 0.7); this.n(0.4, 'highpass', 4200, 6500, 0.3); this.o('sawtooth', 120, 48, 0.24, 0.24); for (let i = 0; i < 5; i++) this.o('square', 1500 + Math.random() * 2600, 300, 0.03, 0.08, 0.05 + Math.random() * 0.4); break;
      case 'slosh': this.n(0.05, 'highpass', 2500, 5000, 0.5); this.n(0.55, 'bandpass', 1300, 320, 0.65, 0.7, 0.02); for (let i = 0; i < 6; i++) this.o('sine', 300 + Math.random() * 500, 620 + Math.random() * 500, 0.05, 0.07, 0.12 + i * 0.07); break;
      case 'bottles': this.n(0.05, 'highpass', 2300, 4800, 0.7); for (let i = 0; i < 9; i++) { const f = 1300 + Math.random() * 2200; this.o('triangle', f, f * 0.96, 0.09, 0.1, i * 0.045 + Math.random() * 0.03); } this.n(0.4, 'bandpass', 1500, 500, 0.3, 0.8, 0.08); break;
      case 'rubble': this.o('sine', 88, 30, 0.4, 0.7); this.n(0.5, 'lowpass', 1100, 130, 0.85); for (let i = 0; i < 5; i++) this.n(0.05, 'lowpass', 700 + Math.random() * 500, 160, 0.35, 1, 0.12 + i * 0.09); break;
      case 'jingle': for (let i = 0; i < 9; i++) { const f = 2900 + Math.random() * 2600; this.o('triangle', f, f * 0.99, 0.1, 0.07, i * 0.05 + Math.random() * 0.04); } this.n(0.2, 'lowpass', 1300, 250, 0.4); break;
      case 'rattle': for (let i = 0; i < 16; i++) this.n(0.014, 'bandpass', 2300 + Math.random() * 1800, 2000, 0.3, 4, i * 0.028 + Math.random() * 0.03); this.n(0.05, 'highpass', 2500, 5000, 0.45); break;
      case 'piano': [55, 58.3, 82.4, 87.3, 116.5, 138.6, 207.7, 220, 311, 466].forEach((q, i) => this.o(i < 4 ? 'sawtooth' : 'triangle', q, q * 0.995, 1.7 - i * 0.11, 0.1, i * 0.012)); this.n(0.3, 'lowpass', 1600, 150, 0.8); [523, 494, 466, 392].forEach((q, i) => this.o('triangle', q, q, 0.4, 0.08, 0.35 + i * 0.1)); break;
      case 'drum': this.o('sine', 120, 52, 0.4, 0.8); this.n(0.05, 'lowpass', 900, 300, 0.5); this.n(0.2, 'highpass', 5200, 6000, 0.12, 1, 0.12); break;
      case 'scratch': this.n(0.2, 'bandpass', 500, 2600, 0.6, 5); this.n(0.16, 'bandpass', 2300, 420, 0.6, 5, 0.2); break;
      case 'bulb': this.n(0.03, 'highpass', 1700, 4200, 0.75); this.o('sine', 420, 90, 0.06, 0.4); for (let i = 0; i < 5; i++) { const f = 3000 + Math.random() * 3000; this.o('sine', f, f, 0.06, 0.05, 0.05 + Math.random() * 0.35); } break;
      case 'wail': this.o('square', v ? 660 : 880, v ? 655 : 875, 0.42, 0.07); this.o('sawtooth', v ? 662 : 884, v ? 660 : 880, 0.42, 0.05); break;
      case 'steam': this.n(1.6, 'highpass', 2600, 1500, 0.6); this.o('sine', 95, 40, 0.3, 0.6); break;
      case 'burst': this.n(0.22, 'lowpass', 2200, 160, 0.95); this.o('square', 120, 40, 0.14, 0.4); break;
      case 'switch': this.n(0.014, 'highpass', 2600, 2200, 0.42); this.o('square', 60, 58, 0.05, 0.05, 0.015); break;
      case 'slide': this.n(0.4, 'bandpass', 700, 1200, 0.12, 3); break;
      case 'cling': this.n(0.06, 'lowpass', 900, 300, 0.25); break;
      case 'curious': this.o('triangle', 392, 392, 0.12, 0.12); this.o('triangle', 523, 523, 0.18, 0.12, 0.1); break;
      case 'spotted': this.o('sawtooth', 494, 488, 0.12, 0.17); this.o('sawtooth', 740, 730, 0.3, 0.17, 0.07); break;
      case 'blood': this.o('sine', 210, 48, 0.25, 0.6); this.n(0.16, 'bandpass', 700, 220, 0.6); break;
      case 'death': this.o('sine', 98, 28, 1.3, 0.8); break;
      case 'fly': this.n(0.5, 'bandpass', 300, 1400, 0.4, 0.8); this.o('sine', 160, 420, 0.35, 0.16); break;
      case 'flyend': this.o('sine', 420, 150, 0.3, 0.16); break;
      case 'shadow': this.n(0.35, 'lowpass', 1800, 90, 0.5); this.o('sine', 240, 55, 0.4, 0.3); break;
      case 'voice': this.o('sawtooth', 150, 120, 0.16, 0.16); this.o('sawtooth', 180, 135, 0.2, 0.16, 0.2); break;
      case 'tele': this.o('sine', 900, 300, 0.22, 0.2); this.o('sine', 1350, 450, 0.22, 0.1); break;
      case 'volt': this.n(0.35, 'highpass', 2400, 5000, 0.6); this.o('sawtooth', 110, 55, 0.4, 0.4); this.o('square', 2200, 200, 0.12, 0.12); break;
      case 'zapped': this.n(0.15, 'highpass', 3000, 6000, 0.3); break;
      case 'smash': this.o('sine', 90, 28, 0.5, 1); this.n(0.5, 'lowpass', 2600, 120, 1); this.n(0.7, 'bandpass', 900, 300, 0.4, 1, 0.08); break;
      case 'solid': [196, 415, 740].forEach((q, i) => this.o('triangle', q, q * 0.97, 0.6 - i * 0.15, 0.3)); this.n(0.06, 'lowpass', 1200, 300, 0.7); break;
      case 'blocked': [523, 1187, 1975].forEach((q, i) => this.o('triangle', q, q * 0.98, 0.9 - i * 0.2, 0.22)); this.n(0.04, 'highpass', 2500, 4000, 0.6); break;
      case 'laser': this.o('sawtooth', 1500, 180, 0.45, 0.35); this.o('sine', 2400, 300, 0.4, 0.2); this.n(0.4, 'bandpass', 3000, 700, 0.5); break;
      case 'speed': this.n(0.6, 'bandpass', 300, 5000, 0.6); this.o('sine', 120, 900, 0.5, 0.25); break;
      case 'ice': this.n(0.7, 'highpass', 1500, 6500, 0.55); [1800, 2400, 3200].forEach((q, i) => this.o('sine', q, q * 1.1, 0.3, 0.05, 0.15 + i * 0.09)); break;
      case 'shatter': this.n(0.35, 'highpass', 3000, 7000, 0.8); [1400, 2100, 3100, 2600].forEach((q, i) => this.o('triangle', q, q * 0.7, 0.2, 0.14, i * 0.04)); break;
      case 'hide': this.o('sine', 900, 200, 0.4, 0.14); this.n(0.4, 'bandpass', 2500, 400, 0.25); break;
      case 'unhide': this.o('sine', 200, 700, 0.25, 0.12); break;
      case 'blast': this.o('sine', 160, 26, 0.7, 1); this.n(0.5, 'lowpass', 3500, 90, 1); this.o('sawtooth', 300, 40, 0.3, 0.4); break;
      case 'kapow': [0, 0.08].forEach((t, i) => { for (const f of [392, 494, 587]) this.o('sawtooth', f * (i ? 1.335 : 1), f * (i ? 1.335 : 1), i ? 0.2 : 0.07, 0.045, t); }); break;
      case 'whump': this.o('sine', 110, 30, 0.32, 0.55); this.n(0.18, 'lowpass', 420, 80, 0.4); break;
      case 'blast2': this.o('sine', 200, 50, 0.3, 0.6); this.n(0.25, 'bandpass', 600, 1800, 0.5); break;
      case 'field': this.o('sine', 220, 440, 0.5, 0.2); this.o('sine', 330, 660, 0.6, 0.12); break;
      case 'slam': this.o('sine', 100, 24, 0.7, 1); this.n(0.4, 'lowpass', 1400, 80, 0.9); break;
      case 'road': this.o('triangle', 90, 26, 0.5, 0.85); this.n(0.3, 'lowpass', 1100, 120, 0.8); this.o('sawtooth', 392, 330, 0.7, 0.13, 0.08); this.o('sawtooth', 494, 415, 0.7, 0.11, 0.08); break;
      case 'drown': this.n(0.5, 'lowpass', 700, 160, 0.5); for (let i = 0; i < 6; i++) this.o('sine', 260 + r * 90 + i * 40, 420 + i * 60, 0.07, 0.12, 0.25 + i * 0.11); break;
      case 'burn': this.n(0.5, 'highpass', 2500, 900, 0.4); break;
      case 'pick': this.o('triangle', 440, 587, 0.08, 0.12); break;
      case 'draw': this.n(0.03, 'highpass', 1800, 2600, 0.3); this.n(0.03, 'highpass', 3000, 1900, 0.38, 1, 0.07); break;
      case 'holster': this.n(0.05, 'bandpass', 900, 500, 0.22, 2); break;
      case 'empty': this.n(0.015, 'highpass', 3200, 2600, 0.4); break;
      case 'bluff': this.o('sawtooth', 330, 494, 0.16, 0.14); break;
      case 'yield': this.n(0.05, 'bandpass', 700, 400, 0.4, 3, 0.12); this.o('square', 210, 180, 0.05, 0.12, 0.12); this.n(0.04, 'bandpass', 800, 500, 0.25, 3, 0.26); break;
      case 'tied': this.n(0.12, 'bandpass', 1500, 900, 0.35, 2); break;
      case 'untie': for (let i = 0; i < 4; i++) this.n(0.07, 'bandpass', 1100 + i * 120, 700, 0.13, 2, i * 0.15); break;
      case 'scream': this.o('sawtooth', 620, 980, 0.12, 0.09); this.o('sawtooth', 980, 540, 0.4, 0.1, 0.1); this.n(0.35, 'bandpass', 1800, 1100, 0.2, 4, 0.06); break;
      case 'wriggle': this.n(0.09, 'bandpass', 900, 500, 0.16); break;
      case 'snapped': this.n(0.12, 'highpass', 1500, 600, 0.5); this.o('square', 180, 60, 0.1, 0.25); break;
      case 'loose': case 'checking': this.o('square', 660, 660, 0.12, 0.1); this.o('square', 520, 520, 0.16, 0.1, 0.14); break;
      case 'freed': this.o('triangle', 392, 392, 0.2, 0.13); this.o('triangle', 587, 587, 0.35, 0.13, 0.09); break;
      case 'safe': [523, 659, 784].forEach((f, i) => this.o('triangle', f, f, 0.3, 0.1, i * 0.08)); break;
      case 'threat': this.o('sawtooth', 220, 208, 0.5, 0.2); this.o('sawtooth', 311, 294, 0.6, 0.16, 0.05); break;
      case 'tick': this.o('square', 1050, 1000, 0.03, 0.07); break;
      case 'radio': this.n(0.25, 'bandpass', 1900, 1700, 0.35, 4); this.o('square', 880, 880, 0.07, 0.1, 0.24); break;
      case 'execute': this.play('shot'); this.o('sine', 70, 26, 1.1, 0.7, 0.05); break;
      case 'heave': this.o('sine', 150, 44, 0.22, 0.75); this.n(0.09, 'lowpass', 1100, 200, 0.6); this.n(0.24, 'bandpass', 380, 1100, 0.34, 1, 0.07); break;
      case 'gswing': this.n(0.16, 'bandpass', 500, 1200, 0.32); break;
      case 'leave': this.o('triangle', 294, 196, 0.5, 0.14); break;
      case 'clear': [196, 247, 294, 392].forEach((f, i) => this.o('triangle', f, f, 0.8, 0.17, 0.25 + i * 0.1)); break;
      case 'shielded': this.n(0.3, 'highpass', 2000, 5200, 0.6); this.o('sawtooth', 160, 70, 0.35, 0.4); this.o('triangle', 880, 860, 0.7, 0.25); break;
      case 'cut': this.n(0.2, 'highpass', 2600, 5000, 0.6); this.o('sawtooth', 220, 40, 0.7, 0.35); break;
      case 'dark': this.n(0.25, 'highpass', 2600, 5000, 0.6); this.o('sawtooth', 240, 28, 1.6, 0.5); this.o('sine', 70, 30, 1.4, 0.7); break;
      case 'eye': this.o('square', 1560, 1560, 0.05, 0.08); this.o('square', 1560, 1560, 0.05, 0.08, 0.12); break;
      case 'caught': this.o('square', 980, 980, 0.12, 0.14); this.o('square', 740, 740, 0.22, 0.14, 0.13); break;
      case 'clonk': [310, 744, 1290].forEach((q, i) => this.o('triangle', q, q * 0.96, 0.35 - i * 0.08, 0.3)); this.n(0.05, 'lowpass', 1600, 300, 0.7); break;
      case 'hook': this.n(0.05, 'highpass', 1800, 900, 0.5); this.n(0.35, 'bandpass', 900, 3800, 0.35, 3, 0.03); this.o('triangle', 1400, 900, 0.08, 0.2, 0.28); break;
      case 'smoke': this.o('sine', 160, 60, 0.15, 0.5); this.n(0.9, 'bandpass', 2600, 700, 0.4, 0.7, 0.04); break;
      case 'blade': this.n(0.14, 'highpass', 2600, 6500, 0.35); this.o('triangle', 2600, 3400, 0.09, 0.07); break;
      case 'plant': this.n(0.04, 'bandpass', 700, 500, 0.4, 3); this.o('square', 1320, 1320, 0.05, 0.08, 0.1); this.o('square', 1760, 1760, 0.05, 0.08, 0.18); break;
      case 'boom': this.o('sine', 120, 20, 1.3, 1); this.n(0.9, 'lowpass', 4000, 60, 1); this.n(1.6, 'lowpass', 500, 50, 0.6, 1, 0.1); this.o('sawtooth', 200, 30, 0.4, 0.5); break;
      case 'flash': this.n(0.25, 'highpass', 1500, 5000, 1); this.o('sine', 3100, 3000, 1.6, 0.09); this.o('sine', 140, 40, 0.3, 0.7); break;
      case 'phase': this.o('sine', 300, 1300, 0.45, 0.16); this.o('sine', 304, 1210, 0.5, 0.16); this.n(0.4, 'bandpass', 600, 2800, 0.18, 5); break;
      case 'rewind': case 'rewound': if (v) break; for (let i = 0; i < 15; i++) { const q = i / 14, f = 700 + Math.sin(q * 3.1) * 1500 + Math.random() * 500; this.o('sawtooth', f, f * 1.3, 0.045, 0.07, i * 0.042); this.n(0.04, 'bandpass', f * 1.6, f, 0.24, 3, i * 0.042); } this.o('sine', 180, 1500, 0.55, 0.12); this.n(0.05, 'lowpass', 1100, 200, 0.7, 1, 0.68); this.o('sine', 130, 60, 0.07, 0.4, 0.68); break; // and the button pops up
      case 'swapped': this.o('sine', 1400, 300, 0.12, 0.22); this.o('sine', 300, 1400, 0.12, 0.2, 0.09); this.n(0.15, 'highpass', 3000, 5000, 0.2); break;
      case 'claw': this.n(0.09, 'highpass', 2600, 6500, 0.5); this.n(0.09, 'highpass', 2200, 6000, 0.45, 0.05); this.n(0.12, 'highpass', 1800, 5500, 0.45, 0.1); break;
      case 'web': this.n(0.16, 'bandpass', 900, 4200, 0.4); this.o('sine', 900, 260, 0.14, 0.14); break;
      case 'crawl': this.n(0.05, 'bandpass', 2400, 2200, 0.4); this.n(0.05, 'bandpass', 2000, 1800, 0.4, 0.09); this.n(0.05, 'bandpass', 2600, 2400, 0.4, 0.18); break;
      case 'roar': this.o('sawtooth', 130, 62, 0.95, 0.5); this.o('sawtooth', 87, 44, 1.05, 0.45); this.n(0.9, 'lowpass', 1500, 260, 0.8); break;
      case 'lunge': this.n(0.22, 'bandpass', 500, 2600, 0.4); this.o('sawtooth', 160, 90, 0.2, 0.18); break;
      case 'back': this.o('triangle', 523, 784, 0.1, 0.2); this.o('triangle', 784, 1046, 0.16, 0.2, 0.09); break;
      case 'counter': case 'earn': this.o('sine', 660, 990, 0.12, 0.16); break;
      case 'parry': this.n(0.07, 'highpass', 3500, 6000, 0.5); this.o('triangle', 1250, 1180, 0.25, 0.3); this.o('sine', 110, 50, 0.16, 0.5); break;
      case 'toss': case 'roll': case 'whiff': this.n(0.18, 'bandpass', 700, 1700, 0.35); break;
      case 'guise': this.n(0.12, 'highpass', 1500, 3200, 0.3); this.n(0.14, 'highpass', 1900, 3800, 0.3, 0.14); break;
      case 'flutter': for (let i = 0; i < 9; i++) this.n(0.05, 'bandpass', 900 + Math.random() * 500, 420, 0.13 * (1 - i / 11), 1.1, i * 0.052 + Math.random() * 0.012); this.o('sine', 520 + r * 60, 410, 0.12, 0.03, 0.05); break;
      case 'tread': this.o('sine', 58, 24, 0.42, 0.45 * v); this.n(0.28, 'lowpass', 210, 60, 0.35 * v, 1); this.o('triangle', 150, 48, 0.2, 0.15 * v); this.n(0.3, 'bandpass', 1100, 700, 0.05 * v, 6, 0.28); break; // a great foot, and then the knee
      case 'halt': this.o('sawtooth', 190, 26, 2, 0.17); this.o('sawtooth', 96, 20, 2.2, 0.18); this.n(2, 'bandpass', 900, 120, 0.4, 2); this.n(0.9, 'highpass', 2600, 1800, 0.1, 1, 1.1); break;
      case 'settle': this.o('sine', 62, 20, 0.7, 0.75); this.n(0.5, 'lowpass', 260, 50, 0.6, 1); this.o('triangle', 130, 40, 0.3, 0.2); this.n(1.7, 'highpass', 3200, 1500, 0.12, 1, 0.12); this.n(0.12, 'bandpass', 1300, 900, 0.1, 5, 0.5); this.n(0.1, 'bandpass', 1000, 700, 0.07, 5, 0.86); break; // both feet, and then the steam
      case 'panel': this.n(0.05, 'bandpass', 1500, 500, 1, 2); this.o('square', 140, 60, 0.09, 0.34); this.o('sawtooth', 330, 38, 0.95, 0.16, 0.06); this.n(0.3, 'bandpass', 700, 240, 0.3, 2, 0.1); break; // a big switch, and whatever it was running
      case 'vent': this.n(0.12, 'bandpass', 700, 1500, 0.3, 4); this.n(3.1, 'highpass', 3600, 1700, 0.19, 1, 0.15); this.n(3.1, 'bandpass', 5200, 1900, 0.13, 6, 0.15); break; // round it goes, and then you hear it
      case 'burstbag': this.n(0.1, 'lowpass', 2400, 300, 0.9); this.o('sine', 120, 34, 0.4, 0.6); this.n(1.5, 'highpass', 2400, 700, 0.36, 1, 0.06); for (let i = 0; i < 8; i++) this.n(0.05, 'bandpass', 500 + ((i * 370) % 400), 260, 0.24 * (1 - i / 9), 2, 0.12 + i * 0.09); break;
      case 'lurch': this.o('sawtooth', 74, 41, 1.1, 0.13); this.o('sawtooth', 121, 63, 0.9, 0.09, 0.12); this.n(0.9, 'bandpass', 420, 170, 0.32, 9); this.n(0.12, 'bandpass', 1300, 900, 0.12, 5, 0.42); break; // all of it complains at once
      case 'cutout': this.n(0.06, 'highpass', 2000, 900, 0.5); for (let i = 0; i < 4; i++) this.n(0.09, 'lowpass', 520 - i * 90, 90, 0.5, 1, [0, 0.16, 0.4, 0.78][i]); break; // cough, cough
      case 'sinking': this.n(5.2, 'bandpass', 260, 900, 0.34, 1.2); this.o('sine', 210, 70, 5.2, 0.09); break;
      case 'touchdown': this.o('sine', 70, 19, 1, 0.9); this.n(0.7, 'lowpass', 700, 50, 0.9, 1); this.n(1.3, 'bandpass', 900, 260, 0.3, 3, 0.1); for (let i = 0; i < 6; i++) this.n(0.06, 'bandpass', 900 + ((i * 410) % 1500), 500, 0.2, 5, 0.18 + i * 0.13); break;
      case 'canopy': this.n(0.2, 'bandpass', 500, 1800, 0.35, 1); this.n(0.12, 'lowpass', 900, 140, 0.8, 1, 0.2); this.o('sine', 130, 60, 0.14, 0.3, 0.2); break;
      case 'gone': this.n(2.4, 'lowpass', 900, 200, 0.4, 1); break;
      case 'squeaky': for (let i = 0; i < 4; i++) this.o('triangle', 1150 + ((i * 530 + r * 90) % 420), 900 + ((i * 290) % 380), 0.05, 0.07, i * 0.075); break; // helium
      case 'toolate': for (const q of [0, 0.42, 0.84, 1.26]) { this.o('sawtooth', 466, 440, 0.32, 0.1, q); this.o('sawtooth', 349, 330, 0.32, 0.08, q); } break;
      case 'crunch': this.n(0.8, 'lowpass', 1400, 120, 0.7, 1); this.o('sine', 74, 24, 0.6, 0.6); for (let i = 0; i < 6; i++) this.n(0.07, 'bandpass', 500 + ((i * 370) % 900), 220, 0.26, 2, 0.08 + i * 0.075); break;
      case 'goesup': this.o('sine', 100, 22, 0.7, 0.4); this.n(0.6, 'lowpass', 2200, 60, 0.42, 1); break;
      case 'arrive': this.n(2.4, 'lowpass', 300, 40, 0.28, 1, 0.12); this.o('sine', 56, 20, 1.9, 0.26, 0.12); this.n(1.2, 'lowpass', 220, 40, 0.2, 1, 0.75); this.n(1.4, 'lowpass', 240, 40, 0.18, 1, 1.3); break; // a good way off
      case 'chop': this.n(0.07, 'lowpass', 260, 90, 0.5 * v * v, 1); this.o('sine', 62, 40, 0.07, 0.4 * v * v); break;
      case 'ropes': this.n(0.9, 'bandpass', 900, 400, 0.18, 2); break;
      case 'iced': this.n(0.4, 'highpass', 4000, 7000, 0.25); this.o('triangle', 1760, 2637, 0.25, 0.12); break;
      case 'horn': this.o('sawtooth', 311, 308, 0.9, 0.16); this.o('sawtooth', 370, 366, 0.9, 0.16); this.o('sawtooth', 466, 462, 0.9, 0.12); break;
      case 'brakes': this.n(0.5, 'bandpass', 2600, 2100, 0.1, 9); this.n(0.3, 'highpass', 3000, 1500, 0.06, 1, 0.45); break;
      case 'revs': this.o('sawtooth', 58, 112, 0.7, 0.13); this.o('square', 29, 56, 0.7, 0.07); break;
      case 'swoop': this.n(0.14, 'lowpass', 300, 1500, 0.34); this.n(0.34, 'lowpass', 1300, 220, 0.4, 1, 0.12); this.o('sine', 74, 46, 0.4, 0.3); break;
      case 'tunnelhit': case 'bridgehit': this.o('sine', 120, 30, 0.4, 0.9); this.n(0.5, 'bandpass', 600, 200, 0.7); break;
      case 'bump': this.o('sine', 95, 40, 0.16, 0.5); this.n(0.18, 'bandpass', 1500, 500, 0.35, 1.2); break;
      case 'thrown': [420, 930, 1610].forEach((q, i) => this.o('triangle', q, q * 0.97, 0.3 - i * 0.07, 0.22)); this.n(0.06, 'lowpass', 1400, 300, 0.6); break;
      case 'boarding': this.o('triangle', 784, 784, 0.25, 0.16); this.o('triangle', 622, 622, 0.45, 0.16, 0.24); break;
      case 'cable': this.o('triangle', 1900, 300, 0.3, 0.4); this.n(0.1, 'highpass', 3000, 6000, 0.6); break;
      case 'crash': this.o('sine', 80, 20, 1.1, 1); this.n(0.8, 'lowpass', 3200, 70, 1); this.n(1, 'bandpass', 700, 250, 0.5, 1, 0.1); break;
      case 'splash': this.n(0.5, 'lowpass', 1800, 300, 0.4 + Math.min(0.5, v * 0.05)); this.n(0.6, 'bandpass', 1200, 500, 0.3, 1, 0.1); break;
      case 'ripple': this.n(0.18, 'bandpass', 500, 900, 0.14); break;
      case 'drip': this.n(0.35, 'bandpass', 900, 1600, 0.3); break;
      case 'frozen': [1500, 2100, 2900].forEach((q, i) => this.o('sine', q, q * 0.9, 0.3, 0.1, i * 0.05)); break;
      case 'boing': this.o('sine', 110, 330, 0.25, 0.5); this.o('triangle', 160, 420, 0.3, 0.2, 0.03); break;
      case 'nerve': this.o('sine', 1500, 1450, 0.07, 0.3); this.o('sine', 190, 60, 0.25, 0.4, 0.05); break;
      case 'link': this.o('triangle', 220, 440, 0.4, 0.25); this.o('triangle', 330, 440, 0.4, 0.25, 0.08); break;
      case 'drain': this.o('sawtooth', 320, 70, 0.8, 0.22); this.n(0.7, 'bandpass', 1800, 300, 0.35); break;
      case 'regrow': this.o('sine', 330, 660, 0.35, 0.22); this.o('sine', 495, 990, 0.45, 0.18, 0.12); break;
      case 'bull': this.n(0.3, 'lowpass', 700, 300, 0.7); this.o('sawtooth', 90, 60, 0.4, 0.4); break;
      case 'snare': this.n(0.06, 'bandpass', 1400, 1100, 0.4); this.n(0.06, 'bandpass', 1700, 1300, 0.4, 0.1); break;
      case 'snagged': this.n(0.14, 'bandpass', 600, 3800, 0.6); this.o('triangle', 140, 520, 0.2, 0.35); break;
      case 'word': { const you = v < 100, n = Math.max(1, Math.min(6, Math.round((v % 100) / 5))), f = you ? 150 : 175 + (Math.floor(v / 100) * 47) % 120; for (let i = 0; i < n; i++) this.o('triangle', f * (1 + (Math.random() - 0.5) * 0.22), f * 0.9, 0.06, 0.085, i * 0.092); break; }
      case 'quick': this.n(0.18, 'lowpass', 5000, 300, 1); this.n(0.18, 'lowpass', 5000, 300, 1, 0.09); break;
      case 'dread': for (let i = 0; i < 5; i++) this.o('sine', 1500 + i * 160, 1300 + i * 160, 0.13, 0.12, i * 0.05); this.o('sine', 220, 60, 1.2, 0.4, 0.1); break;
      case 'box': this.n(0.12, 'bandpass', 500, 260, 0.6); this.n(0.1, 'bandpass', 900, 400, 0.45, 0.13); this.o('triangle', 130, 80, 0.12, 0.35, 0.13); break;
      case 'unbox': this.n(0.16, 'bandpass', 380, 1400, 0.6); this.o('triangle', 90, 160, 0.1, 0.3); break;
      case 'haul': for (let i = 0; i < 4; i++) this.o('sawtooth', 82 + r * 14 + (i % 2) * 9, 64, 0.17, 0.16, i * 0.19); break;
      case 'hung': this.o('sawtooth', 210, 150, 0.16, 0.07); this.o('sawtooth', 165, 225, 0.22, 0.06, 0.15); this.n(0.08, 'lowpass', 900, 200, 0.5); break;
      case 'yanked': this.n(0.2, 'bandpass', 500, 3400, 0.5, 1.6); this.o('triangle', 220, 880, 0.18, 0.22); break;
      case 'twinkle': this.o('sine', 2600, 2600, 0.5, 0.12); this.o('sine', 3900, 3900, 0.35, 0.07, 0.07); break;
      case 'upup': this.o('sine', 420, 2300, 0.55, 0.2); break;
      case 'bell': this.o('sine', 1318, 1310, 0.7, 0.3, 0.35); this.o('sine', 1046, 1040, 0.9, 0.3, 0.7); break;
      // the prison
      case 'klaxon': for (let i = 0; i < 3; i++) { this.o('sawtooth', 298, 390, 0.34, 0.26, i * 0.5); this.o('square', 149, 195, 0.34, 0.13, i * 0.5); this.n(0.34, 'bandpass', 900, 1300, 0.12, 3, i * 0.5); } break;
      case 'gates': this.n(0.25, 'bandpass', 900, 2600, 0.45, 1.4); for (let i = 0; i < 5; i++) this.n(0.03, 'highpass', 2600, 1800, 0.3, 1, i * 0.045); break;
      case 'gatedown': this.n(0.09, 'lowpass', 1900, 200, 0.5); this.o('sine', 88, 38, 0.3, 0.45); this.o('triangle', 620, 590, 0.5, 0.1); this.o('triangle', 931, 905, 0.35, 0.06, 0.01); break;
      case 'gatesup': for (let i = 0; i < 12; i++) this.n(0.035, 'bandpass', 1500 + (i % 2) * 400, 1100, 0.26, 2, i * 0.085); this.o('sawtooth', 58, 74, 1.05, 0.14); this.n(0.08, 'lowpass', 1100, 260, 0.4, 1, 1.06); break;
      case 'bent': this.o('sawtooth', 190, 88, 0.4, 0.24); this.o('sawtooth', 283, 121, 0.34, 0.14, 0.05); this.n(0.2, 'bandpass', 1900, 500, 0.6, 2); this.o('triangle', 540, 470, 0.7, 0.12, 0.1); break;
      case 'cellopen': case 'cellshut': { const e = k === 'cellshut'; if (!e) { this.n(0.03, 'highpass', 2400, 1700, 0.4); this.o('square', 420, 300, 0.05, 0.08); } this.n(0.3, 'bandpass', e ? 1500 : 800, e ? 700 : 1700, 0.3, 3, e ? 0 : 0.08); this.n(0.07, 'lowpass', 1700, 240, 0.55, 1, e ? 0.28 : 0.38); this.o('triangle', 480, 455, 0.32, 0.1, e ? 0.28 : 0.38); break; }
      case 'unlocked': this.n(0.06, 'lowpass', 1100, 260, 0.6); for (let i = 0; i < 7; i++) { const t = 0.1 + i * 0.09 + r * 0.03; this.n(0.03, 'highpass', 2500, 1700, 0.34, 1, t); this.n(0.08, 'lowpass', 1600, 260, 0.36, 1, t + 0.05); this.o('triangle', 430 + (i % 3) * 60, 410 + (i % 3) * 60, 0.24, 0.07, t + 0.05); } this.crowd(170, 300, 1.3, 1.1, 0.35); this.crowd(230, 350, 1, 0.8, 0.7); break;
      case 'burrow': this.n(0.2, 'bandpass', 900, 2400, 0.22, 1); this.n(0.32, 'lowpass', 700, 180, 0.45, 1, 0.12); break;
      case 'scrape': this.n(0.13, 'lowpass', 620 + r * 260, 230, 0.2); if (r < 0.4) this.n(0.05, 'highpass', 1700, 1200, 0.06, 1, 0.05); break;
      case 'surfaced': this.n(0.3, 'lowpass', 900, 200, 0.45); for (let i = 0; i < 4; i++) this.n(0.04, 'bandpass', 1300, 700, 0.14, 1, 0.12 + i * 0.07 + r * 0.03); break;
      case 'posted': this.n(0.06, 'lowpass', 1100, 300, 0.5); this.n(0.55, 'bandpass', 700, 320, 0.36, 1.6, 0.08); [0.2, 0.36, 0.5].forEach((t) => this.o('sine', 150 - t * 90, 70, 0.1, 0.34, t)); break;
      case 'chuted': this.n(0.06, 'lowpass', 1200, 320, 0.45); this.n(0.75, 'bandpass', 520, 1500, 0.34, 1.4, 0.05); break;
      case 'laundered': this.n(0.18, 'lowpass', 620, 130, 0.6); this.o('sine', 96, 48, 0.16, 0.34); [0.12, 0.2].forEach((t) => this.o('sawtooth', 300, 330, 0.05, 0.05, t)); break;
      case 'netcut': this.n(0.05, 'highpass', 2600, 1500, 0.5); this.o('triangle', 300, 120, 0.16, 0.3); this.o('triangle', 260, 100, 0.16, 0.26, 0.09); this.n(0.4, 'bandpass', 900, 300, 0.24, 1, 0.1); break;
      case 'netted': this.n(0.22, 'lowpass', 900, 220, 0.4); this.o('sawtooth', 190, 130, 0.16, 0.12, 0.05); break;
      case 'beamed': case 'lampon': this.n(0.05, 'lowpass', 1500, 300, 0.45); this.o('square', 96, 98, k === 'lampon' ? 0.16 : 0.4, 0.05, 0.03); break;
      case 'keen': this.o('triangle', 440, 660, 0.12, 0.12); break;
      case 'conned': this.o('triangle', 1319, 1319, 0.07, 0.13); this.o('triangle', 1760, 1760, 0.18, 0.13, 0.08); break;
      case 'grassed': [392, 311].forEach((q, i) => this.o('sawtooth', q, q, 0.16, 0.1, i * 0.13)); break;
      case 'escaped': [523, 659, 784].forEach((q, i) => this.o('triangle', q, q, 0.13, 0.1, i * 0.08)); break;
      // the lock-up
      case 'lobbed': this.n(0.09, 'lowpass', 900, 240, 0.7); this.o('sine', 210, 95, 0.11, 0.45); this.n(0.12, 'highpass', 2600, 4200, 0.1, 1, 0.02); break;
      case 'pock': this.o('sine', 620, 340, 0.05, 0.3); this.n(0.03, 'bandpass', 1500, 900, 0.3); break;
      case 'pat': this.o('sine', 240, 130, 0.07, 0.35); this.n(0.05, 'lowpass', 900, 300, 0.35); break;
      case 'flag': this.n(0.05, 'bandpass', 1300, 2600, 0.35, 1.4); this.o('triangle', 330, 660, 0.07, 0.16); this.n(0.14, 'highpass', 1800, 2600, 0.08, 1, 0.05); break;
      case 'reboot': [523, 392, 659, 1046].forEach((q, i) => this.o('square', q, q, 0.07, 0.05, i * 0.085)); this.n(0.05, 'highpass', 3000, 5000, 0.12); break;
      case 'scrap': for (let i = 0; i < 5; i++) { const q = 420 + r * 200 + ((i * 173) % 400); this.o('triangle', q, q * 0.9, 0.12, 0.13, i * 0.06); this.n(0.05, 'bandpass', 1900, 900, 0.3, 1.5, i * 0.06); } break;
      case 'hatch': this.o('triangle', 260, 240, 0.25, 0.22); this.n(0.08, 'bandpass', 1500, 600, 0.45, 1.5); for (let i = 0; i < 7; i++) this.n(0.025, 'bandpass', 1700, 1300, 0.16, 2, 0.16 + i * 0.085); break;
      case 'relamp': this.o('triangle', 2400, 2600, 0.05, 0.05); this.n(0.014, 'highpass', 2600, 2200, 0.3, 1, 0.09); this.o('square', 60, 58, 0.05, 0.04, 0.1); break;
      case 'patched': for (const t of [0, 0.13, 0.26]) { this.n(0.04, 'bandpass', 1700, 1100, 0.3, 1.4, t); this.o('triangle', 300, 220, 0.05, 0.16, t); } break;
      case 'rearm': this.n(0.03, 'highpass', 2400, 1700, 0.3); this.n(0.04, 'bandpass', 1500, 900, 0.35, 1.4, 0.1); break;
      case 'toughen': this.o('triangle', 196, 294, 0.16, 0.16); this.n(0.1, 'lowpass', 800, 300, 0.2); break;
      case 'sore': this.o('sine', 180, 120, 0.12, 0.25); break;
      // the zoo
      case 'growl': if (v) { this.n(0.7, 'bandpass', 700, 420, 0.5, 1.6); this.n(0.5, 'highpass', 2600, 1700, 0.12, 1, 0.05); this.o('sine', 58, 44, 0.7, 0.5); } else { this.o('sawtooth', 96, 66, 0.75, 0.3); this.o('sawtooth', 61, 47, 0.8, 0.3, 0.03); for (let i = 0; i < 9; i++) this.n(0.05, 'lowpass', 900 - i * 40, 260, 0.34, 1, i * 0.075); } break;
      case 'sprang': this.o('sawtooth', 150, 210, 0.16, 0.24); this.o('sawtooth', 205, 92, 0.34, 0.26, 0.12); this.n(0.3, 'bandpass', 500, 2100, 0.4); break;
      case 'chomped': this.n(0.06, 'highpass', 1700, 800, 0.8); this.n(0.12, 'lowpass', 1500, 160, 0.9, 1, 0.01); this.o('sine', 140, 40, 0.24, 0.85); [0.16, 0.3, 0.43].forEach((t) => { this.n(0.1, 'bandpass', 900, 380, 0.45, 1.4, t); this.o('sawtooth', 88, 62, 0.13, 0.2, t); }); break;
      case 'jaws': this.n(0.04, 'highpass', 1900, 900, 0.9); this.o('triangle', 420, 90, 0.09, 0.6); this.o('sine', 110, 36, 0.25, 0.8); this.n(0.7, 'lowpass', 1900, 300, 0.6, 1, 0.05); break;
      case 'pawed': this.n(0.12, 'lowpass', 520, 120, 0.5); this.o('sine', 86, 40, 0.14, 0.4); break;
      case 'winded': this.o('sine', 150, 46, 0.2, 0.8); this.n(0.4, 'bandpass', 640, 260, 0.5, 1.3, 0.04); this.o('sawtooth', 190, 80, 0.3, 0.16, 0.06); break;
      case 'sunk': for (let i = 0; i < 6; i++) this.o('sine', 210 + (i % 3) * 70, 420 + (i % 3) * 90, 0.08, 0.2, i * 0.12 + r * 0.04); this.n(0.5, 'lowpass', 700, 200, 0.3); break;
      case 'denned': for (const t of [0, 0.26, 0.5]) { this.n(0.11, 'bandpass', 1000, 420, 0.24, 1.6, t); this.n(0.03, 'highpass', 2300, 1500, 0.16, 1, t + 0.06); } break;
      case 'cowed': this.o('triangle', 520, 330, 0.24, 0.16); this.o('triangle', 480, 290, 0.3, 0.14, 0.28); break;
      case 'nosed': for (const t of [0, 0.15, 0.33]) this.n(0.1, 'bandpass', 700, 1500, 0.3, 2, t); break;
      case 'curled': this.n(0.6, 'bandpass', 380, 240, 0.26, 1.2); break;
      case 'flock': for (let i = 0; i < 9; i++) { const t = i * 0.085 + r * 0.05, f = 430 + ((i * 97) % 260); this.o('sawtooth', f, f * 1.3, 0.06, 0.13, t); this.o('sawtooth', f * 1.3, f * 0.8, 0.09, 0.12, t + 0.06); } for (let i = 0; i < 10; i++) this.n(0.06, 'lowpass', 1100, 380, 0.34, 1, 0.05 + i * 0.09); break;
      case 'snatched': this.n(0.09, 'bandpass', 900, 2600, 0.4); for (let i = 0; i < 5; i++) this.o('triangle', 760 + (i % 2) * 260, 1080 + (i % 2) * 200, 0.055, 0.2, 0.05 + i * 0.07); break;
      case 'fedthem': this.o('triangle', 640, 520, 0.09, 0.2); this.n(0.12, 'lowpass', 900, 200, 0.5, 1, 0.22); this.n(0.16, 'lowpass', 700, 160, 0.6, 1, 0.38); break;
      case 'gateopen': this.o('sawtooth', 340, 520, 0.16, 0.06); this.o('sawtooth', 500, 390, 0.22, 0.06, 0.15); this.n(0.06, 'bandpass', 1500, 700, 0.5, 1.4, 0.38); [0, 0.1, 0.2, 0.3].forEach((t, i) => this.o('sawtooth', 430 - i * 12 + (i % 2) * 40, 390 - i * 12 + (i % 2) * 36, 0.13, 0.15, 0.5 + t)); break;
      case 'cageopen': [520, 905, 1370].forEach((q, i) => this.o('triangle', q, q * 0.97, 0.32 - i * 0.07, 0.2 / (i + 1))); this.n(0.08, 'bandpass', 1900, 700, 0.5); for (let i = 0; i < 8; i++) this.o('triangle', 620 + ((i * 131) % 420), 980 + ((i * 89) % 380), 0.07, 0.17, 0.16 + i * 0.075); break;
      case 'huff': this.n(1.1, 'bandpass', 250, 1600, 1, 0.8); this.n(0.9, 'lowpass', 900, 200, 0.7, 1, 0.3); break;
      case 'herd': case 'mount': [0, 0.1, 0.2, 0.3, 0.4].forEach((t, i) => this.o('sawtooth', 415 - i * 14 + (i % 2) * 46, 372 - i * 14 + (i % 2) * 40, 0.13, 0.15, t)); break;
      case 'paw': for (let i = 0; i < 3; i++) this.n(0.09, 'bandpass', 900, 380, 0.34, 2, i * 0.17); break;
      case 'hoof': this.n(0.05, 'lowpass', 900, 200, 0.4); this.o('triangle', 220, 120, 0.05, 0.14); break;
      case 'butt': this.o('sine', 170, 45, 0.22, 0.9); this.n(0.09, 'lowpass', 1800, 260, 0.9); this.o('triangle', 520, 300, 0.07, 0.25); break;
      case 'bonk': this.o('triangle', 260, 120, 0.22, 0.5); this.n(0.07, 'lowpass', 900, 200, 0.7); [900, 1200, 1500].forEach((q, i) => this.o('sine', q, q * 1.05, 0.12, 0.05, 0.12 + i * 0.09)); break;
      case 'buck': this.o('sine', 150, 420, 0.25, 0.35); this.o('sawtooth', 470, 380, 0.16, 0.14, 0.05); break;
      case 'fling': this.n(0.22, 'bandpass', 700, 3200, 0.45); [620, 830, 1240, 980].forEach((q, i) => this.o('triangle', q, q * 0.95, 0.16, 0.16, 0.1 + i * 0.04)); break;
      case 'bead': this.o('sine', 900, 120, 0.5, 0.3); this.n(0.4, 'bandpass', 3000, 300, 0.3); [0.05, 0.13].forEach((t) => this.n(0.03, 'highpass', 2600, 1900, 0.4, 1, t)); break;
      case 'mark': this.o('square', 1320, 1320, 0.04, 0.1); this.n(0.03, 'highpass', 2400, 1800, 0.3); break;
      case 'unmark': this.o('square', 700, 620, 0.05, 0.08); break;
      case 'pinged': [1900, 2850].forEach((q, i) => this.o('triangle', q, q * 0.97, 0.25 - i * 0.08, 0.2)); break;
      case 'dying': this.o('sine', 70, 40, 0.5, 0.8); this.o('sawtooth', 294, 147, 0.7, 0.14, 0.05); break;
      case 'pulse': { const l = (v ?? 30) < 10 ? 0.55 : 0.32; this.o('sine', 62, 44, 0.12, l); this.o('sine', 56, 38, 0.14, l * 0.75, 0.16); break; }
      case 'mended': [440, 554, 659, 880].forEach((q, i) => this.o('triangle', q, q, 0.35, 0.12, i * 0.09)); break;
      case 'tagged': this.o('triangle', 880, 1175, 0.05, 0.12); break;
      case 'leaden': this.o('triangle', 420, 90, 0.12, 0.4); this.o('sine', 70, 40, 0.2, 0.5, 0.02); break;
      case 'gratis': this.o('triangle', 1175, 1175, 0.06, 0.1); this.o('triangle', 1568, 1568, 0.14, 0.1, 0.06); break;
      case 'soul': this.o('sine', 220, 880, 0.9, 0.2); this.o('sine', 330, 1320, 0.9, 0.1, 0.08); this.n(0.8, 'bandpass', 500, 2600, 0.18, 1.5); break;
      case 'soulback': this.o('sine', 880, 165, 0.35, 0.25); this.n(0.3, 'bandpass', 2600, 300, 0.3, 1.5); this.o('sine', 80, 40, 0.25, 0.6, 0.25); break;
      // tea, sharks and so on
      case 'tea': this.o('triangle', 2600, 2520, 0.1, 0.15); this.o('triangle', 3700, 3600, 0.07, 0.09, 0.05); this.n(0.45, 'bandpass', 800, 1700, 0.13, 3, 0.1); break;
      case 'sniff': this.n(0.11, 'bandpass', 1500, 2700, 0.15, 2); this.n(0.17, 'bandpass', 1500, 3100, 0.2, 2, 0.17); break;
      case 'sip': this.n(0.3, 'bandpass', 900, 3300, 0.17, 6); this.o('sine', 240, 420, 0.07, 0.14, 0.36); this.o('sine', 330, 210, 0.4, 0.07, 0.56); break;
      case 'mugged': this.o('triangle', 1500, 1320, 0.08, 0.16); this.n(0.06, 'lowpass', 900, 250, 0.35); break;
      case 'goo': this.n(0.45, 'lowpass', 800, 170, 0.7, 5); this.o('sawtooth', 58, 112, 0.55, 0.2); for (let i = 0; i < 5; i++) this.o('sine', 180 + i * 40, 420 + i * 60, 0.07, 0.12, 0.08 + i * 0.07); break;
      case 'lick': this.n(0.12, 'bandpass', 700, 2700, 0.35, 3); this.n(0.2, 'lowpass', 1600, 380, 0.5, 5, 0.1); break;
      case 'gobble': this.n(0.05, 'highpass', 1200, 600, 0.6); this.n(0.09, 'lowpass', 1400, 250, 0.7, 1, 0.01); this.o('sine', 160, 430, 0.13, 0.5, 0.08); this.o('sine', 420, 84, 0.22, 0.55, 0.23); break;
      case 'boots': for (const t of [0, 0.13]) { this.n(0.05, 'lowpass', 700, 180, 0.45, 1, t); this.o('sine', 140, 70, 0.07, 0.25, t); } break;
      case 'spatout': this.n(0.06, 'bandpass', 1200, 2800, 0.45, 2); this.o('sawtooth', 98, 52, 0.3, 0.22); this.n(0.32, 'lowpass', 1800, 280, 0.55, 2, 0.03); break;
      case 'full': this.o('sawtooth', 94, 66, 0.46, 0.26); this.o('square', 62, 45, 0.46, 0.1); this.n(0.42, 'lowpass', 430, 190, 0.35, 5); break;
      case 'haunt': this.o('sine', 330, 640, 0.75, 0.11); this.o('sine', 640, 280, 0.9, 0.11, 0.6); this.n(1.4, 'bandpass', 480, 1500, 0.2, 5); this.o('sine', 55, 48, 1.2, 0.3); break;
      case 'judder': for (let i = 0; i < 4; i++) this.n(0.03, 'bandpass', 420 + Math.random() * 500, 260, 0.34, 3, i * 0.05 + Math.random() * 0.02); this.o('sine', 130, 80, 0.08, 0.16); break;
      case 'hefted': this.n(0.34, 'bandpass', 260, 900, 0.4, 1.4); this.o('triangle', 90, 150, 0.26, 0.12); break;
      case 'hurled': this.n(0.14, 'lowpass', 1800, 150, 0.95); this.o('sine', 145, 38, 0.28, 0.85); this.n(0.26, 'bandpass', 900, 300, 0.45, 1, 0.03); break;
      case 'laid': this.n(0.05, 'bandpass', 1900, 1300, 0.3, 2, 0.12); this.o('square', 300, 230, 0.05, 0.06, 0.12); break;
      case 'shark': this.o('sine', 1250, 1250, 0.05, 0.12); this.n(0.06, 'lowpass', 1000, 200, 0.55, 1, 0.09); this.o('sawtooth', 62, 96, 0.3, 0.2, 0.05); break;
      case 'trapped': this.n(0.08, 'lowpass', 1300, 200, 0.9); this.o('sine', 160, 60, 0.14, 0.6); this.n(0.4, 'lowpass', 1800, 300, 0.4, 1, 0.12); break;
      case 'chomp': this.n(0.05, 'highpass', 1500, 700, 1); this.n(0.1, 'lowpass', 1700, 150, 1, 1, 0.01); this.o('sine', 122, 34, 0.32, 0.95); this.n(0.75, 'lowpass', 2100, 260, 0.75, 1, 0.04); this.n(0.55, 'bandpass', 1300, 480, 0.4, 1, 0.2); break;
      case 'trapshut': this.n(0.06, 'lowpass', 950, 170, 0.65); this.o('sine', 130, 58, 0.11, 0.4); this.n(0.03, 'bandpass', 1900, 1300, 0.2, 3, 0.09); break;
      case 'peek': this.o('sawtooth', 190, 340, 0.22, 0.045); this.n(0.08, 'lowpass', 850, 170, 0.5, 1, 0.17); break;
      case 'grabbed': this.n(0.14, 'bandpass', 700, 2300, 0.45, 1.4); this.n(0.07, 'lowpass', 950, 230, 0.55, 1, 0.1); break;
      case 'stuffed': this.n(0.13, 'lowpass', 1200, 100, 0.95); this.o('sine', 132, 46, 0.2, 0.7); for (let i = 0; i < 4; i++) this.n(0.03, 'bandpass', 500 + Math.random() * 600, 260, 0.26, 3, 0.12 + i * 0.07); break;
      case 'peekout': this.o('sawtooth', 340, 200, 0.17, 0.045); this.o('sine', 300, 640, 0.09, 0.15, 0.08); break;
      case 'crane': this.o('square', 1150, 1150, 0.2, 0.085); this.o('sawtooth', 46, 64, 0.34, 0.2); break;
      case 'swoosh': this.n(0.65, 'bandpass', 170, 950, 0.95, 0.8); this.o('sine', 62, 44, 0.55, 0.55); for (let i = 0; i < 4; i++) this.n(0.03, 'bandpass', 2300, 1700, 0.13, 5, i * 0.08); break;
      case 'swung': this.o('sine', 72, 21, 1, 1); this.n(0.75, 'lowpass', 1800, 65, 1); this.n(1.2, 'lowpass', 700, 60, 0.7, 1, 0.1); for (let i = 0; i < 8; i++) this.n(0.05, 'lowpass', 600 + Math.random() * 700, 150, 0.4, 1, 0.2 + i * 0.1 + Math.random() * 0.05); break;
      // webs, fins, gales and a light in the sky
      case 'livewire': for (let i = 0; i < 3; i++) this.n(0.05, 'highpass', 2600 + r * 900, 4200, 0.4, 1, i * 0.07); this.o('sawtooth', 100, 98, 0.26, 0.12); break;
      case 'panic': this.o('sawtooth', 420 + r * 240, 620 + r * 260, 0.13, 0.05); this.o('sawtooth', 620 + r * 240, 380, 0.2, 0.05, 0.13); break;
      case 'adrift': this.o('sine', 150, 460, 0.7, 0.24); this.o('triangle', 226, 690, 0.7, 0.1, 0.04); break;
      case 'landed': this.o('sine', 105, 46, 0.14, 0.34); this.n(0.08, 'lowpass', 700, 150, 0.3); break;
      case 'shoved': this.o('sine', 250, 95, 0.2, 0.42); this.n(0.22, 'bandpass', 500, 1500, 0.3, 1.2); break;
      case 'splat': this.n(0.12, 'lowpass', 1300, 120, 0.9); this.o('sine', 128, 40, 0.24, 0.8); break;
      case 'lugged': this.n(0.05, 'bandpass', 2100, 1500, 0.4, 2); this.o('square', 300, 190, 0.09, 0.08); this.n(0.3, 'bandpass', 500, 1200, 0.3, 1.2, 0.04); break;
      case 'spun': this.n(0.24, 'bandpass', 900, 3800, 0.4, 1.4); this.o('triangle', 260, 252, 0.42, 0.14, 0.2); this.o('triangle', 392, 384, 0.3, 0.08, 0.24); break;
      case 'stuck': this.o('triangle', 210, 150, 0.3, 0.22); this.n(0.16, 'bandpass', 900, 300, 0.45, 4); this.n(0.1, 'bandpass', 1500, 600, 0.25, 5, 0.09); break;
      case 'torn': this.n(0.28, 'highpass', 1700, 4200, 0.3); this.n(0.12, 'bandpass', 2600, 900, 0.3, 2, 0.16); break;
      case 'gale': this.n(0.62, 'bandpass', 260 + r * 120, 1250, 0.62, 0.8); this.n(0.55, 'lowpass', 620, 230, 0.4, 1, 0.1); break;
      case 'puffed': this.n(0.3, 'bandpass', 1100, 340, 0.3, 1.2); break;
      case 'gripped': this.n(0.05, 'lowpass', 1500, 380, 0.5); for (const t of [0.09, 0.2]) this.o('sawtooth', 150, 172, 0.08, 0.05, t); break;
      case 'dropped': this.n(0.1, 'lowpass', 800, 140, 0.55); this.o('sine', 110, 48, 0.15, 0.4); break;
      case 'mate': this.o('sine', 1500, 2500, 0.16, 0.2); this.o('sine', 2500, 1700, 0.2, 0.2, 0.17); this.n(0.34, 'highpass', 3200, 3600, 0.05); break;
      case 'hatched': this.n(0.12, 'bandpass', 700, 1300, 0.3, 4); this.n(0.08, 'lowpass', 900, 160, 0.6, 1, 0.1); this.o('triangle', 150, 70, 0.1, 0.25, 0.1); break;
      case 'ape': this.n(0.06, 'bandpass', 700, 420, 0.3, 3); for (let i = 0; i < 4; i++) this.o('triangle', 700 + (i % 2) * 240, 980 + (i % 2) * 220, 0.055, 0.18, 0.04 + i * 0.075); break;
      case 'aped': this.n(0.08, 'lowpass', 900, 260, 0.45); for (let i = 0; i < 7; i++) this.o('triangle', 820 + (i % 2) * 300, 1180 + (i % 2) * 240, 0.05, 0.2, 0.05 + i * 0.062); break;
      case 'swat': this.n(0.05, 'bandpass', 1500, 600, 0.5); for (let i = 0; i < 3; i++) this.o('triangle', 1100 + i * 160, 1500 + i * 160, 0.05, 0.16, 0.1 + i * 0.06); break;
      case 'hive': this.n(0.06, 'bandpass', 700, 420, 0.4, 3); this.o('sawtooth', 190, 238, 0.7, 0.1, 0.05); this.o('sawtooth', 203, 226, 0.7, 0.1, 0.05); break;
      case 'fin': this.n(0.34, 'lowpass', 1900, 320, 0.4); this.o('sawtooth', 58, 58, 0.22, 0.14); this.o('sawtooth', 62, 62, 0.22, 0.14, 0.34); break;
      case 'dived': this.n(0.32, 'lowpass', 1700, 230, 0.42); break;
      case 'skylight': this.n(0.28, 'highpass', 3000, 5400, 0.3); this.n(0.5, 'lowpass', 2000, 140, 0.75, 1, 0.2); this.o('sine', 96, 36, 0.4, 0.6, 0.2); break;
      case 'beamdown': this.o('sine', 1900, 1050, 0.75, 0.13); this.o('sine', 1880, 1062, 0.75, 0.13); this.o('sine', 180, 84, 0.75, 0.28); break;
      case 'healed': this.o('triangle', 587, 587, 0.09, 0.12); this.o('triangle', 880, 880, 0.2, 0.12, 0.08); break;
      // two powers at once
      case 'pair': this.o('triangle', 784, 784, 0.1, 0.11); this.o('triangle', 1175, 1175, 0.3, 0.11, 0.08); this.o('sine', 2350, 2350, 0.24, 0.035, 0.09); break;
      case 'yoyo': this.n(0.22, 'bandpass', 3200, 1000, 0.35, 2); this.o('triangle', 240, 520, 0.24, 0.14); break;
      case 'yoyoed': this.o('sine', 118, 50, 0.13, 0.32); this.n(0.07, 'lowpass', 800, 170, 0.3); break;
      case 'skated': this.n(0.09, 'highpass', 3600, 5200, 0.09); break;
      case 'thawed': this.n(0.05, 'highpass', 3800, 2600, 0.4); for (let i = 0; i < 4; i++) { const f = 1500 + Math.random() * 1500; this.o('sine', f, f * 0.96, 0.07, 0.06, 0.03 + i * 0.05); } this.n(0.4, 'highpass', 2600, 5200, 0.2, 1, 0.08); break;
      case 'steamed': this.n(1.1, 'highpass', 2200, 5600, 0.34); this.n(0.5, 'bandpass', 700, 1700, 0.24); break;
      case 'sonic': this.n(0.05, 'highpass', 900, 500, 1); this.n(0.9, 'lowpass', 2200, 60, 1); this.o('sine', 84, 22, 0.8, 1); break;
      case 'opened': this.n(0.1, 'bandpass', 900, 500, 0.6, 2); this.n(0.07, 'bandpass', 1500, 800, 0.4, 2, 0.11); break;
      case 'yawned': this.o('sawtooth', 150, 205, 0.45, 0.05); this.o('sawtooth', 205, 105, 0.6, 0.05, 0.45); this.n(0.9, 'bandpass', 500, 380, 0.12, 2, 0.1); break;
      case 'nodded': this.n(0.4, 'bandpass', 300, 480, 0.16, 5); this.n(0.12, 'lowpass', 600, 140, 0.35, 1, 0.3); break;
      case 'served': this.o('triangle', 1318, 1290, 0.32, 0.18); this.n(0.03, 'bandpass', 2300, 1700, 0.5, 2); this.n(0.14, 'bandpass', 1500, 3600, 0.25, 2, 0.02); break;
      case 'banked': case 'bankin': this.o('triangle', 1900 + v * 190, 2500 + v * 190, 0.07, 0.15); this.n(0.03, 'highpass', 3200, 2400, 0.22); break;
      case 'slapshot': this.n(0.03, 'bandpass', 2700, 1500, 0.9, 2); this.o('sine', 260, 90, 0.09, 0.5); this.n(0.35, 'highpass', 3400, 5200, 0.2, 1, 0.04); break;
      case 'sharked': this.n(0.5, 'bandpass', 400, 1600, 0.6, 1); this.n(0.1, 'lowpass', 1700, 160, 0.9, 1, 0.12); this.o('sine', 126, 40, 0.3, 0.8, 0.12); break;
      case 'redhot': this.n(0.5, 'highpass', 3000, 5400, 0.34); this.n(0.05, 'bandpass', 1900, 1300, 0.35, 2, 0.1); break;
      case 'snap': this.n(0.025, 'highpass', 3600, 2400, 0.55); this.n(0.03, 'bandpass', 1800, 1200, 0.45, 2, 0.05); this.o('sine', 2100, 5200, 0.5, 0.03, 0.1); break;
      case 'puddled': this.n(0.2, 'lowpass', 1700, 300, 0.4); for (let i = 0; i < 4; i++) this.n(0.04, 'highpass', 3000, 5000, 0.4, 1, i * 0.05); this.o('sawtooth', 100, 94, 0.3, 0.16); break;
      case 'buzz': this.o('sawtooth', 128, 176, 0.5, 0.12); this.o('sawtooth', 134, 168, 0.5, 0.12); break;
      case 'gulped': this.o('sine', 520, 60, 0.35, 0.5); this.n(0.35, 'bandpass', 1700, 240, 0.4, 1.4); break;
      // rifles, portals and so on
      case 'scope': this.n(0.03, 'highpass', 2400, 1700, 0.5); this.n(0.04, 'bandpass', 1500, 900, 0.5, 2, 0.12); this.o('square', 150, 110, 0.03, 0.14, 0.12); break;
      case 'bigshot': this.n(0.04, 'highpass', 1800, 700, 1); this.n(0.5, 'lowpass', 5200, 120, 1); this.o('square', 150, 26, 0.26, 0.7); this.o('sine', 74, 24, 0.5, 0.9); this.n(2.1, 'lowpass', 620, 60, 0.42, 1, 0.09); this.n(0.03, 'bandpass', 1900, 1500, 0.4, 3, 0.62); this.n(0.03, 'bandpass', 1300, 1000, 0.45, 3, 0.8); break;
      case 'stung': this.n(0.05, 'bandpass', 2600, 1200, 0.4, 2); this.o('sine', 420, 190, 0.06, 0.2); break;
      case 'strung': this.n(0.3, 'bandpass', 900, 3200, 0.4, 3); this.o('triangle', 330, 322, 0.5, 0.16, 0.24); break;
      case 'portal': this.o('sine', v ? 330 : 220, v ? 990 : 660, 0.4, 0.26); this.o('triangle', v ? 662 : 442, v ? 1980 : 1320, 0.45, 0.1, 0.03); this.n(0.5, 'bandpass', 300, 2600, 0.3, 2); if (v) [660, 990].forEach((f) => this.o('sine', f, f, 0.7, 0.08, 0.36)); break;
      case 'warped': if (v) break; this.o('sine', 900, 160, 0.16, 0.3); this.o('sine', 160, 900, 0.18, 0.26, 0.09); this.n(0.26, 'bandpass', 2600, 500, 0.4, 1.4); break;
      case 'warp': if (v) break; this.o('sine', 700, 190, 0.12, 0.18); this.o('sine', 190, 700, 0.14, 0.14, 0.07); break;
      case 'shut': this.o('sine', 700, 110, 0.3, 0.16); this.n(0.22, 'bandpass', 1800, 300, 0.2, 2); break;
      case 'hard': [523, 784, 1046].forEach((f, i) => this.o('sine', f * 0.6, f, 0.5 - i * 0.08, 0.13, i * 0.03)); this.n(0.3, 'highpass', 3000, 6500, 0.22); this.o('sawtooth', 98, 98, 0.35, 0.1, 0.05); break;
      case 'bounce': this.n(0.06, 'bandpass', 1500, 900, 0.4, 2, 0.16); [0, 0.07, 0.14].forEach((t) => this.o('triangle', 480 + t * 1500, 700 + t * 1500, 0.06, 0.12, 0.2 + t)); break;
      case 'folded': [0, 0.07, 0.14].forEach((t) => this.o('triangle', 700 - t * 1200, 480 - t * 1200, 0.06, 0.12, t)); this.n(0.06, 'bandpass', 1300, 700, 0.4, 2, 0.2); break;
      case 'behind': for (const t of [0, 0.2]) this.n(0.05, 'lowpass', 520, 170, 0.22, 1, t); break;
      case 'speared': this.n(0.12, 'lowpass', 2800, 320, 0.7); this.o('square', 170, 55, 0.1, 0.26); this.n(0.35, 'bandpass', 2300, 1300, 0.14, 3, 0.04); break;
      case 'stuckin': this.n(0.05, 'bandpass', 900, 500, 0.8, 3, 0.08); this.o('sine', 190, 150, 0.35, 0.3, 0.08); break;
      case 'winding': this.o('sawtooth', 90, 420, 0.42, 0.13); this.n(0.4, 'bandpass', 500, 2600, 0.3, 3); break;
      case 'slack': this.o('sine', 260, 120, 0.2, 0.14); this.n(0.1, 'lowpass', 700, 200, 0.2); break;
      case 'letgo': [0, 0.09, 0.19].forEach((d, i) => { this.o('sine', 900 + i * 260, 1200 + i * 260, 0.07, 0.07, d); this.n(0.05, 'highpass', 3600, 3000, 0.07, 1, d); }); break;
      case 'poked': this.n(0.05, 'highpass', 4200, 3000, 0.16); break;
      case 'caughtit': this.o('triangle', 480, 620, 0.09, 0.12); break;
      case 'shunt': this.o('sine', 62, 24, 1, 0.95); this.n(0.8, 'lowpass', 620, 60, 1); this.o('sawtooth', 74, 40, 0.6, 0.2); [0.06, 0.17, 0.26, 0.41].forEach((d, i) => this.n(0.07, 'bandpass', 700 + i * 260, 400, 0.4, 2, d)); for (let i = 0; i < 6; i++) this.o('triangle', 2300 + Math.random() * 1800, 2200, 0.12, 0.05, 0.1 + i * 0.07); break;
      case 'plank': this.n(0.05, 'bandpass', 620, 400, 0.5, 3); this.o('triangle', 210, 170, 0.1, 0.2); break;
      case 'plankdown': [0, 0.13].forEach((d, i) => { this.n(0.06, 'bandpass', 520 - i * 90, 300, 0.8 - i * 0.4, 3, d); this.o('triangle', 175 - i * 20, 130, 0.12, 0.3 - i * 0.14, d); }); break;
      case 'plankswing': this.n(0.24, 'bandpass', 420, 1300, 0.34, 1.6); break;
      case 'planked': this.o('triangle', 330, 250, 0.16, 0.6); this.n(0.05, 'bandpass', 1300, 500, 0.9, 2); this.o('sine', 120, 50, 0.16, 0.4); break;
      case 'planksnap': this.n(0.05, 'highpass', 2600, 1200, 0.9); [0.03, 0.06, 0.1].forEach((d) => this.n(0.04, 'bandpass', 1500 + Math.random() * 900, 700, 0.6, 3, d)); this.o('square', 240, 70, 0.1, 0.24); break;
      case 'locked': for (let i = 0; i < 5; i++) { const f = 2700 + Math.random() * 1900; this.o('triangle', f, f, 0.05, 0.06, i * 0.03); } this.n(0.03, 'bandpass', 1700, 1200, 0.6, 3, 0.18); this.o('square', 210, 120, 0.05, 0.22, 0.18); break;
      case 'handle': for (const t of [0, 0.1, 0.24]) this.n(0.03, 'bandpass', 1500, 900, 0.3, 3, t); break;
      case 'van': this.o('sawtooth', 62, 48, 1.7, 0.16); this.n(1.9, 'lowpass', 520, 190, 0.34); this.n(0.42, 'bandpass', 2300, 1500, 0.16, 5, 1.55); this.n(0.09, 'lowpass', 700, 180, 0.4, 1, 2.05); this.n(0.35, 'bandpass', 900, 500, 0.2, 2, 2.2); break; // round the corner, on to the kerb, and out of the back
      case 'raid': this.o('sine', 70, 38, 0.9, 0.55); this.o('sine', 105, 55, 0.7, 0.25, 0.02); break;
      case 'ladderup': [0, 0.13, 0.25, 0.36, 0.46, 0.55].forEach((t, i) => { this.n(0.035, 'bandpass', 2300 + i * 130, 1700, 0.3, 5, t); this.o('triangle', 760 + i * 34, 700, 0.05, 0.07, t); }); break;
      case 'propped': this.n(0.06, 'bandpass', 1500, 900, 0.5, 2); this.o('triangle', 470, 430, 0.24, 0.17); this.o('triangle', 1190, 1120, 0.15, 0.06); this.o('sine', 125, 62, 0.13, 0.4); this.n(0.04, 'bandpass', 1700, 1100, 0.25, 3, 0.09); break;
      case 'toppled': this.n(0.5, 'bandpass', 500, 1700, 0.2, 1, 0.1); this.n(0.12, 'bandpass', 900, 500, 0.35, 4); break;
      case 'clatter': [0, 0.11, 0.19, 0.25, 0.29].forEach((t, i) => { const q = 1 - i * 0.18; this.n(0.07, 'bandpass', 1700 - i * 90, 800, 0.55 * q, 2, t); this.o('triangle', 520 + i * 60, 470 + i * 60, 0.2, 0.17 * q, t); }); this.o('sine', 105, 45, 0.18, 0.5); break;
      case 'ladderdown': this.n(0.05, 'bandpass', 1500, 900, 0.3, 2); this.o('triangle', 560, 510, 0.16, 0.1); break; case 'pickup': this.o('triangle', 610, 700, 0.07, 0.07); break;
      case 'bolted': this.n(0.05, 'bandpass', 1500, 2100, 0.3, 4); this.n(0.03, 'highpass', 2100, 1400, 0.5, 1, 0.12); this.o('square', 190, 120, 0.05, 0.14, 0.12); break;
      case 'ringing': for (let k = 0; k < 2; k++) [880, 1109, 1319, 1109].forEach((q, i) => this.o('square', q, q, 0.07, 0.035, k * 0.42 + i * 0.085)); break;
      case 'retch': this.o('sawtooth', 150, 82, 0.34, 0.1); this.n(0.32, 'bandpass', 520, 260, 0.26, 3); this.n(0.4, 'lowpass', 1300, 500, 0.2, 1, 0.3); break;
      case 'reeled': for (let k = 0; k < 9; k++) this.n(0.012, 'highpass', 3200, 2800, 0.12, 1, k * 0.05); this.n(0.3, 'lowpass', 1500, 400, 0.2, 1, 0.1); break;
      case 'brewed': this.n(0.02, 'highpass', 2600, 1800, 0.25); this.n(0.7, 'bandpass', 900, 1700, 0.09, 2, 0.05); break;
      case 'casedown': this.n(0.05, 'lowpass', 700, 220, 0.4); this.o('sine', 150, 80, 0.08, 0.25); this.n(0.02, 'highpass', 3200, 2600, 0.12, 1, 0.03); break;
      case 'caseup': this.n(0.03, 'bandpass', 2400, 1700, 0.25, 4); this.n(0.12, 'bandpass', 700, 1200, 0.15, 1.5, 0.03); break;
      case 'casedrop': this.n(0.06, 'lowpass', 1200, 260, 0.7); this.o('sine', 170, 62, 0.15, 0.55); this.n(0.03, 'bandpass', 2900, 2100, 0.4, 4, 0.02); this.n(0.05, 'lowpass', 900, 220, 0.32, 1, 0.2); this.n(0.02, 'bandpass', 2600, 2000, 0.2, 4, 0.2); break;
      case 'scarper': this.o('triangle', 392, 392, 0.1, 0.22); this.o('triangle', 392, 392, 0.1, 0.22, 0.13); this.o('triangle', 587, 587, 0.26, 0.24, 0.26); break;
      case 'cardoor': for (const t of [0, 0.24, 0.48]) { this.n(0.04, 'bandpass', 1300, 800, 0.4, 3, t); this.o('square', 170, 110, 0.05, 0.14, t); } this.o('sawtooth', 58, 74, 1.6, 0.13, 0.3); break;
      case 'jammed': this.n(0.05, 'lowpass', 500, 200, 0.5); for (const [i, t] of [0.08, 0.27, 0.52, 0.86].entries()) { this.o('sawtooth', 62 - i * 9, 40 - i * 5, 0.13, 0.26 - i * 0.045, t); this.n(0.09, 'lowpass', 420, 160, 0.4 - i * 0.07, 1, t); } break; // coughs, and gives up
      case 'crank': for (let i = 0; i < 6; i++) { this.o('sawtooth', 88 - i * 3, 70 - i * 3, 0.07, 0.16, i * 0.105); this.n(0.05, 'bandpass', 900, 500, 0.13, 3, i * 0.105); } break;
      case 'stalled': this.n(0.09, 'lowpass', 900, 160, 0.9); this.o('sine', 120, 45, 0.2, 0.6); this.n(0.9, 'bandpass', 1500, 500, 0.12, 1, 0.12); break;
      case 'wrecked': this.n(0.5, 'bandpass', 2600, 700, 0.3, 1.5); this.o('triangle', 240, 90, 0.4, 0.2); break;
      case 'getaway': this.n(0.09, 'lowpass', 800, 160, 0.6); this.n(1.1, 'bandpass', 1900, 1250, 0.3, 6, 0.1); this.o('sawtooth', 70, 210, 1.1, 0.24, 0.1); this.o('sawtooth', 120, 190, 1.5, 0.13, 1.15); this.n(1.7, 'lowpass', 900, 200, 0.28, 1, 0.9); break;
      case 'rescued': this.o('triangle', 523, 523, 0.14, 0.2); this.o('triangle', 659, 659, 0.14, 0.2, 0.14); this.o('triangle', 784, 784, 0.4, 0.22, 0.28); break;
      case 'found': this.o('triangle', 440, 440, 0.12, 0.22); this.o('triangle', 622, 622, 0.3, 0.24, 0.11); break;
      case 'winged': this.n(0.09, 'lowpass', 900, 200, 0.6); this.o('sine', 330, 190, 0.35, 0.22); break; case 'gotthem': this.o('sine', 196, 180, 0.9, 0.3); this.o('sine', 147, 130, 1.4, 0.3, 0.25); break;
      case 'banged': this.o('sine', 118, 52, 0.16, 0.6); this.n(0.09, 'lowpass', 900, 160, 0.6); this.n(0.05, 'bandpass', 1900, 1500, 0.2, 4, 0.05); break;
      case 'inch': this.n(0.02, 'bandpass', 900, 500, 0.4, 2); this.o('sine', 62, 24, 0.55, 1, 0.03); break;
      case 'inched': this.n(0.4, 'lowpass', 1700, 120, 0.8, 1, 0.05); this.o('sine', 95, 32, 0.32, 0.8, 0.05); for (let i = 0; i < 4; i++) this.n(0.04, 'lowpass', 900, 200, 0.3, 1, 0.16 + i * 0.07); break;
      case 'flurry': this.n(0.4, 'bandpass', 600, 4200, 0.7, 1.4); this.o('sine', 160, 720, 0.3, 0.16); break;
      case 'cutdown': this.n(0.09, 'bandpass', 5200, 1500, 0.55, 2); this.o('triangle', 2400 + (v ?? 0) * 260, 1900, 0.1, 0.1); break;
      case 'pulled': this.n(0.3, 'bandpass', 1500, 320, 0.45, 2); break;
      case 'flurried': this.o('sine', 130, 34, 0.4, 0.8); this.n(0.14, 'lowpass', 1300, 140, 0.6); break;
      case 'boo': this.o('sine', 740, 1480, 0.12, 0.16); this.o('sine', 1480, 520, 0.4, 0.14, 0.12); this.n(0.35, 'highpass', 1800, 900, 0.16); break;
      case 'slammed': this.n(0.14, 'lowpass', 900, 90, 1); this.o('sine', 120, 45, 0.22, 0.9); break;
      case 'hole': this.o('sine', 40, 190, 1.5, 0.8); this.n(1.5, 'bandpass', 120, 1400, 0.7, 1.5); break;
      case 'holed': this.o('sine', 150, 28, 0.6, 0.9); this.n(0.4, 'lowpass', 1200, 100, 0.8); break;
      case 'wet': this.n(0.05, 'bandpass', 1900, 1500, 0.4, 3); this.n(0.07, 'bandpass', 1300, 1000, 0.4, 3, 0.09); break;
      case 'skid': this.o('sine', 620, 1500, 0.16, 0.13); this.o('sine', 1500, 420, 0.4, 0.13, 0.16); this.n(0.35, 'highpass', 2600, 1400, 0.14, 1, 0.1); break;
      case 'sink': this.o('sine', 190, 34, 0.7, 0.9); this.o('triangle', 95, 30, 0.8, 0.4, 0.05); break;
      case 'row': for (let i = 0; i < 7; i++) { const lo = i % 2; this.o('sawtooth', lo ? 170 : 260, lo ? 120 : 330, 0.13, 0.14, i * 0.11); } break;
      case 'snipped': this.n(0.05, 'bandpass', 3200, 1400, 0.5, 1.5); this.n(0.14, 'bandpass', 900, 300, 0.4, 1, 0.05); break;
      case 'slap': this.n(0.06, 'bandpass', 2300, 700, 0.55, 1.4); this.o('sine', 210, 90, 0.07, 0.25); break;
      case 'melt': this.o('sine', 60, 900, 0.18, 0.4); this.o('sine', 110, 22, 1.2, 1, 0.12); this.n(1, 'lowpass', 5000, 80, 1, 1, 0.12); break;
      case 'blink': if (v) break; this.o('sine', 1700, 200, 0.12, 0.3); this.o('sine', 200, 1700, 0.12, 0.25, 0.08); break;
      case 'recall': this.o('sine', v ? 1400 : 700, v ? 500 : 1050, 0.25, 0.24); this.o('sine', 1050, 1050, 0.2, 0.12, 0.16); break;
      case 'rocket': this.n(0.5, 'bandpass', 700, 2600, 0.9); break;
      case 'lucky': [523, 659, 784, 1047].forEach((q, i) => this.o('square', q, q, 0.07, 0.1, i * 0.06)); break;
      case 'bang': this.n(0.05, 'highpass', 3000, 3000, 0.3); break;
      case 'glide': this.n(0.9, 'bandpass', 500, 1300, 0.5); this.n(0.12, 'lowpass', 900, 200, 0.6); break;
      case 'magnet': this.o('sawtooth', 60, 240, 0.35, 0.3); this.n(0.12, 'highpass', 2600, 5200, 0.55, 0.3); break;
      case 'lift': this.o('sine', 180, 520, 0.8, 0.3); this.o('triangle', 270, 780, 0.8, 0.16); break;
      case 'abduct': this.o('sine', 1200, 1900, 1.1, 0.16); this.o('sine', 1215, 1880, 1.1, 0.16); this.o('sine', 90, 180, 1.1, 0.35); break;
      case 'returned2': this.o('sine', 1500, 400, 0.35, 0.16); break;
      case 'grow': this.o('sawtooth', 55, 130, 0.6, 0.45); this.n(0.5, 'lowpass', 300, 1200, 0.6); break;
      case 'stomp': this.o('sine', 85, 32, 0.24, 0.8); this.n(0.12, 'lowpass', 500, 150, 0.6); break;
      case 'shrink': this.o('sine', 500, 1900, 0.32, 0.25); break;
      case 'raise': this.o('sawtooth', 48, 96, 0.9, 0.3); this.o('triangle', 233, 220, 0.9, 0.18, 0.1); this.n(0.5, 'lowpass', 700, 200, 0.5, 0.2); break;
      case 'hexed': this.o('square', 130, 70, 0.09, 0.22); this.o('square', 150, 80, 0.12, 0.22, 0.14); this.n(0.1, 'highpass', 3000, 7000, 0.25); break;
      case 'wolf': this.o('sine', 1700, 2300, 0.12, 0.2); this.o('sine', 2300, 1600, 0.12, 0.2, 0.13); this.o('sawtooth', 92, 70, 0.45, 0.16, 0.22); break;
      case 'howl': this.o('triangle', 290, 560, 0.4, 0.34); this.o('triangle', 560, 590, 0.45, 0.32, 0.38); this.o('triangle', 590, 370, 0.5, 0.28, 0.82); this.o('sine', 580, 1120, 0.4, 0.08); break;
      case 'bees': this.o('sawtooth', 210, 235, 1.1, 0.14); this.o('sawtooth', 223, 205, 1.1, 0.14); break;
      case 'pop': this.o('sine', 420, 90, 0.12, 0.4); this.n(0.18, 'bandpass', 1800, 600, 0.4); break;
      case 'decoy': this.o('triangle', 520, 780, 0.12, 0.2); this.o('triangle', 520, 780, 0.12, 0.2, 0.13); break;
      case 'hush': this.o('sine', 660, 60, 0.7, 0.22); this.n(0.6, 'lowpass', 2400, 90, 0.3); break;
      case 'rise': this.o('triangle', 160, 420, 0.4, 0.26); this.o('triangle', 240, 630, 0.4, 0.16, 0.08); break;
      case 'track': this.o('sine', 1150, 1130, 0.09, 0.1); break;
      case 'stayput': this.o('triangle', 660, 440, 0.12, 0.2); break;
      case 'heel': this.o('triangle', 440, 700, 0.1, 0.2); this.o('triangle', 440, 700, 0.1, 0.2, 0.12); break;
      case 'palhit': this.n(0.05, 'bandpass', 1500, 900, 0.35); break;
      case 'palgone': this.o('sine', 440, 110, 0.9, 0.4); this.o('sine', 330, 82, 1.2, 0.3, 0.15); break;
      case 'coin': this.o('triangle', 2900, 3300, 0.22, 0.1); this.o('sine', 5600, 6200, 0.16, 0.03); break;
      case 'pan': this.o('triangle', 700, 690, 0.4, 0.14); break;
      case 'wheeled': this.n(0.05, 'bandpass', 1500, 900, 0.4, 2); this.o('sine', 190, 110, 0.1, 0.4); this.n(0.12, 'bandpass', 2600, 1900, 0.18, 4, 0.08); break;
      case 'chair': this.n(0.5, 'bandpass', 420, 900, 0.5, 2); this.o('sawtooth', 70, 120, 0.4, 0.12); break;
      case 'rolls': this.n(0.17, 'bandpass', 380 + Math.min(12, Math.abs(v ?? 6)) * 45, 330 + Math.min(12, Math.abs(v ?? 6)) * 45, 0.1 + Math.min(12, Math.abs(v ?? 6)) * 0.02, 2.5); break;
      case 'flattened': this.n(0.25, 'bandpass', 700, 200, 1, 1.5); this.o('sine', 90, 45, 0.2, 0.8); break;
      case 'clack': this.n(0.05, 'bandpass', 1300, 700, 0.6, 2); this.o('sine', 130, 70, 0.08, 0.5); break;
      case 'scoop': this.n(0.09, 'lowpass', 800, 140, 0.8); this.o('triangle', 300, 620, 0.22, 0.18, 0.05); break;
      case 'sit': this.n(0.22, 'bandpass', 900, 420, 0.3, 1.5); break;
      case 'seated': this.n(0.05, 'bandpass', 1300, 800, 0.5, 2); break;
      case 'squirt': this.n(0.55, 'highpass', 1800, 900, 0.8); this.n(0.35, 'bandpass', 700, 300, 0.4, 1); break;
      case 'foamed': this.n(0.18, 'bandpass', 2200, 900, 0.4); break;
      case 'clip': this.n(0.04, 'bandpass', 2200, 1800, 0.35); this.n(0.03, 'bandpass', 2600, 2200, 0.3, 0.12); break;
      case 'trip': this.o('sawtooth', 120, 30, 0.5, 0.35); this.n(0.12, 'bandpass', 900, 300, 0.6); break;
      case 'drone': this.o('sawtooth', 90, 190, 0.5, 0.12); this.o('triangle', 180, 380, 0.5, 0.1); break;
      case 'droned': this.o('sawtooth', 190, 60, 0.35, 0.12); break;
      case 'sham': this.o('sine', 110, 36, 0.3, 0.8); this.n(0.2, 'lowpass', 500, 80, 0.6); this.o('triangle', 392, 196, 0.7, 0.12, 0.2); break;
      case 'unsham': this.o('sawtooth', 120, 480, 0.18, 0.3); this.n(0.16, 'bandpass', 700, 2200, 0.5); break;
      case 'stop': this.o('sine', 880, 40, 0.5, 0.5); this.n(0.35, 'lowpass', 3000, 60, 0.5); this.o('square', 1500, 1500, 0.03, 0.12, 0.55); this.o('square', 1200, 1200, 0.03, 0.12, 1.05); break;
      case 'unstop': this.o('sine', 60, 760, 0.35, 0.4); this.n(0.3, 'bandpass', 300, 2600, 0.3); break;
      case 'forget': this.o('triangle', 1760, 440, 0.9, 0.16); this.o('triangle', 1318, 330, 1.1, 0.14); this.n(0.5, 'highpass', 5000, 900, 0.18); break;
      case 'shutter': this.o('sine', 64, 30, 0.8, 1); this.n(0.12, 'lowpass', 2600, 200, 0.7); this.n(0.9, 'lowpass', 300, 60, 0.5); break;
      case 'riser': { const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(2600, t + v); g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.34, t + v); g.gain.exponentialRampToValueAtTime(0.0008, t + v + 0.05); s.connect(f).connect(g).connect(this.out); s.start(t); s.stop(t + v + 0.1); break; } // something's about to happen
      case 'sting': this.o('sine', 92, 24, 1.5, 1); this.n(0.5, 'lowpass', 5200, 120, 0.9); this.o('sawtooth', 73, 70, 1.3, 0.28); this.o('sawtooth', 110, 109, 1.3, 0.18); this.o('triangle', 587, 580, 1.4, 0.06, 0.05); break;
      case 'mind': this.o('sine', 720, 180, 0.7, 0.2); this.o('sine', 762, 170, 0.8, 0.2); this.o('sawtooth', 90, 70, 0.6, 0.12); break;
      case 'item': [659, 988, 1319].forEach((q, i) => this.o('triangle', q, q, 0.22, 0.16, i * 0.07)); break;
      case 'done': [294, 440, 587, 880].forEach((q, i) => this.o('triangle', q, q, 0.55, 0.15, i * 0.09)); break;
      case 'armed': this.o('square', 620, 620, 0.18, 0.18); this.o('square', 620, 620, 0.18, 0.18, 0.28); this.o('square', 930, 930, 0.4, 0.18, 0.56); break;
      case 'fuse': this.o('square', v < 11 ? 1240 : 880, v < 11 ? 1240 : 880, 0.07, 0.14); break;
      case 'title': this.o('sine', 70, 32, 0.9, 1); this.n(0.3, 'lowpass', 1800, 90, 0.8); [147, 220, 294, 370, 440].forEach((q, i) => this.o('sawtooth', q, q, 1.6, 0.07, 0.12 + i * 0.05)); [587, 880, 1175].forEach((q, i) => this.o('triangle', q, q, 1.2, 0.09, 0.5 + i * 0.09)); break;
      case 'broke': this.n(0.05, 'highpass', 2500, 5000, 0.9); this.n(0.9, 'highpass', 4200, 7000, 0.4); this.o('sine', 82, 22, 1.8, 1); [440, 415, 311, 208].forEach((q, i) => this.o('sawtooth', q, q * 0.7, 1.3, 0.1, i * 0.12)); break;
      case 'called': [660, 660].forEach((q, i) => this.o('sine', q, q, 0.4, 0.12, i * 0.5)); this.n(0.3, 'bandpass', 1900, 1700, 0.2, 4, 0.2); break;
      // what he's sat you down in front of, in the order they come in the list
      case 'liftopen': this.o('sine', 1320, 1320, 0.5, 0.16); this.o('sine', 1046, 1046, 0.7, 0.14, 0.16); this.n(0.55, 'bandpass', 500, 900, 0.16, 2, 0.1); break;
      case 'liftshut': this.n(0.5, 'bandpass', 900, 450, 0.16, 2); this.n(0.06, 'lowpass', 500, 160, 0.4, 1, 0.5); this.o('sine', 70, 110, 1.4, 0.16, 0.6); break;
      case 'drained': this.n(1.6, 'lowpass', 1500, 220, 0.6); this.n(1.2, 'bandpass', 900, 260, 0.35, 2, 0.4); break;
      case 'trapon': this.n(0.04, 'highpass', 2500, 1800, 0.3); if (v === 7) break; this.n(0.12, 'lowpass', 900, 140, 0.7, 1, 0.45); this.o('sine', 96, 44, 0.5, 0.6, 0.45); this.o('sawtooth', 58, 52, 0.9, 0.1, 0.5); break;
      case 'trapgo':
        if (v === 0) { this.n(1.1, 'lowpass', 260, 120, 0.42); this.o('sawtooth', 52, 46, 1.0, 0.09); this.n(0.08, 'lowpass', 700, 160, 0.35, 1, 1.0); }
        if (v === 1) { this.o('sawtooth', 430, 455, 0.62, 0.055); this.o('sawtooth', 646, 660, 0.62, 0.035); this.n(0.6, 'bandpass', 3600, 3900, 0.09, 6); }
        if (v === 2) { this.o('sine', 1180, 1230, 0.48, 0.05); this.n(0.45, 'highpass', 4200, 5200, 0.1); this.o('square', 88, 90, 0.48, 0.035); }
        if (v === 3) { this.o('sawtooth', 92 + r * 14, 54, 0.95, 0.24, 0.05); this.n(0.9, 'lowpass', 520, 170, 0.45, 3, 0.05); for (let i = 0; i < 3; i++) this.n(0.05, 'bandpass', 1700, 1300, 0.22, 3, 1.2 + i * 0.16); }
        if (v === 4) { this.n(0.5, 'bandpass', 300, 950, 0.4, 1.4); this.o('square', 760, 720, 0.03, 0.09, 0.26); this.o('sine', 110, 82, 0.5, 0.2); }
        if (v === 5) { this.o('triangle', 1500 + r * 500, 900, 0.09, 0.2); this.n(0.07, 'highpass', 2600, 1700, 0.3); this.n(0.5, 'bandpass', 300, 220, 0.24, 7, 0.14); [131, 165, 196].forEach((q, i) => this.o('triangle', q, q, 0.8, 0.05, 0.05 + i * 0.01)); }
        if (v === 6) { this.o('square', 1050, 1050, 0.07, 0.11); this.o('sine', 1050, 1050, 0.12, 0.08); }
        if (v === 8) { this.n(0.4, 'highpass', 3800, 6200, 0.16); this.n(0.12, 'bandpass', 2300, 3300, 0.12, 3, r * 0.2); }
        if (v === 9) { this.n(0.85, 'lowpass', 1100, 760, 0.22); this.o('sine', 260 + r * 120, 420, 0.1, 0.07, r * 0.5); this.o('triangle', 82, 87, 0.3, 0.2); this.o('triangle', 87, 82, 0.22, 0.2, 0.36); }
        if (v === 10) { this.n(0.09, 'lowpass', 420, 110, 0.5); this.n(0.09, 'lowpass', 420, 110, 0.42, 1, 0.17); this.o('sine', 50, 44, 0.6, 0.3); }
        if (v === 11) { this.o('sine', 78, 27, 0.55, 1); this.n(0.14, 'lowpass', 1500, 120, 0.9); this.o('triangle', 420, 390, 0.28, 0.12); this.n(0.5, 'bandpass', 700, 1500, 0.12, 2, 0.5); }
        break;
      case 'trapend':
        if (v === 7) { this.n(1.2, 'lowpass', 380, 90, 0.16); break; }
        if (v === 0 || v === 11) { this.o('sine', 90, 22, 0.9, 1); this.n(0.3, 'lowpass', 1900, 90, 1); }
        if (v === 1) { this.o('sawtooth', 700, 1500, 0.7, 0.2); this.n(0.8, 'highpass', 3200, 6200, 0.5); this.n(0.5, 'bandpass', 1200, 500, 0.5, 2, 0.1); }
        if (v === 2) { this.play('laser'); this.n(0.3, 'bandpass', 1200, 380, 0.5, 2, 0.2); }
        if (v === 3) { this.o('sawtooth', 150, 48, 1.1, 0.5); this.o('sawtooth', 212, 70, 1.0, 0.25); this.n(1.1, 'lowpass', 900, 160, 0.8, 2); this.n(0.3, 'bandpass', 900, 300, 0.5, 2, 0.4); }
        if (v === 4) { this.n(0.5, 'bandpass', 400, 2200, 0.7, 1.2); this.n(0.25, 'bandpass', 1300, 380, 0.7, 2, 0.32); this.o('triangle', 523, 520, 1.6, 0.2, 0.5); this.o('triangle', 392, 390, 1.9, 0.2, 0.9); }
        if (v === 5) { this.n(0.1, 'highpass', 2600, 1600, 0.4); this.o('sine', 74, 26, 1.0, 1, 0.14); this.n(0.4, 'lowpass', 2300, 120, 1, 1, 0.14); [65, 98, 117, 156, 185, 233, 277, 311, 370, 466].forEach((q, i) => this.o('triangle', q, q * 0.995, 2.6 - i * 0.12, 0.13, 0.15 + (i % 3) * 0.012)); }
        if (v === 8) { this.o('sine', 105, 24, 0.9, 1); this.n(0.6, 'lowpass', 2600, 80, 1); this.n(0.2, 'bandpass', 1100, 380, 0.6, 2, 0.14); this.n(0.3, 'lowpass', 260, 90, 0.4, 1, 0.5); }
        if (v === 9) { this.n(0.6, 'lowpass', 2100, 260, 0.9); this.n(0.12, 'bandpass', 1600, 500, 0.7, 2, 0.18); this.n(0.12, 'bandpass', 1500, 480, 0.6, 2, 0.42); }
        if (v === 10) { [311, 370, 466].forEach((q) => this.o('sawtooth', q, q * 0.94, 1.1, 0.12)); this.n(1.7, 'highpass', 2300, 1300, 0.28, 3, 0.2); this.o('sine', 64, 24, 1.4, 1, 0.08); this.n(0.5, 'lowpass', 1900, 90, 1, 1, 0.1); }
        break;
      case 'hitcall': for (const t of [0, 0.3]) { this.o('sawtooth', 98, 92, t ? 0.8 : 0.22, 0.24, t); this.o('sawtooth', 147, 138, t ? 0.8 : 0.22, 0.14, t); this.o('sine', 49, 40, t ? 0.9 : 0.25, 0.6, t); } break;
      case 'hitcar': if (!v) break; this.n(6, 'lowpass', 90, 520, 0.32, 1); this.o('sawtooth', v === 2 ? 130 : 48, v === 2 ? 250 : 96, 5.6, 0.07, 0.3); if (v === 3) for (let i = 0; i < 5; i++) { this.o('triangle', 760, 760, 0.44, 0.03 + i * 0.022, 0.6 + i * 1.02); this.o('triangle', 570, 570, 0.44, 0.03 + i * 0.022, 1.1 + i * 1.02); } if (v === 2) for (const t of [3.4, 4.6]) { this.o('sawtooth', 420, 410, 0.12, 0.12, t); this.o('sawtooth', 420, 330, 0.2, 0.12, t + 0.17); } break;
      case 'hithere': if (!v) break; this.n(0.45, 'bandpass', 2300, 1500, 0.4, 7); this.n(0.25, 'lowpass', 500, 90, 0.7, 1, 0.35); if (v === 2) { this.o('sawtooth', 420, 410, 0.12, 0.2, 0.3); this.o('sawtooth', 420, 330, 0.24, 0.2, 0.47); } break;
      case 'hitout': this.n(0.05, 'lowpass', 1500, 300, 0.4, 1); this.o('sine', 150, 62, 0.13, 0.4, 0.02); this.n(0.1, 'lowpass', 700, 160, 0.5, 1, 0.16); break;
      case 'faraway': for (let i = 0; i < 3; i++) { this.o('sine', 560, 800, 0.55, 0.035, i * 1.1); this.o('sine', 800, 560, 0.55, 0.035, 0.55 + i * 1.1); } break;
      case 'siren': for (let i = 0; i < 4; i++) { this.o('triangle', 620, 940, 0.42, 0.2, i * 0.84); this.o('triangle', 940, 620, 0.42, 0.2, 0.42 + i * 0.84); } this.n(0.7, 'bandpass', 1400, 500, 0.35, 2); break;
      case 'storm': this.n(0.2, 'bandpass', 1900, 1700, 0.35, 4); this.o('square', 880, 880, 0.07, 0.1, 0.2); break;
      case 'cuffed': case 'nicked': for (let i = 0; i < 6; i++) this.n(0.02, 'highpass', 2800, 2400, 0.4, 1, i * 0.035); break;
      case 'mood': if (v > 0) [523, 784].forEach((q, i) => this.o('triangle', q, q, 0.25, 0.14, i * 0.1)); else [330, 233].forEach((q, i) => this.o('sawtooth', q, q, 0.25, 0.13, i * 0.1)); break;
      case 'tap': this.n(0.02, 'highpass', 1500, 1200, 0.2); break;
      case 'gasp': this.n(0.5, 'bandpass', 700, 1900, 1.1, 1.2); this.crowd(210, 330, 0.4, 1, 0.02); break;
      case 'shush': for (const t of [0, 0.32]) this.n(0.26, 'highpass', 3600, 5200, 0.3, 0.8, t); break;
      case 'applause': case 'lightsup': this.hands(k === 'lightsup' ? 2.6 : 2 + Math.min(1.4, v * 0.3), 0.6); if (v > 1) this.crowd(260, 380, 0.7, 0.5, 0.15); if (v > 3) this.o('sine', 1500, 2700, 0.35, 0.09, 0.4); break;
      case 'blackout': this.n(0.05, 'lowpass', 1300, 260, 0.5); this.o('sawtooth', 700, 1500, 0.16, 0.12, 0.25); this.o('sawtooth', 1500, 1080, 0.75, 0.13, 0.4); this.o('sine', 1540, 1100, 0.75, 0.16, 0.4); this.crowd(210, 300, 0.5, 0.5, 0.35); for (const [i, r] of [[0, 1], [1, 0.94], [2, 0.75]] as const) for (const s of [98, 117, 139]) this.o('sawtooth', s * r, s * r, i === 2 ? 1.3 : 0.35, 0.1, 1.35 + i * 0.4); break;
      case 'panicked': this.crowd(300, 520, 1.3, 1.2); this.crowd(240, 420, 1.7, 1, 0.35); for (let i = 0; i < 4; i++) { const f = 900 + r * 300 + i * 130; this.o('sawtooth', f, f * 1.35, 0.35, 0.07, 0.05 + i * 0.28); } this.n(2.8, 'lowpass', 420, 240, 0.5, 1, 0.5); for (let i = 0; i < 26; i++) this.n(0.05, 'lowpass', 600, 200, 0.16, 1, 0.5 + Math.random() * 2.3); break;
      case 'heckle': for (const [t, f, d] of [[0, 250, 0.14], [0.17, 290, 0.16], [0.36, 330, 0.34]] as const) this.crowd(f, f * 0.94, d, 1.1, t); break;
      case 'lidopen': this.n(0.05, 'bandpass', 1700, 700, 0.5, 2); this.o('sine', 170, 70, 0.14, 0.5, 0.03); this.n(0.12, 'lowpass', 900, 200, 0.5, 1, 0.07); break;
      case 'lidshut': this.o('sine', 130, 58, 0.14, 0.4); this.n(0.08, 'lowpass', 900, 180, 0.4); break;
      case 'loosed': this.n(0.06, 'bandpass', 2300, 1300, 0.9, 2); this.n(0.75, 'bandpass', 900, 2800, 0.6, 3, 0.04); break;
      case 'flatdown': this.o('sine', 92, 30, 0.45, 0.95); this.n(0.32, 'lowpass', 1500, 130, 0.9); this.n(0.12, 'bandpass', 1900, 600, 0.5, 1.4, 0.02); for (let i = 0; i < 4; i++) this.n(0.04, 'bandpass', 1300 + i * 260, 700, 0.22, 2, 0.16 + i * 0.07); break;
      case 'lever': this.n(0.05, 'bandpass', 1900, 1100, 0.8, 2); this.o('square', 210, 120, 0.08, 0.16, 0.05); break;
      case 'hoist': this.n(0.5, 'bandpass', 600, 2100, 0.75, 2.4); break;
    }
  }
  /** What's on, how much of it you can hear, and how much wall it's coming through. */ private bill: { play: string; v: number; g: GainNode; f: BiquadFilterNode } | null = null;
  stage(play: string, v: number, cut = 9000) {
    const c = this.c; if (!c || c.state !== 'running' || (!this.bill && v <= 0)) return; if (!this.bill || this.bill.g.context !== c) { const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = cut; g.gain.value = 0; g.connect(f).connect(this.out); this.bill = { play, v: 0, g, f }; }
    const b = this.bill; b.play = play; b.v = v; b.g.gain.setTargetAtTime(v, c.currentTime, v ? 0.25 : 0.08); b.f.frequency.setTargetAtTime(cut, c.currentTime, 0.15);
  }
  /** Somebody singing, as loudly as she can. */
  private aria(f: number, dur: number, gain: number, at: number, to: AudioNode) {
    const c = this.c!, t = c.currentTime + at, g = c.createGain(), w = c.createOscillator(), d = c.createGain(); w.frequency.value = 5.8; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(34, t + 0.25); w.connect(d); g.gain.setValueAtTime(0.0008, t); g.gain.linearRampToValueAtTime(gain, t + 0.09); g.gain.setValueAtTime(gain, t + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); g.connect(to);
    for (const [m, k, y] of [[1, 1, 'triangle'], [2, 0.35, 'sine'], [3, 0.2, 'sine']] as const) { const o = c.createOscillator(), h = c.createGain(); o.type = y; o.frequency.value = f * m; h.gain.value = k; d.connect(o.detune); o.connect(h).connect(g); o.start(t); o.stop(t + dur + 0.02); } w.start(t); w.stop(t + dur + 0.02);
  }
  /** One beat of whatever the band's playing. */
  private band(n: number, at: number) {
    const q = this.bill; if (!q || q.v <= 0.01) return; const to = q.g, N = (s: number) => 261.6 * 2 ** (s / 12), k = n % 32;
    if (q.play === 'panto') { const bar = Math.floor(k / 8), r = [0, 5, 7, 0][bar]; if (k % 2 === 0) this.o('triangle', N(r - 24 + (k % 4 ? 7 : 0)), N(r - 24), 0.2, 0.34, at, to); else for (const s of [0, 4, 7]) this.o('square', N(r + s - 12), N(r + s - 12), 0.09, 0.035, at, to); const m = [12, -1, 16, 12, 19, -1, 16, -1, 17, -1, 14, 17, 21, -1, 17, -1, 19, 17, 16, 14, 16, -1, 14, -1, 12, 16, 14, 11, 12, -1, -1, -1][k]; if (m >= 0) { this.o('square', N(m), N(m), 0.17, 0.06, at, to); this.o('sine', N(m + 12), N(m + 12), 0.12, 0.05, at, to); } }
    else if (q.play === 'opera') { const bar = Math.floor(k / 8), c = [[-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [-8, -4, -1]][bar]; if (k % 8 === 0) for (const s of c) this.o('triangle', N(s - 12), N(s - 12), 1.9, 0.09, at, to); if (k % 2 === 0) this.o('triangle', N(c[(k / 2) % 3]), N(c[(k / 2) % 3]), 0.35, 0.07, at, to); const m: [number, number] | undefined = ({ 0: [16, 5], 6: [17, 2], 8: [21, 6], 15: [19, 1], 16: [17, 3], 19: [16, 2], 21: [14, 3], 24: [16, 6] } as Record<number, [number, number]>)[k]; if (m) this.aria(N(m[0]), m[1] * 0.235 * 1.05, 0.16, at, to); }
    else if (q.play === 'mystery') { const m = [-12, -1, -9, -1, -11, -1, -8, -1, -12, -1, -9, -1, -6, -1, -7, -1, -12, -1, -9, -1, -11, -1, -8, -1, -5, -6, -7, -8, -9, -1, -1, -1][k]; if (m !== -1) { this.o('triangle', N(m), N(m), 0.16, 0.24, at, to); this.o('sine', N(m - 12), N(m - 12), 0.2, 0.2, at, to); } if (k === 28 || k === 12) for (const s of [0, 3, 6]) this.o('sawtooth', N(s), N(s), 0.5, 0.03, at, to); if (k % 4 === 2) this.o('sine', 2400, 2300, 0.03, 0.03, at, to); }
    else { const r = [0, 0, -4, -5][Math.floor(k / 8)]; if (k % 8 === 0) for (const s of [0, 7, 12, r ? 16 : 15]) this.o('sawtooth', N(r + s - 24), N(r + s - 24), 1.95, 0.026, at, to); if (k % 8 === 0 || k % 8 === 3) this.o('sine', 78, 50, 0.4, 0.2, at, to); const m = [15, -1, -1, 14, 12, -1, -1, -1, 11, -1, 12, -1, 7, -1, -1, -1, 8, -1, -1, 12, 11, -1, 8, -1, 7, -1, -1, -1, -1, -1, -1, -1][k]; if (m >= 0) this.aria(N(m - 12), 0.75, 0.07, at, to); }
  }
  private hands(dur: number, gain: number) { for (let i = 0; i < dur * 34; i++) { const at = Math.random() * dur, k = Math.min(1, at * 5, (dur - at) * 0.9); if (k > 0.05) this.n(0.018 + Math.random() * 0.02, 'bandpass', 1100 + Math.random() * 1500, 900, gain * k, 1.6, at); } this.n(dur, 'bandpass', 1500, 1300, gain * 0.35, 0.6); }
  /** A few hundred people, all at once. `f`: roughly what note. */
  private crowd(f: number, to: number, dur: number, gain: number, at = 0) { for (let i = 0; i < 7; i++) { const k = 0.8 + Math.random() * 0.5; this.o('sawtooth', f * k, to * k, dur * (0.7 + Math.random() * 0.4), gain * 0.05, at + Math.random() * 0.12); } this.n(dur, 'bandpass', f * 3.2, to * 3.2, gain * 0.5, 1.6, at); }
  /** Bass creeps in with suspicion, drums with danger. */
  music(tension: number) {
    const c = this.c; if (!c || c.state !== 'running') return; this.tension += (tension - this.tension) * 0.03; const t = c.currentTime;
    this.layers[0].gain.setTargetAtTime((0.35 + Math.min(1, this.tension) * 0.5) * (1 - 0.8 * Math.min(1, (this.bill?.v ?? 0) * 1.4)), t, 0.2); this.layers[1].gain.setTargetAtTime(Math.max(0, this.tension - 0.75) * 1.4, t, 0.12);
    if (this.next < t - 0.5) this.next = t;
    while (this.next < t + 0.15) {
      const at = this.next - t; this.band(this.beat, at); const b = this.beat++ % 32, bar = Math.floor(b / 8), root = [55, 55, 65.4, 49][bar];
      if (b % 8 === 0) { this.o('triangle', root, root, 1.3, 0.34, at, this.layers[0]); this.o('sine', root * 3, root * 3, 1.5, 0.05, at, this.layers[0]); }
      if (b % 8 === 5) this.o('triangle', root * 1.5, root * 1.5, 0.3, 0.22, at, this.layers[0]); if (b === 14 || b === 27) this.o('sine', root * 7.2, root * 7.12, 1.1, 0.045, at, this.layers[0]);
      if (this.club && b % 2 === 0) { this.o('sine', 105, 40, 0.2, 0.75, at, this.layers[0]); this.o('sawtooth', root * 2, root * 2, 0.12, 0.1, at + 0.117, this.layers[0]); }
      if (b % 4 === 0) this.o('sine', 125, 38, 0.2, 0.85, at, this.layers[1]); this.o('sawtooth', root * (b % 3 ? 2 : 4), root * 2, 0.09, 0.12, at, this.layers[1]);
      this.next += 0.235;
    }
  }
}
