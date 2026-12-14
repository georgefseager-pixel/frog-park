// ============================================================
// main.js — start-up, the game loop, and the flow between screens
// ============================================================
// Modes:  title -> create (at the gate) -> arrival (the opening cards) -> play <-> card / talk / journal / menu
//         / lesson (a mini-game) / busy (behind a fade)
// The school day itself (doors, lessons, sleep, curfew) is in day.js.
//
// Phone housekeeping lives here too: picking a graphics level the phone can
// hold, keeping the screen awake, full screen, surviving being put in a
// pocket, and (when served from a website) installing for offline play.
//
// Test shortcuts (for development): add ?skip to the address to jump
// straight into play, ?hour=21 to set the time, ?day=3 the day, ?place=hall
// where you start, ?q=high or ?q=low to pin the graphics level.

(function () {
  const showError = (msg) => { const e = document.getElementById("error"); e.textContent = msg; e.classList.remove("hidden"); };
  addEventListener("error", e => showError("Something went wrong: " + e.message));
  if (typeof THREE === "undefined") { showError("The game's files didn't all load. Check your connection and reload."); return; }

  const params = new URLSearchParams(location.search);
  const canvas = document.getElementById("view");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch (e) { showError("This browser can't show 3D graphics (WebGL is switched off or unsupported)."); return; }
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 700);
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 60 : 46;      // a taller view when the phone is upright
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  addEventListener("orientationchange", () => setTimeout(resize, 250));
  if (window.visualViewport) visualViewport.addEventListener("resize", resize);
  canvas.addEventListener("webglcontextlost", e => e.preventDefault());

  GW.ui.init();
  GW.fx.init();
  GW.input.init(canvas);
  GW.sky.build(scene);
  GW.weather.build(scene);
  GW.world.build(scene);
  GW.crows.build(scene);
  GW.player.build(scene);
  GW.people.init(scene);
  GW.models.onReady = (key) => GW.people.useModel(key);
  GW.models.load();
  GW.staff.init(scene);
  GW.talk.init();
  GW.journal.init();
  GW.who.init();
  GW.court.init();
  GW.games.init();
  GW.day.init();
  GW.year.init();
  GW.create.init();
  GW.scene = scene; GW.camera = camera; GW.renderer = renderer;
  const frustum = new THREE.Frustum(), viewProj = new THREE.Matrix4();
  // the year's students, dealt from the save's seed, where they should be at
  // this hour. show: a place to show (behind the title) instead of yours
  function populate(show) {
    GW.year.setup();                       // your house (and every line that names it), before the cast is dealt
    GW.player.rebuild(GW.year.lookFor(GW.state.me));
    GW.cast.generate(GW.state.seed);
    GW.bonds.init();
    GW.blood.init();
    GW.hearts.init();
    GW.director.init();
    GW.prologue.init();
    GW.school.replaySkills();
    GW.journal.forget();
    GW.people.forget();
    const dorm = GW.world.places.dorm;
    if (dorm && dorm.group) dorm.paintPlates();
    const mine = GW.state.place;
    GW.day.arrive(show || mine);
    GW.state.place = mine;
    GW.school.tally();
    GW.year.resume();                      // a trial or an ending that was showing when the phone was put away
  }

  let mode = "title";
  let time = 0, saveTimer = 0, nearest = null, nearestPerson = null, joinable = null;
  GW.mode = () => mode;
  GW.setMode = (m) => { mode = m; };

  const ARRIVAL = [
    "The carriage does not wait. By the time you turn around, the gate is already coming down.",
    "Godsworn Academy.\nEvery heir of every great house is sworn here at twenty, and kept for a year.",
    "They teach you to rule: to speak, to scheme, to fight.\nNot everyone goes home.",
    "The rule is simple, and nobody will say it to your face:\n\nthe gods judge only what they see.\nMake friends. Choose them carefully.",
  ];

  // ---------- Graphics level ----------
  // "auto" starts sharp and steps down until the phone holds a steady frame
  // rate. If stepping down doesn't help (the phone is capping the frame rate
  // itself, as low-power mode does), it steps back up and leaves it alone.
  const LEVELS = [
    { ratio: 2, shadows: true }, { ratio: 1.5, shadows: true }, { ratio: 1.2, shadows: true },
    { ratio: 1, shadows: false }, { ratio: 0.8, shadows: false },
  ];
  const quality = { level: 0, frames: 0, span: 0, warm: 0, before: 0, checking: false, settled: false };
  GW.quality = quality;
  function applyLevel(i) {
    quality.level = GW.clamp(i, 0, LEVELS.length - 1);
    const L = LEVELS[quality.level];
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, L.ratio));
    resize();
    if (renderer.shadowMap.enabled !== L.shadows) {
      renderer.shadowMap.enabled = L.shadows; GW.sky.sun.castShadow = L.shadows;
      scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
    }
  }
  function applySettings() {
    const q = params.get("q") || GW.state.settings.quality || "auto";
    quality.settled = q !== "auto"; quality.checking = false; quality.frames = 0; quality.span = 0; quality.warm = 0;
    applyLevel(q === "high" ? 0 : q === "low" ? 3 : (GW.state.settings.autoLevel || 0));
    // each setting: its name, and a little lamp with its state
    const tog = (id, name, val, on) => {
      const b = GW.ui.el(id); b.textContent = "";
      const n = document.createElement("span"); n.className = "tn"; n.textContent = name;
      const v = document.createElement("span"); v.className = "tv " + (on ? "on" : "off"); v.textContent = val;
      b.appendChild(n); b.appendChild(v); b.setAttribute("aria-label", name + ": " + val);
    };
    tog("btn-quality", "Graphics", q, true);
    tog("btn-sound", "Sound", GW.fx.soundOn() ? "on" : "off", GW.fx.soundOn());
    tog("btn-music", "Music", GW.music.musicOn() ? "on" : "off", GW.music.musicOn());
    tog("btn-tips", "Tips", GW.tutor.on() ? "on" : "off", GW.tutor.on());
    tog("btn-saver", "Battery saver", GW.state.settings.saver ? "on" : "off", GW.state.settings.saver);
  }
  function watchFrameRate(rawDt) {
    if (quality.settled) return;
    quality.warm += rawDt;
    if (quality.warm < 2.5) return;                // let the first frames (shader warm-up) go by
    quality.frames++; quality.span += rawDt;
    if (quality.span < 1.6) return;
    const fps = quality.frames / quality.span;
    quality.frames = 0; quality.span = 0;
    if (quality.checking) {
      quality.checking = false;
      if (fps < quality.before * 1.12) { applyLevel(quality.level - 1); quality.settled = true; }
      GW.state.settings.autoLevel = quality.level;
      if (quality.settled) return;
    }
    quality.slow = fps < 41 ? (quality.slow || 0) + 1 : 0;
    if (quality.slow >= 2 && quality.level < LEVELS.length - 1) {   // two slow spells in a row, not one hiccup
      quality.before = fps; quality.checking = true; quality.warm = 2.0; quality.slow = 0;
      applyLevel(quality.level + 1);
    } else if (!quality.slow) GW.state.settings.autoLevel = quality.level;
  }

  // ---------- Phone housekeeping ----------
  let wakeLock = null;
  async function stayAwake() {
    try { if (navigator.wakeLock && !document.hidden) wakeLock = await navigator.wakeLock.request("screen"); } catch (e) { /* not allowed: fine */ }
  }
  const fullEl = document.documentElement;
  const canFull = !!(fullEl.requestFullscreen || fullEl.webkitRequestFullscreen);
  function goFull() {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      const p = fullEl.requestFullscreen ? fullEl.requestFullscreen({ navigationUI: "hide" }) : fullEl.webkitRequestFullscreen();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* refused: play in the page */ }
  }
  function leaveFull() {
    try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* wasn't full screen */ }
  }
  const onPhone = matchMedia("(pointer: coarse)").matches;
  const standalone = matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
  let framed = true;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  GW.ui.show("btn-full", canFull);
  if (!canFull && !standalone && !framed && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
    GW.ui.el("title-note").textContent = "For full screen: Share → Add to Home Screen";
  }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") && !framed) watchForUpdates();
  // Offline play once installed, and new releases offered as they arrive. A new
  // version downloads in the background; then a prompt. "Update" saves, swaps
  // the new version in and reloads, but not in the middle of a lesson, a
  // conversation or a scene: then it waits for you to finish.
  function watchForUpdates() {
    const SW = navigator.serviceWorker;
    let waiting = null, asked = false, later = 0;
    const offer = (w) => {
      waiting = w;
      if (asked || performance.now() < later) return;
      GW.ui.show("update", true); GW.fx.play("bell", { n: 1, f: 392 });
    };
    const watch = (reg) => {
      if (reg.waiting && SW.controller) offer(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        if (w) w.addEventListener("statechange", () => { if (w.state === "installed" && SW.controller) offer(w); });
      });
      // look for one whenever you come back to the game, and every half hour while you play
      const check = () => reg.update().catch(() => {});
      addEventListener("visibilitychange", () => {
        if (document.hidden) return;
        check();
        if (waiting && !asked && performance.now() >= later) offer(waiting);
      });
      setInterval(check, 30 * 60 * 1000);
    };
    SW.register("sw.js", { updateViaCache: "none" }).then(watch).catch(() => {});
    // once the new version has taken over: reload into it (only if we asked; the first install also takes over)
    SW.addEventListener("controllerchange", () => {
      if (!asked) return;
      try { sessionStorage.setItem("gw-updated", "1"); } catch (e) { /* fine */ }
      location.reload();
    });
    const safe = () => mode === "title" || mode === "play" || mode === "menu" || mode === "journal" || mode === "now" || mode === "ended";
    const apply = () => {
      if (!waiting) return;
      if (!safe()) { setTimeout(apply, 1000); return; }      // finish the lesson or conversation first
      if (mode !== "title") away();
      waiting.postMessage("update");
    };
    GW.ui.el("btn-update").addEventListener("click", () => {
      asked = true; GW.ui.show("update", false);
      if (!safe()) GW.ui.toast("Updating after this", "Finish what you're doing");
      apply();
    });
    GW.ui.el("btn-update-later").addEventListener("click", () => {
      GW.ui.show("update", false);
      later = performance.now() + 20 * 60 * 1000;            // ask again in a while, or next time you open it
    });
  }

  // ---------- Flow ----------
  function enterPlay() {
    const p = GW.state.player;
    GW.player.place(p.x, p.z, p.yaw);
    GW.cam.snap();
    GW.input.clear();
    GW.ui.show("title", false); GW.ui.show("menu", false); GW.ui.show("hud", true);
    mode = "play";
    stayAwake();
    GW.day.clearRooms(1500);       // came back to a room that shut at curfew while you were away
  }
  let arrivalT = 0, glide = 0;
  const GLIDE = 1.6, glideFrom = { pos: new THREE.Vector3(), q: new THREE.Quaternion() };
  let starting = false;            // Begin and Continue only once, however fast the taps
  function begin() {
    if (starting) return; starting = true;
    if (onPhone) goFull();
    GW.ui.show("title", false);
    // at the gate: who you are. The old year is only wiped once you go through it
    GW.create.open((me) => {
      GW.wipe();
      GW.state.me = me;
      GW.state.skills = GW.year.startSkills(me);
      arrive();
    });
  }
  function arrive() {
    const me = GW.state.me, H = GW.cast.HOUSE[me.house];
    const cards = ARRIVAL.slice();
    cards.splice(2, 0, me.first + " " + H.name + ". The fifth of your house sworn this year.\nFive came. One goes home as heir.");
    GW.ui.fade(true);
    setTimeout(() => {
      GW.ui.show("title", false);
      if (params.has("hour")) GW.state.minutes = parseFloat(params.get("hour")) * 60;
      populate();
      const p = GW.state.player;
      GW.player.place(p.x, p.z, p.yaw); GW.cam.snap();
      GW.input.clear();
      mode = "arrival"; arrivalT = 0;
      camera.clearViewOffset();
      GW.ui.fade(false); GW.ui.show("scrim", true);
      GW.fx.play("door"); setTimeout(() => GW.fx.play("bell", { n: 1, f: 147 }), 700);
      GW.ui.openCard("", cards, {
        scene: true, plate: "arrival",
        onEnd: () => {
          GW.state.arrived = true; GW.save();
          GW.ui.show("scrim", false);
          glideFrom.pos.copy(camera.position); glideFrom.q.copy(camera.quaternion); glide = GLIDE;
          enterPlay();
          if (!GW.tutor.on()) GW.ui.hint("Drag on the left to walk; push further to run.\nDrag on the right to look around.", 10);
        },
      });
    }, 900);
  }
  function resume() {
    if (starting) return; starting = true;
    if (onPhone) goFull();
    GW.load();
    applySettings();
    GW.ui.fade(true);
    setTimeout(() => { populate(); enterPlay(); GW.ui.fade(false); }, 600);
  }
  function openMenu() {
    mode = "menu";
    GW.ui.show("hint", false);
    GW.ui.el("menu-note").textContent = "Day " + GW.state.day + " of 30 · " + GW.clock.label();
    // who you are, and where you stand
    const me = document.getElementById("menu-me"), board = GW.state.board || {}, order = board.order || [];
    const rank = order.indexOf("me") + 1, sworn = order.length || 40, hs = GW.year.houseName();
    me.textContent = "";
    const nm = document.createElement("div"); nm.className = "mname"; nm.textContent = (GW.year.first() || "You") + " of " + hs; me.appendChild(nm);
    const row = document.createElement("div"); row.className = "mstats";
    for (const [k, v] of [["Standing", rank ? GW.day.ordinal(rank) + " of " + sworn : "Unranked"], ["Merit", String(GW.state.merit)], ["Where", (document.getElementById("clock-place").textContent || "").replace(/^The /, "")]]) {
      const c = document.createElement("div"); const a = document.createElement("b"); a.textContent = v; const l = document.createElement("i"); l.textContent = k;
      c.appendChild(a); c.appendChild(l); row.appendChild(c);
    }
    me.appendChild(row);
    GW.ui.show("menu", true);
    remember();
  }
  function closeMenu() { GW.ui.show("menu", false); GW.input.clear(); mode = "play"; }
  function talkTo(a, opener) {
    mode = "talk"; GW.ui.setAct(null); GW.ui.setAlt(null); GW.seat.waiting = false;
    GW.people.clearBubbles();
    GW.ui.show("hud", false);
    GW.talk.start(a, opener);
  }
  GW.people.onApproach = (a, kind) => { if (mode === "play") talkTo(a, kind); };
  GW.talk.onEnd = () => { mode = "play"; GW.input.clear(); GW.ui.show("hud", true); GW.people.cooldown(25); remember(); };
  GW.ui.el("btn-journal").addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => {
    e.preventDefault(); e.stopPropagation();
    if (mode !== "play") return;
    mode = "journal"; GW.ui.show("hint", false); GW.journal.show(); remember(); GW.fx.play("page");
  });
  GW.journal.onClose = () => { mode = "play"; GW.input.clear(); };
  // the clock: tap it for the day at a glance
  GW.ui.el("clock").addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => {
    e.preventDefault(); e.stopPropagation();
    if (mode !== "play") return;
    mode = "now"; GW.ui.show("hint", false); GW.now.show(); remember();
    GW.tutor.note("nowOpened");
  });
  GW.now.onClose = () => { mode = "play"; GW.input.clear(); };
  function remember() {
    const st = GW.state.player;
    if (!GW.player.held) { st.x = GW.player.pos.x; st.z = GW.player.pos.z; st.yaw = GW.player.yaw; }
    GW.state.place = GW.world.current.id;
    GW.save();
  }
  GW.remember = remember;

  GW.ui.el("btn-begin").addEventListener("click", begin);
  GW.ui.el("btn-newyear").addEventListener("click", () => { GW.wipe(); location.reload(); });
  GW.ui.el("btn-continue").addEventListener("click", resume);
  GW.ui.el("btn-resume").addEventListener("click", closeMenu);
  GW.ui.el("btn-quality").addEventListener("click", () => {
    const order = ["auto", "high", "low"];
    GW.state.settings.quality = order[(order.indexOf(GW.state.settings.quality || "auto") + 1) % order.length];
    if (GW.state.settings.quality === "auto") GW.state.settings.autoLevel = 0;
    applySettings(); GW.save();
  });
  GW.ui.el("btn-sound").addEventListener("click", () => {
    GW.fx.setSound(!GW.fx.soundOn()); applySettings(); GW.save();
    GW.fx.play("good");
  });
  GW.ui.el("btn-music").addEventListener("click", () => {
    GW.music.setMusic(!GW.music.musicOn()); applySettings(); GW.save();
  });
  GW.ui.el("btn-saver").addEventListener("click", () => {
    GW.state.settings.saver = !GW.state.settings.saver; applySettings(); GW.save();
  });
  // leaving the app: save where you are now (the phone may not let us back)
  const away = () => { if (mode === "play") remember(); else if (GW.state.arrived && mode !== "title" && mode !== "create") GW.save(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) away(); });
  addEventListener("pagehide", away);
  GW.ui.el("btn-tips").addEventListener("click", () => {
    // turning them back on shows them all again, from the start
    const on = !GW.tutor.on();
    GW.tutor.set(on); if (on) GW.tutor.reset();
    applySettings(); GW.save();
  });
  GW.ui.el("btn-full").addEventListener("click", () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) leaveFull(); else goFull();
  });
  // starting again wipes the year: ask twice
  let restartArmed = 0;
  GW.ui.el("btn-restart").addEventListener("click", () => {
    const b = GW.ui.el("btn-restart");
    if (performance.now() - restartArmed > 4000) {
      restartArmed = performance.now();
      const was = b.textContent; b.textContent = "Tap again to lose this year";
      setTimeout(() => { b.textContent = was; }, 4000);
      return;
    }
    GW.wipe(); try { localStorage.removeItem(GW.SAVE_KEY); } catch (e) { /* fine */ } location.reload();
  });
  const inGame = () => mode === "play" || mode === "card" || mode === "menu" || mode === "talk" || mode === "journal" || mode === "now" || mode === "lesson";
  addEventListener("visibilitychange", () => {
    if (document.hidden) { if (inGame()) remember(); } else if (inGame()) stayAwake();
  });
  addEventListener("pagehide", () => { if (inGame()) remember(); });
  canvas.addEventListener("webglcontextrestored", () => scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }));

  // just reloaded into a new version
  try { if (sessionStorage.getItem("gw-updated")) { sessionStorage.removeItem("gw-updated"); GW.ui.el("title-note").textContent = "Updated to the latest version"; } } catch (e) { /* fine */ }
  if (GW.hasSave()) {
    GW.load();                                   // so the title shows the saved hour's light
    if (GW.state.arrived) { GW.ui.show("btn-continue", true); GW.ui.el("btn-begin").textContent = "Begin a new year"; }
  }
  applySettings();
  if (params.has("hour")) GW.state.minutes = parseFloat(params.get("hour")) * 60;
  if (params.has("day")) GW.state.day = parseInt(params.get("day"), 10);
  if (params.has("skip")) {
    GW.state.arrived = true;
    if (params.has("place")) GW.state.place = params.get("place");
    populate();
    if (params.has("place")) { const d = GW.world.current.doors[0]; GW.player.place(d.inX, d.inZ, d.face !== undefined ? d.face : Math.atan2(d.inX - d.x, d.inZ - d.z)); remember(); }
    enterPlay();
  } else populate("quad");                       // students about the quad, behind the title

  // ---------- The loop ----------
  let last = performance.now(), lastErr = 0;
  // Battery: the journal covers the screen, so the world behind it barely needs
  // drawing; the menu pauses everything; and the battery saver holds the game
  // to 30 frames a second.
  let lastStep = 0;
  const frameCap = () => mode === "journal" || mode === "now" ? 4 : mode === "menu" ? 12 : GW.state.settings.saver ? 30 : 0;
  function frame(now) {
    requestAnimationFrame(frame);          // first: whatever goes wrong below, the next frame still comes
    const cap = frameCap();
    if (cap && now - lastStep < 1000 / cap - 3) return;
    lastStep = now;
    try { step(now); } catch (e) {
      if (now - lastErr > 4000) { lastErr = now; console.error(e); GW.ui.error("Something went wrong: " + e.message); setTimeout(() => GW.ui.show("error", false), 6000); }
      if (mode === "busy") { GW.ui.fade(false); mode = "play"; }
    }
  }
  // never left frozen: a mode with nothing on screen to answer it hands you back the game
  let stuckT = 0, stuckMode = "";
  function stuckCheck(dt) {
    const talkShown = !document.getElementById("talk").classList.contains("hidden");
    const empty = mode === "card" ? !GW.ui.cardOpen() && !(GW.plates && GW.plates.showing())
      : mode === "talk" ? !talkShown && !GW.talk.active && !GW.talk.inScene()
      : mode === "busy";
    if (!empty || mode !== stuckMode) { stuckMode = mode; stuckT = 0; return; }
    stuckT += dt;
    if (stuckT > (mode === "busy" ? 10 : 2)) {
      console.warn("recovered from an empty '" + mode + "'");
      stuckT = 0;
      GW.ui.fade(false); GW.ui.show("hud", true); GW.input.clear();
      mode = "play";
    }
  }
  function step(now) {
    const raw = (now - last) / 1000;
    const dt = Math.min(0.05, raw);
    last = now; time += dt;
    GW.input.update();
    stuckCheck(dt);

    if (mode === "title") {
      GW.player.update(dt, 0, 0, 0);
      GW.cam.title(time, camera);
      GW.input.takeLook(); GW.input.takeZoom(); GW.input.takeAct(); GW.input.takeMenu(); GW.input.takeTap();
    } else if (mode === "create") {
      GW.create.update(dt, camera);
    } else if (mode === "arrival") {
      if (GW.input.takeTap() | GW.input.takeAct()) GW.ui.cardTap();
      GW.player.update(dt, 0, 0, GW.cam.yaw);
      // a slow sweep round the quad, coming to rest over your shoulder
      arrivalT += dt;
      const a = Math.max(0, 1.1 - arrivalT * 0.06), up = Math.max(0, 1 - arrivalT * 0.05);
      camera.position.set(Math.sin(a) * 17.5, 3.4 + up * 3.2, 17.5 * Math.cos(a) + 1.5);
      camera.lookAt(0, 4.6 + up * 0.8, 0);
    } else if (mode === "play") {
      if (raw < 0.5 && !GW.state.settings.saver) watchFrameRate(raw);      // a held 30 isn't a slow phone
      // sat a while: the hour goes by faster, until you touch anything
      if (GW.seat.waiting && (GW.input.moveX || GW.input.moveY || GW.input.anyTouch())) GW.seat.waiting = false;
      const bell = GW.clock.advance(dt * GW.seat.rate());
      if (bell) { GW.day.onBell(bell); GW.seat.waiting = false; if (GW.seat.work) GW.seat.finish(bell); }
      const seated = GW.seat.update(dt, Math.hypot(GW.input.moveX, GW.input.moveY));
      if (seated) GW.player.idle(dt);
      else GW.player.update(dt, GW.input.moveX, GW.input.moveY, GW.cam.yaw);
      GW.cam.update(dt, camera);
      if (glide > 0) {             // from the arrival's sweep down to over your shoulder
        glide = Math.max(0, glide - dt);
        const k = 1 - Math.pow(glide / GLIDE, 2.2);
        camera.position.lerpVectors(glideFrom.pos, camera.position, k);
        camera.quaternion.slerpQuaternions(glideFrom.q, camera.quaternion, k);
      }

      // a lesson to join? someone to talk to? something to examine?
      joinable = seated ? null : GW.day.joinable(GW.player.pos);
      nearestPerson = joinable ? null : GW.people.nearest(GW.player.pos, GW.player.yaw, seated ? 2.0 : 2.3);
      GW.people.focus = nearestPerson;
      nearest = null; let best = 1e9;
      // whoever is walking with you is always at your elbow: they don't stand between you and a door
      const tagAlong = nearestPerson && nearestPerson.follow;
      if ((!nearestPerson || tagAlong) && !joinable) for (const it of GW.world.interactables) {
        if (seated && it.action !== "study") continue;        // sat down, you can still open a book
        const d = Math.hypot(GW.player.pos.x - it.x, GW.player.pos.z - it.z);
        const k = it.body != null ? d - 2 : d;        // a body at your feet comes before the furniture
        if (d < it.r && k < best) { best = k; nearest = it; }
      }
      const metThem = nearestPerson && GW.talk.bond(nearestPerson.id).met;
      const seatNear = seated ? null : GW.seat.near(GW.player.pos);
      const talkLabel = nearestPerson ? (metThem ? "Talk to " + nearestPerson.st.first : "Talk") : null;
      const doorFirst = tagAlong && nearest;
      let label = joinable ? joinable.label : doorFirst ? GW.day.label(nearest) : nearestPerson ? talkLabel : nearest ? GW.day.label(nearest) : null;
      let alt = doorFirst ? talkLabel : null;
      if (seated) [label, alt] = GW.seat.labels(nearestPerson, nearest && GW.day.label(nearest));
      else if (seatNear) { const sit = GW.day.mealtime() && GW.world.current.id === "hall" ? "Sit and eat" : "Sit"; if (label && !alt) alt = sit; else if (!label) label = sit; }
      // someone standing where an accident could happen to them (accidents.js)
      const acc = seated ? null : GW.accidents.prompt();
      if (acc) { if (label && !alt) alt = acc.label; else if (!label) label = acc.label; }
      GW.ui.setAct(label); GW.ui.setAlt(alt);
      GW.input.takeTap();
      const act = GW.input.takeAct(), altAct = GW.input.takeAlt();
      const doLabel = act ? label : altAct ? alt : null;
      if (!doLabel) { /* nothing pressed */ }
      else if (doLabel === "Stand up") GW.seat.stand();
      else if (doLabel === "Eat") GW.seat.eat();
      else if (doLabel === "Sit a while") GW.seat.wait();
      else if (doLabel === "Stop waiting") GW.seat.waiting = false;
      else if (GW.seat.work && doLabel === GW.seat.work.stop) GW.seat.finish();
      else if (acc && doLabel === acc.label) { GW.ui.setAct(null); GW.ui.setAlt(null); acc.fn(); }
      else if (doLabel === "Sit" || doLabel === "Sit and eat") { GW.seat.sit(seatNear); if (doLabel === "Sit and eat") setTimeout(() => { if (mode === "play") GW.seat.eat(); }, 700); }
      else if (joinable) { GW.ui.setAct(null); GW.ui.setAlt(null); GW.day.startLesson(joinable.lesson); }
      else if (nearestPerson && (!doorFirst || doLabel === talkLabel)) talkTo(nearestPerson);
      else if (nearest) { GW.ui.setAct(null); GW.day.use(nearest); remember(); }
      if (GW.input.takeMenu() && mode === "play") openMenu();
      saveTimer += dt;
      if (saveTimer > 8) { saveTimer = 0; remember(); }
      const sky = GW.weather.word();
      GW.ui.setClock(GW.state.day, GW.clock.label(), GW.world.placeAt(GW.player.pos.x, GW.player.pos.z) + (GW.blood.nook(GW.player.pos) ? " · out of sight" : sky ? " · " + sky : ""));
    } else if (mode === "card") {
      if (GW.input.takeTap() | GW.input.takeAct()) GW.ui.cardTap();
      GW.input.takeMenu();
      if (GW.player.held) GW.player.idle(dt); else GW.player.update(dt, 0, 0, GW.cam.yaw);
      GW.cam.update(dt, camera);
    } else if (mode === "lesson") {
      GW.games.update(dt);
      GW.input.takeTap(); GW.input.takeAct(); GW.input.takeMenu(); GW.input.takeLook(); GW.input.takeZoom();
      GW.player.idle(dt);
      GW.cam.update(dt, camera);
    } else if (mode === "busy") {
      GW.input.takeTap(); GW.input.takeAct(); GW.input.takeMenu(); GW.input.takeLook(); GW.input.takeZoom();
      if (GW.player.held) GW.player.idle(dt); else GW.player.update(dt, 0, 0, GW.cam.yaw);
      GW.cam.update(dt, camera);
    } else if (mode === "talk") {
      const bell = GW.talk.inScene() ? null : GW.clock.advance(dt);       // the inquest and the tribunal stop the clock
      if (bell) GW.day.onBell(bell);
      if (GW.input.takeTap() | GW.input.takeAct()) GW.talk.tap();
      GW.input.takeMenu(); GW.input.takeLook(); GW.input.takeZoom();
      const a = GW.talk.active;
      if (a && !GW.player.held) GW.player.face(dt, a.pos.x, a.pos.z);
      else GW.player.idle(dt);
      GW.talk.update(dt, camera);
    } else if (mode === "journal") {
      GW.journal.update();
      if (GW.input.takeMenu()) GW.journal.close();
      GW.input.takeAct(); GW.input.takeLook(); GW.input.takeZoom(); GW.input.takeTap();
    } else if (mode === "now") {
      if (GW.input.takeMenu()) GW.now.close();
      GW.input.takeAct(); GW.input.takeLook(); GW.input.takeZoom(); GW.input.takeTap();
    } else if (mode === "menu") {
      if (GW.input.takeMenu()) closeMenu();
      GW.input.takeAct(); GW.input.takeLook(); GW.input.takeZoom(); GW.input.takeTap();
    }

    if (mode !== "menu" && mode !== "journal" && mode !== "now") {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      // while you sit a while, everyone else goes by in fast-forward too (in steps, so nobody walks through a wall)
      const ff = mode === "play" && (GW.seat.waiting || GW.seat.work) ? 3 : 1;
      for (let k = 0; k < ff; k++) {
        GW.people.update(dt, time + k * dt, GW.player, camera, frustum);
        if (GW.staff.update(dt, time + k * dt, GW.player, camera) === "caught" && mode === "play") { GW.day.caught(); break; }
      }
    }
    if (mode !== "title" && mode !== "arrival" && mode !== "ended" && mode !== "create") { GW.day.update(dt, camera); GW.blood.update(dt); GW.director.update(dt); GW.prologue.update(dt); }
    GW.ui.update(dt);
    GW.fx.update(dt, mode);
    GW.music.update(dt, mode);
    GW.tutor.update(dt, mode);
    const focus = mode === "title" ? scene.position : GW.player.pos;
    GW.sky.update(GW.clock.hours(), focus, camera);
    GW.weather.update(dt, camera, mode);
    GW.world.update(dt, time, GW.sky.night);
    GW.crows.update(dt, time);
    GW.player.setGlow(1 - 0.6 * GW.sky.night);
    GW.people.setGlow(1 - 0.6 * GW.sky.night);
    GW.staff.setGlow(1 - 0.6 * GW.sky.night);
    GW.fx.apply(camera, dt, mode === "play" && GW.player.speed > 3);
    renderer.render(scene, camera);
    GW.fx.restore(camera);
  }
  requestAnimationFrame(frame);
})();
