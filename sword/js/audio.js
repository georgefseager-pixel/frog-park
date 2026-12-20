// Sound and music, all made in code with Web Audio (no sound files to download).
//
// Sounds: small synth voices (tones, filtered noise, a little room echo), each nudged a touch in pitch
// every time so repeats don't grate.
//
// Music: a tiny sequencer. Each tune is a recipe: speed, key, scale, chords, instruments, a drum
// groove and a seed. The tune's melody is written from that when it first plays: rhythms from a little
// book of patterns, notes that land on the chord on the beat and step through the scale in between, a
// motif that comes back, and phrases that end on home. Each tune is four 8-bar parts (A, B, A, a
// quieter part without the tune), looped. Moving between places crossfades from one tune to the next.
//
// Music and sounds can each be turned off (sound.setMusic / sound.setSfx, kept on the phone, not in a
// save slot). The phone's silent switch also silences the game.

const KEY = 'hoppingOfRae.sound';
const prefs = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })();
let ac = null, master, sfxBus, musicBus, verb, noiseBuf;
const MUSIC_VOL = 0.42;

export const sound = {
  music: prefs.music !== false,
  sfx: prefs.sfx !== false,
  setMusic(on) { this.music = on; save(); if (musicBus) musicBus.gain.setTargetAtTime(on ? MUSIC_VOL : 0, ac.currentTime, 0.15); },
  setSfx(on) { this.sfx = on; save(); if (sfxBus) sfxBus.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, 0.05); },
};
function save() { try { localStorage.setItem(KEY, JSON.stringify({ music: sound.music, sfx: sound.sfx })); } catch { /* private mode */ } }

function setup() {
  const AC = window.AudioContext || window.webkitAudioContext;
  ac = new AC();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  master = ac.createGain(); master.gain.value = 0.85; master.connect(comp).connect(ac.destination);
  sfxBus = ac.createGain(); sfxBus.gain.value = sound.sfx ? 1 : 0; sfxBus.connect(master);
  musicBus = ac.createGain(); musicBus.gain.value = sound.music ? MUSIC_VOL : 0; musicBus.connect(master);
  // a soft room: a short burst of fading noise as the echo
  verb = ac.createConvolver();
  const len = ac.sampleRate * 1.6, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.32; verb.connect(vg).connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  setInterval(schedule, 25);
}

let unlocked = false;
export function unlockAudio() {
  try {
    if (!ac) { setup(); if (want) startWanted(); }
    if (ac.state !== 'running') ac.resume();
    unlocked = true;
  } catch { /* no sound on this browser */ }
}
// quiet (and no battery) while the game is in the background
document.addEventListener('visibilitychange', () => {
  if (!ac || !unlocked) return;
  if (document.visibilityState === 'hidden') ac.suspend(); else ac.resume();
});
const live = () => ac && ac.state === 'running';

// ---- voices
// a tone: osc type, start and end pitch, length, volume; opts: attack, bus, echo (0..1), filter {type, f, q, to}, vib (vibrato Hz)
function tone(type, f0, f1, dur, vol, o = {}) {
  const t = (o.at ?? ac.currentTime) + (o.delay || 0), osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  if (o.detune) osc.detune.value = o.detune;
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib; lg.gain.value = f0 * (o.vibAmt || 0.012); l.connect(lg).connect(osc.frequency); l.start(t); l.stop(t + dur + 0.1); }
  const a = o.attack ?? 0.004, rel = o.release ?? dur;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a);
  if (o.hold) g.gain.setValueAtTime(vol, t + a + o.hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + (o.hold || 0) + rel);
  let node = osc;
  if (o.filter) { const f = ac.createBiquadFilter(); f.type = o.filter.type || 'lowpass'; f.frequency.setValueAtTime(o.filter.f, t); f.Q.value = o.filter.q || 0.7; if (o.filter.to) f.frequency.exponentialRampToValueAtTime(o.filter.to, t + dur); node.connect(f); node = f; }
  node.connect(g); g.connect(o.bus || sfxBus);
  if (o.echo) { const e = ac.createGain(); e.gain.value = o.echo; g.connect(e).connect(verb); }
  osc.start(t); osc.stop(t + a + (o.hold || 0) + rel + 0.05);
}
// filtered noise: a hiss, a swish, a thump, a hat
function noise(dur, vol, o = {}) {
  const t = (o.at ?? ac.currentTime) + (o.delay || 0), src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noiseBuf; src.loop = true;
  f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t); f.Q.value = o.q || 0.8;
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  const a = o.attack ?? 0.002;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
  src.connect(f).connect(g).connect(o.bus || sfxBus);
  if (o.echo) { const e = ac.createGain(); e.gain.value = o.echo; g.connect(e).connect(verb); }
  src.start(t, Math.random() * 0.5); src.stop(t + a + dur + 0.05);
}
const vary = (f, k = 0.06) => f * (1 + (Math.random() - 0.5) * 2 * k);
const bell = (f, vol, d = 0, len = 0.5, echo = 0.4) => { tone('sine', f, f, len, vol, { delay: d, echo }); tone('sine', f * 2.76, f * 2.76, len * 0.35, vol * 0.25, { delay: d, echo }); };

// ---- sounds
let lastHit = 0, lastPop = 0, lastBlock = 0, lastShoot = 0;
const SFX = {
  hit() { const n = performance.now(); if (n - lastHit < 45) return; lastHit = n; const p = vary(1, 0.12);
    noise(0.06, 0.16, { f: 1800 * p, to: 600, q: 1.2 }); tone('triangle', 420 * p, 190 * p, 0.08, 0.12); },
  cut() { noise(0.14, 0.14, { type: 'highpass', f: 2500, to: 6000 }); tone('sine', 320, 70, 0.22, 0.2); tone('square', 180, 90, 0.08, 0.04, { filter: { f: 900 } });
    tone('triangle', vary(700, 0.1), 1100, 0.09, 0.07, { delay: 0.05 }); },   // slice, squelch, a little "boing"
  hurt() { tone('triangle', 980, 620, 0.16, 0.13, { vib: 30, vibAmt: 0.05 }); noise(0.12, 0.18, { type: 'lowpass', f: 500 }); tone('sine', 140, 60, 0.2, 0.18); },
  pickup() { [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, 0.1, i * 0.065, 0.45)); },
  synergy() { [523, 784, 1047, 1319, 1568, 2093].forEach((f, i) => bell(f, 0.1, 0.35 + i * 0.06, 0.6, 0.6)); },
  clear() { bell(784, 0.12, 0, 0.4); bell(1175, 0.12, 0.12, 0.8, 0.6); },
  door() { tone('sine', 170, 95, 0.14, 0.18); noise(0.08, 0.1, { type: 'lowpass', f: 600 }); },
  shoot() { const n = performance.now(); if (n - lastShoot < 40) return; lastShoot = n; tone('triangle', vary(880), 480, 0.07, 0.05); },
  zap() { tone('sawtooth', 1500, 300, 0.1, 0.05, { filter: { type: 'bandpass', f: 1500, q: 2 } }); noise(0.06, 0.05, { type: 'highpass', f: 4000 }); },
  pop() { const n = performance.now(); if (n - lastPop < 30) return; lastPop = n; const p = vary(1, 0.1);
    tone('sine', 230 * p, 60, 0.22, 0.22); tone('triangle', 1300 * p, 420, 0.08, 0.06); noise(0.05, 0.06, { f: 2500 }); },
  heart() { tone('sine', 660, 990, 0.12, 0.12, { echo: 0.3 }); tone('sine', 880, 1320, 0.2, 0.1, { delay: 0.09, echo: 0.4 }); },
  block() { const n = performance.now(); if (n - lastBlock < 50) return; lastBlock = n; const f = vary(1250, 0.08);
    tone('triangle', f, f * 1.15, 0.06, 0.07); tone('sine', f * 2.7, f * 2.7, 0.05, 0.03); },
  boss() { tone('sawtooth', 110, 55, 1.0, 0.1, { filter: { f: 500, to: 120 } }); noise(0.9, 0.12, { type: 'lowpass', f: 300, attack: 0.25 }); tone('sine', 55, 50, 1.4, 0.2, { echo: 0.5 }); },
  fall() { tone('sine', 900, 120, 0.55, 0.13, { vib: 9, vibAmt: 0.03 }); },
  creak() { tone('sawtooth', 140 + Math.random() * 60, 90, 0.12, 0.035, { filter: { f: 800 } }); },
  coin() { tone('square', 988, 988, 0.05, 0.04, { filter: { f: 3000 } }); tone('square', 1319, 1319, 0.2, 0.04, { delay: 0.055, filter: { f: 3000 }, echo: 0.2 }); },
  squeak() { tone('square', 900, 1500, 0.08, 0.05, { filter: { f: 2500 } }); tone('square', 1500, 800, 0.1, 0.04, { delay: 0.08, filter: { f: 2500 } }); tone('sine', 140, 60, 0.2, 0.16); },
  whoosh() { noise(0.2, 0.09, { f: 400, to: 2400, q: 1.5, attack: 0.04 }); },
  build() { [0, 0.13, 0.26].forEach(d => { noise(0.05, 0.14, { type: 'lowpass', f: 900, delay: d }); tone('sine', 260, 120, 0.07, 0.12, { delay: d }); });
    [392, 523, 659, 784, 1047].forEach((f, i) => bell(f, 0.09, 0.42 + i * 0.07, 0.5)); },
  plop() { tone('sine', vary(420), 1100, 0.08, 0.11); },
  splash() { noise(0.4, 0.14, { type: 'lowpass', f: 3000, to: 400 }); tone('sine', 700, 90, 0.35, 0.12); tone('sine', 500, 1200, 0.07, 0.07, { delay: 0.15 }); tone('sine', 600, 1300, 0.07, 0.06, { delay: 0.24 }); },
  tap() { tone('sine', 900, 700, 0.05, 0.06); },   // a menu button
  fanfare() { [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.4]].forEach(([f, d]) => { tone('sawtooth', f, f, 0.5, 0.05, { delay: d, filter: { f: 2400 }, echo: 0.4 }); tone('triangle', f / 2, f / 2, 0.5, 0.06, { delay: d }); }); bell(2093, 0.08, 0.45, 1.2, 0.7); },
  gameover() { [[392, 0], [370, 0.3], [349, 0.6], [330, 0.9]].forEach(([f, d], i) => tone('triangle', f, i === 3 ? f * 0.97 : f, i === 3 ? 1.0 : 0.3, 0.1, { delay: d, vib: i === 3 ? 6 : 0, echo: 0.4 })); },
  croak() { tone('sawtooth', vary(150, 0.1), 120, 0.16, 0.06, { filter: { type: 'bandpass', f: 700, q: 3 }, vib: 32, vibAmt: 0.25 }); },
};
export const sfx = {};
for (const k in SFX) sfx[k] = (...a) => { if (live() && sound.sfx) try { SFX[k](...a); } catch { /* never let a sound stop the game */ } };

// ---- music
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], harmonic: [0, 2, 3, 5, 7, 8, 11] };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const deg = (S, d) => S[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
// one-bar rhythms for the tune: x a note starts, - it's held, . a rest
const RHYTHMS = ['x-x-x---x-x-x---', 'x---x-x-x---x---', 'x-xx-x--x-x-x---', 'x--x--x-x-------', 'x-x-x-x-x---x---', 'x---x---x-x-x-x-', 'x--x--x---x-x---', 'x-------x-x-x-x-', 'x-x-x--xx-------', '..x-x-x-x---x---'];
const CADENCE = 'x---x---x-------';

// Every tune. prog: the chord on each bar (scale step it's built on), 4 or 8 bars.
// lead/pad/bass: instruments (below); drums: a 16-step pattern per drum.
const SONGS = {
  menu: { bpm: 92, root: 65, scale: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 4], lead: 'flute', pad: 'warm', bass: 'round', bassPat: 'x-------x---x---', seed: 11, swing: 0.1,
    drums: { k: 'x-------x-------', sh: 'x.x.x.x.x.x.x.x.', t: '....x.......x...' } },
  story: { bpm: 76, root: 65, scale: 'major', prog: [0, 5, 3, 4], lead: 'bell', pad: 'warm', bass: 'round', bassPat: 'x---------------', seed: 11, drums: {}, soft: true },
  ship: { bpm: 104, root: 67, scale: 'major', prog: [0, 3, 4, 0, 0, 3, 4, 4], lead: 'pluck', pad: 'warm', bass: 'pluck', bassPat: 'x---o-x-x---o---', seed: 23, swing: 0.22,
    drums: { k: 'x-------x-------', s: '....x.......x...', sh: 'x.xxx.xxx.xxx.xx' } },
  meadow: { bpm: 122, root: 60, scale: 'major', prog: [0, 5, 3, 4], lead: 'chip', pad: 'arp', bass: 'pluck', bassPat: 'x-x-o-x-x-x-o-x-', seed: 5, swing: 0.08,
    drums: { k: 'x-----x-x-------', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' } },
  ice: { bpm: 100, root: 62, scale: 'major', prog: [3, 4, 2, 5, 3, 4, 0, 0], lead: 'bell', pad: 'strings', bass: 'round', bassPat: 'x-------x-------', seed: 31,
    drums: { k: 'x-------x-------', t: '..x...x...x...x.', sh: '....x.......x...' } },
  jungle: { bpm: 112, root: 57, scale: 'dorian', prog: [0, 6, 5, 6], lead: 'marimba', pad: 'none', bass: 'pluck', bassPat: 'x--x--x-x--x--x-', seed: 47, swing: 0.12,
    drums: { b: 'x.x..x.xx.x..xx.', sh: 'xxxxxxxxxxxxxxxx', k: 'x-----x---x-----' } },
  grave: { bpm: 96, root: 62, scale: 'harmonic', prog: [0, 5, 3, 4], lead: 'organ', pad: 'harpsi', bass: 'round', bassPat: 'x-----x-x-------', seed: 13, swing: 0.18,
    drums: { k: 'x-------x-------', t: 'x..x..x.x..x..x.', s: '....x.......x...' } },
  shop: { bpm: 108, root: 58, scale: 'major', prog: [0, 5, 1, 4], lead: 'marimba', pad: 'warm', bass: 'walk', bassPat: 'x---x---x---x---', seed: 61, swing: 0.3,
    drums: { k: 'x-------x-------', h: 'x..xx..xx..xx..x', s: '....x.......x...' } },
  boss: { bpm: 140, root: 52, scale: 'minor', prog: [0, 5, 6, 4], lead: 'brass', pad: 'strings', bass: 'synth', bassPat: 'x-xox-xox-xox-xo', seed: 7,
    drums: { k: 'x---x---x---x---', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', m: '............x.x.' } },
  final: { bpm: 152, root: 48, scale: 'harmonic', prog: [0, 5, 3, 4, 0, 5, 6, 4], lead: 'brass', pad: 'choir', bass: 'synth', bassPat: 'xxoxxxoxxxoxxxox', seed: 99,
    drums: { k: 'x--xx---x--xx---', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', m: '........x.x.xxxx' } },
};

function rng(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }

// Write a tune's melody: 4 parts of 8 bars (A, B, A, a part with no tune), as note events.
function compose(S) {
  const sc = SCALES[S.scale], r = rng(S.seed), bars = 8;
  const chordAt = b => S.prog[b % S.prog.length];
  const tones = c => [c, c + 2, c + 4].map(d => ((d % 7) + 7) % 7);
  const snap = (d, c) => { const ts = tones(c); let best = d, bd = 99; for (let k = d - 3; k <= d + 3; k++) if (ts.includes(((k % 7) + 7) % 7) && Math.abs(k - d) < bd) { bd = Math.abs(k - d); best = k; } return best; };
  const clampD = d => Math.max(-1, Math.min(10, d));
  // one 2-bar motif: rhythm and the steps between notes
  const motif = () => ({ rh: [RHYTHMS[r() * RHYTHMS.length | 0], RHYTHMS[r() * RHYTHMS.length | 0]], moves: Array.from({ length: 32 }, () => (r() < 0.5 ? -1 : 1) * (r() < 0.7 ? 1 : 2)) });
  const play = (m, bar0, start, cadence, out) => {
    let d = start;
    for (let b = 0; b < 2; b++) {
      const rh = cadence && b === 1 ? CADENCE : m.rh[b], c = chordAt(bar0 + b);
      for (let s = 0; s < 16; s++) {
        if (rh[s] !== 'x') continue;
        let len = 1; while (s + len < 16 && rh[s + len] === '-') len++;
        d = clampD(d + m.moves[b * 16 + s]);
        if (s % 4 === 0) d = snap(d, c);
        if (cadence && b === 1 && s === 8) d = snap(d < 3 ? 0 : 7, 0);
        out.push({ step: (bar0 + b) * 16 + s, len, d });
      }
    }
    return d;
  };
  const phrase = () => {
    const A = motif(), B = motif(), out = [];
    let d = snap(4, chordAt(0));
    play(A, 0, d, false, out); d = play(A, 2, snap(d, chordAt(2)), false, out);
    play(B, 4, snap(d, chordAt(4)), false, out); play(A, 6, snap(4, chordAt(6)), true, out);
    return out;
  };
  const pA = phrase(), pB = phrase();
  const lead = [...pA, ...pB.map(n => ({ ...n, step: n.step + 128 })), ...pA.map(n => ({ ...n, step: n.step + 256 }))];
  return { lead, total: 4 * bars * 16, sc };
}

// instruments: note number, when, length (seconds), volume
const INST = {
  flute: (m, t, len, v, bus) => tone('sine', hz(m), hz(m), len, v * 0.8, { at: t, attack: 0.04, hold: len * 0.5, release: len * 0.6, vib: 5, vibAmt: 0.008, bus, echo: 0.35 }),
  bell: (m, t, len, v, bus) => { tone('sine', hz(m), hz(m), Math.max(0.6, len * 1.5), v * 0.75, { at: t, bus, echo: 0.5 }); tone('sine', hz(m) * 2.76, hz(m) * 2.76, 0.25, v * 0.18, { at: t, bus, echo: 0.5 }); },
  chip: (m, t, len, v, bus) => tone('square', hz(m), hz(m), len, v * 0.32, { at: t, attack: 0.008, hold: len * 0.4, release: len * 0.5, filter: { f: 2600 }, bus, echo: 0.15 }),
  pluck: (m, t, len, v, bus) => tone('triangle', hz(m), hz(m), Math.min(0.5, len + 0.15), v * 0.85, { at: t, attack: 0.003, filter: { f: 3200, to: 900 }, bus, echo: 0.2 }),
  marimba: (m, t, len, v, bus) => { tone('sine', hz(m), hz(m), 0.35, v * 0.9, { at: t, attack: 0.002, bus, echo: 0.2 }); tone('sine', hz(m) * 4, hz(m) * 4, 0.05, v * 0.15, { at: t, bus }); },
  organ: (m, t, len, v, bus) => [1, 2, 3].forEach((h, i) => tone('sine', hz(m) * h, hz(m) * h, len, v * [0.5, 0.25, 0.12][i], { at: t, attack: 0.03, hold: len * 0.6, release: len * 0.5, vib: 5.5, vibAmt: 0.006, bus, echo: 0.5 })),
  brass: (m, t, len, v, bus) => { tone('sawtooth', hz(m), hz(m), len, v * 0.3, { at: t, attack: 0.02, hold: len * 0.5, release: len * 0.5, filter: { f: 700, to: 2200 }, bus, echo: 0.25 }); tone('sawtooth', hz(m), hz(m), len, v * 0.2, { at: t, attack: 0.02, hold: len * 0.5, release: len * 0.5, detune: 9, filter: { f: 900 }, bus }); },
  // pads (a chord for the bar)
  warm: (ms, t, len, v, bus) => ms.forEach(m => tone('triangle', hz(m), hz(m), len, v * 0.16, { at: t, attack: 0.3, hold: len * 0.5, release: len * 0.6, bus, echo: 0.4 })),
  strings: (ms, t, len, v, bus) => ms.forEach(m => [-7, 7].forEach(dt => tone('sawtooth', hz(m), hz(m), len, v * 0.06, { at: t, attack: 0.4, hold: len * 0.5, release: len * 0.6, detune: dt, filter: { f: 1100 }, bus, echo: 0.5 }))),
  choir: (ms, t, len, v, bus) => ms.forEach(m => tone('triangle', hz(m), hz(m), len, v * 0.15, { at: t, attack: 0.35, hold: len * 0.5, release: len * 0.6, vib: 4.5, vibAmt: 0.01, bus, echo: 0.6 })),
  // basses
  round: (m, t, len, v, bus) => tone('sine', hz(m), hz(m), Math.max(0.3, len), v * 0.9, { at: t, attack: 0.01, release: Math.max(0.3, len), bus }),
  bpluck: (m, t, len, v, bus) => tone('triangle', hz(m), hz(m), 0.3, v * 0.9, { at: t, filter: { f: 1200, to: 300 }, bus }),
  synth: (m, t, len, v, bus) => tone('sawtooth', hz(m), hz(m), Math.min(0.25, len), v * 0.35, { at: t, filter: { f: 600, to: 200, q: 4 }, bus }),
};
const DRUM = {
  k: (t, v, bus) => tone('sine', 150, 45, 0.2, v * 0.9, { at: t, bus }),
  s: (t, v, bus) => { noise(0.12, v * 0.35, { at: t, f: 1800, q: 0.7, bus }); tone('triangle', 220, 160, 0.08, v * 0.25, { at: t, bus }); },
  h: (t, v, bus) => noise(0.035, v * 0.16, { at: t, type: 'highpass', f: 7000, bus }),
  sh: (t, v, bus) => noise(0.05, v * 0.12, { at: t, type: 'highpass', f: 5500, attack: 0.015, bus }),
  t: (t, v, bus) => tone('sine', 1250, 1150, 0.04, v * 0.2, { at: t, bus }),   // a woodblock tick
  b: (t, v, bus) => tone('sine', Math.random() < 0.5 ? 330 : 240, 200, 0.12, v * 0.4, { at: t, bus }),   // bongos
  m: (t, v, bus) => tone('sine', 140, 80, 0.25, v * 0.5, { at: t, bus }),   // toms
};

let cur = null, want = undefined;
function schedule() {
  if (!live() || !cur) return;
  const S = cur.S, st = 60 / S.bpm / 4;
  while (cur.next < ac.currentTime + 0.15) {
    const i = cur.step, t = cur.next, bar = Math.floor(i / 16) % 8, s = i % 16, part = Math.floor(i / 128);
    const c = S.prog[bar % S.prog.length], sc = cur.C.sc, root = S.root;
    const vol = S.soft ? 0.7 : 1, quiet = part === 3;
    // the tune
    if (!quiet) for (const n of cur.byStep[i] || []) INST[S.lead === 'pluck' ? 'pluck' : S.lead](root + 12 + deg(sc, n.d), t, n.len * st * 0.95, 0.5 * vol, cur.bus);
    // chords
    const chord = [c, c + 2, c + 4].map(d => root + deg(sc, d) - (deg(sc, c) > 5 ? 12 : 0));
    if (S.pad === 'arp' || S.pad === 'harpsi') { if (s % 2 === 0) { const k = [0, 1, 2, 1][(s / 2) % 4]; INST.pluck(chord[k] + (S.pad === 'arp' ? 12 : 0), t, st * 1.5, (quiet ? 0.45 : 0.3) * vol, cur.bus); } }
    else if (S.pad !== 'none' && s === 0) INST[S.pad](chord, t, st * 16, (quiet ? 1.2 : 0.9) * vol, cur.bus);
    // bass
    const bp = S.bassPat[s];
    if (bp !== '.' && bp !== '-') {
      let m = root - (root >= 58 ? 24 : 12) + deg(sc, c);
      if (deg(sc, c) > 5) m -= 12;
      if (bp === 'o') m += 12;
      if (S.bass === 'walk') m += [0, 4, 7, 9][s / 4 | 0] - (s >= 12 ? 0 : 0);
      INST[S.bass === 'pluck' || S.bass === 'walk' ? 'bpluck' : S.bass](m, t, st * 3, 0.55 * vol, cur.bus);
    }
    // drums (the quiet part keeps only the light ones)
    for (const d in S.drums) if (S.drums[d][s] === 'x' && !(quiet && (d === 'k' || d === 's' || d === 'm'))) DRUM[d](t, 0.8 * vol, cur.bus);
    cur.step = (i + 1) % cur.C.total;
    cur.next += st * (s % 2 === 0 ? 1 + (S.swing || 0) : 1 - (S.swing || 0));
  }
}
const composed = {};
// Play a tune by name (null for none). Calling it again with the same name changes nothing.
export function playMusic(name) {
  if (name === want) return; want = name;
  if (!ac) return;   // (starts with the first tap: unlockAudio)
  startWanted();
}
function startWanted() {
  if (cur) { const old = cur.bus; old.gain.setTargetAtTime(0.0001, ac.currentTime, 0.35); setTimeout(() => old.disconnect(), 2500); cur = null; }
  if (!want || !SONGS[want]) return;
  const S = SONGS[want], C = composed[want] || (composed[want] = compose(S));
  const byStep = {}; for (const n of C.lead) (byStep[n.step] = byStep[n.step] || []).push(n);
  const bus = ac.createGain(); bus.gain.setValueAtTime(0.0001, ac.currentTime); bus.gain.setTargetAtTime(1, ac.currentTime + 0.1, 0.4); bus.connect(musicBus);
  cur = { S, C, byStep, bus, step: 0, next: ac.currentTime + 0.12, name: want };
}