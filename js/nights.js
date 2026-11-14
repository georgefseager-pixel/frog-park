// ============================================================
// nights.js — the night shifts, their litter quotas, and leaving
// ============================================================
// Each night has a quota: bin that many pieces of litter (it counts when you
// empty your bag into a frog bin) and the exit at the main gate opens. Walk
// up to the gate and press Use to clock off, which ends the night.
//
// Later nights will unlock more of the park and bring out more enemies; for
// now only Night 1 exists.

const NIGHTS = [
  { quota: 30 }, // Night 1
];

const Nights = {
  index: 0,          // 0 = Night 1
  binned: 0,         // litter binned so far tonight
  time: 0,           // seconds into tonight's shift
  quotaMet: false,
  ended: false,
  exitSpot: { x: 0, z: 48.6, r: 3.2 }, // stand here (by the main gate) to leave

  get number() { return this.index + 1; },
  get quota() { return NIGHTS[this.index].quota; },

  init(scene) {
    this.ui = {
      label: document.getElementById("night-label"),
      quotaText: document.getElementById("quota-text"),
      quotaFill: document.getElementById("quota-fill"),
      quotaBox: document.getElementById("quota"),
      card: document.getElementById("night-card"),
      cardTitle: document.getElementById("night-card-title"),
      cardSub: document.getElementById("night-card-sub"),
      end: document.getElementById("night-end"),
      endTitle: document.getElementById("night-end-title"),
      endStats: document.getElementById("night-end-stats"),
      endNext: document.getElementById("night-end-next"),
      endNextLabel: document.getElementById("night-end-next-label"),
      endNote: document.getElementById("night-end-note"),
    };
    this.ui.endNext.addEventListener("click", () => this.nextNight());
    this.buildExitSign(scene);
    this.updateHud();
  },

  // A lit EXIT sign over the inside of the main gate: dark until the quota is met
  buildExitSign(scene) {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 96;
    const g = cv.getContext("2d");
    g.fillStyle = "#0c1a0c"; g.fillRect(0, 0, 256, 96);
    g.fillStyle = "#ffffff";
    g.font = "bold 64px Trebuchet MS, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("EXIT", 128, 52);
    const tex = new THREE.CanvasTexture(cv);
    this.exitMat = new THREE.MeshBasicMaterial({ map: tex, color: 0x203020 });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.52), this.exitMat);
    sign.position.set(0, 4.75, 49.85);
    sign.rotation.y = Math.PI; // facing into the park
    scene.add(sign);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 0.12), World.mat(0x1a1a1a));
    box.position.set(0, 4.75, 49.92);
    scene.add(box);
    this.exitLight = new THREE.PointLight(0x6cff6c, 0, 14, 1.5);
    this.exitLight.position.set(0, 4.2, 48.6);
    scene.add(this.exitLight);
  },

  // Called by the title screen the first time you press start
  begin() {
    this.time = 0;
    this.showCard(`Night ${this.number}`, `Bin ${this.quota} pieces of litter, then head to the exit.`);
  },

  showCard(title, sub) {
    this.ui.cardTitle.textContent = title;
    this.ui.cardSub.textContent = sub;
    const c = this.ui.card;
    c.classList.remove("show");
    void c.offsetWidth;
    c.classList.add("show");
  },

  onBinned(n) {
    this.binned += n;
    if (!this.quotaMet && this.binned >= this.quota) {
      this.quotaMet = true;
      this.exitMat.color.set(0xffffff);
      this.exitLight.intensity = 1.6;
      Litter.toast("Quota met! Head to the exit.");
      Sound.quotaMet();
    }
    this.updateHud(true);
  },

  updateHud(bump) {
    this.ui.label.textContent = `Night ${this.number}`;
    const shown = Math.min(this.binned, this.quota);
    this.ui.quotaText.textContent = this.quotaMet
      ? `Quota met! Head to the exit`
      : `Litter binned ${shown} / ${this.quota}`;
    this.ui.quotaFill.style.width = (shown / this.quota * 100).toFixed(1) + "%";
    this.ui.quotaBox.classList.toggle("met", this.quotaMet);
    if (bump) {
      this.ui.quotaBox.classList.remove("bump");
      void this.ui.quotaBox.offsetWidth;
      this.ui.quotaBox.classList.add("bump");
    }
  },

  // Are you standing at the exit?
  atExit(x, z) {
    return Math.hypot(x - this.exitSpot.x, z - this.exitSpot.z) < this.exitSpot.r;
  },

  update(dt, time) {
    if (this.ended) return;
    this.time += dt;
    // The exit sign hums gently once it's lit
    if (this.quotaMet) this.exitLight.intensity = 1.5 + Math.sin(time * 3) * 0.15;
  },

  // Clock off: the night is over
  leave() {
    if (this.ended || !this.quotaMet) return;
    this.ended = true;
    Sound.gate();
    Sound.setPaused(true);
    if (document.pointerLockElement) document.exitPointerLock();
    document.body.classList.add("menu");

    const mins = Math.floor(this.time / 60), secs = Math.floor(this.time % 60);
    this.ui.endTitle.textContent = `Night ${this.number} complete`;
    this.ui.endStats.innerHTML =
      `<div><span>Litter binned</span><b>${this.binned}</b></div>` +
      `<div><span>Shift time</span><b>${mins}:${String(secs).padStart(2, "0")}</b></div>`;
    this.ui.endNextLabel.textContent = `Start Night ${this.number + 1}`;
    this.ui.endNote.textContent = "";
    this.ui.end.classList.remove("hidden");
  },

  // Next night isn't built yet
  nextNight() {
    if (NIGHTS[this.index + 1]) return; // (future: set up the next night here)
    this.ui.endNote.textContent = `Night ${this.number + 1} isn't open yet. Coming soon...`;
  },
};
