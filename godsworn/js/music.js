// ============================================================
// music.js — the score, the air, and the voices
// ============================================================
// All made as it plays, through the same synth as fx.js:
//   the score     a slow generative piece in D minor: an organ-ish pad, a low
//                 bass, a few bell notes now and then. Its mood follows the
//                 game: day, night, the hall at meals, danger (out after
//                 curfew, being watched, being hunted), the title, the end.
//   the air       wind outside (louder at night and in storms), rain on the
//                 stones (muffled indoors), a low room tone within
//   the voices    as someone's words appear, a soft murmur in their voice:
//                 each student has their own pitch
//
//   GW.music.update(dt, mode)   every frame
//   GW.music.voice(st, ch)      one letter of someone's line
//   GW.music.thunder()          for a storm

GW.music = (function () {
  const api = {};
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  let A = null, bus = null, airBus = null, beds = null;
  api.musicOn = () => GW.state.settings.music !== false;
  api.setMusic = function (on) {
    GW.state.settings.music = !!on;
    if (bus) bus.gain.setTargetAtTime(on ? LEVEL : 0, A.ctx.currentTime, 0.4);
  };
  const LEVEL = 0.2;

  function ready() {
    const a = GW.fx.audio();
    if (!a) return null;
    if (A && A.ctx === a.ctx) return A;
    A = a;
    bus = A.ctx.createGain(); bus.gain.value = api.musicOn() ? LEVEL : 0;
    const warm = A.ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 2400;
    bus.connect(warm); warm.connect(A.master);
    const send = A.ctx.createGain(); send.gain.value = 0.7; bus.connect(send); send.connect(A.wet);
    airBus = A.ctx.createGain(); airBus.gain.value = 1; airBus.connect(A.master);
    beds = { wind: bed(500, "lowpass", 0.7), rain: bed(1600, "bandpass", 0.6), room: bed(160, "lowpass", 1) };
    return A;
  }
  // a bed: endless noise through a filter, at a level we steer
  function bed(f, type, q) {
    const s = A.ctx.createBufferSource(); s.buffer = A.noise; s.loop = true;
    const fl = A.ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = A.ctx.createGain(); g.gain.value = 0;
    s.connect(fl); fl.connect(g); g.connect(airBus);
    s.start(0, Math.random());
    return { s, fl, g, base: f };
  }

  // ---------- one note of the score ----------
  function note(f, t, dur, gain, o) {
    o = o || {};
    const c = A.ctx, os = c.createOscillator(), g = c.createGain();
    os.type = o.type || "triangle"; os.frequency.value = f;
    if (o.detune) os.detune.value = o.detune;
    const att = o.attack || 0.02, rel = o.release || dur * 0.6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + att);
    g.gain.setValueAtTime(gain, t + Math.max(att, dur - rel));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = g;
    if (o.lowpass) { const fl = c.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = o.lowpass; g.connect(fl); out = fl; }
    os.connect(g); out.connect(bus);
    os.start(t); os.stop(t + dur + 0.1);
  }

  // ---------- moods ----------
  // chords as MIDI notes (root first); D minor and its neighbours
  const Dm = [50, 57, 62, 65], Bb = [46, 58, 62, 65], F = [41, 57, 60, 65], C = [48, 55, 60, 64], Gm = [43, 58, 62, 67], A7 = [45, 57, 61, 64], Am = [45, 57, 60, 64];
  const SCALE = [62, 64, 65, 67, 69, 70, 72, 74, 76, 77];
  const MOODS = {
    title:  { chords: [Dm, Bb, F, C, Gm, Bb, A7, Dm], len: 7, pad: 0.05, bell: 0.3, bass: 0.09 },
    day:    { chords: [Dm, Bb, F, C], len: 6.5, pad: 0.035, bell: 0.22, bass: 0.07 },
    hall:   { chords: [F, C, Dm, Bb], len: 5.5, pad: 0.04, bell: 0.35, bass: 0.08 },
    night:  { chords: [Dm, Gm, Dm, A7], len: 9, pad: 0.03, bell: 0.1, bass: 0.08, low: true },
    danger: { chords: [Dm, Dm, Bb, A7], len: 4.5, pad: 0.025, bell: 0, bass: 0.1, low: true, pulse: true },
    ending: { chords: [Dm, Am, Bb, Dm], len: 9, pad: 0.04, bell: 0.15, bass: 0.08 },
    hush:   { chords: [Dm], len: 8, pad: 0, bell: 0, bass: 0 },
  };
  let mood = "title", step = 0, nextChord = 0, nextBeat = 0, nextPulse = 0, lastNote = 66;
  function moodNow(mode) {
    if (mode === "title" || mode === "create") return "title";
    if (mode === "ended") return "ending";
    if (mode === "lesson") return "hush";
    const s = GW.state, B = GW.school && GW.school.B, blk = GW.clock.blockIndex(s.minutes);
    const watched = GW.staff && GW.staff.suspicion > 0.25;
    const hunted = s.blood && s.blood.intent && s.blood.intent.from <= s.day;
    if (watched || (hunted && GW.sky.night > 0.5)) return "danger";
    if (B && blk === B.curfew) return GW.world.current.id === "quad" ? "danger" : "night";
    if (GW.sky.night > 0.6) return "night";
    if (GW.world.current.id === "hall") return "hall";
    return "day";
  }
  function score(now) {
    const M = MOODS[mood];
    if (now >= nextChord - 0.25) {
      const t = Math.max(now + 0.05, nextChord), ch = M.chords[step % M.chords.length], L = M.len;
      if (M.pad) for (let i = 1; i < ch.length; i++) {
        const n = ch[i] - (M.low ? 12 : 0);
        note(midi(n), t, L + 2.2, M.pad, { attack: 1.6, release: 2.4, detune: (i - 2) * 6, lowpass: M.low ? 700 : 1100 });
        note(midi(n), t, L + 2.2, M.pad * 0.6, { type: "sine", attack: 2, release: 2.4, detune: -(i - 2) * 9 });
      }
      if (M.bass) note(midi(ch[0] - 12), t, L + 1, M.bass, { type: "sine", attack: 0.8, release: 2 });
      step++; nextChord = t + L;
    }
    if (M.bell && now >= nextBeat - 0.2) {
      const t = Math.max(now + 0.05, nextBeat);
      if (Math.random() < M.bell) {
        // a slow, wandering line of bell notes
        let i = SCALE.indexOf(lastNote); if (i < 0) i = 2;
        i = GW.clamp(i + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)], 0, SCALE.length - 1);
        lastNote = SCALE[i];
        const f = midi(lastNote + (mood === "night" ? -12 : 0));
        note(f, t, 2.4, 0.05, { type: "sine", attack: 0.005, release: 2.3 });
        note(f * 2.76, t, 0.8, 0.012, { type: "sine", attack: 0.005, release: 0.75 });
      }
      nextBeat = t + 1.6;
    }
    if (M.pulse && now >= nextPulse - 0.1) {
      const t = Math.max(now + 0.05, nextPulse);
      // a heartbeat: lub, dub
      note(52, t, 0.25, 0.2, { type: "sine", attack: 0.005, release: 0.22 });
      note(46, t + 0.22, 0.3, 0.14, { type: "sine", attack: 0.005, release: 0.26 });
      nextPulse = t + (GW.staff && GW.staff.suspicion > 0.6 ? 0.62 : 0.95);
    }
  }

  // ---------- the air ----------
  let airT = 0;
  function air(dt) {
    airT -= dt;
    if (airT > 0) return;
    airT = 0.25;
    const c = A.ctx, now = c.currentTime, W = GW.weather ? GW.weather.now() : { rain: 0, wind: 0.3 };
    const inside = GW.world.current && GW.world.current.indoor, night = GW.sky.night;
    const gust = 0.75 + 0.5 * Math.sin(now * 0.37) * Math.sin(now * 0.11 + 1);
    const wind = (0.018 + 0.03 * W.wind + 0.012 * night) * gust * (inside ? 0.25 : 1);
    beds.wind.g.gain.setTargetAtTime(wind, now, 0.6);
    beds.wind.fl.frequency.setTargetAtTime((inside ? 260 : 420 + 260 * W.wind) * (0.8 + 0.3 * gust), now, 0.6);
    beds.rain.g.gain.setTargetAtTime(W.rain * (inside ? 0.035 : 0.09), now, 0.8);
    beds.rain.fl.frequency.setTargetAtTime(inside ? 500 : 1600, now, 0.3);
    beds.room.g.gain.setTargetAtTime(inside ? 0.05 : 0, now, 0.8);
  }
  api.thunder = function (far) {
    if (!ready()) return;
    const c = A.ctx, t = c.currentTime + (far ? 1.2 : 0.3);
    const s = c.createBufferSource(); s.buffer = A.noise; s.playbackRate.value = 0.35;
    const fl = c.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = 220;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(far ? 0.25 : 0.55, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    s.connect(fl); fl.connect(g); g.connect(airBus); const w = c.createGain(); w.gain.value = 0.6; g.connect(w); w.connect(A.wet);
    s.start(t); s.stop(t + 3.4);
  };

  // ---------- voices ----------
  // each student speaks at their own pitch; the Provost and the masters lower
  const FORMANT = { a: 800, e: 520, i: 320, o: 480, u: 360, y: 340 };
  let lastVoice = 0;
  api.voice = function (st, ch) {
    if (!ready() || !GW.fx.soundOn()) return;
    const v = FORMANT[ch.toLowerCase()];
    if (!v) return;
    const c = A.ctx, now = c.currentTime;
    if (now - lastVoice < 0.075) return;
    lastVoice = now;
    const base = st ? (st.gender === "f" ? 205 : st.gender === "m" ? 112 : 160) * (1 + ((st.id * 37) % 23) / 60) : 92;
    const os = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain();
    os.type = "sawtooth"; os.frequency.value = base * (0.94 + Math.random() * 0.12);
    os.frequency.exponentialRampToValueAtTime(base * (0.9 + Math.random() * 0.1), now + 0.09);
    fl.type = "bandpass"; fl.frequency.value = v; fl.Q.value = 4;
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.06, now + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    os.connect(fl); fl.connect(g); g.connect(A.master);
    os.start(now); os.stop(now + 0.12);
  };

  api.update = function (dt, mode) {
    if (!ready()) return;
    const want = moodNow(mode);
    if (want !== mood) {
      // a new mood starts on the next chord; danger can't wait
      mood = want; step = 0;
      if (want === "danger") nextChord = A.ctx.currentTime + 0.1;
    }
    if (api.musicOn()) score(A.ctx.currentTime);
    air(dt);
  };
  api.mood = () => mood;
  return api;
})();
