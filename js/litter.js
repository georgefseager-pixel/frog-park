// ============================================================
// litter.js — litter to pick up, your litter bag, and emptying it in bins
// ============================================================
// Litter is dotted all over the park. Walk up to a piece, look towards it
// and press Use (E / left click, or A / X on a controller) to bag it. The bag
// icon in the top right fills up as you go; when it's full it shows a red "!"
// and you can't pick up any more until you empty it into one of the frog bins.

const Litter = {
  capacity: 10,
  inBag: 0,
  totalBinned: 0,
  items: [],         // { mesh, x, z, name }
  target: null,      // what Use would act on right now: { kind: "litter" | "bin", ... }

  // ---------- making the litter ----------
  build(scene) {
    this.scene = scene;
    this.rand = mulberry32(4242);
    const rand = () => this.rand();
    const mat =(color) => new THREE.MeshPhongMaterial({ color, flatShading: true, shininess: 30, emissive: 0x111111 });
    const M = {
      white: mat(0xe8e4d8), red: mat(0xc0392b), blue: mat(0x2e6bc0), yellow: mat(0xe0b020),
      silver: mat(0x9aa0a6), green: mat(0x4fa04a), pink: mat(0xe07aa8), clear: mat(0x9fc8c8),
      brown: mat(0x8a6a44), orange: mat(0xe07a2a),
    };
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];

    // Each maker returns a little group lying on the ground
    const makers = [
      { name: "drink can", make: () => {
        const g = new THREE.Group();
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8), pick([M.red, M.blue, M.green, M.yellow]));
        can.rotation.z = Math.PI / 2; can.position.y = 0.035;
        g.add(can);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.01, 8), M.silver);
        top.rotation.z = Math.PI / 2; top.position.set(0.062, 0.035, 0);
        g.add(top);
        return g;
      } },
      { name: "scrunched-up paper", make: () => {
        const g = new THREE.Group();
        const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), M.white);
        p.scale.set(1, 0.8 + rand() * 0.3, 0.9); p.position.y = 0.05; p.rotation.set(rand() * 3, rand() * 3, 0);
        g.add(p);
        return g;
      } },
      { name: "paper cup", make: () => {
        const g = new THREE.Group();
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.13, 7, 1, true), pick([M.white, M.pink, M.green]));
        cup.material = cup.material.clone(); cup.material.side = THREE.DoubleSide;
        cup.rotation.z = Math.PI / 2 - 0.15; cup.position.y = 0.045;
        g.add(cup);
        const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 4), M.red);
        straw.rotation.z = Math.PI / 2 - 0.4; straw.position.set(0.09, 0.07, 0.01);
        g.add(straw);
        return g;
      } },
      { name: "crisp packet", make: () => {
        const g = new THREE.Group();
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.11), pick([M.yellow, M.blue, M.red, M.orange]));
        bag.position.y = 0.013; bag.rotation.z = (rand() - 0.5) * 0.2;
        g.add(bag);
        const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.01, 0.015), M.silver);
        crimp.position.set(0, 0.016, 0.055);
        g.add(crimp);
        return g;
      } },
      { name: "popcorn box", make: () => {
        const g = new THREE.Group();
        const box = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.16, 4, 1, true), M.red);
        box.material = box.material.clone(); box.material.side = THREE.DoubleSide;
        box.rotation.set(0, Math.PI / 4, Math.PI / 2); box.position.y = 0.06;
        g.add(box);
        for (let i = 0; i < 6; i++) {
          const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.014, 0), M.white);
          k.position.set(0.1 + rand() * 0.15, 0.012, (rand() - 0.5) * 0.14);
          g.add(k);
        }
        return g;
      } },
      { name: "drinks bottle", make: () => {
        const g = new THREE.Group();
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 7), M.clear);
        b.rotation.z = Math.PI / 2; b.position.y = 0.035;
        g.add(b);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.03, 0.05, 7), M.clear);
        neck.rotation.z = -Math.PI / 2; neck.position.set(0.105, 0.035, 0);
        g.add(neck);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.02, 6), M.blue);
        cap.rotation.z = Math.PI / 2; cap.position.set(0.14, 0.035, 0);
        g.add(cap);
        return g;
      } },
      { name: "sweet wrapper", make: () => {
        const g = new THREE.Group();
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.04), pick([M.pink, M.green, M.orange]));
        w.position.y = 0.006;
        g.add(w);
        for (const s of [-1, 1]) {
          const twist = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.035, 4), w.material);
          twist.rotation.z = s * Math.PI / 2; twist.position.set(s * 0.055, 0.008, 0);
          g.add(twist);
        }
        return g;
      } },
    ];
    this.makers = makers;
    this.spawn(4242);

    // A soft glowing ring that shows what you're about to pick up
    this.marker = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.22, 16),
      new THREE.MeshBasicMaterial({ color: 0xc8f0a0, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.marker.rotation.x = -Math.PI / 2;
    this.marker.visible = false;
    scene.add(this.marker);

    this.ui = {
      bag: document.getElementById("bag"),
      fill: document.getElementById("bag-fill"),
      prompt: document.getElementById("prompt"),
      promptText: document.getElementById("prompt-text"),
      promptBar: document.getElementById("prompt-bar-fill"),
      toast: document.getElementById("toast"),
    };
    this.updateBagIcon();
  },

  // Scatter a fresh lot of litter over the park (the day's visitors have been busy).
  // Clears away anything left from the night before, and empties your bag.
  spawn(seed, count) {
    for (const it of this.items) this.scene.remove(it.mesh);
    this.items = [];
    this.inBag = 0;
    this.rand = mulberry32(seed);
    count = count || 70;
    let placed = 0, tries = 0;
    while (placed < count && tries < 5000) {
      tries++;
      const x = (this.rand() - 0.5) * 94, z = (this.rand() - 0.5) * 94;
      if (World.colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.35)) continue;
      if (this.items.some((it) => Math.hypot(it.x - x, it.z - z) < 1.5)) continue;
      const kind = this.makers[Math.floor(this.rand() * this.makers.length)];
      const mesh = kind.make();
      mesh.position.set(x, 0, z);
      mesh.rotation.y = this.rand() * Math.PI * 2;
      this.scene.add(mesh);
      this.items.push({ mesh, x, z, name: kind.name });
      placed++;
    }
    if (this.ui) this.updateBagIcon();
  },

  // ---------- every frame ----------
  update(dt, time, camera) {
    const px = Player.pos.x, pz = Player.pos.z;
    const fx = -Math.sin(Player.yaw), fz = -Math.cos(Player.yaw);
    const full = this.inBag >= this.capacity;
    // Night 3: no litter-picking until you've fetched the flashlight
    const locked = Nights.needsFlashlight && !Flashlight.have;

    // The nearest piece of litter you're facing (or standing right on)
    let best = null, bestD = Infinity;
    for (const it of this.items) {
      const dx = it.x - px, dz = it.z - pz;
      const d = Math.hypot(dx, dz);
      if (d > 2.3) continue;
      const facing = d < 0.01 ? 1 : (dx * fx + dz * fz) / d;
      if (d < 0.9 || facing > 0.75) { if (d < bestD) { best = it; bestD = d; } }
    }
    // The nearest bin in reach
    let bin = null;
    for (const b of World.bins) {
      if (Math.hypot(b.x - px, b.z - pz) < 1.7) { bin = b; break; }
    }

    // A dirty statue you're facing
    const statue = Statues.findTarget(px, pz, fx, fz);

    // What would Use do? A bin wins if your bag is full or there's no litter in front of you.
    // A dirty statue right in front of you wins over litter at its feet.
    if (Flashlight.canTake(px, pz, fx, fz)) this.target = { kind: "flashlight" };
    else if (bin && this.inBag > 0 && (full || !best)) this.target = { kind: "bin", bin };
    else if (statue) this.target = { kind: "statue", fig: statue };
    else if (best) this.target = { kind: "litter", item: best };
    else if (Nights.atExit(px, pz)) this.target = { kind: "exit" };
    else this.target = null;

    // Prompt and marker
    const t = this.target;
    if (t && t.kind === "litter") {
      this.marker.visible = true;
      this.marker.position.set(t.item.x, 0.03, t.item.z);
      this.marker.scale.setScalar(1 + Math.sin(time * 5) * 0.08);
      if (locked) this.showPrompt("Get the flashlight from the storeroom first (west gate)", false);
      else this.showPrompt(full ? "Your bag is full! Empty it in a bin" : "Pick up " + t.item.name, !full);
    } else {
      this.marker.visible = false;
      if (t && t.kind === "bin") this.showPrompt("Empty litter bag", true);
      else if (t && t.kind === "flashlight") this.showPrompt("Take the flashlight", true);
      else if (t && t.kind === "statue") {
        // Hold Use to scrub; the bar shows how clean it is
        if (Input.interactHeld()) Statues.scrub(t.fig, dt);
        if (t.fig.userData.dirt > 0) this.showPrompt("Hold to scrub Friggle Fraggle clean", true, 1 - t.fig.userData.dirt);
        else this.showPrompt(null);
      } else if (t && t.kind === "exit") {
        if (Nights.quotaMet) this.showPrompt("Clock off and leave the park", true);
        else this.showPrompt("Finish tonight's jobs before you leave: " + Nights.jobsLeftText(), false);
      } else this.showPrompt(null);
    }

    if (Input.interactPressed() && t && t.kind !== "statue") {
      if (t.kind === "litter" && locked) this.toast("You need the flashlight first.");
      else if (t.kind === "litter" && !full) this.pickUp(t.item);
      else if (t.kind === "litter" && full) this.toast("Bag's full. Find a bin!");
      else if (t.kind === "bin") this.emptyInto(t.bin);
      else if (t.kind === "flashlight") Flashlight.take();
      else if (t.kind === "exit" && Nights.quotaMet) Nights.leave();
    }
  },

  pickUp(item) {
    this.scene.remove(item.mesh);
    this.items.splice(this.items.indexOf(item), 1);
    this.inBag++;
    Sound.pickup();
    this.updateBagIcon(true);
    if (this.inBag >= this.capacity) this.toast("Bag full!");
  },

  emptyInto(bin) {
    const n = this.inBag;
    this.totalBinned += n;
    this.inBag = 0;
    World.openBin(bin);
    Sound.binEmpty(n);
    this.updateBagIcon(true);
    this.toast(this.items.length ? `Binned ${n} piece${n === 1 ? "" : "s"} of litter` : "That's all the litter! The park is spotless.");
    Nights.onBinned(n); // (shows its own message if that met the quota)
  },

  // ---------- HUD ----------
  updateBagIcon(bump) {
    const frac = this.inBag / this.capacity;
    // The fill rectangle rises from the bottom of the bag (bag body spans y 22..60 in the SVG)
    const top = 60 - frac * 38;
    this.ui.fill.setAttribute("y", top.toFixed(1));
    this.ui.fill.setAttribute("height", (60 - top).toFixed(1));
    this.ui.bag.classList.toggle("full", this.inBag >= this.capacity);
    if (bump) {
      this.ui.bag.classList.remove("bump");
      void this.ui.bag.offsetWidth; // restart the animation
      this.ui.bag.classList.add("bump");
    }
  },

  // progress (0..1) shows a bar under the prompt, for things you hold
  showPrompt(text, actionable, progress) {
    const p = this.ui.prompt;
    if (!text) { p.classList.add("hidden"); return; }
    p.classList.remove("hidden");
    p.classList.toggle("no-action", !actionable);
    const hasBar = progress !== undefined;
    p.classList.toggle("has-bar", hasBar);
    if (hasBar) this.ui.promptBar.style.width = (progress * 100).toFixed(1) + "%";
    if (this.ui.promptText.textContent !== text) this.ui.promptText.textContent = text;
  },

  toast(text) {
    const el = this.ui.toast;
    el.textContent = text;
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
  },
};
