// ============================================================
// nights.js — the night shifts, their quotas, and leaving
// ============================================================
// Each night has jobs to finish before the exit at the main gate opens:
//   - a litter quota: bin that many pieces (it counts when you empty your bag
//     into a frog bin)
//   - from Night 2, a statue quota: some Friggle Fraggle figures are dirty,
//     and you have to scrub that many of them clean
//   - on Night 3, fetch the flashlight from the storeroom (behind the west
//     gate, which is open that night)
// Walk up to the gate and press Use to clock off, which ends the night.
//
// Later nights will unlock more of the park and bring out more enemies.
// Tip: add ?night=2 to the address to jump straight to Night 2.

// monster: grace = seconds before it starts hunting, speed = how fast it moves
// (metres per second) while you can't see it. You walk at 3, run at 5.8.
const NIGHTS = [
  { litter: 30, monster: { grace: 40, speed: 2.6 } },                       // Night 1
  // Night 2: 6 dirty figures, clean at least 4. Starts with the manager's briefing.
  { litter: 30, statues: 4, dirty: 6, monster: { grace: 20, speed: 3.3 }, sceneBefore: "night1" },
  // Night 3: the storeroom opens. Get the flashlight; Biggle Baggle wakes up when you do.
  { litter: 30, storeroom: true, flashlight: true, monster: { grace: 25, speed: 3.3 }, biggle: { speed: 3.5 }, sceneBefore: "night2", sceneAfter: "night3" },
];
// sceneBefore: a scene from intro.js that plays before the night, when you
//   arrive from the previous night's end screen
// sceneAfter: a scene that plays after the last night so far (then "to be continued")
// biggle: speed = how fast Biggle Baggle hops after you (it moves even when watched)

const Nights = {
  index: 0,          // 0 = Night 1
  binned: 0,         // litter binned so far tonight
  time: 0,           // seconds into tonight's shift
  quotaMet: false,   // every job done: the exit is open
  ended: false,
  exitSpot: { x: 0, z: 48.6, r: 3.2 }, // stand here (by the main gate) to leave

  get number() { return this.index + 1; },
  get night() { return NIGHTS[this.index]; },
  get quota() { return this.night.litter; },
  get statueQuota() { return this.night.statues || 0; },
  get cleaned() { return Statues.cleaned; },
  get litterDone() { return this.binned >= this.quota; },
  get statuesDone() { return this.cleaned >= this.statueQuota; },
  get needsFlashlight() { return !!this.night.flashlight; },
  get flashlightDone() { return !this.needsFlashlight || Flashlight.have; },

  init(scene) {
    this.ui = {
      label: document.getElementById("night-label"),
      quotaText: document.getElementById("quota-text"),
      quotaFill: document.getElementById("quota-fill"),
      quotaBox: document.getElementById("quota"),
      statueBox: document.getElementById("statue-quota"),
      statueText: document.getElementById("statue-quota-text"),
      statueFill: document.getElementById("statue-quota-fill"),
      itemBox: document.getElementById("item-quota"),
      itemText: document.getElementById("item-quota-text"),
      exitHint: document.getElementById("exit-hint"),
      card: document.getElementById("night-card"),
      cardTitle: document.getElementById("night-card-title"),
      cardSub: document.getElementById("night-card-sub"),
      end: document.getElementById("night-end"),
      endTitle: document.getElementById("night-end-title"),
      endSub: document.getElementById("night-end-sub"),
      endStats: document.getElementById("night-end-stats"),
      endNext: document.getElementById("night-end-next"),
      endNextLabel: document.getElementById("night-end-next-label"),
      endNote: document.getElementById("night-end-note"),
    };
    this.ui.endNext.addEventListener("click", () => this.nextNight());
    this.buildExitSign(scene);

    // ?night=2 in the address starts on that night (handy for testing)
    const asked = parseInt(new URLSearchParams(location.search).get("night"), 10);
    if (asked >= 1 && asked <= NIGHTS.length) this.index = asked - 1;
    this.setUp();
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

  // Get the park ready for tonight: fresh litter, dirty statues, exit shut,
  // you back at the gate, and Friggle Fraggle waiting somewhere
  setUp() {
    this.binned = 0;
    this.time = 0;
    this.quotaMet = false;
    this.ended = false;
    this.exitMat.color.set(0x203020);
    this.exitLight.intensity = 0;
    Litter.spawn(4242 + this.index * 101);
    Statues.setDirty(this.night.dirty || 0);
    World.setStoreroomOpen(!!this.night.storeroom);
    Flashlight.reset(!!this.night.flashlight);
    Biggle.reset(this.night.biggle);
    Player.pos.set(0, 0, 44);
    Player.vel.set(0, 0);
    Player.yaw = 0;
    Player.pitch = 0;
    Monster.reset(this.night.monster);
    this.updateHud();
  },

  // Pick a night from the title screen
  selectNight(i) {
    if (i === this.index || !NIGHTS[i]) return;
    this.index = i;
    this.setUp();
  },

  // Caught: tonight starts over from the beginning
  restartNight() {
    this.setUp();
    this.begin();
  },

  // What tonight's jobs are, in words
  jobsText() {
    const jobs = [];
    if (this.needsFlashlight) jobs.push("fetch the flashlight from the storeroom");
    jobs.push(`bin ${this.quota} pieces of litter`);
    if (this.statueQuota) jobs.push(`scrub ${this.statueQuota} dirty Friggle Fraggle statues clean`);
    return jobs.join(" and ");
  },
  jobsLeftText() {
    const left = [];
    if (!this.litterDone) left.push(`litter ${this.binned}/${this.quota}`);
    if (!this.statuesDone) left.push(`statues ${this.cleaned}/${this.statueQuota}`);
    if (!this.flashlightDone) left.push("the flashlight");
    return left.join(", ");
  },

  // The title card at the start of a night
  begin() {
    this.time = 0;
    if (typeof reached === "function") reached("night:" + this.index); // (main.js: remember how far you've got)
    const jobs = this.jobsText();
    let sub = jobs.charAt(0).toUpperCase() + jobs.slice(1) + ", then head to the exit.";
    if (this.statueQuota && this.index === 1) sub = "New job: some of the statues have been mucked up. " + sub;
    if (this.night.storeroom) sub = "The west gate is open. " + sub;
    this.showCard(`Night ${this.number}`, sub);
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
    const wasDone = this.litterDone;
    this.binned += n;
    if (!wasDone && this.litterDone && !this.checkAllDone()) Litter.toast("Litter quota done!");
    this.updateHud("litter");
  },

  onCleaned() {
    const done = this.statuesDone;
    if (done && this.cleaned === this.statueQuota && !this.checkAllDone()) Litter.toast("Statue quota done!");
    this.updateHud("statues");
  },

  onFlashlight() {
    this.checkAllDone();
    this.updateHud("item");
  },

  // Every job finished? Open the exit.
  checkAllDone() {
    if (this.quotaMet || !this.litterDone || !this.statuesDone || !this.flashlightDone) return false;
    this.quotaMet = true;
    this.exitMat.color.set(0xffffff);
    this.exitLight.intensity = 1.6;
    Litter.toast("All jobs done! Head to the exit.");
    Sound.quotaMet();
    return true;
  },

  updateHud(bump) {
    const ui = this.ui;
    ui.label.textContent = `Night ${this.number}`;

    const lit = Math.min(this.binned, this.quota);
    ui.quotaText.textContent = `${this.litterDone ? "✓ " : ""}Litter binned ${lit} / ${this.quota}`;
    ui.quotaFill.style.width = (lit / this.quota * 100).toFixed(1) + "%";
    ui.quotaBox.classList.toggle("met", this.litterDone);

    ui.statueBox.classList.toggle("hidden", !this.statueQuota);
    if (this.statueQuota) {
      const c = Math.min(this.cleaned, this.statueQuota);
      ui.statueText.textContent = `${this.statuesDone ? "✓ " : ""}Statues cleaned ${c} / ${this.statueQuota}`;
      ui.statueFill.style.width = (c / this.statueQuota * 100).toFixed(1) + "%";
      ui.statueBox.classList.toggle("met", this.statuesDone);
    }
    ui.itemBox.classList.toggle("hidden", !this.needsFlashlight);
    ui.itemBox.classList.toggle("met", this.flashlightDone);
    ui.itemText.textContent = this.flashlightDone ? "✓ Flashlight" : "Get the flashlight (storeroom, west gate)";
    ui.exitHint.classList.toggle("hidden", !this.quotaMet);

    const box = bump === "statues" ? ui.statueBox : bump === "item" ? ui.itemBox : bump ? ui.quotaBox : null;
    if (box) {
      box.classList.remove("bump");
      void box.offsetWidth;
      box.classList.add("bump");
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
    let stats = `<div><span>Litter binned</span><b>${this.binned}</b></div>`;
    if (this.statueQuota) stats += `<div><span>Statues cleaned</span><b>${this.cleaned}</b></div>`;
    stats += `<div><span>Shift time</span><b>${mins}:${String(secs).padStart(2, "0")}</b></div>`;
    this.ui.endStats.innerHTML = stats;
    const hasNext = !!NIGHTS[this.index + 1];
    this.ui.endNextLabel.textContent = hasNext || !this.night.sceneAfter ? `Start Night ${this.number + 1}` : "Continue";
    this.ui.endSub.textContent = "You clocked off. The park is quiet.";
    this.ui.endNote.textContent = "";
    this.ui.end.classList.remove("hidden");
  },

  // On to the next night (if it's been built yet)
  nextNight() {
    if (!this.ended) return;
    if (this.finale) { location.reload(); return; } // "Back to the title"
    if (!NIGHTS[this.index + 1]) {
      // The last night so far: the manager's scene after it, then "to be continued"
      const after = this.night.sceneAfter;
      if (after) {
        this.ui.end.classList.add("hidden");
        this.ended = false;
        Intro.start(after, () => this.toBeContinued());
        play(); // (main.js)
        return;
      }
      this.ui.endNote.textContent = `Night ${this.number + 1} isn't open yet. Coming soon...`;
      return;
    }
    this.index++;
    this.ui.end.classList.add("hidden");
    const scene = this.night.sceneBefore;
    if (scene) {
      // Back to the manager's office first, then the night
      this.ended = false;
      Intro.start(scene, () => { this.setUp(); this.begin(); });
      play(); // (main.js)
      return;
    }
    this.setUp(); // (puts you back at the gate)
    play();       // (main.js) back into the game
    this.begin(); // "Night 2" title card
  },

  // The end of the story so far
  toBeContinued() {
    this.ended = true;
    this.finale = true;
    if (document.pointerLockElement) document.exitPointerLock();
    document.body.classList.add("menu");
    Sound.setPaused(true);
    this.ui.endTitle.textContent = "To be continued...";
    this.ui.endSub.textContent = `Night ${NIGHTS.length + 1} is coming soon.`;
    this.ui.endStats.innerHTML = "";
    this.ui.endNextLabel.textContent = "Back to the Title";
    this.ui.endNote.textContent = "";
    this.ui.end.classList.remove("hidden");
  },
};
