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
  const text = (t) => { el["game-text"].textContent = t || ""; };

  const KINDS = {};
  api.start = function (kind, o) {
    opts = o; phase = "intro"; score = 0;
    sparks.length = 0; gshake = 0; stop = 0; streak = 0; stamp = null; flashes.length = 0;
    const K = KINDS[kind];
    el["game-title"].textContent = o.title || K.title;
    el["game-sub"].textContent = o.sub || "";
    GW.ui.show("game", true);
    size();
    game = K.make(o);
    text(o.how || K.how);
    tapLock = performance.now() + 400;
    buttons([{ label: o.begin || K.begin || (o.practice ? "Begin" : "Begin the lesson"), fn: () => { phase = "play"; tapLock = performance.now() + 350; text(""); buttons([]); if (game.begin) game.begin(); } }]);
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
    g.save();
    if (gshake > 0) { const k = gshake * gshake * 18; g.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k); }
    if (game && game.draw) game.draw(gdt, phase);
    drawSparks(dt);
    g.restore();
    drawStreak(dt);
    drawStamp(dt);
  };

  // ---------- juice: sparks, shake, a beat of stillness, the streak, the stamp ----------
  const sparks = [];
  let gshake = 0, stop = 0, streak = 0, streakT = 0, stamp = null;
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
    if (fighting()) { GW.fx.play(api.active === "struggle" ? "hit" : "clang"); stop = Math.max(stop, 0.045); gshake = Math.max(gshake, 0.22); }
    else GW.fx.play(streak >= 3 ? "great" : "good");
  }
  function hitBad(x, y) {
    streak = 0;
    burst(x, y, BLOOD, 14, 240);
    gshake = 0.62; stop = Math.max(stop, 0.08);
    GW.fx.play(fighting() ? "hurt" : "bad");
    if (fighting()) GW.fx.pulse();
  }
  api.hitGood = hitGood; api.hitBad = hitBad;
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
    else if (k === "struggle") { word = sc >= 0.5 ? "Free" : "Overpowered"; tone = sc >= 0.5 ? "great" : "dread"; }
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
    flashes.push({ t, x, y, color, life: 0.9 });
    if (quiet) { streak = 0; return; }          // nothing won, nothing lost
    if (color === GOLD) hitGood(x, y, true);
    else if (color === BLOOD) hitBad(x, y);
    else hitGood(x, y, false);
  };
  const drawFlashes = (dt) => {
    for (const f of flashes.slice()) {
      f.life -= dt || 0.016;
      if (f.life <= 0) { flashes.splice(flashes.indexOf(f), 1); continue; }
      g.globalAlpha = Math.min(1, f.life * 2); label(f.t, f.x, f.y - (0.9 - f.life) * 30, Math.round(26 * (1 + Math.max(0, f.life - 0.72) * 3.5)), f.color); g.globalAlpha = 1;
    }
  };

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
      let now = 0, total = 0, hurt = 0;
      const where = (side) => side === "left" ? [W * 0.2, H * 0.52] : side === "right" ? [W * 0.8, H * 0.52] : [W * 0.5, H * 0.27];
      return {
        down(x, y) {
          const side = y < H * 0.4 && x > W * 0.3 && x < W * 0.7 ? "high" : x < W / 2 ? "left" : "right";
          // the nearest cut still to land
          const c = cuts.find(c => !c.done && c.at - now < c.lead);
          if (!c) return;
          const err = Math.abs(now - c.at);
          const [px, py] = where(c.side);
          c.done = true;
          if (c.side !== side || err > good) { c.res = 0; hurt = 0.35; flash(c.side !== side ? "Wrong side!" : "Too " + (now < c.at ? "early" : "late") + "!", px, py, BLOOD); GW.ui.buzz(60); }
          else if (err <= perfect) { c.res = 1; flash("Clean parry!", px, py, GOLD); GW.ui.buzz([15, 30, 15]); }
          else { c.res = 0.6; flash("Parried", px, py, BONE); GW.ui.buzz(15); }
          total += c.res;
        },
        draw(dt, phase) {
          now += dt;
          // the master: a masked shape in the middle
          g.fillStyle = "rgba(10,9,12,0.9)";
          g.beginPath(); g.moveTo(W * 0.38, H * 0.86); g.lineTo(W * 0.62, H * 0.86); g.lineTo(W * 0.56, H * 0.45); g.lineTo(W * 0.44, H * 0.45); g.fill();
          circle(W * 0.5, H * 0.39, Math.min(W, H) * 0.06, "#8d8070", 2, "#d8d2c4");
          g.fillStyle = "#050405"; g.fillRect(W * 0.5 - 18, H * 0.385, 12, 3); g.fillRect(W * 0.5 + 6, H * 0.385, 12, 3);
          if (hurt > 0) { g.fillStyle = `rgba(140,20,30,${hurt})`; g.fillRect(0, 0, W, H); hurt -= dt; }
          // marks
          const R0 = Math.min(W, H) * 0.075;
          for (const side of ["left", "right", "high"]) { const [x, y] = where(side); circle(x, y, R0, "rgba(201,163,90,0.35)", 2); }
          for (const c of cuts) {
            if (c.done) continue;
            const left = c.at - now;
            if (left > c.lead) continue;
            const [x, y] = where(c.side);
            if (left < -good) { c.done = true; c.res = 0; hurt = 0.35; flash("Struck!", x, y, BLOOD); GW.ui.buzz(80); continue; }
            const k = Math.max(0, left / c.lead);
            circle(x, y, R0, GOLD, 3, "rgba(201,163,90,0.12)");
            circle(x, y, R0 * (1 + k * 2.4), BONE, 2.5);
            // the blade, swinging in
            const a0 = c.side === "left" ? Math.PI * 0.95 : c.side === "right" ? Math.PI * 0.05 : -Math.PI * 0.5;
            g.strokeStyle = "rgba(230,220,203," + (0.4 + 0.6 * (1 - k)) + ")"; g.lineWidth = 5; g.lineCap = "round";
            g.beginPath(); g.moveTo(x + Math.cos(a0) * R0 * 3 * k, y - Math.sin(a0) * R0 * 3 * k * (c.side === "high" ? -1 : 1)); g.lineTo(x, y); g.stroke();
          }
          drawFlashes(dt);
          const left = cuts.filter(c => !c.done).length;
          label("Cuts left: " + left, W / 2, H * 0.94, 18, "rgba(230,220,203,0.7)");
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
          // the sand: a bar running down
          const k = Math.max(0, left / limit);
          g.fillStyle = "rgba(230,220,203,0.12)"; g.fillRect(W * 0.1, H * 0.12, W * 0.8, 8);
          g.fillStyle = k > 0.3 ? GOLD : BLOOD; g.fillRect(W * 0.1, H * 0.12, W * 0.8 * k, 8);
          label("Question " + (i + 1) + " of " + order.length, W / 2, H * 0.08, 16, "rgba(230,220,203,0.7)");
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
      const light = (k, on) => { if (nodes && nodes[k]) nodes[k].classList.toggle("lit", on); if (on) GW.fx.play("note", { k }); };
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
          // the dots of the sequence
          const n = seq.length;
          for (let k = 0; k < n; k++) circle(W / 2 + (k - (n - 1) / 2) * 26, H * 0.12, 7, GOLD, 2, k < input || (state === "show" && k <= show) ? GOLD : null);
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
          // the table, the seal, the cups
          g.fillStyle = "rgba(58,38,25,0.85)"; g.fillRect(0, base + 8, W, H * 0.12);
          cups.forEach((c, k) => {
            const x = slotX(c.slot, n) + c.x, y = base + c.y;
            const showing = (state === "show" || (state === "reveal" && (k === pick || k === seal)) || state === "lower");
            const lift = showing ? c.lift : 0;
            if (k === seal && lift > 0.05) { circle(x, base - 4, cw * 0.18, "#5a0f14", 2, "#8e1f26"); label("✠", x, base - 4, cw * 0.2, "#e6c0a0"); }
            const top = y - cw * 1.05 - lift * cw * 0.9;
            g.fillStyle = "#2a2a30"; g.beginPath();
            g.moveTo(x - cw * 0.42, top + cw * 1.0); g.lineTo(x + cw * 0.42, top + cw * 1.0); g.lineTo(x + cw * 0.3, top); g.lineTo(x - cw * 0.3, top); g.closePath(); g.fill();
            g.strokeStyle = "rgba(201,163,90,0.6)"; g.lineWidth = 2; g.stroke();
            if (state === "reveal" && k === pick) { g.strokeStyle = pick === seal ? GOLD : BLOOD; g.lineWidth = 4; g.stroke(); }
          });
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
      let finger, t = 0, drift = 0, vel = 0, ctrl = 0, startX = null, startCtrl = 0, inside = 0, fright = 2.5 + r() * 2, msg = "", msgT = 0, shake = 0;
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
            if (fright <= 0) { msg = r.pick(FRIGHTS); msgT = 2.2; vel += (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.25); shake = 0.4; fright = 2.6 + r() * 2.4; GW.ui.buzz(40); GW.fx.play("whoosh"); }
            drift += vel * dt;
            if (Math.abs(drift - ctrl) < band) inside += dt;
            if (t >= dur) { finish(inside / dur * 1.08); return; }
          }
          const off = GW.clamp(drift - ctrl, -0.6, 0.6);
          const sx = shake > 0 ? (Math.random() - 0.5) * 10 * shake : 0;
          shake = Math.max(0, shake - dt);
          const cx = W / 2 + sx, by = H * 0.72;
          // the gold marks
          g.strokeStyle = GOLD; g.lineWidth = 2;
          for (const s of [-1, 1]) { const x = cx + s * band * W * 0.6; g.beginPath(); g.moveTo(x, by - H * 0.36); g.lineTo(x, by - H * 0.27); g.stroke(); }
          // the candle and its flame, leaning
          g.fillStyle = "#e8dcc0"; g.fillRect(cx - 14, by - 10, 28, H * 0.18);
          const fx = cx + off * W * 0.6, fy = by - H * 0.3;
          const steady = Math.abs(drift - ctrl) < band;
          const gr = g.createRadialGradient(fx, fy, 2, fx, fy, 90);
          gr.addColorStop(0, steady ? "rgba(255,200,120,0.5)" : "rgba(255,120,80,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr; g.fillRect(fx - 90, fy - 90, 180, 180);
          g.fillStyle = steady ? "#ffcf7a" : "#ff8a50";
          g.beginPath(); g.moveTo(cx, by - 12); g.quadraticCurveTo(fx - 22, fy + 30, fx, fy - 30); g.quadraticCurveTo(fx + 22, fy + 30, cx, by - 12); g.fill();
          // time left, and the fright of the moment
          const k = Math.max(0, 1 - t / dur);
          g.fillStyle = "rgba(230,220,203,0.12)"; g.fillRect(W * 0.1, H * 0.12, W * 0.8, 8);
          g.fillStyle = GOLD; g.fillRect(W * 0.1, H * 0.12, W * 0.8 * k, 8);
          if (msgT > 0) { msgT -= dt; g.globalAlpha = Math.min(1, msgT); label(msg, W / 2, H * 0.24, 19, BONE); g.globalAlpha = 1; }
          label(Math.round(inside / Math.max(t, 0.01) * 100) + "% still", W / 2, H * 0.94, 16, "rgba(230,220,203,0.7)");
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
    how: "Parry as in the drill: tap left, right or the top middle as the ring closes on the mark. Watch for feints.\nA clean parry opens them up: tap the gold ring on their chest before it closes. First to three touches.",
    make(o) {
      const sk = o.skill / 100, foe = GW.clamp(o.foe, 5, 100) / 100;
      const perfect = 0.09 + sk * 0.05, good = 0.2 + sk * 0.08;
      const r = GW.rng(Math.floor(Math.random() * 1e9));
      let now = 0, me = 0, them = 0, hurt = 0, over = false;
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
        if (mine) { me++; flash(text || "Touch!", x, y, GOLD); GW.ui.buzz([20, 40, 20]); }
        else { them++; hurt = 0.4; flash(text || "Touched!", x, y, BLOOD); GW.ui.buzz(90); }
        cut = null; open = null; nextAt = now + 0.9 + r() * 0.5;
        if (me >= 3 || them >= 3) { over = true; setTimeout(() => finish(me > them ? 1 : 0), 900); }
      };
      return {
        down(x, y) {
          if (over) return;
          if (open) {
            const [cx, cy] = open.x !== undefined ? [open.x, open.y] : chest();
            const R0 = Math.min(W, H) * 0.09;
            if (Math.hypot(x - cx, y - cy) < R0 * 1.6) touch(true, open.over ? "Caught them reaching!" : "Riposte!", cx, cy);
            return;
          }
          if (!cut || cut.at - now > cut.lead) return;
          const side = y < H * 0.36 && x > W * 0.3 && x < W * 0.7 ? "high" : x < W / 2 ? "left" : "right";
          const err = Math.abs(now - cut.at), [px, py] = where(cut.side);
          if (side !== cut.side || err > good) return touch(false, side !== cut.side ? (cut.switched ? "Feint!" : "Wrong side!") : "Too " + (now < cut.at ? "early" : "late") + "!", px, py);
          const clean = err <= perfect;
          flash(clean ? "Clean parry!" : "Parried", px, py, clean ? GOLD : BONE); GW.ui.buzz(15);
          cut = null;
          if (clean || r() < 0.35) open = { until: now + (clean ? 0.55 + sk * 0.4 : 0.4 + sk * 0.25), dur: clean ? 0.55 + sk * 0.4 : 0.4 + sk * 0.25 };
          else nextAt = now + 0.6 + r() * 0.4;
        },
        draw(dt, phase) {
          now += dt;
          const R0 = Math.min(W, H) * 0.075;
          // them: a figure in their house's colour
          const robe = g.createLinearGradient(0, H * 0.44, 0, H * 0.9);
          robe.addColorStop(0, "#2a2228"); robe.addColorStop(0.5, "#1a1519"); robe.addColorStop(1, "rgba(16,13,18,0)");
          g.fillStyle = robe;
          g.beginPath(); g.moveTo(W * 0.35, H * 0.9); g.lineTo(W * 0.65, H * 0.9); g.lineTo(W * 0.58, H * 0.45); g.lineTo(W * 0.42, H * 0.45); g.fill();
          g.fillStyle = o.foeColor || "#5a4a50";                    // their house, at the collar and down the front
          g.beginPath(); g.moveTo(W * 0.42, H * 0.45); g.lineTo(W * 0.58, H * 0.45); g.lineTo(W * 0.52, H * 0.53); g.lineTo(W * 0.48, H * 0.53); g.fill();
          g.fillRect(W * 0.49, H * 0.53, W * 0.02, H * 0.22);
          g.strokeStyle = "#b9b2a6"; g.lineWidth = 3;                // the blade, held across
          g.beginPath(); g.moveTo(W * 0.6, H * 0.62); g.lineTo(W * 0.78, H * 0.38); g.stroke();
          circle(W * 0.5, H * 0.37, Math.min(W, H) * 0.06, "#8d8070", 2, "#d9c9b0");
          if (hurt > 0) { g.fillStyle = "rgba(140,20,30," + hurt + ")"; g.fillRect(0, 0, W, H); hurt -= dt; }
          for (const s of sides) { const [x, y] = where(s); circle(x, y, R0, "rgba(201,163,90,0.3)", 2); }
          // the score
          for (let i = 0; i < 3; i++) {
            circle(W * 0.5 - 70 + i * 22, H * 0.06, 7, GOLD, 2, i < me ? GOLD : null);
            circle(W * 0.5 + 26 + i * 22, H * 0.06, 7, BLOOD, 2, i < them ? BLOOD : null);
          }
          label("You", W * 0.5 - 92, H * 0.06, 15, GOLD, "right"); label(o.foeName || "Them", W * 0.5 + 92, H * 0.06, 15, BLOOD, "left");
          if (phase === "play" && !over) {
            if (!cut && !open && now >= nextAt) {
              // sometimes they overreach instead of cutting
              if (r() < 0.22) open = { over: true, until: now + 0.5 + sk * 0.2, dur: 0.5 + sk * 0.2, x: W * (0.3 + r() * 0.4), y: H * (0.45 + r() * 0.3) };
              else newCut();
            }
            if (open) {
              const [cx, cy] = open.x !== undefined ? [open.x, open.y] : chest();
              const k = Math.max(0, (open.until - now) / open.dur);
              circle(cx, cy, Math.min(W, H) * 0.09 * (0.5 + k), GOLD, 4, "rgba(201,163,90,0.18)");
              if (now > open.until) { open = null; nextAt = now + 0.5; flash("They recover", cx, cy, BONE, true); }
            }
            if (cut) {
              const left = cut.at - now;
              if (cut.feint && !cut.switched && left < cut.lead * 0.55) { cut.switched = true; cut.from = cut.side; cut.side = cut.feint; }
              const [x, y] = where(cut.side);
              if (left < -good) touch(false, "Touched!", x, y);
              else if (left <= cut.lead) {
                const k = Math.max(0, left / cut.lead);
                if (cut.from && cut.switched) { const [fx, fy] = where(cut.from); circle(fx, fy, R0 * 1.3, "rgba(230,220,203,0.15)", 2); }
                circle(x, y, R0, GOLD, 3, "rgba(201,163,90,0.12)");
                circle(x, y, R0 * (1 + k * 2.4), BONE, 2.5);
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
      const hitText = D ? ["You twist free!", "An elbow, hard!", "You get the blade away!"] : ["You close the distance", "A hand over their mouth", "Now"];
      const missText = D ? ["The blade grazes you", "They pin your arm", "Their hand at your throat"] : ["They twist away", "They shove you back", "They nearly scream"];
      const end = (won) => { done = true; setTimeout(() => finish(won ? 1 : 0), 700); };
      return {
        down() {
          if (done) return;
          idle = 0;
          const bx = W * 0.1 + pos * W * 0.8;
          if (pos >= at && pos <= at + zone) {
            flash(hitText[Math.min(hits, 2)], bx, H * 0.42, GOLD); GW.ui.buzz([15, 25, 15]); hits++;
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
          const y = H * 0.58, x0 = W * 0.1, w = W * 0.8;
          g.fillStyle = "rgba(230,220,203,0.12)"; g.fillRect(x0, y - 9, w, 18);
          g.fillStyle = "rgba(201,163,90,0.75)"; g.fillRect(x0 + at * w, y - 9, zone * w, 18);
          g.fillStyle = BONE; g.fillRect(x0 + pos * w - 3, y - 22, 6, 44);
          for (let i = 0; i < 3; i++) {
            circle(W * 0.5 - 70 + i * 22, H * 0.2, 8, GOLD, 2, i < hits ? GOLD : null);
            circle(W * 0.5 + 26 + i * 22, H * 0.2, 8, BLOOD, 2, i < miss ? BLOOD : null);
          }
          drawFlashes(dt);
        },
        result: (s) => D ? (s >= 0.5 ? "You throw them off." : "The ground comes up to meet you.") : (s >= 0.5 ? "It's over." : "They tear free."),
      };
    },
  };
  return api;
})();
