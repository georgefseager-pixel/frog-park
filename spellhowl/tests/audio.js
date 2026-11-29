// node tests/audio.js -- plays each song, SFX and jingle in headless Chromium and measures that the
// master bus carries signal (RMS > 0) without errors.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.waitForFunction(() => window.SH && SH.game && SH.game.ready);
  await p.mouse.click(10, 10);
  const res = await p.evaluate(async () => {
    const A = SH.audio; A.unlock(); A.setMuted(false);
    const an = A.ctx.createAnalyser(); an.fftSize = 2048; A.bus().connect(an);
    const buf = new Float32Array(an.fftSize);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const rms = () => { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; return Math.sqrt(s / buf.length); };
    const out = {};
    const measure = async (name, fn, ms = 400) => { fn(); let peak = 0; for (let t = 0; t < ms; t += 40) { await sleep(40); peak = Math.max(peak, rms()); } out[name] = +peak.toFixed(4); };
    await measure('song:battle', () => A.play('battle'), 1500); A.stop();
    await measure('song:camp', () => A.play('camp'), 1500); A.stop();
    for (const fx of ['key', 'del', 'cast', 'impact', 'parry', 'windup', 'bite', 'invalid', 'overload', 'swap', 'hint', 'enrage', 'heal', 'levelup', 'select', 'dissolve', 'transition', 'stun', 'crack', 'crumble', 'bindfull', 'bindstart', 'door', 'notice']) {
      await measure('sfx:' + fx, () => A.sfx(fx, 3), 300);
    }
    await measure('jingle:victory', () => A.jingle('victory'), 900);
    await measure('jingle:defeat', () => A.jingle('defeat'), 900);
    A.setMuted(true); await sleep(200);
    await measure('muted', () => A.sfx('bite'), 300);
    return { state: A.ctx.state, out };
  });
  const silent = Object.entries(res.out).filter(([k, v]) => k !== 'muted' && v < 0.002).map(([k]) => k);
  console.log('context:', res.state);
  console.log(Object.entries(res.out).map(([k, v]) => `${k}=${v}`).join('  '));
  console.log(silent.length ? 'SILENT: ' + silent.join(', ') : 'all sounds produce signal', res.out.muted < 0.002 ? '· mute works' : '· MUTE LEAKS', errs.length ? 'ERRORS ' + errs : '· no errors');
  await b.close();
  process.exit(silent.length || errs.length || res.out.muted >= 0.002 ? 1 : 0);
})();
