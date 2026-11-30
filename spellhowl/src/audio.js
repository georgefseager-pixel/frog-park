/* WebAudio chiptune: no audio files. Pulse waves with 12.5/25/50% duty (PeriodicWave), a triangle
 * bass, noise drums, a look-ahead step sequencer, and synthesized SFX. Starts on the first user
 * gesture (browsers require it). All songs are original. */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  const A = { ctx: null, muted: false, song: null, enraged: false };
  let master, musicBus, sfxBus, noiseBuf, waves = {};

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function pulseWave(ctx, duty) {
    const n = 64, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    return ctx.createPeriodicWave(re, im);
  }

  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = A.ctx = new AC();
    master = ctx.createGain(); master.gain.value = A.muted ? 0 : 0.55;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.42; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
    waves = { 12: pulseWave(ctx, 0.125), 25: pulseWave(ctx, 0.25), 50: pulseWave(ctx, 0.5) };
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let x = 0x1234;   // LFSR-style noise, like the NES noise channel
    for (let i = 0; i < d.length; i++) { x ^= x << 7; x ^= x >> 9; x ^= x << 8; x &= 0xffff; d[i] = (x / 32768) - 1; }
    if (A.pending) { const p = A.pending; A.pending = null; A.play(p); }
  };

  A.setMuted = function (m) {
    A.muted = m;
    if (master) master.gain.setTargetAtTime(m ? 0 : 0.55, A.ctx.currentTime, 0.02);
  };

  /* ---------- voices ---------- */
  function tone(bus, t, freq, dur, { type = 50, vol = 0.2, attack = 0.004, release = 0.05, slide = 0, vib = 0 } = {}) {
    const ctx = A.ctx;
    const o = ctx.createOscillator();
    if (type === 'tri') o.type = 'triangle'; else if (type === 'sine') o.type = 'sine'; else o.setPeriodicWave(waves[type]);
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    if (vib) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = 6; lg.gain.value = freq * vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + release);
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, t + Math.max(attack, dur - release));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(bus, t, dur, { vol = 0.2, filter = 'highpass', freq = 6000, q = 0.7, sweep = 0 } = {}) {
    const ctx = A.ctx;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = filter; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(freq * sweep, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function kick(t, vol = 0.5) { tone(musicBus, t, 150, 0.14, { type: 'sine', vol, slide: 0.3, release: 0.1 }); }
  function snare(t, vol = 0.22) { noise(musicBus, t, 0.12, { vol, filter: 'bandpass', freq: 1800, q: 0.8 }); tone(musicBus, t, 220, 0.06, { type: 'tri', vol: vol * 0.8, slide: 0.6 }); }
  function hat(t, vol = 0.06, open = false) { noise(musicBus, t, open ? 0.12 : 0.035, { vol, filter: 'highpass', freq: 8000 }); }

  /* ---------- songs: steps are 16ths; melody in eighths (0 rest, -1 hold) ---------- */
  const CH = { Am: [57, 60, 64], F: [53, 57, 60], C: [48, 52, 55], G: [55, 59, 62], Dm: [50, 53, 57], E: [52, 56, 59], Em: [52, 55, 59], D: [50, 54, 57], Bb: [46, 50, 53] };
  const SONGS = {
    // battles: bouncy, bright, a little cheeky (C major)
    battle: {
      bpm: 150,
      chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'],
      lead: [
        72, -1, 76, 79, 84, -1, 79, 76,
        74, -1, 79, 74, 71, -1, 74, 79,
        76, -1, 72, 76, 81, -1, 79, 76,
        77, -1, 76, 74, 72, -1, -1, 0,
        79, -1, 79, 81, 79, -1, 76, 72,
        74, -1, 74, 76, 79, -1, -1, 74,
        77, -1, 81, 77, 76, -1, 72, 74,
        74, -1, 79, 83, 86, -1, -1, 0,
      ],
      drums: 'battle', leadType: 25, leadVol: 0.12, arpVol: 0.045, bassVol: 0.24,
    },
    // the village: a sunny stroll (F major)
    camp: {
      bpm: 96,
      chords: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'],
      lead: [
        77, -1, -1, 81, 79, -1, 77, -1,
        76, -1, 72, -1, 74, -1, 76, 0,
        77, -1, -1, 74, 81, -1, 79, -1,
        77, -1, -1, -1, 74, -1, -1, 0,
        72, -1, 77, -1, 81, -1, 84, -1,
        82, -1, 81, 79, 76, -1, 79, -1,
        77, -1, 74, 77, 82, -1, 81, 79,
        79, -1, -1, -1, 76, -1, -1, 0,
      ],
      drums: 'soft', leadType: 25, leadVol: 0.085, arpVol: 0.04, bassVol: 0.18,
    },
    // out in the long grass: a skipping adventure tune (G major)
    wild: {
      bpm: 116,
      chords: ['G', 'Em', 'C', 'D', 'G', 'Em', 'C', 'D'],
      lead: [
        79, -1, 83, -1, 86, -1, 83, 0,
        83, -1, 79, -1, 76, -1, -1, 0,
        76, -1, 79, -1, 84, -1, 83, 81,
        81, -1, -1, -1, 78, -1, -1, 0,
        79, -1, 81, 83, 86, -1, 88, -1,
        86, -1, 83, -1, 79, -1, 81, -1,
        79, -1, 76, -1, 72, -1, 76, 79,
        78, -1, -1, -1, 81, -1, -1, 0,
      ],
      drums: 'skip', leadType: 25, leadVol: 0.075, arpVol: 0.035, bassVol: 0.17,
    },
  };

  let seq = null;
  A.play = function (name) {
    if (!A.ctx) { A.pending = name; return; }
    if (A.song === name) return;
    A.stop();
    A.song = name;
    const song = SONGS[name];
    let step = 0, next = A.ctx.currentTime + 0.08;
    seq = setInterval(() => {
      const ctx = A.ctx;
      const spb = 60 / (song.bpm * (A.enraged && name === 'battle' ? 1.12 : 1)) / 4;   // seconds per 16th
      while (next < ctx.currentTime + 0.14) {
        const bar = Math.floor(step / 16) % song.chords.length, s = step % 16;
        const chord = CH[song.chords[bar]];
        // bass: octave-jumping eighths
        if (s % 2 === 0) {
          const root = chord[0] - 12;
          const pat = [0, 12, 7, 12, 0, 12, 7, 10];
          tone(musicBus, next, mtof(root + pat[(s / 2) % 8] - (pat[(s / 2) % 8] === 10 ? 0 : 0)), spb * 1.8, { type: 'tri', vol: song.bassVol, release: 0.02 });
        }
        // arpeggio: thin 12.5% pulse rolling over chord tones
        const arpNote = chord[[0, 1, 2, 1][s % 4]] + 12 + (s >= 8 ? 12 : 0);
        tone(musicBus, next, mtof(arpNote), spb * 0.9, { type: 12, vol: song.arpVol, release: 0.02 });
        // lead: eighths with holds
        if (s % 2 === 0) {
          const idx = (bar * 8 + s / 2) % song.lead.length;
          const n = song.lead[idx];
          if (n > 0) {
            let len = 1;
            while (song.lead[(idx + len) % song.lead.length] === -1 && len < 8) len++;
            tone(musicBus, next, mtof(n), spb * 2 * len * 0.95, { type: song.leadType, vol: song.leadVol, vib: len > 2 ? 0.006 : 0, release: 0.06 });
          }
        }
        // drums
        if (song.drums === 'battle') {
          if (s === 0 || s === 8 || s === 10) kick(next);
          if (s === 4 || s === 12) snare(next);
          if (s % 2 === 0) hat(next, 0.05);
          if (A.enraged && s % 2 === 1) hat(next, 0.03);
          if (s === 14 && bar % 2 === 1) snare(next, 0.12);
        } else if (song.drums === 'soft') {
          if (s === 0) kick(next, 0.25);
          if (s === 8) hat(next, 0.04, true);
        } else if (song.drums === 'skip') {
          if (s === 0 || s === 6) kick(next, 0.28);
          if (s === 8) snare(next, 0.08);
          if (s % 4 === 2) hat(next, 0.035);
        }
        next += spb; step++;
      }
    }, 25);
  };
  A.stop = function () { if (seq) clearInterval(seq); seq = null; A.song = null; };

  /* ---------- SFX ---------- */
  const now = () => A.ctx.currentTime + 0.005;
  const FX = {
    key(i = 0) { tone(sfxBus, now(), 1100 + (i % 5) * 60, 0.03, { type: 25, vol: 0.08, release: 0.02 }); },
    del() { tone(sfxBus, now(), 520, 0.04, { type: 25, vol: 0.08, slide: 0.7 }); },
    cast() {
      const t = now();
      [72, 76, 79, 84].forEach((m, i) => tone(sfxBus, t + i * 0.035, mtof(m), 0.06, { type: 25, vol: 0.12 }));
      noise(sfxBus, t, 0.25, { vol: 0.08, filter: 'bandpass', freq: 1200, sweep: 4, q: 1.2 });
    },
    impact(combo = 0) {
      const t = now(), p = Math.min(combo, 8);
      noise(sfxBus, t, 0.16, { vol: 0.28, filter: 'lowpass', freq: 3000, sweep: 0.2 });
      tone(sfxBus, t, mtof(52 + p * 2), 0.12, { type: 50, vol: 0.16, slide: 0.5 });
      if (combo > 1) tone(sfxBus, t + 0.05, mtof(76 + p * 2), 0.09, { type: 12, vol: 0.1 });
    },
    parry() {
      const t = now();
      tone(sfxBus, t, 2093, 0.18, { type: 12, vol: 0.14, release: 0.15 });
      tone(sfxBus, t + 0.04, 2637, 0.24, { type: 12, vol: 0.12, release: 0.2 });
      noise(sfxBus, t, 0.1, { vol: 0.2, filter: 'highpass', freq: 5000 });
    },
    windup() {
      const t = now();
      tone(sfxBus, t, 98, 0.85, { type: 50, vol: 0.14, slide: 0.75, vib: 0.05, release: 0.1 });
      tone(sfxBus, t, 392, 0.85, { type: 12, vol: 0.05, slide: 1.6, release: 0.1 });
    },
    bite() {
      const t = now();
      noise(sfxBus, t, 0.22, { vol: 0.35, filter: 'lowpass', freq: 1400, sweep: 0.3 });
      tone(sfxBus, t, 110, 0.2, { type: 50, vol: 0.2, slide: 0.4 });
      noise(sfxBus, t + 0.06, 0.08, { vol: 0.2, filter: 'bandpass', freq: 3000 });
    },
    invalid() { const t = now(); tone(sfxBus, t, 110, 0.08, { type: 50, vol: 0.13 }); tone(sfxBus, t + 0.1, 104, 0.1, { type: 50, vol: 0.13 }); },
    overload() {
      const t = now();
      tone(sfxBus, t, 220, 0.45, { type: 25, vol: 0.14, slide: 8 });
      [69, 73, 76, 81, 85, 88].forEach((m, i) => tone(sfxBus, t + 0.05 + i * 0.05, mtof(m), 0.1, { type: 12, vol: 0.1 }));
      noise(sfxBus, t, 0.5, { vol: 0.12, filter: 'bandpass', freq: 600, sweep: 10 });
    },
    swap() { const t = now(); tone(sfxBus, t, 900, 0.14, { type: 25, vol: 0.1, slide: 0.4 }); tone(sfxBus, t + 0.12, 360, 0.14, { type: 25, vol: 0.1, slide: 2.5 }); },
    hint() { const t = now(); tone(sfxBus, t, mtof(84), 0.12, { type: 12, vol: 0.1 }); tone(sfxBus, t + 0.08, mtof(91), 0.2, { type: 12, vol: 0.1 }); },
    enrage() { const t = now(); noise(sfxBus, t, 0.6, { vol: 0.25, filter: 'lowpass', freq: 900, sweep: 0.5 }); tone(sfxBus, t, 73, 0.6, { type: 50, vol: 0.18, vib: 0.08 }); },
    door() { const t = now(); noise(sfxBus, t, 0.12, { vol: 0.12, filter: 'lowpass', freq: 900 }); tone(sfxBus, t, 160, 0.1, { type: 'tri', vol: 0.15, slide: 0.7 }); },
    notice() { const t = now(); tone(sfxBus, t, mtof(84), 0.07, { type: 12, vol: 0.12 }); tone(sfxBus, t + 0.07, mtof(91), 0.12, { type: 12, vol: 0.12 }); },
    bindfull() { const t = now(); [76, 81, 84, 88, 93].forEach((m, i) => tone(sfxBus, t + i * 0.05, mtof(m), 0.18, { type: 12, vol: 0.09, vib: 0.01 })); },
    bindstart() {
      const t = now();
      tone(sfxBus, t, 55, 1.4, { type: 'tri', vol: 0.3, attack: 0.3, release: 0.6 });
      tone(sfxBus, t, mtof(69), 1.4, { type: 12, vol: 0.06, attack: 0.4, vib: 0.01 });
      tone(sfxBus, t + 0.2, mtof(76), 1.2, { type: 12, vol: 0.05, attack: 0.4, vib: 0.012 });
      noise(sfxBus, t, 1.2, { vol: 0.1, filter: 'bandpass', freq: 300, sweep: 6, q: 3 });
    },
    stun() {
      const t = now();
      tone(sfxBus, t, 180, 0.08, { type: 50, vol: 0.16, slide: 0.5 });
      [88, 84, 91, 86].forEach((m, i) => tone(sfxBus, t + 0.06 + i * 0.07, mtof(m), 0.06, { type: 12, vol: 0.08 }));
    },
    crack() { const t = now(); noise(sfxBus, t, 0.05, { vol: 0.18, filter: 'highpass', freq: 4000 }); tone(sfxBus, t, 900, 0.04, { type: 12, vol: 0.07, slide: 0.6 }); },
    crumble() {
      const t = now();
      for (let i = 0; i < 4; i++) noise(sfxBus, t + i * 0.06, 0.07, { vol: 0.16 - i * 0.03, filter: 'bandpass', freq: 2400 - i * 450, q: 1.5 });
      tone(sfxBus, t, 440, 0.3, { type: 25, vol: 0.08, slide: 0.35 });
    },
    heal() { const t = now(); [72, 76, 79].forEach((m, i) => tone(sfxBus, t + i * 0.06, mtof(m + 12), 0.1, { type: 12, vol: 0.09 })); },
    /* one note of a rising pentatonic scale per letter of a new name */
    chime(i = 0) {
      const S = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100, 103, 105], t = now(), m = S[Math.min(S.length - 1, i)];
      tone(sfxBus, t, mtof(m), 0.35, { type: 12, vol: 0.1, release: 0.3 });
      tone(sfxBus, t + 0.02, mtof(m + 12), 0.2, { type: 12, vol: 0.04, release: 0.18 });
    },
    levelup() { const t = now(); [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => tone(sfxBus, t + i * 0.06, mtof(m), 0.12, { type: 25, vol: 0.12 })); },
    select() { tone(sfxBus, now(), mtof(81), 0.06, { type: 25, vol: 0.1 }); },
    dissolve() { const t = now(); for (let i = 0; i < 10; i++) tone(sfxBus, t + i * 0.07, mtof(96 - i * 2), 0.08, { type: 12, vol: 0.06 }); },
    transition() { const t = now(); noise(sfxBus, t, 0.6, { vol: 0.2, filter: 'bandpass', freq: 400, sweep: 12, q: 2 }); tone(sfxBus, t, 110, 0.5, { type: 25, vol: 0.12, slide: 6 }); },
  };
  A.sfx = function (name, arg) { if (!A.ctx || A.muted) return; try { FX[name] && FX[name](arg); } catch (e) { /* never let audio break the game */ } };

  /* jingles stop the loop and play once */
  A.jingle = function (name) {
    if (!A.ctx) return;
    A.stop();
    const t = now(), q = 0.13;
    if (name === 'victory') {
      const mel = [[69, 1], [73, 1], [76, 1], [81, 3], [78, 1.5], [80, 1.5], [81, 6]];
      let at = t;
      for (const [m, l] of mel) { tone(musicBus, at, mtof(m + 12), q * l * 0.95, { type: 25, vol: 0.15, vib: l > 2 ? 0.008 : 0 }); tone(musicBus, at, mtof(m - 12), q * l * 0.95, { type: 'tri', vol: 0.25 }); at += q * l; }
      [[57, 61, 64]].forEach((c) => c.forEach((m) => tone(musicBus, at - q * 6, mtof(m + 12), q * 6, { type: 12, vol: 0.05 })));
    } else if (name === 'named') {
      // a music box: a rising arpeggio, a little turn, and a held chord with a twinkle on top
      const mel = [[72, 1], [76, 1], [79, 1], [84, 1], [83, 1], [79, 1], [81, 2], [84, 5]];
      let at = t;
      for (const [m, l] of mel) { tone(musicBus, at, mtof(m + 12), q * l * 0.9, { type: 12, vol: 0.11, release: 0.25 }); at += q * l; }
      [60, 64, 67, 72].forEach((m, i) => tone(musicBus, at - q * 5 + i * 0.03, mtof(m), q * 5, { type: 'tri', vol: 0.12 }));
      tone(musicBus, at - q * 3, mtof(108), q * 3, { type: 12, vol: 0.04, vib: 0.02 });
    } else if (name === 'levelup') {
      // a bright little fanfare
      const mel = [[67, 1], [72, 1], [76, 1], [79, 2], [76, 1], [79, 1], [84, 6]];
      let at = t;
      for (const [m, l] of mel) { tone(musicBus, at, mtof(m + 12), q * l * 0.95, { type: 25, vol: 0.14, vib: l > 2 ? 0.008 : 0 }); tone(musicBus, at, mtof(m - 12), q * l * 0.95, { type: 'tri', vol: 0.22 }); at += q * l; }
      [60, 64, 67].forEach((m) => tone(musicBus, at - q * 6, mtof(m + 12), q * 6, { type: 12, vol: 0.05 }));
    } else if (name === 'defeat') {
      const mel = [[76, 2], [74, 2], [72, 2], [71, 2], [69, 6]];
      let at = t;
      for (const [m, l] of mel) { tone(musicBus, at, mtof(m), q * 1.6 * l * 0.95, { type: 50, vol: 0.12, vib: 0.01 }); at += q * 1.6 * l; }
      tone(musicBus, t, mtof(45), at - t, { type: 'tri', vol: 0.22 });
    }
  };

  A.bus = () => master;   // for tests: measure output level
  SH.audio = A;
})(typeof window !== 'undefined' ? window : globalThis);
