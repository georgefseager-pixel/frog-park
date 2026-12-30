// Every sound in the game, made on the spot. Nothing's recorded.
let ctx = null, out = null, hiss = null, quiet = false, birds = 0;
export const sound = {
  get on() { return !quiet; },
  set on(on) { quiet = !on; if (out) out.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .05); },
  start() {                                                          // phones only allow this from a tap
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { ctx = new A(); } catch { return; }
      const squash = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = quiet ? 0 : .8; out.connect(squash).connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  },
  rest() { ctx?.suspend().catch(() => {}); },
  play(name, { pan = 0, near = 1, late = 0 } = {}) { if (!ctx || quiet || ctx.state !== 'running') return; try { MAKE[name](ctx.currentTime + .02 + late, place(pan, near), near); } catch (e) { console.warn(e); } }
};
const rnd = (a, b) => a + Math.random() * (b - a);
function place(pan, near) { const g = ctx.createGain(), f = ctx.createBiquadFilter(); g.gain.value = near; f.type = 'lowpass'; f.frequency.value = 500 + near * near * 11000; g.connect(f); if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.9, Math.min(.9, pan)); f.connect(p).connect(out); } else f.connect(out); return g; }
function shape(t, up, hold, down, level) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + up); g.gain.setValueAtTime(level, t + up + hold); g.gain.exponentialRampToValueAtTime(.0001, t + up + hold + down); return g; }
function tone(to, t, type, from, till, len, level, up = .004) { const o = ctx.createOscillator(), g = shape(t, up, 0, len, level); o.type = type; o.frequency.setValueAtTime(from, t); if (till !== from) o.frequency.exponentialRampToValueAtTime(till, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + up + len + .05); return o; }
function burst(to, t, kind, freq, q, len, level, till) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = shape(t, .002, 0, len, level); s.buffer = hiss; s.loop = true; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (till) f.frequency.exponentialRampToValueAtTime(till, t + len); s.connect(f).connect(g).connect(to); s.start(t, rnd(0, 1.5)); s.stop(t + len + .05); }
const bell = (to, t, f, level, len = 3.4) => { for (const [k, a, l] of [[.5, .5, 1], [1, .8, .8], [1.2, .55, .6], [1.5, .3, .5], [2, .55, .45], [2.51, .22, .3], [3.01, .16, .22]]) tone(to, t, 'sine', f * k, f * k, len * l, level * a * .3); };

const MAKE = {
  groan(t, to) {
    const len = rnd(1.1, 2.2), f0 = rnd(62, 104), g = shape(t, .25, len * .4, len * .6, .55), mouth = [rnd(330, 520), rnd(780, 1150)].map((f, i) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(f * rnd(.7, 1.15), t + len); b.Q.value = 5 + i * 3; b.connect(g); return b; });
    g.connect(to); for (const k of [1, 1.013]) { const o = ctx.createOscillator(), w = ctx.createOscillator(), d = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * k * 1.08, t); o.frequency.linearRampToValueAtTime(f0 * k * 1.2, t + len * .3); o.frequency.linearRampToValueAtTime(f0 * k * .8, t + len + .25); w.frequency.value = rnd(4, 9); d.gain.value = f0 * .05; w.connect(d).connect(o.frequency); for (const m of mouth) o.connect(m); for (const x of [o, w]) { x.start(t); x.stop(t + len + .5); } }
    burst(to, t + .1, 'bandpass', 900, 2, len, .05);
  },
  hammer(t, to) { const n = 2 + Math.floor(rnd(0, 3)); for (let i = 0; i < n; i++) { const s = t + i * rnd(.3, .36); burst(to, s, 'bandpass', 1500, 1.4, .05, .5); tone(to, s, 'triangle', 330, 170, .07, .4); } },
  thud(t, to) { tone(to, t, 'sine', 120, 42, .26, .9); burst(to, t, 'lowpass', 500, .7, .12, .5); burst(to, t + .02, 'bandpass', 1900, 3, .04, .12); },
  door(t, to) { for (const [d, k] of [[0, 1], [.34, .8], [.95, 1.1]]) { tone(to, t + d, 'sine', 105 * k, 45, .24, .85); burst(to, t + d, 'lowpass', 420, .8, .16, .55); } },
  shot(t, to) { burst(to, t, 'lowpass', 7000, .5, .5, 1, 220); tone(to, t, 'sine', 170, 34, .3, .9); burst(to, t + .12, 'lowpass', 900, .5, 1.1, .2, 160); },
  glass(t, to) { burst(to, t, 'highpass', 3200, .7, .22, .5); for (let i = 0; i < 13; i++) { const f = rnd(2400, 7200); tone(to, t + rnd(0, .42), 'sine', f, f * .985, rnd(.05, .3), rnd(.04, .13)); } },
  crash(t, to) { MAKE.thud(t, to); burst(to, t, 'bandpass', 700, .7, .5, .7, 240); for (let i = 0; i < 6; i++) { const s = t + .08 + i * rnd(.06, .13); burst(to, s, 'bandpass', rnd(500, 1700), 2, .07, .45); tone(to, s, 'triangle', rnd(140, 320), 90, .09, .3); } },
  warn(t, to) { for (const d of [0, .3, .6]) { for (const [f, a] of [[412, .4], [655, .3], [1090, .22], [1730, .12]]) tone(to, t + d, 'square', f, f * .995, .16, a * .24); burst(to, t + d, 'bandpass', 2600, 1.2, .04, .4); } },      // somebody hitting a saucepan
  dawn(t, to) { const bird = birds++ % 3; for (let k = 0; k < 3; k++) { let s = t + k * rnd(.55, .9) + rnd(0, .3), f = [2900, 3700, 2300][(bird + k) % 3]; for (let i = 0; i < 3 + Math.floor(rnd(0, 4)); i++) { const a = f * rnd(.85, 1.2), b = f * rnd(.9, 1.45); tone(to, s, 'sine', a, b, rnd(.05, .13), .11, .015); s += rnd(.09, .19); } } },
  bells(t, to) { const f = [784, 698.5, 659.3, 587.3, 523.3, 440]; for (const [r, row] of [[0, 1, 2, 3, 4, 5], [1, 0, 3, 2, 5, 4], [1, 3, 0, 5, 2, 4]].entries()) row.forEach((n, i) => bell(to, t + (r * 6 + i) * .21, f[n] * .75, .5, 2.6)); },
  step(t, to) { for (const d of [0, .17]) { burst(to, t + d, 'lowpass', 380, .8, .07, .4); burst(to, t + d + .03, 'bandpass', 2100, 1.5, .03, .05); } },
  grab(t, to) { burst(to, t, 'highpass', 2600, .8, .06, .22); burst(to, t + .07, 'bandpass', 1300, 1.2, .08, .3); tone(to, t + .1, 'triangle', 240, 150, .06, .25); },
  good(t, to) { bell(to, t, 523.3, .5, 1.8); bell(to, t + .16, 784, .45, 2); }
};
