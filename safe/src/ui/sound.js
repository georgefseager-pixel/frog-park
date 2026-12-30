// Everything you hear. The music and the effects are made by tools/sound/ and live in sounds/, and data/sounds.js says what's where.
// People talking is mostly made here, out of plain tones. What they say after a critical hit, and when they die, are recordings: tools/sound/people.py and data/voices.js.
import { LEAD, CLICK, MUSIC, ALONE, FX } from '../data/sounds.js'; import { CRIT, DIE } from '../data/voices.js'; import { SQUAD } from '../data/units.js';

const RATE = 32000, files = {};   // enough for a phone, and a third less memory than keeping it all at 48000
const get = n => files[n] ??= fetch(`sounds/${n}.mp3?b=${window.BUILD || 0}`).then(r => { if (!r.ok) throw r; return r.arrayBuffer(); }).catch(e => { delete files[n]; throw e; });
// doesn't need a finger on the screen first, so it can all be ready before the first tap
const decode = (buf, rate) => { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; return new Promise((ok, no) => { new O(1, 1, rate).decodeAudioData(buf.slice(0), ok, no)?.catch?.(no); }); };
const open = async (n, rate = RATE) => { const b = await get(n); return decode(b, rate).catch(() => decode(b, 44100)); };

// what's playing, how loud each layer of it is, and how hard it's raining. Only the layers named are ever fetched and kept: each one is 20MB of memory
const TUNES = {
  title: ['title', { calm: 1, beat: 1 }, 0.55], talk: ['title', { calm: 1.35 }, 0.3], home: ['title', { calm: 1.15, brush: 1.2 }, 0.18], fight: ['fight', { stalk: 1.7, hunt: 0, fight: 0 }, 1],
  dread: ['dread', { all: 1.35 }, 0.7], beast: ['dread', { all: 0.95, beast: 1 }, 0.7], grub: ['grub', { all: 0.8 }, 0.12], none: [null, {}, 1],
};
const LOUD = 0.72, OPEN = 18000, saved = k => localStorage.getItem('safe/' + k), pick = (a, b) => a + Math.random() * (b - a);

export class Sound {
  constructor() { this.on = saved('sound') !== 'off'; this.tunes = (saved('music') ?? saved('sound')) !== 'off'; this.voices = saved('voices') !== 'off'; this.want = 'none'; this.last = {}; this.count = 0; this.slowed = 0; this.load(); }
  load() { this.pcm ||= {}; for (const n of ['effects', 'siren', 'rain', 'voices']) if (!this.pcm[n]) open(n, n === 'voices' ? 16000 : RATE).then(b => { this.pcm[n] = b; if (n === 'effects' || n === 'voices') { const d = b.getChannelData(0); let i = 0; while (i < b.sampleRate * 0.4 && Math.abs(d[i]) < 0.35) i++; (this.slip ||= {})[n] = i / b.sampleRate - CLICK; } if (n === 'rain') this.rain(); }).catch(() => setTimeout(() => this.load(), this.tries = Math.min(8000, (this.tries || 500) * 2)));
    for (const n of ['title-calm', 'dread-all', 'title-beat', 'fight-stalk', 'fight-hunt', 'fight-fight', 'win-all', 'lose-all', 'title-brush', 'grub-all', 'dread-beast']) get(n).catch(() => {}); }   // the music as well, so it's there for the first tap
  // iPhones only let sound start once a finger has lifted. Called on every tap
  wake() {
    if (!this.c) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.session(); this.c = new AC(); this.seen = null; this.build(); const w = this.want; this.want = null; this.tune(w); this.rain(); }
    // now and then a phone cuts the sound off (a call, another app) and it never comes back, or says it's playing when its clock has stopped. After a second tap like that, start it all again
    const c = this.c, now = performance.now(), was = this.seen; if (was && now - was.at < 700) { if (c.state !== 'running') c.resume().catch(() => {}); return; }
    const stuck = was && was.t === c.currentTime ? was.stuck + 1 : 0; if (stuck > 1) { this.scrap(); return this.wake(); } this.seen = { at: now, t: c.currentTime, stuck }; if (c.state !== 'running') c.resume().catch(() => {}); else if (stuck) c.suspend().then(() => c.resume()).catch(() => {});
  }
  scrap() { const c = this.c; if (this.track) this.track.gone = true; this.c = this.track = this.drops = null; this.count = 0; this.slowed = 0; this.quiet = false; c.close?.().catch(() => {}); }
  // 'playback' is what makes an iPhone play it when the switch on the side is on silent, like a video would. With the sound and the music both turned off in here, it leaves whatever else is playing alone
  session() { try { navigator.audioSession.type = this.on || this.tunes ? 'playback' : 'ambient'; } catch {} }
  build() {
    const c = this.c, lim = this.lim = c.createDynamicsCompressor(), g = (v, to) => this.g(v, to); lim.threshold.value = -7; lim.knee.value = 5; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.16; lim.connect(c.destination);
    this.out = g(1, lim); this.fx = g(this.on ? 1 : 0, this.out);
    // the music goes through: a gap for a fanfare, a filter for when time slows down, a dip under gunfire
    this.dips = g(1, this.out); this.dull = c.createBiquadFilter(); this.dull.type = 'lowpass'; this.dull.frequency.value = OPEN; this.dull.Q.value = 0.4; this.dull.connect(this.dips); this.gap = g(1, this.dull);
    const ir = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.2; } this.room = c.createConvolver(); this.room.buffer = ir; this.room.connect(g(0.32, this.fx));
  }
  g(v, to) { const g = this.c.createGain(); g.gain.value = v; g.connect(to || this.fx); return g; }
  ease(p, v, tau, t = this.c.currentTime) { p.cancelScheduledValues(this.c.currentTime); p.setTargetAtTime(v, t, tau); }
  mute(on) { this.on = on; localStorage.setItem('safe/sound', on ? 'on' : 'off'); this.session(); if (this.c) this.ease(this.fx.gain, on ? 1 : 0, 0.04); }
  chat(on) { this.voices = on; localStorage.setItem('safe/voices', on ? 'on' : 'off'); if (!on) this.cut(); }
  hush(on) { this.tunes = !on; localStorage.setItem('safe/music', on ? 'off' : 'on'); this.session(); if (this.c) { const w = this.want; this.want = null; this.tune(w); } }

  // ---- music ----
  tune(name) {
    if (this.want === name) return; this.want = name; if (!this.c) return; const [track, mix, wet] = TUNES[name]; if (this.drops) this.ease(this.drops.gain, wet * this.falling, 1.2); this.mix = name === 'fight' ? this.hot() : { ...mix };
    const real = this.tunes ? track : null; if (this.track && this.track.name !== real) { this.stop(this.track); this.track = null; } if (!real) return; if (!this.track) this.start(real); else { this.bring(this.track); this.level(1.1); this.shed(this.track); }
  }
  start(name) { this.bring(this.track = { name, out: this.g(LOUD, this.gap), layers: {}, coming: {}, t0: null }); }
  bring(T) {
    const { name } = T, M = MUSIC[name];
    for (const l of M.layers) if (l in this.mix && !T.layers[l] && !T.coming[l]) { T.coming[l] = true; open(`${name}-${l}`).then(b => {   // each one joins in where the others have got to
      T.coming[l] = false; if (T.gone) return; const c = this.c, s = c.createBufferSource(), g = this.g(0, T.out), t = c.currentTime + 0.06; T.t0 ??= t; s.buffer = b; s.loop = true; s.loopStart = LEAD; s.loopEnd = LEAD + M.secs; s.connect(g); s.start(t, LEAD + (t - T.t0) % M.secs); T.layers[l] = { s, g, v: 0 }; if (this.track === T) this.level(0.5);
    }).catch(() => { setTimeout(() => { T.coming[l] = false; if (this.track === T) this.bring(T); }, 6000); }); }
  }
  // what this one doesn't use goes once it's faded out, unless it's wanted again by then
  shed(T) { clearTimeout(T.later); const c = this.c; T.later = setTimeout(() => { if (this.c !== c || T.gone) return; for (const [k, l] of Object.entries(T.layers)) if (!(k in this.mix)) { try { l.s.stop(); } catch {} l.s.buffer = null; l.s.disconnect(); l.g.disconnect(); delete T.layers[k]; } }, 8000); }
  stop(T, tau = 0.45) { T.gone = true; this.ease(T.out.gain, 0, tau); const c = this.c; setTimeout(() => { if (this.c !== c) return; for (const l of Object.values(T.layers)) { try { l.s.stop(); } catch {} l.s.buffer = null; l.s.disconnect(); } T.out.disconnect(); }, tau * 7000); }
  // brings layers in and out. Something coming in waits for the half bar, so it lands on the beat
  level(tau) {
    const T = this.track, now = this.c.currentTime; if (!T) return; const M = MUSIC[T.name], half = M.secs / M.bars / 2;
    for (const [k, l] of Object.entries(T.layers)) { const v = this.mix[k] ?? 0; if (Math.abs(v - l.v) < 0.02) continue; const up = v > l.v, at = up && now - T.t0 > 1 ? T.t0 + Math.ceil((now - T.t0 - 0.02) / half) * half : now; l.v = v; this.ease(l.g.gain, v, up ? Math.min(tau, 0.12) + (now - T.t0 > 1 ? 0 : 0.4) : tau, at); }
  }
  // h: 0 is an empty street, about a half is Ants hunting you, more is Ants in view
  hot(h = this.heat || 0) { return h < 0.3 ? { stalk: 1.7, hunt: 0, fight: 0 } : { stalk: 1.1, hunt: 1.1, fight: h < 0.6 ? 0 : Math.min(1, 0.55 + (h - 0.67) * 2) }; }
  mood(h) { this.heat = h; if (this.want !== 'fight') return; this.mix = this.hot(); if (this.c) this.level(1.6); }
  dip(v, hold = 0.12) { const p = this.dips.gain, t = this.c.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.015); p.setTargetAtTime(1, t + hold, 0.4); }
  slow(secs) { if (!this.c) return; const p = this.dull.frequency, t = this.c.currentTime; this.slowed = t + secs; p.cancelScheduledValues(t); p.setTargetAtTime(420, t, 0.03); p.setTargetAtTime(this.quiet ? 700 : OPEN, t + secs, 0.14); }
  still(on) { if (this.quiet === on || !this.c) return; this.quiet = on; this.ease(this.dull.frequency, on ? 700 : OPEN, 0.12); }   // the menu's up
  sting(name) { if (!this.c || !this.tunes) return; const p = this.gap.gain, t = this.c.currentTime, d = MUSIC[name].secs; open(`${name}-all`).then(b => { const s = this.c.createBufferSource(); s.buffer = b; s.connect(this.g(0.85, this.dips)); s.start(); }).catch(() => {}); p.cancelScheduledValues(t); p.setTargetAtTime(0, t, 0.05); p.setTargetAtTime(1, t + d * 0.72, 0.9); }
  // what the weather's doing in a fight, or none outside one. Indoors it's on the roof
  weather(w) { this.above = w === 'in'; this.sky = { in: 0.55, clear: 0, mist: 0, drizzle: 0.6 }[w] ?? 1; if (!this.c || !this.drops) return; this.ease(this.roof.frequency, this.above ? 650 : 20000, 0.6); this.ease(this.drops.gain, TUNES[this.want || 'none'][2] * this.falling, 0.8); }
  get falling() { return ['fight', 'dread', 'beast'].includes(this.want) ? this.sky ?? 1 : 1; }
  rain() { if (!this.c || !this.pcm.rain || this.drops) return; const [secs, v] = ALONE.rain, s = this.c.createBufferSource(); this.drops = this.g(TUNES[this.want || 'none'][2] * this.falling); this.roof = this.c.createBiquadFilter(); this.roof.type = 'lowpass'; this.roof.frequency.value = this.above ? 650 : 20000; s.buffer = this.pcm.rain; s.loop = true; s.loopStart = LEAD; s.loopEnd = LEAD + secs; s.connect(this.g(v, this.roof)); this.roof.connect(this.drops); s.start(0, LEAD); }

  // ---- effects. rate: 1 is as it was made, less is lower and slower. dull: takes the edge off, for something far away ----
  play(name, { v = 1, rate = 1, at = 0, pan = 0, dull = 0, vary = 0.05 } = {}) {
    const c = this.c, b = this.pcm.effects; if (!c || !this.on || !b || document.hidden || this.count > 30) return; const all = FX[name]; let k = Math.floor(Math.random() * all.length); if (all.length > 1 && k === this.last[name]) k = (k + 1) % all.length; this.last[name] = k;
    const [from, secs, loud] = all[k], s = c.createBufferSource(), t = c.currentTime + at, r = rate * pick(1 - vary, 1 + vary) * (t < this.slowed ? 0.72 : 1); let to = this.fx; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; p.connect(to); to = p; } if (dull) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = dull; f.connect(to); to = f; }
    const g = this.g(v * loud, to); s.buffer = b; s.playbackRate.value = r; s.connect(g); s.start(t, from + (this.slip?.effects || 0), secs); this.count++; s.onended = () => { this.count--; g.disconnect(); };
  }
  // all: every one in the city, near and far, none of them quite together
  siren(all) { const b = this.pcm.siren; if (!this.c || !this.on || !b) return; for (const [at, rate, v, pan] of all ? [[0, 1, 1, 0], [0.45, 0.944, 0.6, -0.7], [0.85, 1.06, 0.5, 0.75], [1.5, 0.89, 0.42, -0.3], [2.1, 1, 0.34, 0.45]] : [[0, 1, 1, 0]]) { const s = this.c.createBufferSource(), g = this.g(ALONE.siren[1] * v); s.buffer = b; s.playbackRate.value = rate; if (pan && this.c.createStereoPanner) { const p = this.c.createStereoPanner(); p.pan.value = pan; s.connect(p); p.connect(g); } else s.connect(g); s.start(this.c.currentTime + at); } this.dip(all ? 0.4 : 0.5, all ? 5 : 3.5); }

  // n: which round of a burst. there: heard from where it lands
  shot(k, n = 0, there) { if (!FX[k]) k = 'dust'; this.play(k, { v: there ? 0.55 : 1, dull: there ? 3000 : 0, rate: n && n % 2 ? 0.97 : 1, vary: 0.03 }); if (this.c && !there) this.dip(k === 'shotgun' || k === 'rifle' ? 0.4 : 0.6, 0.15); }
  thud(k = 1) { this.play('thud', { v: 0.4 + 0.6 * k }); }
  drop(big) { this.play(big ? 'fellbig' : 'fell'); }
  found() { this.play('saved', { rate: 0.75, v: 0.8 }); }
  chip() { this.play('chip', { pan: pick(-0.4, 0.4) }); if (Math.random() < 0.35) this.play('ping', { at: 0.01, pan: pick(-0.6, 0.6) }); }   // a wall. Now and then one sings off it
  step(k) { if (k === 'atlas' || k === 'stag' || k === 'dread') this.play('stomp', { v: k === 'stag' ? 0.65 : 0.8, rate: k === 'stag' ? 1.15 : 1 }); else if (SQUAD[k]) this.play('step', { rate: k === 'shark' ? 0.86 : 1, v: k === 'shark' ? 1.3 : 1, pan: pick(-0.12, 0.12) }); else this.play('skit', { rate: { grub: 1.25, bombardier: 0.8, weaver: 0.9, cicada: 0.85 }[k] || 1, pan: pick(-0.25, 0.25) }); }
  skid(k, v = 5) { this.play('skid', { v: Math.min(1.2, 0.45 + v * 0.09) * (k === 'shark' || k === 'lizard' ? 1.15 : 1), rate: k === 'shark' || k === 'lizard' ? 0.86 : 1, vary: 0.08 }); }
  growl(k, v = 1) { if (k === 'atlas' || k === 'stag') this.play('rumble', { v, rate: k === 'stag' ? 1.18 : 1 }); else if (k === 'hornet') this.play('buzz', { v: 1.5 * v }); else if (k === 'cicada') this.play('windup', { v: 0.5 * v, rate: 1.4 }); else if (k === 'dread') this.play('rumble', { v: 1.3 * v, rate: 0.72 }); else this.play('chitter', { v, rate: { grub: 1.3, clutch: 0.75, blister: 1.45, bombardier: 0.7, weaver: 0.88, hawk: 1.15, mantis: 0.8, luna: 1.1 }[k] || 1, vary: 0.08 }); }
  death(k) { if (k === 'atlas' || k === 'stag' || k === 'clutch') this.play('bigdie'); else this.play('antdie', { rate: { grub: 1.35, bombardier: 0.8, mantis: 0.85, cicada: 0.9, hornet: 1.2 }[k] || 1, v: k === 'grub' ? 0.7 : 1, vary: 0.08 }); }
  turn(side) { this.play(side === 'moth' ? 'turnant' : 'turn', { vary: 0 }); }
  thunder() { this.play('thunder', { at: pick(0.35, 1.2), vary: 0.12, pan: pick(-0.5, 0.5) }); }
  screech(v = 1) { this.play('screech', { v, rate: v < 1 ? 1.15 : 1 }); if (this.c) this.dip(0.35, 1.2 * v); }
  boom() { this.play('boom'); if (this.c) this.dip(0.3, 0.4); }
  contact() { this.play('contact', { vary: 0 }); if (this.c) this.dip(0.45, 1); }
  // an old telephone, twice
  ring() { for (let k = 0; k < 2; k++) for (let n = 0; n < 9; n++) this.tone({ f: [n % 2 ? 1180 : 940, n % 2 ? 1180 : 940], d: 0.055, v: 0.16, type: 'triangle', at: k * 0.75 + n * 0.045, room: 0.5 }); }
  toll() { this.play('toll', { vary: 0 }); if (this.c) this.dip(0.45, 1.4); }
  unwind() { this.play('unwind', { vary: 0 }); }
  win() { this.sting('win'); } lose() { this.sting('lose'); }

  // ---- voices ----
  // the recordings, all as if over a radio. say: how long it'll take, or 0 if there isn't one (or nobody wants them) and it'll have to be tones. lost: somebody's gone down, or been killed where they stood. How long until it cuts out
  say(kind, words) { const at = CRIT[kind]?.[words]; return at && this.radio(at) ? at[1] : 0; }
  lost(kind) { const all = DIE[kind]; if (!all) return 0; const key = 'lost ' + kind; let k = Math.floor(Math.random() * all.length); if (all.length > 1 && k === this.last[key]) k = (k + 1) % all.length; if (!this.radio(all[k], 1.1)) return 0; this.last[key] = k; return all[k][2]; }
  radio([from, secs], v = 1.15) {
    const c = this.c, b = this.pcm.voices; if (!c || c.state !== 'running' || !this.on || !this.voices || !b || document.hidden) return false; this.cut();
    const s = c.createBufferSource(), g = this.g(v), e = this.ear = c.createAnalyser(); e.fftSize = 2048; s.buffer = b; s.connect(g); s.connect(e); s.start(c.currentTime, from + (this.slip?.voices || 0), secs); s.onended = () => { g.disconnect(); if (this.air?.s === s) this.air = this.ear = null; }; this.air = { s, g }; this.dip(0.5, secs); return true;
  }
  cut() { const a = this.air; if (!a) return; this.air = this.ear = null; this.ease(a.g.gain, 0, 0.015); setTimeout(() => { try { a.s.stop(); } catch {} }, 90); }   // somebody else has the radio now
  // what the radio is doing this instant, for drawing. Nothing if nobody's on it
  wave(to) { if (!this.ear?.getFloatTimeDomainData) return false; this.ear.getFloatTimeDomainData(to); return true; }
  tone({ f = [200, 200], d = 0.2, v = 0.3, a = 0.004, type = 'sine', at = 0, room = 0.3 }) { if (!this.c || !this.on) return; const c = this.c, t = c.currentTime + at, o = c.createOscillator(), g = this.g(0); o.type = type; o.frequency.setValueAtTime(f[0], t); o.frequency.exponentialRampToValueAtTime(Math.max(15, f[1]), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); if (room) g.connect(this.g(room, this.room)); o.start(t); o.stop(t + d + 0.05); }
  blip([f, type] = [0]) { if (!f) return this.play('tap', { v: 0.6 }); const n = f * pick(0.92, 1.12); this.tone({ f: [n, n * 0.94], d: 0.055, v: type === 'square' || type === 'sawtooth' ? 0.04 : 0.11, type, room: 0.1 }); }
  shout([f, type] = [180, 'square']) { for (let k = 0; k < 3; k++) { const n = f * (2.1 - k * 0.12 + Math.random() * 0.25); this.tone({ f: [n * 1.12, n * 0.86], d: 0.1, v: type === 'square' ? 0.07 : 0.17, type, at: k * 0.085, room: 0.5 }); } this.play('slam', { v: 0.7 }); }
}
// the ones that only need playing
for (const n of ['rack', 'tink', 'slash', 'draw', 'warp', 'lock', 'flare', 'lamp', 'thump', 'zap', 'shield', 'whoosh', 'leap', 'land', 'throw', 'crash', 'fall', 'hurt', 'squelch', 'bite', 'miss', 'hatch', 'down', 'heal', 'saved', 'bloom', 'reload', 'click', 'tap', 'no', 'swipe', 'slam', 'mutter', 'utter', 'huff', 'home']) Sound.prototype[n] = function (v = 1) { this.play(n, { v }); };
