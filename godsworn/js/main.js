// ============================================================
// main.js — start-up, the game loop, and the flow between screens
// ============================================================
// Modes:  title -> arrival (the opening cards) -> play <-> card / menu
// Test shortcuts (for development): add ?skip to the address to jump
// straight into play, ?hour=21 to set the time.

(function () {
  addEventListener("error", e => GW.ui && GW.ui.error && document.getElementById("error") && GW.ui.error("Error: " + e.message));
  if (typeof THREE === "undefined") {
    document.getElementById("error").textContent = "Couldn't load the 3D library. Check your internet connection and reload.";
    document.getElementById("error").classList.remove("hidden");
    return;
  }

  const params = new URLSearchParams(location.search);
  const canvas = document.getElementById("view");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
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
  resize();

  GW.ui.init();
  GW.input.init(canvas);
  GW.sky.build(scene);
  GW.world.build(scene);
  GW.player.build(scene);
  GW.scene = scene; GW.camera = camera; GW.renderer = renderer;

  GW.player.place(GW.state.player.x, GW.state.player.z, GW.state.player.yaw);
  let mode = "title";
  let time = 0, saveTimer = 0, nearest = null;
  GW.mode = () => mode;

  const ARRIVAL = [
    "The carriage does not wait. By the time you turn around, the gate is already coming down.",
    "Godsworn Academy.\nEvery heir of every great house is sworn here at twenty, and kept for a year.",
    "They teach you to rule. To speak, to scheme, to fight.\nNot everyone goes home.",
    "The rule is simple, and nobody will say it to your face:\n\nthe gods judge only what they see.",
    "Make friends. Choose them carefully.",
  ];

  function applySettings() {
    const on = GW.state.settings.shadows;
    renderer.shadowMap.enabled = on; GW.sky.sun.castShadow = on;
    GW.ui.el("btn-shadows").textContent = "Shadows: " + (on ? "on" : "off");
    scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  }

  function enterPlay() {
    const p = GW.state.player;
    GW.player.place(p.x, p.z, p.yaw);
    GW.cam.snap();
    GW.input.clear();
    GW.ui.show("title", false); GW.ui.show("menu", false); GW.ui.show("hud", true);
    mode = "play";
  }
  function begin() {
    GW.wipe();
    GW.ui.fade(true);
    setTimeout(() => {
      GW.ui.show("title", false);
      const p = GW.state.player;
      GW.player.place(p.x, p.z, p.yaw); GW.cam.snap();
      mode = "arrival";
      GW.ui.openCard("", ARRIVAL, {
        scene: true,
        onEnd: () => {
          GW.state.arrived = true; GW.save();
          GW.ui.fade(false);
          enterPlay();
          GW.ui.hint(GW.input.usedTouch
            ? "Drag on the left to walk (push further to run). Drag on the right to look around."
            : "WASD to move (Shift to walk). Drag the mouse to look. E to examine things.", 9);
        },
      });
    }, 900);
  }
  function resume() {
    GW.load();
    GW.ui.fade(true);
    setTimeout(() => { enterPlay(); GW.ui.fade(false); }, 500);
  }
  function openMenu() {
    mode = "menu";
    GW.ui.el("menu-note").textContent = "Day " + GW.state.day + " · " + GW.clock.label();
    GW.ui.show("menu", true);
  }
  function closeMenu() { GW.ui.show("menu", false); GW.input.clear(); mode = "play"; }
  function remember() {
    const st = GW.state.player;
    st.x = GW.player.pos.x; st.z = GW.player.pos.z; st.yaw = GW.player.yaw;
    GW.save();
  }

  GW.ui.el("btn-begin").addEventListener("click", begin);
  GW.ui.el("btn-continue").addEventListener("click", resume);
  GW.ui.el("btn-resume").addEventListener("click", closeMenu);
  GW.ui.el("btn-shadows").addEventListener("click", () => {
    GW.state.settings.shadows = !GW.state.settings.shadows; applySettings(); GW.save();
  });
  GW.ui.el("btn-restart").addEventListener("click", () => { GW.wipe(); try { localStorage.removeItem(GW.SAVE_KEY); } catch (e) { /* fine */ } location.reload(); });
  addEventListener("visibilitychange", () => { if (document.hidden && (mode === "play" || mode === "card")) remember(); });
  addEventListener("pagehide", () => { if (mode === "play" || mode === "card") remember(); });

  if (GW.hasSave()) {
    GW.load();                                   // so the title shows the saved hour's light
    if (GW.state.arrived) { GW.ui.show("btn-continue", true); GW.ui.el("btn-begin").textContent = "Begin a new year"; }
  }
  applySettings();
  if (params.has("hour")) GW.state.minutes = parseFloat(params.get("hour")) * 60;
  if (params.has("skip")) { GW.state.arrived = true; enterPlay(); }

  // ---------- The loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now; time += dt;
    GW.input.update();

    if (mode === "title") {
      GW.player.update(dt, 0, 0, 0);
      GW.cam.title(time, camera);
      GW.input.takeLook(); GW.input.takeZoom(); GW.input.takeAct(); GW.input.takeMenu();
    } else if (mode === "arrival") {
      if (GW.input.takeAct()) GW.ui.cardTap();
      GW.player.update(dt, 0, 0, GW.cam.yaw);
      GW.cam.update(dt, camera);
    } else if (mode === "play") {
      const bell = GW.clock.advance(dt);
      if (bell) GW.ui.toast(bell.toll, bell.note);
      GW.player.update(dt, GW.input.moveX, GW.input.moveY, GW.cam.yaw);
      GW.cam.update(dt, camera);

      // what's close enough to examine?
      nearest = null; let best = 1e9;
      for (const it of GW.world.interactables) {
        const d = Math.hypot(GW.player.pos.x - it.x, GW.player.pos.z - it.z);
        if (d < it.r && d < best) { best = d; nearest = it; }
      }
      GW.ui.setAct(nearest ? nearest.label : null);
      if (GW.input.takeAct() && nearest) {
        const it = nearest;
        mode = "card"; GW.ui.setAct(null);
        GW.ui.openCard(it.title, it.lines, { onEnd: () => { GW.state.seen[it.id] = true; mode = "play"; GW.input.clear(); remember(); } });
      }
      if (GW.input.takeMenu()) openMenu();
      saveTimer += dt;
      if (saveTimer > 8) { saveTimer = 0; remember(); }
      GW.ui.setClock(GW.state.day, GW.clock.label(), GW.world.placeAt(GW.player.pos.x, GW.player.pos.z));
    } else if (mode === "card") {
      if (GW.input.takeAct()) GW.ui.cardTap();
      GW.input.takeMenu();
      GW.player.update(dt, 0, 0, GW.cam.yaw);
      GW.cam.update(dt, camera);
    } else if (mode === "menu") {
      if (GW.input.takeMenu()) closeMenu();
      GW.input.takeAct(); GW.input.takeLook(); GW.input.takeZoom();
    }

    GW.ui.update(dt);
    const focus = mode === "title" ? scene.position : GW.player.pos;
    GW.sky.update(GW.clock.hours(), focus, camera);
    GW.world.update(dt, time, GW.sky.night);
    GW.player.setGlow(1 - 0.6 * GW.sky.night);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
