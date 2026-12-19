'use strict';
// Music: a little chiptune band made in code (WebAudio), so there are no music files to load.
// Every song is a short loop of chords, a bassline, an arpeggio and a tune, plus drums. As a run goes on the
// band builds up (MUSIC_LEVELS): it starts with just bass and a heartbeat kick, then hats and the arpeggio come
// in, then the tune, then fills and harmony, then a key change, and for the last two minutes it plays faster and
// higher. Bosses get their own theme, in the stage's key. Changes wait for the start of a bar, so they're in time.

const MIDI = n => 440 * Math.pow(2, (n - 69) / 12);
const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11],
  harm: [0, 2, 3, 5, 7, 8, 11], phryg: [0, 1, 3, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10],
};
// Drums, one character per 16th note (a bar is 16). k kick, s snare, h hat (8ths), h2 hat (16ths), o open hat.
const GROOVES = {
  rock:   { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', h2: 'xxxxxxxxxxxxxxxx', o: '..............x.' },
  four:   { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', h2: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  funk:   { k: 'x..x..x...x..x..', s: '....x..x.x..x...', h: 'x.xxx.xxx.xxx.xx', h2: 'xxxxxxxxxxxxxxxx', o: '......x.......x.' },
  bounce: { k: 'x...x..x..x.x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', h2: 'xxxxxxxxxxxxxxxx', o: '..x.......x.....' },
  spook:  { k: 'x..x....x..x....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', h2: 'xxxxxxxxxxxxxxxx', o: '......x.......x.' },
  gallop: { k: 'x.xx..xxx.xx..x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', h2: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
};
// Songs. key: the tune's home note (MIDI). prog: one chord per bar, as scale degrees (0 = home).
// bass: per 16th, r root, t third, f fifth, o octave, - hold, . rest. arp: per 16th, chord tone 0-3, . rest.
// lead: phrases of two bars in 8th notes: scale degrees (0 home, 7 an octave up, -1 below), - hold, . rest.
const SONGS = {
  title: { name: 'Rae Rabbit', key: 72, scale: 'major', bpm: 120, groove: 'bounce', prog: [0, 4, 5, 3], pad: true,
    bass: 'r.or.or.r.or.fo.', arp: '0.1.2.1.3.2.1.2.',
    lead: ['4 - 4 5 4 2 0 2 1 - - 4 6 - 4 -', '2 - 0 2 5 - 4 2 3 - 5 - 7 - 6 5',
           '4 - 4 5 4 2 0 2 1 - 2 - 4 - 1 -', '0 - 2 - 5 4 2 0 3 - 2 - 1 - - .'] },
  house: { name: 'Tiptoe House', key: 65, scale: 'major', bpm: 124, groove: 'rock', swing: 0.14, prog: [0, 3, 0, 4],
    bass: 'r.f.o.f.r.f.o.t.', arp: '0.2.1.2.0.2.1.2.',
    lead: ['0 . 2 . 4 . 2 4 5 . 3 . 5 . 7 -', '7 . 6 . 4 . 2 . 1 . 4 . 6 - 4 .',
           '0 . 2 . 4 . 2 4 5 . 3 . 5 . 7 -', '7 . 6 . 7 . 9 - 8 - 6 - 4 - - .'] },
  garden: { name: 'Sunny Side Up', key: 67, scale: 'major', bpm: 136, groove: 'four', prog: [3, 4, 0, 5],
    bass: 'r.o.r.o.r.o.r.o.', arp: '0.1.2.1.0.1.2.3.',
    lead: ['5 - 3 5 7 - 5 3 4 - 6 - 8 - 6 4', '7 - 4 - 2 4 7 9 9 - 7 - 5 - - .',
           '5 - 3 5 7 - 5 3 4 - 6 - 8 - 6 4', '7 - 9 - 11 - 9 7 5 - 4 - 2 - - .'] },
  kitchen: { name: 'Kitchen Funk', key: 62, scale: 'dorian', bpm: 112, groove: 'funk', swing: 0.18, prog: [0, 3, 0, 3],
    bass: 'r..ro..r.r.fo.t.', arp: '0..2..1.0..2..3.',
    lead: ['7 . 7 9 . 7 6 4 5 . 3 - 5 6 7 .', '4 - 6 4 2 - 0 . 3 . 5 . 7 9 8 7'] },
  bath: { name: 'Bubble Trouble', key: 70, scale: 'lydian', bpm: 128, groove: 'bounce', prog: [0, 1, 5, 4],
    bass: 'r..o..r.f..o..r.', arp: '0.1.2.3.2.1.0.1.',
    lead: ['4 7 9 7 4 - 2 - 3 5 8 5 3 - 1 -', '5 - 7 - 9 - 11 - 10 - 8 - 6 - 4 -'] },
  graveyard: { name: 'Graveyard Shuffle', key: 69, scale: 'harm', bpm: 138, groove: 'spook', prog: [0, 5, 3, 4], pad: true,
    bass: 'r.o.r.o.r.o.f.t.', arp: '0.1.2.1.0.1.2.1.',
    lead: ['4 - 3 2 4 - 7 - 5 - 4 5 7 - 5 -', '3 - 5 - 7 - 8 7 6 - 4 - 6 - - .'] },
  // Deck the Halls (traditional, public domain), with sleigh bells for hats
  xmas: { name: 'Deck the Frogs', key: 65, scale: 'major', bpm: 132, groove: 'four', bells: true, pad: true,
    prog: [0, 0, 4, 0, 0, 0, 4, 0, 4, 4, 0, 4, 0, 0, 4, 0],
    bass: 'r.o.f.o.r.o.f.t.', arp: '0.1.2.1.0.1.2.1.',
    lead: ['4 - - 3 2 - 1 - 0 - 1 - 2 - 0 -', '1 2 3 1 2 - - 1 0 - -1 - 0 - - .', '4 - - 3 2 - 1 - 0 - 1 - 2 - 0 -', '1 2 3 1 2 - - 1 0 - -1 - 0 - - .',
           '1 - - 2 3 - 1 - 2 - - 3 4 - 1 -', '2 3 4 - 2 3 4 - 5 6 7 6 5 - 4 -', '4 - - 3 2 - 1 - 0 - 1 - 2 - 0 -', '1 2 3 1 2 - - 1 0 - -1 - 0 - - .'] },
  // a hillbilly hoedown for the bunny uprising: a galloping beat and a fiddly tune
  rabbit: { name: 'Hare Raiser', key: 67, scale: 'mixo', bpm: 144, groove: 'gallop', swing: 0.08, prog: [0, 6, 3, 0],
    bass: 'r.f.r.f.r.f.o.f.', arp: '0.1.2.1.0.1.2.3.',
    lead: ['0 2 4 2 4 5 7 - 6 4 6 - 7 - 4 -', '3 5 7 5 4 2 0 - 1 2 4 2 0 - - .',
           '0 2 4 2 4 5 7 - 9 - 7 6 7 - 9 -', '10 - 9 7 6 - 4 2 0 2 4 2 0 - - .'] },
  boss: { name: 'Big Frog', key: 64, scale: 'phryg', bpm: 152, groove: 'gallop', prog: [0, 1, 0, 6], boss: true,
    bass: 'r.r.r.r.o.r.r.r.', arp: '0.2.1.2.0.2.1.2.',
    lead: ['0 0 1 0 2 - 1 0 1 - 3 - 5 - 3 1', '7 - 6 - 7 - 9 - 8 - 6 - 3 - 1 -'] },
};
// How full the band is, by time into the run (seconds): 0 bass + kick, 1 hats + arpeggio, 2 the tune,
// 3 fills and harmony, 4 key change and busier hats, 5 the last stretch, faster and an octave up.
const MUSIC_LEVELS = [0, 40, 120, 330, 600, 780];

const Music = {
  on: true, ctx: null, song: null, want: null, level: 0, wantLevel: 0, step: 0, nextT: 0, timer: null, tempo: 1, key: 0,

  // The sound graph: voices -> bus -> lowpass (for ducking) -> compressor -> volume, plus an echo for the tune
  setup() {
    if (this.ctx || !Sfx.ctx) return !!this.ctx;
    const c = this.ctx = Sfx.ctx;
    this.vol = c.createGain(); this.vol.gain.value = 0; this.vol.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(this.vol);
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.connect(comp);
    this.bus = c.createGain(); this.bus.connect(this.lp);
    this.echo = c.createDelay(1); this.echoFb = c.createGain(); this.echoFb.gain.value = 0.28;
    const echoOut = c.createGain(); echoOut.gain.value = 0.35;
    this.echo.connect(this.echoFb); this.echoFb.connect(this.echo); this.echo.connect(echoOut); echoOut.connect(this.bus);
    this.waves = {};
    for (const duty of [0.125, 0.25, 0.5]) { // NES-style pulse waves
      const n = 40, re = new Float32Array(n), im = new Float32Array(n);
      for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * duty);
      this.waves[duty] = c.createPeriodicWave(re, im);
    }
    const len = c.sampleRate; this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.timer = setInterval(() => this.tick(), 40);
    this.sync();
    return true;
  },
  // Volume follows the sound / music switches
  sync() {
    if (!this.vol) return;
    const v = this.on && !Sfx.muted ? 0.24 : 0, t = this.ctx.currentTime;
    this.vol.gain.cancelScheduledValues(t); this.vol.gain.setTargetAtTime(v, t, 0.05);
  },
  setOn(on) { this.on = on; try { localStorage.setItem('surv.music', on ? '' : 'off'); } catch (_) {} this.sync(); },
  // Pick a song (it starts on the next bar) and how full the band is
  play(id, level = 0, now) {
    this.want = id; this.wantLevel = level;
    if (now) { this.key = 0; this.tempo = 1; }
    if (!this.setup()) return;
    if (!this.song || (now && this.song !== SONGS[id])) { this.song = null; this.begin(); }
  },
  // The first tap anywhere: browsers only allow sound after one
  wake() { if (this.setup() && this.want && !this.song) this.begin(); },
  setLevel(level) { this.wantLevel = level; },
  begin() {
    const c = this.ctx; this.song = SONGS[this.want]; this.level = this.wantLevel; this.step = 0;
    this.nextT = Math.max(this.nextT, c.currentTime + 0.06);
    this.crashNext = this.level >= 2;
    this.vol.gain.cancelScheduledValues(c.currentTime); this.sync();
  },
  stop(fade = 0.4) {
    this.want = null; this.song = null;
    if (!this.vol) return;
    const t = this.ctx.currentTime, g = this.vol.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade);
  },
  // Pause and level-up screens: muffled and quieter; off again when play resumes
  duck(how) {
    if (!this.lp) return;
    const t = this.ctx.currentTime, f = how === 'pause' ? 700 : how === 'soft' ? 1800 : 20000;
    this.lp.frequency.cancelScheduledValues(t); this.lp.frequency.setTargetAtTime(f, t, 0.08);
    this.bus.gain.setTargetAtTime(how === 'pause' ? 0.5 : 1, t, 0.08);
  },
  // A drum fill on the next bar (swarms, surrounds)
  fill() { this.fillBar = Math.floor(this.step / 16) + (this.step % 16 < 8 ? 0 : 1); },
  // In a run: how far in, and whether a boss is about
  update(time, bossIdx) {
    const lv = MUSIC_LEVELS.filter(t => time >= t).length - 1;
    this.tempo = 1 + 0.05 * Math.min(1, time / 900) + (lv >= 5 ? 0.06 : 0);
    this.key = lv >= 4 ? 2 : 0;
    if (bossIdx >= 0) { // the boss theme, moved into the stage's key, and harder for each boss
      const shift = (((SONGS[G.stage.id] || SONGS.house).key - SONGS.boss.key) % 12 + 12) % 12;
      this.want = 'boss'; this.wantLevel = Math.min(5, 3 + bossIdx); this.key = shift > 6 ? shift - 12 : shift;
    }
    else { this.want = G.stage.id in SONGS ? G.stage.id : 'house'; this.wantLevel = lv; }
  },

  // ---------- the sequencer: schedules a little ahead of the clock ----------
  tick() {
    const c = this.ctx;
    if (!this.song || c.state !== 'running') return;
    if (this.nextT < c.currentTime - 0.1) this.nextT = c.currentTime + 0.05; // after a pause: don't play the backlog
    this.schedule(c.currentTime + 0.2);
  },
  schedule(until) {
    while (this.nextT < until) {
      if (this.step % 16 === 0) { // bar line: switch songs or levels here, so changes land on the beat
        if (this.want && SONGS[this.want] !== this.song) { const was = this.song; this.begin(); this.crashNext = !!was; }
        if (this.wantLevel !== this.level) { this.crashNext = this.wantLevel > this.level; this.level = this.wantLevel; }
      }
      if (!this.song) return;
      const sd = 60 / (this.song.bpm * this.speed()) / 4;
      const swing = this.step % 2 && this.song.swing ? this.song.swing * sd : 0;
      this.playStep(this.step, this.nextT + swing, sd);
      this.nextT += sd; this.step++;
    }
  },
  speed() { return this.song.boss ? 1 + 0.04 * (this.level - 3) : this.tempo; },
  playStep(s, t, sd) {
    const S = this.song, L = this.level, bar = Math.floor(s / 16), pos = s % 16, G2 = GROOVES[S.groove];
    const sc = SCALES[S.scale], key = S.key + this.key;
    const deg = d => key + 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7];
    const chord = S.prog[bar % S.prog.length], tone = i => deg(chord + [0, 2, 4, 7][i]);
    const breakdown = !S.boss && L >= 2 && Math.floor(bar / 8) % 3 === 2; // every third 8 bars the tune rests and the arpeggio shines
    const lastOfFour = bar % 4 === 3;
    // drums
    const fill = (this.fillBar === bar || (L >= 3 && lastOfFour && bar % 8 === 7)) && pos >= 12;
    if (pos === 0 && this.crashNext) { this.crash(t); this.crashNext = false; }
    if (pos === 0 && L >= 5 && bar % 4 === 0) this.crash(t);
    if (fill) this.snare(t, 0.16 + (pos - 12) * 0.05);
    else {
      if (L === 0 ? pos % 8 === 0 : G2.k[pos] === 'x') this.kick(t);
      if (L >= 1 && G2.s[pos] === 'x') this.snare(t, 0.3);
    }
    if (L >= 1) {
      if (L >= 3 && G2.o[pos] === 'x') this.hat(t, true);
      else if ((L >= 4 ? G2.h2 : G2.h)[pos] === 'x') this.hat(t, false, L >= 4 && pos % 2 ? 0.5 : 1);
    }
    if (this.fillBar === bar && pos === 15) { this.fillBar = -1; this.crashNext = true; }
    // bass
    const b = S.bass[pos];
    if (b !== '.' && b !== '-' && (L > 0 || pos % 4 === 0)) {
      let len = 1; while (S.bass[pos + len] === '-') len++;
      this.note('bass', deg(chord + { r: 0, t: 2, f: 4, o: 7 }[b]) - 24, t, Math.max(len, L === 0 ? 3 : 1) * sd * 0.9, 0.42);
    }
    // pad: a held chord, for the quiet start and the songs that keep it
    if (pos === 0 && (S.pad || L <= 1)) for (let i = 0; i < 3; i++) this.note('pad', tone(i) - 12, t, sd * 16, S.pad && L > 1 ? 0.03 : 0.045);
    // arpeggio
    if (L >= 1) {
      const fast = L >= 4 || breakdown, a = fast ? '0123'[pos % 4] : S.arp[pos];
      if (a !== '.') this.note('arp', tone(+a) - (breakdown ? 0 : 12), t, sd * 0.8, breakdown ? 0.1 : 0.07, breakdown);
    }
    // the tune (8th notes), with a harmony a third below from level 3, and an octave up at the end
    if (L >= 2 && !breakdown && pos % 2 === 0) {
      const ph = S.lead[Math.floor(bar / 2) % S.lead.length].split(' '), i = (bar % 2) * 8 + pos / 2, n = ph[i];
      if (n !== '.' && n !== '-') {
        let len = 1; while (ph[i + len] === '-') len++;
        const d = +n, up = L >= 5 ? 12 : 0, dur = len * 2 * sd * 0.92;
        this.note('lead', deg(d) + up, t, dur, 0.13, true);
        if (L >= 3) this.note('harm', deg(d - 2) + up, t, dur, 0.06);
      }
    }
  },

  // ---------- instruments ----------
  env(t, dur, vol, a = 0.005, rel = 0.05) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setTargetAtTime(vol * 0.6, t + a, dur * 0.4);
    g.gain.setValueAtTime(vol * 0.6, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + rel);
    g.connect(this.bus); return g;
  },
  note(kind, midi, t, dur, vol, echo) {
    const c = this.ctx, f = MIDI(midi), o = c.createOscillator();
    let g;
    if (kind === 'bass') { o.type = 'triangle'; g = this.env(t, dur, vol, 0.004, 0.03); }
    else if (kind === 'pad') {
      o.type = 'sawtooth'; o.detune.value = 7;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
      g = this.env(t, dur * 0.95, vol, 0.25, 0.3); lp.connect(g); o.connect(lp);
      o.frequency.value = f; o.start(t); o.stop(t + dur + 0.4); return;
    } else {
      o.setPeriodicWave(this.waves[kind === 'arp' ? 0.125 : kind === 'harm' ? 0.5 : 0.25]);
      g = this.env(t, dur, vol, 0.004, kind === 'arp' ? 0.02 : 0.06);
      if (kind === 'lead' && dur > 0.25) { // a little vibrato on long notes
        const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.5;
        lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + dur);
        lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + dur + 0.1);
      }
    }
    o.frequency.value = f; o.connect(g);
    if (echo) { this.echo.delayTime.setValueAtTime(3 * 60 / (this.song.bpm * this.speed()) / 4, t); g.connect(this.echo); }
    o.start(t); o.stop(t + dur + 0.1);
  },
  kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.22);
  },
  hiss(t, dur, vol, type, freq) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  snare(t, vol) {
    this.hiss(t, 0.13, vol, 'highpass', 1400);
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.06);
    g.gain.setValueAtTime(vol * 0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.1);
  },
  hat(t, open, v = 1) {
    if (this.song && this.song.bells) return this.jingle(t, open ? 0.22 : 0.08, v);
    this.hiss(t, open ? 0.16 : 0.035, (open ? 0.07 : 0.06) * v, 'highpass', 7500);
  },
  // Sleigh bells: a shimmer of noise and two little metal pings, slightly out of tune with each other
  jingle(t, dur, v) {
    this.hiss(t, dur, 0.05 * v, 'bandpass', 9000);
    const c = this.ctx;
    for (const [f, d] of [[5270, 0], [6640, 0.012]]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f * (1 + Math.random() * 0.01);
      g.gain.setValueAtTime(0.012 * v, t + d); g.gain.exponentialRampToValueAtTime(0.0005, t + d + dur * 0.7);
      o.connect(g); g.connect(this.bus); o.start(t + d); o.stop(t + d + dur);
    }
  },
  crash(t) { this.hiss(t, 1.3, 0.09, 'highpass', 4500); },
};
