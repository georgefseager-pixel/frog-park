// Minigames: the three cooking steps, drawn on one small canvas. Each gives a score from 0 to 1.
//   Chop:  tap (or Space) as the knife crosses the mark.
//   Stir:  go round and round the pot at a steady pace (drag, or roll the movement keys / stick).
//   Plate: drag each piece on to its outline on the plate.
// play(dish, colours, done, steps) runs the steps asked for (all three if none are named) and calls done(scores).
const Minigames = (() => {
  let T, wrap, canvas, g, titleEl, helpEl, stepsEl;
  let job = null;          // { dish, colours, step, scores, done, state, pause }
  const W = 640, H = 420, STEPS = ['chop', 'stir', 'plate'];
  const NAMES = { chop: 'Chop', stir: 'Stir', plate: 'Plate up' };
  const HELP = {
    chop: 'Tap (or press Space) when the knife is over the bright mark.',
    stir: 'Go round and round the pot. Keep the needle in the green: not too slow, not too fast.',
    plate: 'Drag each piece on to its outline.'
  };
  const pointer = { x: W / 2, y: H / 2, down: false, pressed: false, released: false };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function create(tuning) {
    T = tuning.day;
    wrap = document.getElementById('mini'); canvas = document.getElementById('mini-canvas'); g = canvas.getContext('2d');
    titleEl = document.getElementById('mini-title'); helpEl = document.getElementById('mini-help'); stepsEl = document.getElementById('mini-steps');
    const at = e => { const r = canvas.getBoundingClientRect(); pointer.x = (e.clientX - r.left) / r.width * W; pointer.y = (e.clientY - r.top) / r.height * H; };
    canvas.addEventListener('pointerdown', e => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); at(e); pointer.down = true; pointer.pressed = true; });
    canvas.addEventListener('pointermove', e => { at(e); });
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, e => { at(e); if (pointer.down) pointer.released = true; pointer.down = false; });
  }

  function play(dish, colours, done, steps) {
    job = { dish, colours, step: -1, scores: [], done, pause: 0, order: steps || STEPS };
    wrap.hidden = false;
    next();
  }
  function next() {
    job.step++;
    if (job.step >= job.order.length) { const j = job; job = null; wrap.hidden = true; j.done(j.scores); return; }
    const kind = job.order[job.step];
    titleEl.textContent = job.dish.name + ': ' + NAMES[kind];
    helpEl.textContent = HELP[kind];
    job.state = START[kind]();
    showSteps();
  }
  function showSteps() {
    stepsEl.innerHTML = job.order.map((s, i) => '<span class="' + (i === job.step ? 'now' : i < job.step ? 'done' : '') + '">' + NAMES[s] + (i < job.scores.length ? ' ' + Math.round(job.scores[i] * 100) + '%' : '') + '</span>').join('');
  }
  function finish(score) {
    job.scores.push(clamp(score, 0, 1));
    job.pause = 0.7;      // a moment to see how it went
    Effects.sound('blip', 0.25, 500 + score * 500);
    showSteps();
  }

  const START = {
    chop: () => ({ t: 0, n: 0, total: 0, target: 0.3 + Math.random() * 0.4, flash: 0, last: null }),
    stir: () => ({ t: 0, good: 0, angle: null, speed: 0, spin: 0 }),
    plate() {
      const k = 2 + job.dish.needs.length, items = [], extra = ['#BFE8D2', '#FFE79A', '#F2A15E', '#CDB8F0'];
      const turn = Math.random() * Math.PI * 2;
      for (let i = 0; i < k; i++) {
        const a = turn + i / k * Math.PI * 2;
        items.push({ colour: i < job.colours.length ? job.colours[i] : extra[(i + job.dish.name.length) % extra.length], r: i < job.colours.length ? 30 : 20,
          gx: 320 + Math.sin(a) * 62, gy: 170 + Math.cos(a) * 62, hx: 320 + (i - (k - 1) / 2) * 90, hy: 365, x: 0, y: 0, placed: false });
      }
      for (const it of items) { it.x = it.hx; it.y = it.hy; }
      return { t: 0, items, held: null };
    }
  };

  const UPDATE = {
    chop(s, dt) {
      const C = T.chop, period = C.sweepSeconds / (1 + s.n * C.speedUpPerChop);
      s.t += dt; s.flash = Math.max(0, s.flash - dt * 3);
      const phase = (s.t / period) % 2, x = phase < 1 ? phase : 2 - phase;   // back and forth, 0 to 1
      s.x = x;
      if (pointer.pressed || Input.wasPressed('Space') || Input.wasPressed('KeyE') || Input.wasPressed('Enter')) {
        const d = Math.abs(x - s.target);
        const score = d <= C.perfectWidth ? 1 : d <= C.goodWidth ? 1 - 0.6 * (d - C.perfectWidth) / (C.goodWidth - C.perfectWidth) : C.missScore;
        s.total += score; s.n++; s.flash = 1; s.last = score;
        Effects.sound('blip', 0.22, 300 + score * 500);
        s.target = 0.2 + Math.random() * 0.6;
        if (s.n >= C.chops) finish(s.total / C.chops);
      }
    },
    stir(s, dt) {
      const C = T.stir, m = Input.move();
      let a = null;
      if (Math.hypot(m.x, m.y) > 0.5) a = Math.atan2(m.x, m.y);
      else if (pointer.down || !document.body.classList.contains('touch')) { const dx = pointer.x - 320, dy = pointer.y - 200; if (Math.hypot(dx, dy) > 25) a = Math.atan2(dx, -dy); }
      let turned = 0;
      if (a !== null && s.angle !== null) { turned = a - s.angle; while (turned > Math.PI) turned -= Math.PI * 2; while (turned < -Math.PI) turned += Math.PI * 2; }
      s.angle = a;
      const now = dt > 0 ? turned / (Math.PI * 2) / dt : 0;                 // turns per second, signed
      s.speed += (now - s.speed) * Math.min(1, dt * 6);
      s.spin += s.speed * dt * Math.PI * 2;
      s.t += dt;
      const pace = Math.abs(s.speed);
      s.inBand = pace >= C.minTurnsPerSecond && pace <= C.maxTurnsPerSecond;
      if (s.inBand) s.good += dt;
      if (s.good >= C.goodSeconds) finish(s.t <= C.parSeconds ? 1 : 1 - (1 - C.lowestScore) * (s.t - C.parSeconds) / (C.limitSeconds - C.parSeconds));
      else if (s.t >= C.limitSeconds) finish(C.lowestScore * s.good / C.goodSeconds);
    },
    plate(s, dt) {
      const C = T.plate;
      s.t += dt;
      if (pointer.pressed) {
        let best = null, bestD = 55;
        for (const it of s.items) { const d = Math.hypot(it.x - pointer.x, it.y - pointer.y); if (d < bestD) { best = it; bestD = d; } }
        s.held = best;
      }
      if (s.held) { s.held.x = pointer.x; s.held.y = pointer.y; }
      if (pointer.released && s.held) {
        const it = s.held; s.held = null;
        it.placed = Math.hypot(it.x - 320, it.y - 170) < 125;
        if (!it.placed) { it.x = it.hx; it.y = it.hy; }
        Effects.sound('blip', 0.2, it.placed ? 620 : 240);
      }
      const all = s.items.every(it => it.placed) && !s.held;
      if (all || s.t >= C.limitSeconds) {
        const tol = C.tolerance * 240;
        let total = 0;
        for (const it of s.items) total += it.placed ? clamp(1 - (Math.hypot(it.x - it.gx, it.y - it.gy) - 8) / tol, 0, 1) : 0;
        const speed = s.t <= C.parSeconds ? 1 : 1 - (1 - C.slowestFactor) * (s.t - C.parSeconds) / (C.limitSeconds - C.parSeconds);
        finish(total / s.items.length * speed);
      }
    }
  };

  const round = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const disc = (x, y, r, fill, stroke) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } };
  const DRAW = {
    chop(s) {
      const C = T.chop, main = job.colours[0];
      g.fillStyle = '#E3C9A4'; round(110, 60, 420, 190, 26); g.fill();
      g.fillStyle = main; round(170, 105, 300, 100, 46); g.fill();
      g.strokeStyle = '#2B3556'; g.lineWidth = 4; round(170, 105, 300, 100, 46); g.stroke();
      for (let i = 1; i <= s.n; i++) { const x = 170 + 300 * i / (C.chops + 1); g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 210); g.stroke(); }
      // the timing bar
      const x0 = 70, w = 500, y = 320;
      g.fillStyle = '#2B3556'; round(x0 - 6, y - 20, w + 12, 40, 20); g.fill();
      g.fillStyle = '#BFE8D2'; round(x0 + (s.target - C.goodWidth) * w, y - 14, C.goodWidth * 2 * w, 28, 12); g.fill();
      g.fillStyle = '#FFE79A'; round(x0 + (s.target - C.perfectWidth) * w, y - 14, C.perfectWidth * 2 * w, 28, 8); g.fill();
      const kx = x0 + (s.x || 0) * w;
      g.fillStyle = '#FFF4E0'; g.strokeStyle = '#2B3556'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(kx, y - 2); g.lineTo(kx - 16, y - 46); g.lineTo(kx + 16, y - 46); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#2B3556'; g.font = "800 22px 'SpeechFont', sans-serif"; g.textAlign = 'center';
      g.fillText(s.n + ' / ' + C.chops, 320, 390);
      if (s.flash > 0 && s.last !== null) { g.globalAlpha = s.flash; g.fillStyle = s.last >= 0.99 ? '#E8A33A' : s.last > 0.4 ? '#3E9A78' : '#E8564A'; g.font = "800 34px 'SpeechFont', sans-serif"; g.fillText(s.last >= 0.99 ? 'Perfect!' : s.last > 0.4 ? 'Good' : 'Oops', 320, 46); g.globalAlpha = 1; }
    },
    stir(s) {
      const C = T.stir, main = job.colours[0], cx = 320, cy = 200;
      disc(cx, cy, 150, '#55608F'); disc(cx, cy, 128, main);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7; g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx, cy, 40 + i * 32, s.spin + i * 2, s.spin + i * 2 + 1.6); g.stroke(); }
      if (job.colours[1]) for (let i = 0; i < 5; i++) disc(cx + Math.sin(s.spin * 0.9 + i * 1.3) * (50 + i * 14), cy - Math.cos(s.spin * 0.9 + i * 1.3) * (50 + i * 14), 12, job.colours[1]);
      const a = s.angle === null ? s.spin : s.angle;
      g.strokeStyle = '#8A5A44'; g.lineWidth = 14; g.beginPath(); g.moveTo(cx + Math.sin(a) * 30, cy - Math.cos(a) * 30); g.lineTo(cx + Math.sin(a) * 175, cy - Math.cos(a) * 175); g.stroke();
      // pace gauge
      const gx = 560, gy0 = 80, gh = 250, top = C.maxTurnsPerSecond * 1.5, yOf = v => gy0 + gh - clamp(v / top, 0, 1) * gh;
      g.fillStyle = '#2B3556'; round(gx - 16, gy0 - 8, 32, gh + 16, 14); g.fill();
      g.fillStyle = '#BFE8D2'; round(gx - 10, yOf(C.maxTurnsPerSecond), 20, yOf(C.minTurnsPerSecond) - yOf(C.maxTurnsPerSecond), 8); g.fill();
      g.fillStyle = s.inBand ? '#FFE79A' : '#FFF4E0'; g.strokeStyle = '#2B3556'; g.lineWidth = 3;
      const ny = yOf(Math.abs(s.speed)); g.beginPath(); g.moveTo(gx - 26, ny); g.lineTo(gx - 44, ny - 10); g.lineTo(gx - 44, ny + 10); g.closePath(); g.fill(); g.stroke();
      // progress
      g.fillStyle = '#2B3556'; round(100, 385, 440, 20, 10); g.fill();
      g.fillStyle = '#BFE8D2'; round(104, 389, 432 * clamp(s.good / C.goodSeconds, 0.02, 1), 12, 6); g.fill();
    },
    plate(s) {
      disc(320, 170, 140, '#FFF4E0'); g.lineWidth = 4; disc(320, 170, 140, null, '#2B3556'); g.lineWidth = 2; disc(320, 170, 105, null, 'rgba(43,53,86,.18)');
      g.fillStyle = '#E3C9A4'; round(60, 320, 520, 90, 20); g.fill();
      g.setLineDash([7, 6]); g.lineWidth = 4;
      for (const it of s.items) disc(it.gx, it.gy, it.r, null, it.colour === '#FFF4E0' || it.colour === T.tofuColour ? '#C9B8A0' : it.colour);
      g.setLineDash([]);
      for (const it of s.items) { if (it === s.held) continue; g.lineWidth = 4; disc(it.x, it.y, it.r, it.colour, '#2B3556'); }
      if (s.held) { g.lineWidth = 4; disc(s.held.x, s.held.y - 6, s.held.r * 1.1, s.held.colour, '#2B3556'); }
      const left = clamp(1 - s.t / T.plate.limitSeconds, 0, 1);
      g.fillStyle = '#2B3556'; round(100, 12, 440, 14, 7); g.fill();
      g.fillStyle = s.t <= T.plate.parSeconds ? '#BFE8D2' : '#FFE79A'; round(103, 15, 434 * Math.max(0.02, left), 8, 4); g.fill();
    }
  };

  function update(dt) {
    if (!job) return;
    const kind = job.order[Math.min(job.step, job.order.length - 1)];
    if (job.pause > 0) { job.pause -= dt; if (job.pause <= 0) next(); }
    else UPDATE[kind](job.state, dt);
    if (job) { g.clearRect(0, 0, W, H); DRAW[job.order[Math.min(job.step, job.order.length - 1)]](job.state); }
    pointer.pressed = pointer.released = false;
  }
  function cancel() { job = null; wrap.hidden = true; }
  window.__mini = () => job && Object.assign({ done: job.pause > 0 }, job.state);   // for testing

  return { create, play, update, cancel, get busy() { return !!job; }, get step() { return job ? job.order[job.step] : null; } };
})();
