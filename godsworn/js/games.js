// ============================================================
// games.js — the lessons, as short games for thumbs
// ============================================================
// One for each skill, each about half a minute:
//   blade  Parry       a master cuts from the left, the right or above; tap
//                      that side as the blow lands
//   lore   Recitation  the master asks; you answer before the sand runs out
//   grace  Courtesies  watch the forms the master shows, then make them in order
//   guile  The Seal    keep your eye on the cup with the seal under it
//   nerve  The Vigil   keep the candle flame still while the night tries you
// Your skill makes each a little kinder. Each ends with a score from 0 to 1.
//
//   GW.games.start(kind, { skill, practice, title, sub, onDone(score) })
//   GW.games.update(dt)       every frame while one is running

GW.games = (function () {
  const api = { active: null };
  let el = {}, cv, g, W = 0, H = 0, dpr = 1;
  let game = null;                 // the running game: { draw(dt), down(x,y), move(x,y), up() }
  let phase = "intro", opts = null, score = 0, tapLock = 0;

  api.init = function () {
    for (const id of ["game", "game-title", "game-sub", "game-text", "game-buttons", "game-canvas"]) el[id] = document.getElementById(id);
    cv = el["game-canvas"]; g = cv.getContext("2d");
    const pt = (e) => { const t = e.touches ? e.touches[0] || e.changedTouches[0] : e; const r = cv.getBoundingClientRect(); return [t.clientX - r.left, t.clientY - r.top]; };
    const on = (evs, fn) => evs.forEach(ev => cv.addEventListener(ev, e => { e.preventDefault(); fn(e); }, { passive: false }));
    if (window.PointerEvent) {
      on(["pointerdown"], e => { if (game && phase === "play" && game.down && performance.now() >= tapLock) game.down(...pt(e), e.pointerId); });
      on(["pointermove"], e => { if (game && phase === "play" && game.move) game.move(...pt(e), e.pointerId); });
      on(["pointerup", "pointercancel"], e => { if (game && phase === "play" && game.up) game.up(e.pointerId); });
    } else {
      on(["touchstart"], e => { if (game && phase === "play" && game.down && performance.now() >= tapLock) game.down(...pt(e)); });
      on(["touchmove"], e => { if (game && phase === "play" && game.move) game.move(...pt(e)); });
      on(["touchend", "touchcancel"], () => { if (game && phase === "play" && game.up) game.up(); });
    }
    addEventListener("resize", size);
  };
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function buttons(list) {
    el["game-buttons"].innerHTML = "";
    for (const b of list) {
      const n = document.createElement("button");
      n.textContent = b.label;
      if (b.cls) n.className = b.cls;
      n.addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => {
        e.preventDefault(); e.stopPropagation();
        if (performance.now() < tapLock) return;
        GW.ui.buzz(10); b.fn(n);
      });
      el["game-buttons"].appendChild(n);
    }
    return el["game-buttons"].children;
  }
  const text = (t) => { el["game-text"].textContent = GW.say.unbrace(t || "", opts && opts.st); };     // {he}: whoever you're up against

  const KINDS = {};
  api.start = function (kind, o) {
    opts = o; phase = "intro"; score = 0;
    sparks.length = 0; gshake = 0; stop = 0; streak = 0; stamp = null; flashes.length = 0; rings.length = 0; slashes.length = 0; motes.length = 0; banner = null; T = 0; hurtV = 0;
    const K = KINDS[kind];
    el["game-title"].textContent = o.title || K.title;
    el["game-sub"].textContent = o.sub || "";
    GW.ui.show("game", true);
    size();
    game = K.make(o);
    text(o.how || K.how);
    tapLock = performance.now() + 400;
    buttons([{ label: o.begin || K.begin || (o.practice ? "Begin" : "Begin the lesson"), cls: "go", fn: () => { phase = "play"; tapLock = performance.now() + 350; text(""); buttons([]); announce(o.begin || K.begin || "Begin"); GW.fx.play("whoosh"); if (game.begin) game.begin(); } }]);
    api.active = kind;
  };
  function finish(s) {
    score = GW.clamp(s, 0, 1);
    phase = "result";
    stampIt(score);
    if (game.result) return after(game.result(score));
    const word = score >= 0.85 ? "Excellent." : score >= 0.6 ? "Well done." : score >= 0.35 ? "Adequate." : "Poor.";
    const remark = opts.practice ? (score >= 0.85 ? "The dummy's straw is coming out in handfuls." : score >= 0.6 ? "Not bad. The dummy would agree, if it could."
      : score >= 0.35 ? "Your arms ache more than the dummy does." : "The dummy wins, on points.")
      : score >= 0.85 ? "The master's mask tilts. You think it might be approval." : score >= 0.6 ? "The master moves on without comment, which is praise here."
      : score >= 0.35 ? "“Again tomorrow,” says the master, to no one in particular." : "Somebody behind you laughs, and does not stop when the master looks round.";
    after(word + " " + remark);
  }
  function after(t) {
    text(t);
    tapLock = performance.now() + 600;
    buttons([{ label: "Continue", fn: () => { GW.ui.show("game", false); api.active = null; const f = opts.onDone; game = null; if (f) f(score); } }]);
  }
  api.update = function (dt) {
    if (!api.active) return;
    if (cv.clientWidth !== W || cv.clientHeight !== H) size();
    g.clearRect(0, 0, W, H);
    let gdt = phase === "play" ? dt : 0;
    if (stop > 0) { stop -= dt; gdt = 0; }              // a beat of stillness when a blow lands
    gshake = Math.max(0, gshake - dt * 2.4);
    T += dt;
    g.save();
    if (gshake > 0) { const k = gshake * gshake * 18; g.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k); }
    backdrop(api.active);
    drawMotes(dt, api.active);
    if (game && game.draw) game.draw(gdt, phase);
    drawRings(dt);
    drawSlashes(dt);
    drawSparks(dt);
    g.restore();
    // a red bloom at the edges when something goes wrong
    if (hurtV > 0) {
      hurtV = Math.max(0, hurtV - dt * 1.6);
      const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75);
      gr.addColorStop(0, "rgba(140,20,30,0)"); gr.addColorStop(1, "rgba(140,20,30," + hurtV * 0.8 + ")");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    frame();
    drawBanner(dt);
    drawStreak(dt);
    drawStamp(dt);
  };

  // ---------- juice: sparks, shake, a beat of stillness, the streak, the stamp ----------
  const sparks = [];
  let gshake = 0, stop = 0, streak = 0, streakT = 0, stamp = null, hurtV = 0;
  const fighting = () => api.active === "blade" || api.active === "duel" || api.active === "struggle";
  function burst(x, y, color, n, speed) {
    for (let i = 0; i < n && sparks.length < 160; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.85);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.35, life: 0.45 + Math.random() * 0.45, color, w: 1.2 + Math.random() * 1.8 });
    }
  }
  function drawSparks(dt) {
    g.lineCap = "round";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.vy += 700 * dt; p.vx *= 1 - 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalAlpha = Math.min(1, p.life * 2.2); g.strokeStyle = p.color; g.lineWidth = p.w;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); g.stroke();
    }
    g.globalAlpha = 1;
  }
  // good, bad or middling: sound, sparks and a shove, whatever the game
  function hitGood(x, y, big) {
    streak++; streakT = 1;
    burst(x, y, GOLD, big ? 26 : 16, big ? 380 : 300);
    ring(x, y, big ? GOLD : BONE, 10, big ? 110 : 70, big ? 0.55 : 0.4);
    if (big) ring(x, y, "rgba(255,240,200,0.8)", 4, 50, 0.3);
    if (streak >= 3 && streak % 3 === 0) { announce(streak + " in a row"); burst(W / 2, H * 0.4, GOLD, 30, 420); }
    if (fighting()) { GW.fx.play(api.active === "struggle" ? "hit" : "clang"); stop = Math.max(stop, 0.045); gshake = Math.max(gshake, 0.22); }
    else GW.fx.play(streak >= 3 ? "great" : "good");
  }
  function hitBad(x, y) {
    streak = 0;
    burst(x, y, BLOOD, 14, 240);
    ring(x, y, BLOOD, 8, 90, 0.45);
    hurtV = 0.7;
    gshake = 0.62; stop = Math.max(stop, 0.08);
    GW.fx.play(fighting() ? "hurt" : "bad");
    if (fighting()) GW.fx.pulse();
  }
  api.hitGood = hitGood; api.hitBad = hitBad; api._finish = (s) => { if (phase === "play") finish(s); };
  function drawStreak(dt) {
    if (phase !== "play" || streak < 3) return;
    streakT = Math.max(0, streakT - dt);
    const s = 1 + streakT * streakT * 0.7;
    g.save(); g.translate(W - 16, 26); g.scale(s, s);
    g.font = "italic 22px " + getComputedStyle(document.body).fontFamily;
    g.textAlign = "right"; g.textBaseline = "middle"; g.fillStyle = GOLD; g.shadowColor = "rgba(201,163,90,0.8)"; g.shadowBlur = 10 * streakT;
    g.fillText("×" + streak + " in a row", 0, 0);
    g.restore();
  }
  function stampIt(sc) {
    const k = api.active;
    let word, tone;
    if (k === "duel") { word = sc >= 0.5 ? "Victory" : "Defeat"; tone = sc >= 0.5 ? "great" : "bad"; }
    else if (k === "struggle") { word = sc >= 0.5 ? (opts.winWord || "Free") : (opts.loseWord || "Overpowered"); tone = sc >= 0.5 ? "great" : "dread"; }
    else { word = sc >= 0.85 ? "Excellent" : sc >= 0.6 ? "Well done" : sc >= 0.35 ? "Adequate" : "Poor"; tone = sc >= 0.85 ? "great" : sc >= 0.6 ? "good" : sc >= 0.35 ? null : "bad"; }
    stamp = { word, t: 0, color: tone === "great" ? GOLD : tone === "good" ? BONE : tone ? BLOOD : "#a89e90", tone, landed: false, great: tone === "great" };
    streak = 0;
  }
  function drawStamp(dt) {
    if (!stamp || phase !== "result") return;
    stamp.t += dt;
    const a = Math.min(1, stamp.t / 0.2), e = 1 - Math.pow(1 - a, 3), sc = 2.3 - 1.3 * e;
    if (!stamp.landed && a >= 1) {
      stamp.landed = true; gshake = 0.35;
      GW.fx.play("stamp"); if (stamp.tone) GW.fx.play(stamp.tone);
      if (stamp.great) { burst(W / 2, H * 0.45, GOLD, 40, 420); GW.fx.flash("rgba(201,163,90,0.9)", 0.18); }
      GW.ui.buzz(stamp.great ? [20, 40, 20] : 25);
    }
    g.save();
    g.globalAlpha = a * 0.55; g.fillStyle = "#000"; g.fillRect(0, H * 0.45 - 46, W, 92);
    g.globalAlpha = a; g.translate(W / 2, H * 0.45); g.rotate(-0.05); g.scale(sc, sc);
    g.font = "500 " + Math.min(56, W / 7) + "px " + getComputedStyle(document.body).fontFamily;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = stamp.color; g.shadowBlur = stamp.great ? 24 : 10;
    g.fillStyle = stamp.color; g.fillText(stamp.word.toUpperCase(), 0, 0);
    g.restore();
  }

  // ---------- drawing helpers ----------
  const GOLD = "#c9a35a", BONE = "#e6dccb", BLOOD = "#b3343c";
  const circle = (x, y, r, stroke, width, fill) => {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width || 2; g.stroke(); }
  };
  const label = (t, x, y, size, color, align) => {
    g.font = (size || 20) + "px " + getComputedStyle(document.body).fontFamily;
    g.fillStyle = color || BONE; g.textAlign = align || "center"; g.textBaseline = "middle";
    g.fillText(t, x, y);
  };
  const flashes = [];
  const flash = (t, x, y, color, quiet) => {
    flashes.push({ t: GW.say.unbrace(t, opts && opts.st), x, y, color, life: 0.9 });
    if (quiet) { streak = 0; return; }          // nothing won, nothing lost
    if (color === GOLD) hitGood(x, y, true);
    else if (color === BLOOD) hitBad(x, y);
    else hitGood(x, y, false);
  };
  const drawFlashes = (dt) => {
    for (const f of flashes.slice()) {
      f.life -= dt || 0.016;
      if (f.life <= 0) { flashes.splice(flashes.indexOf(f), 1); continue; }
      const up = (0.9 - f.life) * 34, s = Math.round(26 * (1 + Math.max(0, f.life - 0.72) * 3.5));
      g.globalAlpha = Math.min(1, f.life * 2);
      g.save(); g.shadowColor = "rgba(0,0,0,0.9)"; g.shadowBlur = 8;
      g.font = "italic " + s + "px " + FONT(); g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = 4; g.strokeStyle = "rgba(8,6,10,0.85)"; g.strokeText(f.t, f.x, f.y - up);
      g.fillStyle = f.color; g.fillText(f.t, f.x, f.y - up);
      g.restore(); g.globalAlpha = 1;
    }
  };

  // ---------- style: shockwaves, slashes, motes, a room behind each game ----------
  let font = null;
  const FONT = () => font || (font = getComputedStyle(document.body).fontFamily);
  let T = 0;                                   // seconds since the game opened, for idle motion
  const rings = [], slashes = [], motes = [];
  // a ring that leaps out from a hit and thins as it goes
  const ring = (x, y, color, r0, r1, life) => { if (rings.length < 24) rings.push({ x, y, color, r0, r1, life: life || 0.5, t: 0 }); };
  // a bright arc where a blade passed
  const slash = (x, y, ang, len, color, width) => { if (slashes.length < 12) slashes.push({ x, y, ang, len, color: color || BONE, w: width || 7, t: 0, life: 0.32 }); };
  function drawRings(dt) {
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; r.t += dt;
      const k = r.t / r.life;
      if (k >= 1) { rings.splice(i, 1); continue; }
      const e = 1 - Math.pow(1 - k, 3);
      g.globalAlpha = (1 - k) * 0.9;
      circle(r.x, r.y, r.r0 + (r.r1 - r.r0) * e, r.color, 1 + 7 * (1 - k));
    }
    g.globalAlpha = 1;
  }
  function drawSlashes(dt) {
    g.lineCap = "round";
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i]; s.t += dt;
      const k = s.t / s.life;
      if (k >= 1) { slashes.splice(i, 1); continue; }
      // a crescent: thick in the middle, drawn quickly, then fading
      const grow = Math.min(1, k * 4), a0 = s.ang - 0.9, a1 = s.ang - 0.9 + 1.8 * grow;
      g.save(); g.translate(s.x, s.y);
      g.shadowColor = s.color; g.shadowBlur = 16;
      for (let j = 0; j < 3; j++) {
        g.globalAlpha = (1 - k) * (j === 0 ? 1 : 0.35);
        g.strokeStyle = j === 0 ? "#fff" : s.color; g.lineWidth = s.w * (j === 0 ? 0.45 : 1 + j * 0.8) * (1 - k * 0.6);
        g.beginPath(); g.arc(0, 0, s.len, a0, a1); g.stroke();
      }
      g.restore();
    }
    g.globalAlpha = 1;
  }
  // a slow drift of something in the air: embers, dust, ash
  const MOTE = { blade: ["#ffb05a", -1], duel: ["#ffb05a", -1], lore: ["#e6dccb", 0.2], grace: ["#e8c98a", 0.4], guile: ["#e6dccb", 0.1], nerve: ["#b9c4d8", 0.5], struggle: ["#c2454a", -0.4] };
  function drawMotes(dt, kind) {
    const m = MOTE[kind]; if (!m) return;
    while (motes.length < 26) motes.push({ x: Math.random() * W, y: Math.random() * H, v: 8 + Math.random() * 22, s: 0.6 + Math.random() * 1.8, ph: Math.random() * 6, a: 0.2 + Math.random() * 0.5 });
    g.fillStyle = m[0];
    for (const p of motes) {
      p.y += p.v * m[1] * dt * (m[1] < 0 ? 1.6 : 1); p.x += Math.sin(T * 0.8 + p.ph) * 10 * dt;
      if (p.y < -6) { p.y = H + 4; p.x = Math.random() * W; } if (p.y > H + 6) { p.y = -4; p.x = Math.random() * W; }
      g.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(T * 3 + p.ph));
      g.beginPath(); g.arc(p.x, p.y, p.s, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }
  // light falling from somewhere: a soft pool
  const glow = (x, y, r, color, a) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color.replace("A", a)); gr.addColorStop(1, color.replace("A", 0));
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  // the room each game happens in, sketched in shadow behind it
  function backdrop(kind) {
    const fl = 0.85 + 0.15 * Math.sin(T * 9) * Math.sin(T * 5.3 + 1);
    g.save();
    if (kind === "blade" || kind === "duel") {
      // arches, the sand of the ring, two braziers
      g.strokeStyle = "rgba(201,163,90,0.07)"; g.lineWidth = 2;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(W / 2 + i * W * 0.06, H * 0.72); g.lineTo(W / 2 + i * W * 0.3, H); g.stroke(); }
      for (let k = 0; k < 4; k++) { const y = H * 0.72 + Math.pow(k / 4, 1.6) * H * 0.28; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = "rgba(0,0,0,0.25)";
      for (const s of [-1, 1]) for (let k = 1; k <= 2; k++) {
        const x = W / 2 + s * W * (0.2 + k * 0.17), w = W * 0.12, top = H * (0.18 + k * 0.05);
        g.beginPath(); g.moveTo(x - w / 2, H * 0.72); g.lineTo(x - w / 2, top + w / 2); g.arc(x, top + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, H * 0.72); g.fill();
      }
      for (const s of [-1, 1]) {
        const x = W / 2 + s * W * 0.43, y = H * 0.66;
        glow(x, y - 20, 120 * fl, "rgba(255,140,60,A)", 0.28);
        g.fillStyle = "#1a1416"; g.fillRect(x - 3, y, 6, H * 0.1);
        g.beginPath(); g.moveTo(x - 16, y - 4); g.lineTo(x + 16, y - 4); g.lineTo(x + 9, y + 8); g.lineTo(x - 9, y + 8); g.fill();
        g.strokeStyle = "rgba(255,150,70,0.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 16, y - 4); g.lineTo(x + 16, y - 4); g.stroke();
        g.fillStyle = "rgba(255," + Math.round(150 + 50 * fl) + ",80,0.9)";
        g.beginPath(); g.moveTo(x - 10, y); g.quadraticCurveTo(x - 4, y - 30 * fl, x + Math.sin(T * 7) * 3, y - 34 * fl); g.quadraticCurveTo(x + 4, y - 30 * fl, x + 10, y); g.fill();
      }
    } else if (kind === "lore") {
      // shelves of books, a reading lamp
      glow(W / 2, H * 0.3, Math.max(W, H) * 0.55, "rgba(255,190,110,A)", 0.12 * fl);
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? 0 : W - W * 0.16;
        for (let row = 0; row < 6; row++) {
          const y = H * 0.12 + row * H * 0.13;
          g.fillStyle = "rgba(60,40,26,0.35)"; g.fillRect(x0, y + H * 0.1, W * 0.16, 3);
          let x = x0 + 3;
          for (let b = 0; x < x0 + W * 0.16 - 6; b++) {
            const bw = 5 + ((row * 7 + b * 13) % 6), bh = H * 0.07 + ((row * 5 + b * 3) % 4) * 3;
            g.fillStyle = ["rgba(90,30,34,0.35)", "rgba(40,52,70,0.35)", "rgba(70,60,40,0.35)", "rgba(36,60,44,0.35)"][(row + b) % 4];
            g.fillRect(x, y + H * 0.1 - bh, bw, bh); x += bw + 1;
          }
        }
      }
    } else if (kind === "grace") {
      // a chandelier's light on a chequered floor
      glow(W / 2, H * 0.08, Math.max(W, H) * 0.6, "rgba(255,215,150,A)", 0.13 * fl);
      for (let i = 0; i < 7; i++) { const x = W / 2 + (i - 3) * 26, y = H * 0.05 + Math.abs(i - 3) * 4; glow(x, y, 16, "rgba(255,210,140,A)", 0.5 * fl); }
      g.globalAlpha = 0.08;
      for (let r = 0; r < 6; r++) for (let c = -8; c <= 8; c++) {
        if ((r + c) & 1) continue;
        const y0 = H * 0.7 + Math.pow(r / 6, 1.5) * H * 0.3, y1 = H * 0.7 + Math.pow((r + 1) / 6, 1.5) * H * 0.3;
        const sp = (y) => (0.4 + (y - H * 0.7) / (H * 0.3) * 1.2) * W * 0.09;
        g.fillStyle = BONE; g.beginPath();
        g.moveTo(W / 2 + c * sp(y0), y0); g.lineTo(W / 2 + (c + 1) * sp(y0), y0); g.lineTo(W / 2 + (c + 1) * sp(y1), y1); g.lineTo(W / 2 + c * sp(y1), y1); g.fill();
      }
    } else if (kind === "guile") {
      // one lamp over the table, everything else dark
      glow(W / 2, H * 0.5, Math.max(W, H) * 0.5, "rgba(255,190,110,A)", 0.16 * fl);
    } else if (kind === "nerve") {
      // a chapel window and the stars beyond it
      const wx = W / 2, wy = H * 0.08, ww = Math.min(W * 0.5, 220), wh = H * 0.4;
      g.fillStyle = "rgba(30,40,70,0.35)";
      g.beginPath(); g.moveTo(wx - ww / 2, wy + wh); g.lineTo(wx - ww / 2, wy + ww / 2); g.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww / 2, wy + wh); g.fill();
      g.fillStyle = "#dfe6f5";
      for (let i = 0; i < 26; i++) {
        const x = wx - ww / 2 + ((i * 97) % 100) / 100 * ww, y = wy + ww * 0.2 + ((i * 61) % 100) / 100 * (wh - ww * 0.2);
        g.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(T * (0.6 + (i % 5) * 0.3) + i)); g.fillRect(x, y, 1.6, 1.6);
      }
      g.globalAlpha = 1; g.strokeStyle = "rgba(10,9,12,0.9)"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx, wy + wh); g.moveTo(wx - ww / 2, wy + wh * 0.55); g.lineTo(wx + ww / 2, wy + wh * 0.55); g.stroke();
    }
    g.restore();
  }
  // gold brackets in the corners, a frame for whatever is on the canvas
  function frame() {
    const m = 4, L = Math.min(W, H) * 0.07;
    g.save(); g.strokeStyle = "rgba(201,163,90,0.55)"; g.lineWidth = 1.5;
    for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) {
      g.beginPath(); g.moveTo(x, y + sy * L); g.lineTo(x, y); g.lineTo(x + sx * L, y); g.stroke();
      g.beginPath(); g.arc(x + sx * 7, y + sy * 7, 2, 0, Math.PI * 2); g.fillStyle = GOLD; g.fill();
    }
    g.restore();
  }
  // a short banner across the middle: "Begin", "Round two"
  let banner = null;
  const announce = (t, color) => { banner = { t, color: color || GOLD, life: 0, dur: 1.1 }; };
  function drawBanner(dt) {
    if (!banner) return;
    banner.life += dt;
    const k = banner.life / banner.dur;
    if (k >= 1) { banner = null; return; }
    const inK = Math.min(1, banner.life / 0.18), out = k > 0.7 ? (k - 0.7) / 0.3 : 0;
    g.save();
    g.globalAlpha = (1 - out) * 0.5; g.fillStyle = "#000"; g.fillRect(0, H * 0.4 - 30 * inK, W, 60 * inK);
    g.globalAlpha = 1 - out; g.strokeStyle = banner.color; g.lineWidth = 1;
    const span = W * 0.45 * inK;
    g.beginPath(); g.moveTo(W / 2 - span, H * 0.4 - 30 * inK); g.lineTo(W / 2 + span, H * 0.4 - 30 * inK); g.moveTo(W / 2 - span, H * 0.4 + 30 * inK); g.lineTo(W / 2 + span, H * 0.4 + 30 * inK); g.stroke();
    g.translate(W / 2 + out * W * 0.15, H * 0.4); const s = 1.6 - 0.6 * (1 - Math.pow(1 - inK, 3)); g.scale(s, s);
    g.font = "500 30px " + FONT(); g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = banner.color; g.shadowBlur = 14; g.fillStyle = banner.color;
    g.fillText(banner.t.toUpperCase().split("").join(String.fromCharCode(8202)), 0, 0);
    g.restore();
  }
  // pips for a tally: filled, hollow, or the one you're on
  function pips(n, done, x, y, color, r) {
    r = r || 7;
    for (let i = 0; i < n; i++) {
      const px = x + (i - (n - 1) / 2) * r * 3.2;
      g.save(); g.translate(px, y); g.rotate(Math.PI / 4);
      g.strokeStyle = color; g.lineWidth = 1.5; g.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
      if (i < done) { g.shadowColor = color; g.shadowBlur = 8; g.fillStyle = color; g.fillRect(-r * 0.5, -r * 0.5, r, r); }
      g.restore();
    }
  }
  // a bar like a burning fuse: the time left
  function fuse(k, y, warn) {
    const x0 = W * 0.12, w = W * 0.76, hot = k < (warn || 0.3);
    g.fillStyle = "rgba(230,220,203,0.1)"; g.fillRect(x0, y - 2, w, 4);
    const gr = g.createLinearGradient(x0, 0, x0 + w * k, 0);
    gr.addColorStop(0, hot ? "#5a0f14" : "#6b5330"); gr.addColorStop(1, hot ? "#e0584f" : GOLD);
    g.fillStyle = gr; g.fillRect(x0, y - 2, w * k, 4);
    if (k > 0) { glow(x0 + w * k, y, 16, hot ? "rgba(255,90,70,A)" : "rgba(255,200,120,A)", 0.9); if (Math.random() < 0.5) burst(x0 + w * k, y, hot ? "#ff7a5a" : "#ffd08a", 1, 90); }
  }

  // a robed figure facing you, masked or bare-faced, with a house colour down the front
  function figure(cx, top, scale, o) {
    const w = Math.min(W * 0.13, H * 0.075) * scale, h = H * 0.44 * scale, lean = o.lean || 0;
    g.save(); g.translate(cx, top); g.transform(1, 0, lean * 0.06, 1, 0, 0);
    glow(0, h * 0.4, w * 3, "rgba(0,0,0,A)", 0.5);
    const robe = g.createLinearGradient(0, 0, 0, h);
    robe.addColorStop(0, "#2c242b"); robe.addColorStop(0.6, "#1a1519"); robe.addColorStop(1, "rgba(16,13,18,0)");
    g.fillStyle = robe;
    g.beginPath(); g.moveTo(-w * 0.62, h * 0.12); g.quadraticCurveTo(-w * 0.95, h * 0.2, -w * 1.15, h); g.lineTo(w * 1.15, h); g.quadraticCurveTo(w * 0.95, h * 0.2, w * 0.62, h * 0.12); g.quadraticCurveTo(0, h * 0.02, -w * 0.62, h * 0.12); g.fill();
    // folds, and a rim of firelight down one side
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2;
    for (const f of [-0.5, 0.45]) { g.beginPath(); g.moveTo(w * f * 0.6, h * 0.35); g.quadraticCurveTo(w * f, h * 0.7, w * f * 1.5, h); g.stroke(); }
    g.strokeStyle = "rgba(255,170,90,0.22)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(w * 0.62, h * 0.12); g.quadraticCurveTo(w * 0.95, h * 0.2, w * 1.15, h); g.stroke();
    if (o.house) {
      g.fillStyle = o.house;
      g.beginPath(); g.moveTo(-w * 0.32, h * 0.1); g.lineTo(w * 0.32, h * 0.1); g.lineTo(w * 0.07, h * 0.3); g.lineTo(-w * 0.07, h * 0.3); g.fill();
      g.fillRect(-w * 0.05, h * 0.3, w * 0.1, h * 0.5);
    }
    // the head: a pale mask with dark slits, and a hood behind it
    const hr = w * 0.42, hy = -hr * 0.55;
    g.fillStyle = "#120e12"; g.beginPath(); g.ellipse(0, hy - hr * 0.08, hr * 1.25, hr * 1.3, 0, 0, Math.PI * 2); g.fill();
    const face = g.createLinearGradient(-hr, 0, hr, 0);
    face.addColorStop(0, o.mask ? "#a99f8c" : "#b08a6e"); face.addColorStop(0.45, o.mask ? "#e6dccb" : "#d8b496"); face.addColorStop(1, o.mask ? "#8d8070" : "#9a7458");
    g.fillStyle = face; g.beginPath(); g.ellipse(0, hy, hr * 0.82, hr, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#050405";
    const blink = (Math.sin(T * 1.3) > 0.985) ? 0.2 : 1;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * hr * 0.33, hy - hr * 0.08, hr * 0.2, hr * 0.07 * blink * (o.mask ? 1 : 1.3), s * 0.15, 0, Math.PI * 2); g.fill(); }
    if (o.mask) { g.strokeStyle = "rgba(201,163,90,0.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, hy - hr * 0.9); g.lineTo(0, hy + hr * 0.6); g.stroke(); }
    else { g.fillStyle = "rgba(60,20,20,0.6)"; g.fillRect(-hr * 0.22, hy + hr * 0.45, hr * 0.44, hr * 0.06); }
    if (o.glint) { g.fillStyle = "rgba(255,255,255," + o.glint + ")"; g.beginPath(); g.ellipse(-hr * 0.35, hy - hr * 0.45, hr * 0.18, hr * 0.08, -0.5, 0, Math.PI * 2); g.fill(); }
    g.restore();
    return { hand: [cx + w * 0.55, top + h * 0.38], head: [cx, top + hy] };
  }
  // a sword from a hand to a tip, with a few ghosts of where it just was
  function sword(hx, hy, tx, ty, ghosts, hot) {
    g.lineCap = "round";
    if (ghosts) for (let i = 0; i < ghosts.length; i++) {
      const [gx, gy] = ghosts[i];
      g.globalAlpha = 0.12 * (i + 1) / ghosts.length; g.strokeStyle = BONE; g.lineWidth = 6;
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(gx, gy); g.stroke();
    }
    g.globalAlpha = 1;
    const ang = Math.atan2(ty - hy, tx - hx);
    g.save(); g.shadowColor = hot ? "rgba(255,230,180,0.9)" : "rgba(0,0,0,0)"; g.shadowBlur = hot ? 14 : 0;
    const gr = g.createLinearGradient(hx, hy, tx, ty);
    gr.addColorStop(0, "#8a8478"); gr.addColorStop(0.5, "#f2ece0"); gr.addColorStop(1, "#bdb6a8");
    g.strokeStyle = gr; g.lineWidth = 4; g.beginPath(); g.moveTo(hx, hy); g.lineTo(tx, ty); g.stroke();
    g.restore();
    // the guard and grip
    g.strokeStyle = GOLD; g.lineWidth = 4;
    g.beginPath(); g.moveTo(hx + Math.cos(ang + Math.PI / 2) * 10, hy + Math.sin(ang + Math.PI / 2) * 10); g.lineTo(hx - Math.cos(ang + Math.PI / 2) * 10, hy - Math.sin(ang + Math.PI / 2) * 10); g.stroke();
    g.strokeStyle = "#3a2a20"; g.lineWidth = 5; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - Math.cos(ang) * 12, hy - Math.sin(ang) * 12); g.stroke();
  }
  // where a parry mark is drawn, with an arrow for which way to tap
  function mark(x, y, R, side, live, tight) {
    g.save();
    if (live) glow(x, y, R * 2.4, "rgba(255,200,120,A)", 0.25 + 0.4 * tight);
    circle(x, y, R, live ? GOLD : "rgba(201,163,90,0.3)", live ? 3 : 1.5, live ? "rgba(201,163,90,0.14)" : "rgba(10,8,12,0.35)");
    circle(x, y, R * 0.78, live ? "rgba(201,163,90,0.5)" : "rgba(201,163,90,0.12)", 1);
    g.translate(x, y); g.rotate(side === "left" ? Math.PI : side === "right" ? 0 : -Math.PI / 2);
    g.fillStyle = live ? GOLD : "rgba(201,163,90,0.3)";
    g.beginPath(); g.moveTo(R * 0.4, 0); g.lineTo(-R * 0.15, -R * 0.3); g.lineTo(-R * 0.05, 0); g.lineTo(-R * 0.15, R * 0.3); g.fill();
    g.restore();
  }
  // the ring closing on a mark: it warms to gold as the moment comes
  function closer(x, y, R, k, perfectK) {
    const near = k < perfectK * 2.2;
    g.save(); g.shadowColor = near ? GOLD : "rgba(0,0,0,0)"; g.shadowBlur = near ? 12 : 0;
    circle(x, y, R * (1 + k * 2.4), near ? "#ffe2a8" : BONE, near ? 3.5 : 2.5);
    g.restore();
  }
  const sideAng = (side) => side === "left" ? Math.PI : side === "right" ? 0 : -Math.PI / 2;

  // ============================================================
  // Blade: Parry
  // ============================================================
  KINDS.blade = {
    title: "Swordcraft", how: "The master will cut at you from the left, the right, or from above.\nWhen the closing ring meets the mark, tap that side of the screen: left, right, or the top middle.",
    make(o) {
      const sk = o.skill / 100, n = o.practice ? 6 : 9;
      const perfect = 0.085 + sk * 0.05, good = 0.19 + sk * 0.08;
      const cuts = [];
      let t = 1.2;
      const r = GW.rng(Math.floor(Math.random() * 1e9));
      for (let i = 0; i < n; i++) {
        const gap = GW.lerp(1.45, 0.78, i / n), lead = GW.lerp(1.0, 0.62, i / n);
        cuts.push({ at: t, lead, side: r.pick(["left", "right", "high"]), done: false, res: 0 });
        t += gap;
      }
      let now = 0, total = 0;
      const where = (side) => side === "left" ? [W * 0.2, H * 0.52] : side === "right" ? [W * 0.8, H * 0.52] : [W * 0.5, H * 0.22];
      const R0 = () => Math.min(W, H) * 0.075;
      return {
        down(x, y) {
          const side = y < H * 0.4 && x > W * 0.3 && x < W * 0.7 ? "high" : x < W / 2 ? "left" : "right";
          // the nearest cut still to land
          const c = cuts.find(c => !c.done && c.at - now < c.lead);
          if (!c) return;
          const err = Math.abs(now - c.at);
          const [px, py] = where(c.side);
          c.done = true;
          slash(px, py, sideAng(c.side) + Math.PI / 2, R0() * 1.3, c.side !== side || err > good ? BLOOD : err <= perfect ? GOLD : BONE, err <= perfect ? 11 : 8);
          if (c.side !== side || err > good) { c.res = 0; flash(c.side !== side ? "Wrong side!" : "Too " + (now < c.at ? "early" : "late") + "!", px, py, BLOOD); GW.ui.buzz(60); }
          else if (err <= perfect) { c.res = 1; flash("Clean parry!", px, py, GOLD); GW.ui.buzz([15, 30, 15]); }
          else { c.res = 0.6; flash("Parried", px, py, BONE); GW.ui.buzz(15); }
          total += c.res;
        },
        draw(dt, phase) {
          now += dt;
          const R0 = Math.min(W, H) * 0.075;
          // the cut on its way, if any: the master's sword winds up, then comes in
          const c = cuts.find(c => !c.done && c.at - now < c.lead);
          let k = 1;
          if (c) k = Math.max(0, (c.at - now) / c.lead);
          const lunge = c ? (1 - k) * (c.side === "left" ? -1 : c.side === "right" ? 1 : 0) : Math.sin(T * 1.2) * 0.15;
          const me = figure(W * 0.5 + lunge * W * 0.04, H * 0.38, 1, { mask: true, lean: lunge, glint: 0.18 });
          const [hx, hy] = me.hand;
          let tip;
          const swingAt = (kk) => {
            const [mx, my] = where(c.side), back = sideAng(c.side) + (c.side === "high" ? 0 : (c.side === "left" ? 0.9 : -0.9));
            // wound up away behind the mark, then down through it
            const wx = mx + Math.cos(back) * R0 * 2.6, wy = my + Math.sin(back) * R0 * 2.6 - R0 * 1.2;
            const e = GW.smooth(1 - kk);
            return [GW.lerp(wx, mx, e), GW.lerp(wy, my, e)];
          };
          if (c) tip = swingAt(k);
          else tip = [hx + W * 0.1, hy - H * 0.16 + Math.sin(T * 2) * 4];
          const ghosts = c && k < 0.5 ? [swingAt(Math.min(1, k + 0.24)), swingAt(Math.min(1, k + 0.16)), swingAt(Math.min(1, k + 0.08))] : null;
          for (const side of ["left", "right", "high"]) { const [x, y] = where(side); mark(x, y, R0, side, c && c.side === side, c ? Math.max(0, 1 - k) : 0); }
          sword(hx, hy, tip[0], tip[1], ghosts, c && k < 0.3);
          for (const c of cuts) {
            if (c.done) continue;
            const left = c.at - now;
            if (left > c.lead) continue;
            const [x, y] = where(c.side);
            if (left < -good) { c.done = true; c.res = 0; slash(x, y, sideAng(c.side) + Math.PI, R0 * 1.4, BLOOD, 10); flash("Struck!", x, y, BLOOD); GW.ui.buzz(80); continue; }
            closer(x, y, R0, Math.max(0, left / c.lead), perfect / c.lead);
          }
          drawFlashes(dt);
          const left = cuts.filter(c => !c.done).length;
          pips(n, n - left, W / 2, H * 0.95, GOLD, 5);
          if (phase === "play" && !left && !flashes.length) finish(total / n);
        },
      };
    },
  };

  // ============================================================
  // Lore: Recitation
  // ============================================================
  const LORE = [
    ["How many students are sworn each year?", "Forty", ["Thirty", "Fifty"]],
    ["Who judges what is done unseen?", "No one", ["The Headmistress", "The proctors"]],
    ["At which bell must every first-year be in their room?", "The curfew bell", ["The evening bell", "The dusk bell"]],
    ["How many heirs-in-contention does each great house send?", "Five", ["Three", "Eight"]],
    ["How many go home from each house as heir?", "One", ["Two", "As many as live"]],
    ["What is the penalty for being found to have killed a fellow student?", "Hanging", ["Expulsion", "A fine to the house"]],
    ["What is cut into the plinth of the Unseeing?", "Unseen is unjudged", ["Steady hands", "Blood remembers"]],
    ["What is kept on the Tally Stone?", "The names of the dead", ["The Standing", "The house mottos"]],
    ["How old is an heir when sworn?", "Twenty", ["Sixteen", "Eighteen"]],
    ["Which house was raised from bandits by a desperate queen?", "Rook", ["Pell", "Morrow"]],
    ["Which house bought its way into the peerage two generations ago?", "Pell", ["Aurel", "Corvane"]],
    ["Which house held the northern passes?", "Ashgrave", ["Thornwick", "Halloran"]],
    ["Which house served three dead kings as spymasters?", "Corvane", ["Ashgrave", "Rook"]],
    ["Which house calls poisoning, healing and gardening one trade?", "Thornwick", ["Aurel", "Pell"]],
    ["How many graduated last year?", "Twenty-three", ["Thirty-one", "Forty"]],
  ];
  KINDS.lore = {
    title: "Histories", how: "Master Orrin will put questions to the room, and then to you.\nAnswer before the sand runs out.",
    make(o) {
      const sk = o.skill / 100, n = 6, limit = 9 + sk * 5;
      const r = GW.rng(Math.floor(Math.random() * 1e9));
      const qs = [];
      // some of the houses' words and colours, some from the histories
      const houses = GW.cast.HOUSES;
      const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      for (const h of shuffle(houses).slice(0, 2)) {
        const wrong = shuffle(houses.filter(x => x !== h)).slice(0, 2).map(x => x.name);
        qs.push(["Whose house words are “" + h.motto + "”?", h.name, wrong]);
      }
      for (const q of shuffle(LORE).slice(0, n - qs.length)) qs.push(q);
      const order = shuffle(qs);
      let i = -1, left = 0, total = 0, answered = false;
      const next = () => {
        i++;
        if (i >= order.length) { finish(total / order.length); return; }
        const [q, right, wrong] = order[i];
        text(q);
        left = limit; answered = false;
        const opts2 = shuffle([right].concat(wrong));
        buttons(opts2.map(a => ({ label: a, fn: (node) => {
          if (answered) return;
          answered = true;
          const ok = a === right;
          if (ok) total += left > limit * 0.5 ? 1 : 0.8;
          node.classList.add(ok ? "right" : "wrong");
          if (!ok) for (const b of el["game-buttons"].children) if (b.textContent === right) b.classList.add("right");
          GW.ui.buzz(ok ? 15 : 60);
          if (ok) hitGood(W / 2, H * 0.5, true); else hitBad(W / 2, H * 0.5);
          setTimeout(next, 900);
        } })));
      };
      return {
        begin: next,
        draw(dt, phase) {
          if (phase !== "play" || i < 0 || i >= order.length) return;
          if (!answered) {
            left -= dt;
            if (left <= 0) {
              answered = true;
              for (const b of el["game-buttons"].children) if (b.textContent === order[i][1]) b.classList.add("right");
              GW.ui.buzz(60); hitBad(W / 2, H * 0.5);
              setTimeout(next, 1000);
            }
          }
          // the hourglass: sand from the top bulb to the bottom, a thin stream between
          const k = Math.max(0, left / limit);
          const cx = W / 2, cy = H * 0.5, hh = Math.min(H * 0.3, 190), hw = hh * 0.42;
          glow(cx, cy, hh * 1.4, k > 0.3 ? "rgba(255,200,120,A)" : "rgba(255,90,70,A)", 0.18 + (k < 0.3 ? 0.12 * Math.abs(Math.sin(T * 8)) : 0));
          const bulb = (dir) => { g.beginPath(); g.moveTo(cx - hw, cy - dir * hh * 0.5); g.bezierCurveTo(cx - hw, cy - dir * hh * 0.15, cx - 6, cy - dir * hh * 0.08, cx - 4, cy); g.lineTo(cx + 4, cy); g.bezierCurveTo(cx + 6, cy - dir * hh * 0.08, cx + hw, cy - dir * hh * 0.15, cx + hw, cy - dir * hh * 0.5); g.closePath(); };
          const sand = k > 0.3 ? "#d9b26a" : "#d8704f";
          g.save(); bulb(1); g.clip();
          g.fillStyle = sand; const topY = cy - hh * 0.5 * k; g.fillRect(cx - hw, topY, hw * 2, cy - topY);
          g.restore();
          g.save(); bulb(-1); g.clip();
          g.fillStyle = sand; const pile = hh * 0.5 * (1 - k);
          g.beginPath(); g.moveTo(cx - hw, cy + hh * 0.5); g.lineTo(cx - hw, cy + hh * 0.5 - pile * 0.6); g.quadraticCurveTo(cx, cy + hh * 0.5 - pile * 1.5, cx + hw, cy + hh * 0.5 - pile * 0.6); g.lineTo(cx + hw, cy + hh * 0.5); g.fill();
          g.restore();
          if (!answered && k > 0) { g.strokeStyle = sand; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + hh * 0.5 - hh * 0.5 * (1 - k) * 1.1); g.stroke(); }
          g.strokeStyle = "rgba(230,220,203,0.55)"; g.lineWidth = 2; bulb(1); g.stroke(); bulb(-1); g.stroke();
          g.fillStyle = "#3a2a1c"; g.strokeStyle = GOLD; g.lineWidth = 1.5;
          for (const d of [-1, 1]) { g.fillRect(cx - hw * 1.25, cy + d * hh * 0.5 - (d < 0 ? 10 : 0), hw * 2.5, 10); g.strokeRect(cx - hw * 1.25, cy + d * hh * 0.5 - (d < 0 ? 10 : 0), hw * 2.5, 10); }
          for (const d of [-1, 1]) { g.fillStyle = "#3a2a1c"; g.fillRect(cx + d * hw * 1.1 - 3, cy - hh * 0.5, 6, hh); }
          label(Math.ceil(left) + "", cx + hw * 1.9, cy, 22, k > 0.3 ? GOLD : "#e0584f");
          pips(order.length, i, W / 2, H * 0.12, GOLD, 5);
          label("Question " + (i + 1) + " of " + order.length, W / 2, H * 0.06, 16, "rgba(230,220,203,0.7)");
        },
      };
    },
  };

  // ============================================================
  // Grace: Courtesies
  // ============================================================
  const FORMS = [["Bow", "⚜"], ["Kneel", "♰"], ["Hand to heart", "♡"], ["Raise a glass", "♆"]];
  KINDS.grace = {
    title: "Courtesy", how: "The Dancing Master will show a sequence of courtesies.\nWatch, then make the same forms in the same order.",
    make(o) {
      const sk = o.skill / 100, lens = [3, 4, 5], step = 0.85 - sk * 0.25;
      const r = GW.rng(Math.floor(Math.random() * 1e9));
      let round = 0, seq = [], show = -1, showT = 0, input = 0, total = 0, max = 0, nodes = null, state = "show";
      for (const L of lens) max += L;
      let glyph = null;                 // the form being shown or made, big in the middle
      const light = (k, on) => { if (nodes && nodes[k]) nodes[k].classList.toggle("lit", on); if (on) { GW.fx.play("note", { k }); glyph = { k, t: 0, mine: state === "input" }; ring(W / 2, H * 0.46, GOLD, 20, Math.min(W, H) * 0.32, 0.7); } };
      const startRound = () => {
        if (round >= lens.length) { finish(total / max); return; }
        seq = []; for (let k = 0; k < lens[round]; k++) seq.push(Math.floor(r() * 4));
        show = -1; showT = 0.6; input = 0; state = "show";
        text("Watch the master. (" + (round + 1) + " of " + lens.length + ")");
        for (const b of nodes) b.disabled = true;
      };
      return {
        begin() {
          nodes = buttons(FORMS.map((f, k) => ({ label: f[1] + "  " + f[0], cls: "form", fn: () => {
            if (state !== "input") return;
            light(k, true); setTimeout(() => light(k, false), 180);
            if (k === seq[input]) {
              input++; total++;
              if (input >= seq.length) { state = "wait"; text("Correct."); round++; hitGood(W / 2, H * 0.4, true); setTimeout(startRound, 900); }
            } else {
              state = "wait"; GW.ui.buzz(60); hitBad(W / 2, H * 0.4);
              text("Wrong form. The master sighs through the mask."); round++; setTimeout(startRound, 1200);
            }
          } })));
          startRound();
        },
        draw(dt, phase) {
          if (phase !== "play") return;
          if (state === "show") {
            showT -= dt;
            if (showT <= 0) {
              if (show >= 0) light(seq[show], false);
              show++;
              if (show >= seq.length) { state = "input"; text("Your turn."); for (const b of nodes) b.disabled = false; }
              else { light(seq[show], true); showT = step; setTimeout(() => light(seq[show], false), step * 700); }
            }
          }
          // the master, and the form above their hands
          const bob = Math.sin(T * 1.6) * 3;
          figure(W / 2, H * 0.56 + bob, 0.62, { mask: true, glint: 0.15, house: "rgba(201,163,90,0.5)" });
          if (glyph) {
            glyph.t += dt;
            const e = Math.min(1, glyph.t / 0.25), fade = Math.max(0, 1 - Math.max(0, glyph.t - 0.45) / 0.5);
            if (fade <= 0) glyph = null;
            else {
              const gx = W / 2, gy = H * 0.34, R = Math.min(W, H) * 0.16;
              glow(gx, gy, R * 2.2, glyph.mine ? "rgba(255,240,200,A)" : "rgba(255,200,120,A)", 0.45 * fade);
              g.save(); g.globalAlpha = fade; g.translate(gx, gy); g.scale(0.6 + 0.4 * (1 - Math.pow(1 - e, 3)), 0.6 + 0.4 * (1 - Math.pow(1 - e, 3)));
              g.rotate(Math.sin(glyph.t * 3) * 0.04);
              circle(0, 0, R, GOLD, 2); circle(0, 0, R * 0.86, "rgba(201,163,90,0.4)", 1);
              for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + glyph.t; g.fillStyle = GOLD; g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, 2.5, 0, Math.PI * 2); g.fill(); }
              g.shadowColor = GOLD; g.shadowBlur = 18;
              g.font = Math.round(R * 1.1) + "px " + FONT(); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f4e2b8";
              g.fillText(FORMS[glyph.k][1], 0, 0);
              g.shadowBlur = 0; g.font = "italic " + Math.round(R * 0.26) + "px " + FONT(); g.fillStyle = BONE; g.fillText(FORMS[glyph.k][0], 0, R * 1.28);
              g.restore();
            }
          }
          // the sequence, as gems: lit when shown or matched
          const n = seq.length;
          for (let k = 0; k < n; k++) {
            const on = k < input || (state === "show" && k <= show), x = W / 2 + (k - (n - 1) / 2) * 30, y = H * 0.1;
            g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
            if (on) { g.shadowColor = GOLD; g.shadowBlur = 12; }
            g.fillStyle = on ? GOLD : "rgba(20,16,22,0.8)"; g.strokeStyle = GOLD; g.lineWidth = 1.5;
            g.fillRect(-7, -7, 14, 14); g.strokeRect(-7, -7, 14, 14);
            g.restore();
          }
          pips(lens.length, round, W / 2, H * 0.96, "rgba(201,163,90,0.8)", 4);
        },
      };
    },
  };

  // ============================================================
  // Guile: The Seal
  // ============================================================
  KINDS.guile = {
    title: "Ciphers", how: "Mistress Sallow hides her seal under a cup and moves the cups about.\nKeep your eye on it, then tap the cup it's under.",
    make(o) {
      const sk = o.skill / 100;
      const rounds = [{ cups: 3, swaps: 5 }, { cups: 3, swaps: 8 }, { cups: 4, swaps: 9 }];
      const r = GW.rng(Math.floor(Math.random() * 1e9));
      let round = -1, cups = [], seal = 0, swaps = [], swapT = 0, doneSwaps = 0, state = "idle", wait = 0, total = 0, pick = -1;
      const slotX = (k, n) => W / 2 + (k - (n - 1) / 2) * Math.min(W / (n + 0.4), 140);
      const next = () => {
        round++;
        if (round >= rounds.length) { finish(total / rounds.length); return; }
        const R = rounds[round];
        cups = []; for (let k = 0; k < R.cups; k++) cups.push({ slot: k, x: 0, y: 0, lift: 1 });
        seal = Math.floor(r() * R.cups); pick = -1;
        swaps = []; for (let k = 0; k < R.swaps; k++) { const a = Math.floor(r() * R.cups); let b = Math.floor(r() * (R.cups - 1)); if (b >= a) b++; swaps.push([a, b]); }
        state = "show"; wait = 1.3; text("The seal is under this one. (" + (round + 1) + " of " + rounds.length + ")");
      };
      const dur = () => GW.lerp(0.55, 0.3, round / 2) * (1 + sk * 0.6);
      return {
        begin: next,
        down(x, y) {
          if (state !== "choose") return;
          const n = cups.length;
          let best = -1, bd = 1e9;
          cups.forEach((c, k) => { const d = Math.abs(slotX(c.slot, n) - x); if (d < bd) { bd = d; best = k; } });
          if (bd > 80) return;
          pick = best; state = "reveal"; wait = 1.4;
          const ok = best === seal;
          if (ok) total++;
          text(ok ? "There it is." : "Empty. Mistress Sallow turns over the right one without looking.");
          GW.ui.buzz(ok ? 15 : 60);
          if (ok) hitGood(x, H * 0.5, true); else hitBad(x, H * 0.5);
        },
        draw(dt, phase) {
          const n = cups.length, base = H * 0.58, cw = Math.min(W / (n + 1), 100);
          if (phase === "play") {
            if (state === "show" || state === "reveal") {
              wait -= dt;
              for (const c of cups) c.lift = Math.min(1, c.lift + dt * 3);
              if (wait <= 0) {
                if (state === "show") { state = "lower"; wait = 0.5; text(""); }
                else next();
              }
            } else if (state === "lower") {
              for (const c of cups) c.lift = Math.max(0, c.lift - dt * 3);
              wait -= dt; if (wait <= 0) { state = "swap"; swapT = 0; doneSwaps = 0; }
            } else if (state === "swap") {
              swapT += dt;
              const d = dur();
              for (const c of cups) c.x = c.y = 0;
              // settle every swap that has finished, then animate the one under way
              while (doneSwaps < swaps.length && swapT >= (doneSwaps + 1) * d) {
                const [a, b] = swaps[doneSwaps], ca = cups.find(c => c.slot === a), cb = cups.find(c => c.slot === b);
                ca.slot = b; cb.slot = a; doneSwaps++;
              }
              if (doneSwaps >= swaps.length) { state = "choose"; text("Which cup?"); }
              else {
                const [a, b] = swaps[doneSwaps], t = GW.smooth((swapT - doneSwaps * d) / d);
                const ca = cups.find(c => c.slot === a), cb = cups.find(c => c.slot === b);
                const dx = slotX(b, n) - slotX(a, n);
                ca.x = dx * t; cb.x = -dx * t; ca.y = -Math.sin(t * Math.PI) * 26; cb.y = Math.sin(t * Math.PI) * 18;
              }
            }
          }
          // the table, under its lamp
          const tg = g.createLinearGradient(0, base, 0, base + H * 0.2);
          tg.addColorStop(0, "#5a3a24"); tg.addColorStop(1, "rgba(30,18,12,0)");
          g.fillStyle = tg; g.fillRect(0, base + 6, W, H * 0.2);
          g.fillStyle = "rgba(255,200,130,0.25)"; g.fillRect(0, base + 6, W, 2);
          g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 1;
          for (let j = 1; j < 5; j++) { g.beginPath(); g.moveTo(0, base + 6 + j * 9); g.bezierCurveTo(W * 0.3, base + 9 + j * 9, W * 0.6, base + 3 + j * 9, W, base + 6 + j * 9); g.stroke(); }
          const swapping = state === "swap";
          cups.forEach((c, k) => {
            const x = slotX(c.slot, n) + c.x, y = base + c.y;
            const showing = (state === "show" || (state === "reveal" && (k === pick || k === seal)) || state === "lower");
            const lift = showing ? c.lift : 0;
            // the shadow on the table
            g.fillStyle = "rgba(0,0,0," + (0.45 - lift * 0.2) + ")"; g.beginPath(); g.ellipse(x, base + 7, cw * (0.45 + lift * 0.15), 6, 0, 0, Math.PI * 2); g.fill();
            if (k === seal && lift > 0.05) {
              glow(x, base - 4, cw * 0.6, "rgba(255,80,60,A)", 0.35 * lift);
              circle(x, base - 4, cw * 0.18, "#5a0f14", 2, "#8e1f26"); label("✠", x, base - 4, cw * 0.2, "#e6c0a0");
              if (Math.random() < 0.08) burst(x + (Math.random() - 0.5) * cw * 0.3, base - 8, "#ffd0a0", 1, 60);
            }
            const top = y - cw * 1.05 - lift * cw * 0.9;
            const shape = (ox) => { g.beginPath(); g.moveTo(x + ox - cw * 0.42, top + cw * 1.0); g.lineTo(x + ox + cw * 0.42, top + cw * 1.0); g.lineTo(x + ox + cw * 0.3, top); g.lineTo(x + ox - cw * 0.3, top); g.closePath(); };
            // a smear behind a cup on the move
            if (swapping && Math.abs(c.x) > 1) for (let j = 1; j <= 3; j++) { g.fillStyle = "rgba(150,140,130," + (0.08 / j) + ")"; shape(-Math.sign(c.x) * j * 9); g.fill(); }
            const metal = g.createLinearGradient(x - cw * 0.42, 0, x + cw * 0.42, 0);
            metal.addColorStop(0, "#1c1c22"); metal.addColorStop(0.3, "#4a4852"); metal.addColorStop(0.45, "#8a8590"); metal.addColorStop(0.6, "#3a3842"); metal.addColorStop(1, "#141418");
            g.fillStyle = metal; shape(0); g.fill();
            g.strokeStyle = "rgba(201,163,90,0.7)"; g.lineWidth = 1.5; g.stroke();
            // bands of gold at the lip and crown
            g.fillStyle = "rgba(201,163,90,0.75)"; g.fillRect(x - cw * 0.4, top + cw * 0.88, cw * 0.8, 3); g.fillRect(x - cw * 0.31, top + cw * 0.08, cw * 0.62, 2);
            g.fillStyle = "#2a2a30"; g.beginPath(); g.ellipse(x, top, cw * 0.3, 4, 0, 0, Math.PI * 2); g.fill(); g.stroke();
            if (state === "reveal" && k === pick) { glow(x, top + cw * 0.5, cw * 1.2, pick === seal ? "rgba(255,210,120,A)" : "rgba(220,60,60,A)", 0.4); g.strokeStyle = pick === seal ? GOLD : BLOOD; g.lineWidth = 4; shape(0); g.stroke(); }
            if (state === "choose") { g.globalAlpha = 0.25 + 0.2 * Math.sin(T * 4 + k); g.strokeStyle = GOLD; g.lineWidth = 2; shape(0); g.stroke(); g.globalAlpha = 1; }
          });
          pips(rounds.length, Math.max(0, round), W / 2, H * 0.1, GOLD, 5);
          if (state === "choose") label("tap a cup", W / 2, base + H * 0.2, 16, "rgba(230,220,203,0.7)");
        },
      };
    },
  };

  // ============================================================
  // Nerve: The Vigil
  // ============================================================
  const FRIGHTS = ["A crow screams on the wall.", "Footsteps, right behind you. Nobody there.", "Someone whispers your name.", "A door slams in the cloister.",
    "Something brushes the back of your neck.", "The bell tolls once. It shouldn't.", "A scream from the dormitory, cut short.", "Cold breath on your ear."];
  KINDS.nerve = {
    title: "The Vigil", how: "Stand your vigil and keep the candle flame still.\nDrag left and right to hold the flame inside the gold marks, whatever you hear.",
    make(o) {
      const sk = o.skill / 100, dur = o.practice ? 12 : 18, band = 0.09 + sk * 0.06;
      const r = GW.rng(Math.floor(Math.random() * 1e9));
      let finger, t = 0, drift = 0, vel = 0, ctrl = 0, startX = null, startCtrl = 0, inside = 0, fright = 2.5 + r() * 2, msg = "", msgT = 0, shake = 0, calm = 1, eyesAt = 0.2;
      const smoke = [];
      return {
        // one finger steers: drag right and the flame goes right
        down(x, y, id) { if (startX !== null) return; startX = x; startCtrl = ctrl; finger = id; },
        move(x, y, id) { if (startX !== null && (finger === undefined || id === finger)) ctrl = startCtrl - (x - startX) / (W * 0.6); },
        up(id) { if (finger === undefined || id === finger) { startX = null; finger = undefined; } },
        draw(dt, phase) {
          if (phase === "play") {
            t += dt;
            vel += (r() - 0.5) * 1.6 * dt + -drift * 0.15 * dt;
            vel *= 0.995;
            fright -= dt;
            if (fright <= 0) { msg = r.pick(FRIGHTS); msgT = 2.2; eyesAt = r() < 0.5 ? 0.12 + r() * 0.12 : 0.76 + r() * 0.12; ring(W / 2, H * 0.42, "rgba(180,190,220,0.6)", 20, Math.max(W, H) * 0.6, 0.6); vel += (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.25); shake = 0.4; fright = 2.6 + r() * 2.4; GW.ui.buzz(40); GW.fx.play("whoosh"); }
            drift += vel * dt;
            if (Math.abs(drift - ctrl) < band) inside += dt;
            if (t >= dur) { finish(inside / dur * 1.08); return; }
          }
          const off = GW.clamp(drift - ctrl, -0.6, 0.6);
          const sx = shake > 0 ? (Math.random() - 0.5) * 10 * shake : 0;
          shake = Math.max(0, shake - dt);
          const cx = W / 2 + sx, by = H * 0.72;
          const steady = Math.abs(drift - ctrl) < band;
          calm += ((steady ? 1 : 0) - calm) * Math.min(1, dt * 3);
          // the flame leans from the wick; it never grows longer, only tips over
          const L = Math.min(H * 0.13, 110), ang = GW.clamp(off * 2.2, -1.2, 1.2) + Math.sin(T * 11) * (steady ? 0.02 : 0.08);
          const fx = cx + Math.sin(ang) * L, fy = by - 14 - Math.cos(ang) * L;
          // the light the candle throws: wide when it's steady, guttering when it isn't
          glow(fx, fy, Math.max(W, H) * (0.3 + 0.25 * calm), "rgba(255,190,110,A)", 0.22 + 0.12 * calm);
          // the gold marks: where the flame must stay
          g.strokeStyle = GOLD; g.lineWidth = 2;
          for (const sd of [-1, 1]) {
            const x = cx + Math.sin(band * 2.2) * L * sd, top = by - 14 - L * 1.25;
            g.globalAlpha = 0.5 + 0.5 * calm;
            g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + L * 0.7); g.stroke();
            g.beginPath(); g.moveTo(x - 5, top + 6); g.lineTo(x, top); g.lineTo(x + 5, top + 6); g.stroke();
          }
          g.globalAlpha = 1;
          // the candle: wax, drips, a brass dish
          const ch = H * 0.18, wax = g.createLinearGradient(cx - 14, 0, cx + 14, 0);
          wax.addColorStop(0, "#b8a88a"); wax.addColorStop(0.4, "#f4ead2"); wax.addColorStop(1, "#a8987a");
          g.fillStyle = wax; g.fillRect(cx - 14, by - 10, 28, ch);
          g.fillStyle = "#f4ead2";
          for (const [dx, dl] of [[-10, 0.25], [4, 0.4], [11, 0.15]]) { g.beginPath(); g.ellipse(cx + dx, by - 10 + ch * dl, 3, ch * dl * 0.6, 0, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = "#6b5330"; g.beginPath(); g.ellipse(cx, by - 10 + ch, 46, 9, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = GOLD; g.lineWidth = 1.5; g.stroke();
          g.strokeStyle = "#1a1010"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, by - 10); g.lineTo(cx + Math.sin(ang) * 6, by - 14 - Math.cos(ang) * 6); g.stroke();
          // the flame, leaning, in layers
          // drawn upright in the flame's own frame, then tipped
          const lean = (scale, wdt, col) => {
            g.save(); g.translate(cx, by - 14); g.rotate(ang); g.fillStyle = col; g.beginPath();
            const h = L * scale;
            g.moveTo(0, 4); g.bezierCurveTo(-wdt, -h * 0.15, -wdt * 0.6, -h * 0.6, 0, -h); g.bezierCurveTo(wdt * 0.6, -h * 0.6, wdt, -h * 0.15, 0, 4); g.fill(); g.restore();
          };
          g.save(); g.shadowColor = steady ? "#ffcf7a" : "#ff6a3a"; g.shadowBlur = 30;
          lean(1.08, 22, steady ? "rgba(255,160,70,0.55)" : "rgba(255,90,50,0.55)");
          g.restore();
          lean(1, 15, steady ? "#ffcf7a" : "#ff8a50");
          lean(0.55, 7, "#fff6e0");
          // smoke, when it gutters
          if (!steady && Math.random() < 0.4) smoke.push({ x: fx, y: fy, life: 1.4, vx: (Math.random() - 0.5) * 20 });
          g.strokeStyle = "rgba(160,160,170,0.25)"; g.lineWidth = 3;
          for (let j = smoke.length - 1; j >= 0; j--) {
            const p = smoke[j]; p.life -= dt; if (p.life <= 0) { smoke.splice(j, 1); continue; }
            p.y -= 40 * dt; p.x += p.vx * dt + Math.sin(T * 3 + j) * 0.5;
            g.globalAlpha = p.life * 0.35; g.beginPath(); g.arc(p.x, p.y, 4 + (1.4 - p.life) * 8, 0, Math.PI * 2); g.stroke();
          }
          g.globalAlpha = 1;
          // the dark closing in, and eyes in it when something comes
          const dk = g.createRadialGradient(fx, fy, Math.min(W, H) * (0.15 + 0.2 * calm), fx, fy, Math.max(W, H) * (0.55 + 0.2 * calm));
          dk.addColorStop(0, "rgba(4,3,8,0)"); dk.addColorStop(1, "rgba(4,3,8," + (0.85 - 0.3 * calm) + ")");
          g.fillStyle = dk; g.fillRect(0, 0, W, H);
          if (msgT > 0) {
            const ea = Math.min(1, msgT) * 0.8, ex = eyesAt * W, ey = H * 0.42;
            g.fillStyle = "rgba(255,230,150," + ea + ")"; g.shadowColor = "#ffcf7a"; g.shadowBlur = 10;
            for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(ex + sd * 11, ey, 5, 2 * (Math.sin(T * 2) > 0.95 ? 0.2 : 1), 0, 0, Math.PI * 2); g.fill(); }
            g.shadowBlur = 0;
          }
          // time left, and the fright of the moment
          const k = Math.max(0, 1 - t / dur);
          fuse(k, H * 0.08, 0.2);
          if (msgT > 0) { msgT -= dt; g.globalAlpha = Math.min(1, msgT); g.save(); g.translate((Math.random() - 0.5) * 3 * Math.max(0, msgT - 1.2), 0); label(msg, W / 2, H * 0.18, 19, BONE); g.restore(); g.globalAlpha = 1; }
          label(Math.round(inside / Math.max(t, 0.01) * 100) + "% still", W / 2, H * 0.94, 16, Math.abs(drift - ctrl) < band ? GOLD : "rgba(230,220,203,0.7)");
        },
      };
    },
  };
  // ============================================================
  // The duel: three touches, in the ring
  // ============================================================
  // Their blade comes from the left, the right or above (a ring closes on
  // the mark: tap that side as it meets). Good swordsmen feint: the mark
  // jumps to another side halfway. A clean parry opens them up: tap the
  // gold ring on their chest before it closes to land a touch. Now and then
  // they overreach, and a ring opens on its own. First to three.
  KINDS.duel = {
    title: "The duel", begin: "En garde",
    how: "Parry as in the drill: tap left, right or the top middle as the ring closes on the mark. Watch for feints.\nA clean parry opens {him} up: tap the gold ring on {his} chest before it closes. First to three touches.",
    make(o) {
      const sk = o.skill / 100, foe = GW.clamp(o.foe, 5, 100) / 100;
      const perfect = 0.09 + sk * 0.05, good = 0.2 + sk * 0.08;
      const r = GW.rng(Math.floor(Math.random() * 1e9));
      let now = 0, me = 0, them = 0, over = false;
      let cut = null, open = null, nextAt = 1.4;
      const sides = ["left", "right", "high"];
      const where = (side) => side === "left" ? [W * 0.2, H * 0.5] : side === "right" ? [W * 0.8, H * 0.5] : [W * 0.5, H * 0.24];
      const chest = () => [W * 0.5, H * 0.58];
      const newCut = () => {
        const lead = GW.lerp(1.1, 0.6, foe) * (0.95 + r() * 0.15);
        const side = r.pick(sides);
        const feint = r() < 0.1 + foe * 0.35 ? r.pick(sides.filter(s => s !== side)) : null;
        cut = { at: now + lead, lead, side, feint, switched: false };
      };
      const touch = (mine, text, x, y) => {
        if (mine) { me++; slash(x, y, -0.6, Math.min(W, H) * 0.12, GOLD, 12); flash(text || "Touch!", x, y, GOLD); GW.ui.buzz([20, 40, 20]); }
        else { them++; slash(x, y, 2.4, Math.min(W, H) * 0.12, BLOOD, 12); flash(text || "Touched!", x, y, BLOOD); GW.ui.buzz(90); }
        cut = null; open = null; nextAt = now + 0.9 + r() * 0.5;
        if (me >= 3 || them >= 3) { over = true; setTimeout(() => finish(me > them ? 1 : 0), 900); }
      };
      return {
        down(x, y) {
          if (over) return;
          if (open) {
            const [cx, cy] = open.x !== undefined ? [open.x, open.y] : chest();
            const R0 = Math.min(W, H) * 0.09;
            if (Math.hypot(x - cx, y - cy) < R0 * 1.6) touch(true, open.over ? "Caught {him} reaching!" : "Riposte!", cx, cy);
            return;
          }
          if (!cut || cut.at - now > cut.lead) return;
          const side = y < H * 0.36 && x > W * 0.3 && x < W * 0.7 ? "high" : x < W / 2 ? "left" : "right";
          const err = Math.abs(now - cut.at), [px, py] = where(cut.side);
          if (side !== cut.side || err > good) return touch(false, side !== cut.side ? (cut.switched ? "Feint!" : "Wrong side!") : "Too " + (now < cut.at ? "early" : "late") + "!", px, py);
          const clean = err <= perfect;
          slash(px, py, sideAng(cut.side) + Math.PI / 2, Math.min(W, H) * 0.1, clean ? GOLD : BONE, clean ? 11 : 8);
          flash(clean ? "Clean parry!" : "Parried", px, py, clean ? GOLD : BONE); GW.ui.buzz(15);
          cut = null;
          if (clean || r() < 0.35) open = { until: now + (clean ? 0.55 + sk * 0.4 : 0.4 + sk * 0.25), dur: clean ? 0.55 + sk * 0.4 : 0.4 + sk * 0.25 };
          else nextAt = now + 0.6 + r() * 0.4;
        },
        draw(dt, phase) {
          now += dt;
          const R0 = Math.min(W, H) * 0.075;
          // them, in their house's colour, sword moving with the cut
          const k = cut && cut.at - now <= cut.lead ? Math.max(0, (cut.at - now) / cut.lead) : 1;
          const lunge = cut && k < 1 ? (1 - k) * (cut.side === "left" ? -1 : cut.side === "right" ? 1 : 0) : Math.sin(T * 1.4) * 0.15;
          const fig = figure(W * 0.5 + lunge * W * 0.05, H * 0.42 + (open && !open.over ? 8 : 0), 1, { house: o.foeColor || "#5a4a50", lean: lunge, glint: 0.1 });
          const [hx, hy] = fig.hand;
          let tip = [hx + W * 0.16, hy - H * 0.18 + Math.sin(T * 2.4) * 5];
          if (open) tip = [hx + W * 0.2, hy + H * 0.12];             // guard down: an opening
          if (cut && k < 1) {
            const [mx, my] = where(cut.side), back = sideAng(cut.side) + (cut.side === "high" ? 0 : cut.side === "left" ? 0.9 : -0.9);
            const wx = mx + Math.cos(back) * R0 * 2.6, wy = my + Math.sin(back) * R0 * 2.6 - R0 * 1.2, e = GW.smooth(1 - k);
            tip = [GW.lerp(wx, mx, e), GW.lerp(wy, my, e)];
          }
          for (const s of sides) { const [x, y] = where(s); mark(x, y, R0, s, cut && cut.side === s && k < 1, 1 - k); }
          sword(hx, hy, tip[0], tip[1], null, cut && k < 0.3);
          // the score
          g.fillStyle = "rgba(10,8,12,0.6)"; g.fillRect(W * 0.08, H * 0.03, W * 0.84, 30);
          g.strokeStyle = "rgba(201,163,90,0.4)"; g.lineWidth = 1; g.strokeRect(W * 0.08, H * 0.03, W * 0.84, 30);
          pips(3, me, W * 0.5 - 42, H * 0.03 + 15, GOLD, 6); pips(3, them, W * 0.5 + 42, H * 0.03 + 15, "#e0584f", 6);
          label("You", W * 0.5 - 78, H * 0.03 + 15, 15, GOLD, "right"); label(o.foeName || "Them", W * 0.5 + 78, H * 0.03 + 15, 15, "#e0584f", "left");
          label("vs", W * 0.5, H * 0.03 + 15, 13, "rgba(230,220,203,0.6)");
          if (phase === "play" && !over) {
            if (!cut && !open && now >= nextAt) {
              // sometimes they overreach instead of cutting
              if (r() < 0.22) open = { over: true, until: now + 0.5 + sk * 0.2, dur: 0.5 + sk * 0.2, x: W * (0.3 + r() * 0.4), y: H * (0.45 + r() * 0.3) };
              else newCut();
            }
            if (open) {
              const [cx, cy] = open.x !== undefined ? [open.x, open.y] : chest();
              const k = Math.max(0, (open.until - now) / open.dur), RR = Math.min(W, H) * 0.09;
              glow(cx, cy, RR * 2.5, "rgba(255,210,120,A)", 0.4 + 0.2 * Math.sin(T * 18));
              circle(cx, cy, RR * (0.5 + k), GOLD, 4, "rgba(201,163,90,0.18)");
              g.strokeStyle = "rgba(255,240,200,0.8)"; g.lineWidth = 1.5;
              for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + T * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * RR * 0.25, cy + Math.sin(a) * RR * 0.25); g.lineTo(cx + Math.cos(a) * RR * 0.5, cy + Math.sin(a) * RR * 0.5); g.stroke(); }
              if (now > open.until) { open = null; nextAt = now + 0.5; flash("{He} recovers", cx, cy, BONE, true); }
            }
            if (cut) {
              const left = cut.at - now;
              if (cut.feint && !cut.switched && left < cut.lead * 0.55) { cut.switched = true; cut.from = cut.side; cut.side = cut.feint; }
              const [x, y] = where(cut.side);
              if (left < -good) touch(false, "Touched!", x, y);
              else if (left <= cut.lead) {
                const k = Math.max(0, left / cut.lead);
                if (cut.from && cut.switched) { const [fx, fy] = where(cut.from); circle(fx, fy, R0 * 1.3, "rgba(230,220,203,0.15)", 2); }
                closer(x, y, R0, k, perfect / cut.lead);
              }
            }
          }
          drawFlashes(dt);
        },
        result: (s) => s >= 0.5 ? "Three touches. The ring is yours." : "Three touches against you. The Master-at-Arms lowers the staff.",
      };
    },
  };

  // ============================================================
  // The struggle: a knife, close up
  // ============================================================
  // A mark swings across the bar; tap while it's in the gold. Three times
  // before you miss three, and it's over one way or the other. Your Blade
  // and Nerve against theirs set how wide the gold is and how fast the mark.
  KINDS.struggle = {
    title: "The struggle", begin: "Now",
    how: "Tap while the mark is in the gold. Three times, before you miss three.",
    make(o) {
      const edge = (o.mine - o.theirs) / 160;
      let zone = GW.clamp(0.22 + edge, 0.09, 0.4), speed = GW.clamp(0.8 + o.theirs / 110 - edge, 0.6, 1.6);
      const fair = () => { zone = Math.min(0.4, Math.max(zone, speed * 0.14)); };     // never less than a seventh of a second to hit it
      fair();
      const r = GW.rng(Math.floor(Math.random() * 1e9));
      let pos = 0, dir = 1, at = 0.3 + r() * (0.4 - zone), hits = 0, miss = 0, idle = 0, beat = 0, done = false;
      const D = o.defend;
      const hitText = o.hitText || (D ? ["You twist free!", "An elbow, hard!", "You get the blade away!"] : ["You close the distance", "A hand over {his} mouth", "Now"]);
      const missText = o.missText || (D ? ["The blade grazes you", "{He} pins your arm", "{His} hand at your throat"] : ["{He} twists away", "{He} shoves you back", "{He} nearly screams"]);
      const end = (won) => { done = true; setTimeout(() => finish(won ? 1 : 0), 700); };
      return {
        down() {
          if (done) return;
          idle = 0;
          const bx = W * 0.14 + pos * W * 0.74;
          if (pos >= at && pos <= at + zone) {
            slash(bx, H * 0.58, -0.4, 40, GOLD, 10); flash(hitText[Math.min(hits, 2)], bx, H * 0.42, GOLD); GW.ui.buzz([15, 25, 15]); hits++;
            speed = Math.min(1.75, speed * 1.08);
            zone = Math.max(0.07, zone * 0.85); fair(); at = 0.05 + r() * (0.9 - zone);
            if (hits >= 3) end(true);
          } else {
            flash(missText[Math.min(miss, 2)], bx, H * 0.42, BLOOD); GW.ui.buzz(80); miss++;
            if (miss >= 3) end(false);
          }
        },
        draw(dt, phase) {
          beat += dt;
          // the dark, closing in, with your heart
          const pulse = 0.18 + 0.1 * Math.max(0, Math.sin(beat * (6 + miss * 2)));
          const grad = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.7);
          grad.addColorStop(0, "rgba(0,0,0,0)"); grad.addColorStop(1, "rgba(110,10,20," + pulse + ")");
          g.fillStyle = grad; g.fillRect(0, 0, W, H);
          if (phase === "play" && !done) {
            pos += dir * speed * dt;
            if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; }
            idle += dt;
            if (idle > 3.2) { idle = 0; miss++; flash(D ? "You freeze" : "You hesitate", W / 2, H * 0.42, BLOOD); if (miss >= 3) end(false); }
          }
          const y = H * 0.58, x0 = W * 0.14, w = W * 0.74;
          // the bar is a blade, and the gold is where it bites
          const bg = g.createLinearGradient(0, y - 10, 0, y + 10);
          bg.addColorStop(0, "#9a948a"); bg.addColorStop(0.45, "#e8e2d6"); bg.addColorStop(1, "#6a655e");
          g.fillStyle = bg; g.beginPath(); g.moveTo(x0, y - 8); g.lineTo(x0 + w, y - 8); g.lineTo(x0 + w + 20, y); g.lineTo(x0 + w, y + 8); g.lineTo(x0, y + 8); g.fill();
          g.fillStyle = "#3a2a20"; g.fillRect(x0 - 38, y - 6, 32, 12); g.fillStyle = GOLD; g.fillRect(x0 - 8, y - 18, 6, 36);
          g.save(); g.shadowColor = GOLD; g.shadowBlur = 14 + 6 * Math.sin(T * 8);
          g.fillStyle = "rgba(220,180,90,0.85)"; g.fillRect(x0 + at * w, y - 8, zone * w, 16);
          g.restore();
          // the mark, with a smear behind it
          for (let j = 3; j >= 0; j--) { g.globalAlpha = j ? 0.15 / j : 1; g.fillStyle = j ? "#fff" : "#fff8ea"; g.fillRect(x0 + GW.clamp(pos - dir * speed * j * 0.018, 0, 1) * w - 3, y - 22, 6, 44); }
          g.globalAlpha = 1;
          if (pos >= at && pos <= at + zone) glow(x0 + pos * w, y, 40, "rgba(255,220,140,A)", 0.5);
          pips(3, hits, W * 0.5 - 46, H * 0.2, GOLD, 7); pips(3, miss, W * 0.5 + 46, H * 0.2, "#e0584f", 7);
          // your heart, on a line along the bottom
          const rate = 6 + miss * 2;
          g.strokeStyle = "rgba(224,88,79,0.75)"; g.lineWidth = 2; g.beginPath();
          for (let px = 0; px <= W; px += 3) {
            let q = ((px / W) * 3 - beat * rate / (Math.PI * 2) * 1.2) % 1; if (q < 0) q += 1;
            const spike = q > 0.48 && q < 0.52 ? -26 * Math.sin((q - 0.48) / 0.04 * Math.PI) : q > 0.53 && q < 0.56 ? 10 * Math.sin((q - 0.53) / 0.03 * Math.PI) : 0;
            const py = H * 0.86 + spike;
            if (px) g.lineTo(px, py); else g.moveTo(px, py);
          }
          g.stroke();
          drawFlashes(dt);
        },
        result: (s) => D ? (s >= 0.5 ? "You throw {him} off." : "The ground comes up to meet you.") : (s >= 0.5 ? "It's over." : "{He} tears free."),
      };
    },
  };
  return api;
})();
