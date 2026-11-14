// ============================================================
// menu.js — settings, saved progress, menu navigation, atmosphere
// ============================================================

// ---------- Settings (kept in this browser) ----------
const Settings = {
  key: "frogpark.settings",
  values: { mouse: 1, pad: 1, invert: false, volume: 0.8, effects: true },

  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.key) || "{}");
      Object.assign(this.values, saved);
    } catch (e) { /* no storage: just use the defaults */ }
    this.apply();
  },
  save() {
    try { localStorage.setItem(this.key, JSON.stringify(this.values)); } catch (e) { /* ignore */ }
  },
  set(k, v) {
    this.values[k] = v;
    this.apply();
    this.save();
  },
  apply() {
    const v = this.values;
    Input.mouseSensitivity = 0.0022 * v.mouse;
    Input.padLookSpeed = 2.6 * v.pad;
    Input.invertY = !!v.invert;
    Sound.setVolume(v.volume);
    document.body.classList.toggle("no-effects", !v.effects);
  },
};

// ---------- Progress: how far through the story you've got ----------
// Saved as the id of the furthest scene / night you've started ("night:2",
// "scene:night1", ...), so the title screen can offer to continue from there.
const Progress = {
  key: "frogpark.progress",
  get() { try { return localStorage.getItem(this.key); } catch (e) { return null; } },
  // order: the list of ids in story order (from the title screen's menu)
  reach(id, order) {
    const cur = this.get();
    if (cur && order.indexOf(cur) >= order.indexOf(id)) return;
    try { localStorage.setItem(this.key, id); } catch (e) { /* ignore */ }
  },
};

// ---------- Menu navigation (title, pause, settings) ----------
// Works with the mouse, the keyboard (arrows / WASD + Enter, Esc to go back)
// and a controller (D-pad / stick, A to select, B to go back).
const Menu = {
  view: "title",     // "title", "pause" or "settings"
  back: "title",     // where Back goes from settings
  focus: 0,
  navT: 0,

  init() {
    this.el = {
      overlay: document.getElementById("overlay"),
      msg: document.getElementById("overlay-msg"),
      nightSelect: document.getElementById("night-select"),
      titleButtons: document.getElementById("title-buttons"),
      pause: document.getElementById("pause-menu"),
      settings: document.getElementById("settings"),
      controls: document.querySelector("#overlay .controls"),
      restart: document.getElementById("restart-btn"),
    };
    // Pause menu buttons
    this.el.pause.querySelectorAll("[data-act]").forEach((b) => {
      b.addEventListener("click", (e) => { e.stopPropagation(); this.act(b.dataset.act); });
    });
    document.getElementById("settings-btn").addEventListener("click", (e) => { e.stopPropagation(); this.open("settings"); });
    this.el.settings.querySelector("[data-act=back]").addEventListener("click", (e) => { e.stopPropagation(); this.open(this.back); });
    // Settings rows
    this.el.settings.querySelectorAll(".setting").forEach((row) => {
      const k = row.dataset.key;
      const range = row.querySelector("input"), toggle = row.querySelector(".toggle");
      row.addEventListener("click", (e) => e.stopPropagation());
      if (range) range.addEventListener("input", () => { Settings.set(k, parseFloat(range.value)); this.refreshSettings(); });
      if (toggle) toggle.addEventListener("click", () => { Settings.set(k, !Settings.values[k]); this.refreshSettings(); });
    });
    this.refreshSettings();
    // Keyboard in menus
    window.addEventListener("keydown", (e) => {
      if (this.el.overlay.classList.contains("hidden")) return;
      if (e.code === "Enter") { this.activate(); e.preventDefault(); }
      if (e.code === "Escape" && this.view === "settings") this.open(this.back);
    });
  },

  refreshSettings() {
    this.el.settings.querySelectorAll(".setting").forEach((row) => {
      const k = row.dataset.key, v = Settings.values[k];
      const range = row.querySelector("input"), toggle = row.querySelector(".toggle"), out = row.querySelector("b");
      if (range) range.value = v;
      if (out) out.textContent = k === "volume" ? Math.round(v * 100) + "%" : v.toFixed(1) + "×";
      if (toggle) { toggle.textContent = v ? "On" : "Off"; toggle.classList.toggle("on", !!v); }
    });
  },

  // Show one of the menu screens
  open(view) {
    if (view === "settings") this.back = this.view === "settings" ? this.back : this.view;
    this.view = view;
    const is = (v) => view === v;
    this.el.nightSelect.classList.toggle("hidden", !is("title"));
    this.el.titleButtons.classList.toggle("hidden", !is("title"));
    this.el.pause.classList.toggle("hidden", !is("pause"));
    this.el.settings.classList.toggle("hidden", !is("settings"));
    this.el.controls.classList.toggle("hidden", is("settings"));
    if (is("pause")) {
      this.el.msg.textContent = "Paused";
      // (no restarting the night in the middle of a scene)
      this.el.restart.classList.toggle("hidden", Intro.active);
    }
    if (is("settings")) this.el.msg.textContent = "Settings";
    this.focus = 0;
    this.drawFocus();
  },

  items() {
    const root = this.view === "title" ? this.el.titleButtons : this.view === "pause" ? this.el.pause : this.el.settings;
    return [...root.querySelectorAll(".menu-item")].filter((el) => !el.classList.contains("hidden"));
  },

  drawFocus() {
    const items = this.items();
    this.focus = Math.max(0, Math.min(items.length - 1, this.focus));
    document.querySelectorAll("#overlay .menu-item").forEach((el) => el.classList.remove("focused"));
    if (Input.mode === "gamepad" || this.keyNav) items[this.focus] && items[this.focus].classList.add("focused");
  },

  act(what) {
    if (what === "resume") play();
    if (what === "restart") { Nights.restartNight(); play(); }
    if (what === "settings") this.open("settings");
    if (what === "quit") location.reload();
  },

  // Select whatever's focused
  activate() {
    const el = this.items()[this.focus];
    if (!el) return;
    if (el.classList.contains("setting")) {
      const toggle = el.querySelector(".toggle");
      if (toggle) toggle.click();
      return;
    }
    el.click();
  },

  // Nudge a slider / flip a toggle on the focused settings row
  adjust(dir) {
    const el = this.items()[this.focus];
    if (!el || !el.classList.contains("setting")) return;
    const k = el.dataset.key, range = el.querySelector("input");
    if (range) {
      const step = parseFloat(range.step), v = Settings.values[k] + dir * step;
      Settings.set(k, Math.round(Math.max(parseFloat(range.min), Math.min(parseFloat(range.max), v)) * 100) / 100);
    } else Settings.set(k, !Settings.values[k]);
    this.refreshSettings();
  },

  // Every frame while a menu is showing. chooseNight(dir) moves the title's night select.
  update(dt, chooseNight) {
    this.navT -= dt;
    const m = Input.getMove();
    const ax = Math.abs(m.x) > 0.5 ? Math.sign(m.x) : 0, ay = Math.abs(m.y) > 0.5 ? Math.sign(m.y) : 0;
    if (!ax && !ay) this.navT = 0;
    else if (this.navT <= 0) {
      this.navT = 0.22;
      this.keyNav = Input.mode !== "gamepad";
      if (ay) { this.focus -= ay; this.drawFocus(); }
      else if (ax) {
        if (this.view === "title") chooseNight(ax);
        else if (this.view === "settings") this.adjust(ax);
      }
    }
    if (Input.confirmPressed()) {
      if (this.view === "title" && this.focus === 0) play();
      else this.activate();
    }
    if (Input.backPressed()) {
      if (this.view === "settings") this.open(this.back);
      else if (this.view === "pause") play();
    }
    if (Input.pausePressed() && this.view === "pause") play();
    if (Input.settingsPressed() && this.view === "title") this.open("settings");
    if (Input.mode === "gamepad" && !this.items().some((el) => el.classList.contains("focused"))) this.drawFocus();
  },
};

// ---------- Atmosphere: vignette, film grain, danger pulse ----------
const Atmos = {
  init() {
    // A tile of random noise for the grain
    const cv = document.createElement("canvas");
    cv.width = cv.height = 160;
    const g = cv.getContext("2d");
    const img = g.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    document.getElementById("grain").style.backgroundImage = `url(${cv.toDataURL()})`;
    this.danger = document.getElementById("danger");
    this.level = 0;
  },

  // How close is something nasty? 0 (nothing) .. 1 (right on you)
  threat() {
    let t = 0;
    if (Monster.active) t = Math.max(t, 1 - Monster.distance() / 13);
    if (Biggle.state === "chase" || Biggle.state === "pounce") t = Math.max(t, 1 - Biggle.distance() / 11);
    return Math.max(0, Math.min(1, t));
  },

  update(dt, time, playing) {
    const want = playing ? this.threat() : 0;
    this.level += (want - this.level) * Math.min(1, dt * 3);
    // Pulses like a heartbeat, faster the closer it is
    const rate = 1.1 + this.level * 1.4;
    const beat = Math.pow(Math.max(0, Math.sin(time * Math.PI * rate)), 6);
    this.danger.style.opacity = (this.level * (0.45 + 0.55 * beat)).toFixed(3);

    // Ambience: crickets hush when Friggle Fraggle is near
    let calm = 1;
    if (Monster.active) calm = Math.min(calm, (Monster.distance() - 9) / 9);
    if (Biggle.state === "chase") calm = Math.min(calm, (Biggle.distance() - 8) / 8);
    // Which side is the ferris wheel on?
    const dx = -8 - Player.pos.x, dz = -78 - Player.pos.z, d = Math.hypot(dx, dz) || 1;
    const pan = (dx * Math.cos(Player.yaw) - dz * Math.sin(Player.yaw)) / d;
    Sound.updateAmbience(dt, Math.max(0, Math.min(1, calm)), Intro.active || !playing, pan);
  },
};
