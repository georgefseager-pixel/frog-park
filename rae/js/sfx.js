// Tiny synthesised sound effects. No files: everything is beeps, boings and bursts of noise.
let ctx = null, master = null, noiseBuf = null;
const last = {};

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return true;
}
// phones only allow sound after a touch
export function unlock() { if (ensure() && ctx.state === 'suspended') ctx.resume(); }
addEventListener('pointerdown', unlock, { passive: true });
addEventListener('keydown', unlock);
addEventListener('touchend', unlock, { passive: true });
addEventListener('click', unlock);

function tone(f0, f1, dur, type = 'sine', vol = 0.3, at = 0) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
}
function noise(dur, vol = 0.3, freq = 1200, kind = 'lowpass', at = 0) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = kind; f.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
}

const SOUNDS = {
  whoosh: p => { noise(0.5, 0.12 + 0.12 * p, 900, 'bandpass'); noise(0.35, 0.08 * p, 2400, 'bandpass', 0.08); },
  step: p => noise(0.035, 0.05 * p, 700),
  crunch: p => { noise(0.05, 0.08 * p, 2600, 'bandpass'); noise(0.03, 0.05 * p, 5000, 'highpass', 0.02); },
  chirp: () => { const f = 3000 + Math.random() * 1500; for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) tone(f, f * 1.25, 0.06, 'sine', 0.05, i * 0.09); },
  zap: () => { tone(100, 96, 1.0, 'sawtooth', 0.2); tone(150, 140, 1.0, 'square', 0.06); for (let i = 0; i < 14; i++) noise(0.035, 0.26, 4500 + Math.random() * 3000, 'highpass', i * 0.065 + Math.random() * 0.03); noise(0.25, 0.3, 2200, 'bandpass', 0.95); },
  boing: p => { tone(170, 560 + 300 * p, 0.28, 'sine', 0.35); tone(340, 1100, 0.2, 'triangle', 0.08); },
  hop: () => tone(320, 520, 0.1, 'sine', 0.2),
  powerup: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f * 1.02, 0.12, 'square', 0.07, i * 0.06)),
  powerdown: () => [784, 659, 523, 392].forEach((f, i) => tone(f, f * 0.98, 0.12, 'triangle', 0.09, i * 0.07)),
  secret: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.13, i * 0.09)); tone(1568, 1568, 0.5, 'sine', 0.1, 0.5); },
  bong: () => { tone(196, 194, 2.2, 'sine', 0.3); tone(392, 390, 1.6, 'sine', 0.12); tone(587, 585, 1.0, 'sine', 0.06); },
  baa: () => { for (let i = 0; i < 6; i++) tone(420 + (i % 2) * 30, 400, 0.08, 'sawtooth', 0.12, i * 0.07); },
  chime: () => [659, 784, 880, 784, 659, 523, 587, 659].forEach((f, i) => tone(f, f, 0.16, 'sine', 0.12, i * 0.18)),
  ring: () => { for (let i = 0; i < 14; i++) tone(i % 2 ? 470 : 420, i % 2 ? 470 : 420, 0.05, 'square', 0.06, i * 0.05); for (let i = 0; i < 14; i++) tone(i % 2 ? 470 : 420, 420, 0.05, 'square', 0.06, 0.9 + i * 0.05); },
  clap: () => { noise(0.06, 0.4, 2500, 'bandpass'); tone(900, 300, 0.05, 'square', 0.08); },
  smash: () => { noise(0.2, 0.3, 3200, 'highpass'); tone(2400, 900, 0.1, 'triangle', 0.1); tone(3100, 1400, 0.08, 'triangle', 0.07, 0.04); },
  beep: () => { tone(1250, 1250, 0.1, 'square', 0.07); tone(1250, 1250, 0.1, 'square', 0.07, 0.16); },
  thud: p => { noise(0.14, 0.25 + 0.2 * p, 500); tone(110, 50, 0.16, 'sine', 0.3); },
  squeak: () => { const f = 900 + Math.random() * 300; tone(f, f * 1.6, 0.07, 'sine', 0.16); tone(f * 1.6, f, 0.09, 'sine', 0.14, 0.07); },
  oof: () => { const f = 180 + Math.random() * 120; tone(f * 1.5, f, 0.16, 'sawtooth', 0.1); },
  clatter: () => { for (let i = 0; i < 4; i++) noise(0.05, 0.16, 2500 + Math.random() * 2500, 'bandpass', i * 0.05 + Math.random() * 0.03); },
  bell: () => { for (const at of [0, 0.16]) { tone(2100, 2050, 0.35, 'sine', 0.2, at); tone(3150, 3100, 0.2, 'sine', 0.08, at); } },
  honk: () => { tone(330, 325, 0.38, 'square', 0.1); tone(415, 410, 0.38, 'square', 0.1); },
  bushonk: () => { tone(196, 194, 0.55, 'sawtooth', 0.14); tone(247, 245, 0.55, 'sawtooth', 0.12); },
  bark: () => { for (const at of [0, 0.17]) { tone(520, 240, 0.09, 'sawtooth', 0.2, at); noise(0.07, 0.12, 1400, 'bandpass', at); } },
  growl: () => { for (let i = 0; i < 8; i++) tone(120 + Math.random() * 40, 90, 0.07, 'sawtooth', 0.1, i * 0.07); },
  cash: () => { tone(1320, 1320, 0.09, 'square', 0.1); tone(1760, 1760, 0.3, 'square', 0.1, 0.09); noise(0.3, 0.1, 6000, 'highpass', 0.05); },
  trainhorn: () => { tone(370, 370, 0.5, 'sawtooth', 0.16); tone(311, 311, 0.7, 'sawtooth', 0.16, 0.5); },
  doors: () => { for (let i = 0; i < 6; i++) tone(1900, 1900, 0.07, 'square', 0.06, i * 0.14); },
  skid: () => { tone(1500, 1100, 0.7, 'sawtooth', 0.05); tone(1560, 1180, 0.7, 'sawtooth', 0.04); noise(0.7, 0.2, 3200, 'bandpass'); },
  crash: p => { noise(0.35, 0.3 + 0.3 * p, 900); noise(0.5, 0.22, 4500, 'highpass', 0.04); tone(140, 45, 0.3, 'square', 0.22); for (let i = 0; i < 5; i++) noise(0.04, 0.14, 3000 + Math.random() * 4000, 'bandpass', 0.15 + i * 0.07); },
  alarm: () => { for (let i = 0; i < 10; i++) tone(i % 2 ? 980 : 780, i % 2 ? 980 : 780, 0.16, 'square', 0.07, i * 0.18); },
  cheer: () => { noise(1.3, 0.22, 1800, 'bandpass'); [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.16, i * 0.1)); },
  done: () => [659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.18, i * 0.08)),
  whistle: () => { for (let i = 0; i < 6; i++) tone(2300 + (i % 2) * 180, 2300 + (i % 2) * 180, 0.05, 'sine', 0.14, i * 0.05); },
  kick: () => { noise(0.06, 0.2, 900); tone(200, 90, 0.1, 'sine', 0.25); },
  flap: () => { for (let i = 0; i < 5; i++) noise(0.04, 0.08, 3000, 'bandpass', i * 0.06); },
  pop: () => tone(500, 900, 0.06, 'sine', 0.18),
  ding: () => tone(1568, 1560, 0.5, 'sine', 0.16),
};

// name, strength 0..1, and the shortest gap allowed between two of the same sound
export function sfx(name, p = 0.5, gap = 0.06) {
  if (!ctx || ctx.state !== 'running' || !SOUNDS[name]) return;
  const now = ctx.currentTime;
  if (last[name] && now - last[name] < gap) return;
  last[name] = now;
  SOUNDS[name](p);
}

// a low murmur of traffic and town, quieter and duller indoors
let amb = null;
export function ambience(level, muffled) {
  if (!ctx || ctx.state !== 'running') return;
  if (!amb) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; src.loop = true; f.type = 'lowpass'; f.frequency.value = 400; g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(master); src.start(); amb = { f, g };
  }
  amb.g.gain.setTargetAtTime(0.05 * level, ctx.currentTime, 0.6);
  amb.f.frequency.setTargetAtTime(muffled ? 170 : 420, ctx.currentTime, 0.4);
}
