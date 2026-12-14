// The music: light, plucky tunes made up on the spot, so no two days sound quite the same.
// Each season has its own key, pace and instrument; nights are slow and soft; drums come in
// when rabbits are on the way, and a tense beat plays through a raid. Notes are scheduled a
// little ahead on the sound clock, so the tune keeps time even when frames are uneven.

const midi = (n) => 440 * 2 ** ((n - 69) / 12);

// Chords are scale steps from the key note; melody notes are picked from the scale.
const STYLES = {
  spring: { root: 60, bpm: 100, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], lead: 'pluck', beat: 'block', swing: 0 },
  summer: { root: 65, bpm: 88, scale: [0, 2, 4, 7, 9, 11], chords: [[0, 4, 7], [4, 7, 11], [-3, 0, 4], [7, 11, 14]], lead: 'marimba', beat: 'shaker', swing: 0.18 },
  autumn: { root: 62, bpm: 84, scale: [0, 2, 3, 5, 7, 9, 10], chords: [[0, 3, 7], [5, 9, 12], [-2, 2, 5], [0, 3, 7]], lead: 'pluck', beat: 'shaker', swing: 0.1 },
  winter: { root: 57, bpm: 70, scale: [0, 3, 5, 7, 10], chords: [[0, 3, 7], [-4, 0, 3], [-9, -5, -2], [-2, 2, 5]], lead: 'bell', beat: null, swing: 0 },
};
const NIGHT = { bpm: 62, lead: 'bell', beat: null };
const RAID = { bpm: 126, scale: [0, 3, 5, 7, 8], chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]], lead: 'pluck', beat: 'raid', swing: 0 };

// Rhythms for a bar of eight quavers: 1 is a note, 2 a note held for two.
const RHYTHMS = [
  [1, 0, 1, 1, 2, 0, 1, 0], [2, 0, 1, 0, 1, 1, 2, 0], [1, 1, 1, 0, 2, 0, 0, 0], [1, 0, 1, 0, 1, 0, 1, 1],
  [2, 0, 2, 0, 1, 1, 1, 0], [1, 0, 0, 1, 1, 0, 2, 0], [1, 1, 2, 0, 1, 1, 2, 0],
];
const SPARSE = [[2, 0, 0, 0, 2, 0, 0, 0], [2, 0, 0, 0, 0, 0, 1, 0], [0, 0, 2, 0, 0, 0, 2, 0], [2, 0, 0, 0, 0, 0, 0, 0]];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export class Music {
  constructor(sound) {
    this.sound = sound;
    this.on = true;
    // Never chosen: music follows the sound setting, so a phone already muted stays quiet.
    try { const v = localStorage.getItem('froggy-music'); this.on = v === null ? !sound.muted : v !== '0'; } catch { /* storage can be blocked */ }
    this.bus = null;
    this.next = 0;     // sound-clock time of the next quaver
    this.step = 0;     // quavers since the tune began
    this.tune = null;
    this.mood = '';
    this.state = { season: 'spring', night: 0, raid: null, paused: false };
  }

  setOn(on) {
    this.on = on;
    try { localStorage.setItem('froggy-music', on ? '1' : '0'); } catch { /* ignore */ }
    if (this.bus) this.bus.gain.setTargetAtTime(on ? this.level() : 0, this.sound.ctx.currentTime, 0.3);
  }

  level() {
    const s = this.state;
    if (s.raid === 'on') return 0.36;
    return (s.paused ? 0.14 : 0.32) * (1 - 0.5 * s.night);
  }

  // The style for the moment: the season's, softer at night, or the raid's.
  style() {
    const s = this.state, base = STYLES[s.season] || STYLES.spring;
    if (s.raid === 'on') return { ...base, ...RAID, root: base.root - 3, key: 'raid' };
    if (s.night > 0.5) return { ...base, ...NIGHT, key: `${s.season}-night` };
    return { ...base, key: s.season };
  }

  // Called every frame with how things stand. Schedules the next fraction of a second of music.
  update(state) {
    Object.assign(this.state, state);
    const ctx = this.sound.ctx;
    if (!ctx || ctx.state !== 'running') return;
    if (!this.bus) {
      this.bus = ctx.createGain();
      this.bus.gain.value = 0;
      // A touch of echo makes the plucks sound like they are out in the meadow.
      const echo = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter();
      echo.delayTime.value = 0.33; fb.gain.value = 0.28; wet.gain.value = 0.22; lp.type = 'lowpass'; lp.frequency.value = 2200;
      this.bus.connect(ctx.destination);
      this.bus.connect(echo); echo.connect(lp).connect(fb).connect(echo); lp.connect(wet).connect(ctx.destination);
      this.next = ctx.currentTime + 0.1;
    }
    this.bus.gain.setTargetAtTime(this.on ? this.level() : 0, ctx.currentTime, 0.8);
    if (!this.on) { this.next = ctx.currentTime + 0.1; return; }
    if (this.next < ctx.currentTime) this.next = ctx.currentTime + 0.05; // after a stall, pick up from now
    const st = this.style();
    if (st.key !== this.mood) { this.mood = st.key; this.tune = null; this.step = 0; }
    while (this.next < ctx.currentTime + 0.3) {
      this.play(st, this.step, this.next);
      const q = 30 / st.bpm;
      // Swing: the on-beat quaver is a little long, the off-beat one short.
      this.next += q * (this.step % 2 === 0 ? 1 + st.swing : 1 - st.swing);
      this.step++;
    }
  }

  // A tune is an eight-bar phrase built from two-bar ideas, A A' B A, so it sounds like a song.
  makeTune(st) {
    const sparse = st.lead === 'bell' && st.bpm < 75;
    const idea = () => {
      const bars = [pick(sparse ? SPARSE : RHYTHMS), pick(sparse ? SPARSE : RHYTHMS)];
      let deg = Math.floor(Math.random() * st.scale.length);
      const notes = [];
      for (const r of bars) {
        for (const x of r) {
          if (x) {
            deg = Math.max(-2, Math.min(st.scale.length + 2, deg + pick([-2, -1, -1, 0, 1, 1, 2])));
            notes.push({ len: x, deg });
          } else notes.push(null);
        }
      }
      return notes;
    };
    const a = idea(), b = idea();
    const lift = a.map((n) => (n ? { ...n, deg: n.deg + 1 } : null));
    const home = a.map((n) => (n ? { ...n } : null));
    // The phrase ends on the key note.
    for (let i = home.length - 1; i >= 0; i--) if (home[i]) { home[i] = { len: 2, deg: 0 }; break; }
    return [...a, ...lift, ...b, ...home];
  }

  noteOf(st, deg, octave = 0) {
    const n = st.scale.length;
    const o = Math.floor(deg / n);
    const i = ((deg % n) + n) % n;
    return st.root + st.scale[i] + 12 * (o + octave);
  }

  play(st, step, t) {
    const bar = Math.floor(step / 8) % 8, q = step % 8, beat = 30 / st.bpm;
    if (step % 64 === 0) {
      // A new tune now and then; otherwise the same one again, so it can be hummed.
      if (!this.tune || Math.random() < 0.5) this.tune = this.makeTune(st);
    }
    const chord = st.chords[bar % st.chords.length];
    const night = st.key.endsWith('night');
    // Bass: the chord's root on the first beat, and its fifth halfway through the bar.
    if (q === 0) this.bass(midi(st.root - 24 + chord[0]), t, beat * (night ? 7 : 3.5), night ? 0.12 : 0.16);
    if (q === 4 && !night) this.bass(midi(st.root - 24 + chord[2] - 12 + (chord[2] < 12 ? 12 : 0)), t, beat * 3.5, 0.12);
    // A soft chord on the first beat of every other bar.
    if (q === 0 && bar % 2 === 0) for (const c of chord) this.pad(midi(st.root - 12 + c), t, beat * 15, night ? 0.018 : 0.022);
    // The tune.
    const n = this.tune && this.tune[bar * 8 + q];
    if (n) {
      const f = midi(this.noteOf(st, n.deg));
      const vol = night ? 0.07 : 0.09;
      if (st.lead === 'bell') this.bellNote(f * 2, t, vol * 0.8);
      else if (st.lead === 'marimba') this.marimba(f, t, beat * n.len * 1.6, vol);
      else this.pluck(f, t, beat * n.len * 1.8, vol);
    }
    // The beat.
    if (st.beat === 'block' && q % 2 === 1) this.click(t, q === 3 || q === 7 ? 0.05 : 0.03, 1800);
    if (st.beat === 'shaker' && q % 2 === 1) this.shake(t, 0.025);
    if (st.beat === 'raid') {
      if (q === 0 || q === 3 || q === 4 || (q === 6 && bar % 2)) this.drum(t, q === 0 ? 0.42 : 0.3);
      if (q % 2 === 1) this.shake(t, 0.03);
    }
    // Rabbits on the way: far-off thumping under the tune.
    if (this.state.raid === 'coming' && st.beat !== 'raid' && (q === 0 || q === 1)) this.drum(t, q === 0 ? 0.16 : 0.1);
  }

  // ---- instruments ----

  env(g, t, peak, dur, attack = 0.006) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  osc(type, f, t, dur, peak, attack, to = this.bus) {
    const c = this.sound.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    this.env(g, t, peak, dur, attack);
    o.connect(g).connect(to);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }

  // A plucked string: bright at first, mellowing as it rings.
  pluck(f, t, dur, vol) {
    const c = this.sound.ctx, lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3200, t);
    lp.frequency.exponentialRampToValueAtTime(700, t + Math.min(dur, 0.5));
    lp.connect(this.bus);
    this.osc('triangle', f, t, dur, vol, 0.004, lp);
    this.osc('sawtooth', f * 1.003, t, dur * 0.6, vol * 0.22, 0.004, lp);
  }

  // A wooden bar: a round note with a quick knock on top.
  marimba(f, t, dur, vol) {
    this.osc('sine', f, t, Math.min(dur, 0.9), vol * 1.2, 0.003);
    this.osc('sine', f * 4, t, 0.06, vol * 0.25, 0.002);
  }

  // A little glass bell for winter and night.
  bellNote(f, t, vol) {
    this.osc('sine', f, t, 1.6, vol, 0.004);
    this.osc('sine', f * 2.76, t, 0.5, vol * 0.18, 0.003);
  }

  bass(f, t, dur, vol) {
    this.osc('sine', f, t, dur, vol, 0.02);
    this.osc('triangle', f * 2, t, dur * 0.5, vol * 0.15, 0.02);
  }

  pad(f, t, dur, vol) {
    this.osc('sine', f, t, dur, vol, 0.6);
  }

  click(t, vol, f) {
    this.osc('triangle', f, t, 0.04, vol, 0.002);
  }

  shake(t, vol) {
    const c = this.sound.ctx, src = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = this.sound.noise;
    hp.type = 'highpass'; hp.frequency.value = 6500;
    this.env(g, t, vol, 0.06, 0.004);
    src.connect(hp).connect(g).connect(this.bus);
    src.start(t, Math.random() * 0.4); src.stop(t + 0.1);
  }

  drum(t, vol) {
    const c = this.sound.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
    this.env(g, t, vol, 0.22, 0.004);
    o.connect(g).connect(this.bus);
    o.start(t); o.stop(t + 0.3);
  }
}
