// ============================================================
// ui.js — on-screen bits: toasts, button labels, the prep checklist,
// and little particle effects
// ============================================================

const UI = {
  init() {
    this.toastEl = document.getElementById("toast");
    this.grabLabel = document.getElementById("grab-label");
    this.useLabel = document.getElementById("use-label");
    this.useBtn = document.querySelector('[data-action="use"]');
    this.grabBtn = document.querySelector('[data-action="grab"]');
    this.promptGrab = document.getElementById("prompt-grab");
    this.promptUse = document.getElementById("prompt-use");
    this.promptGrabText = document.getElementById("prompt-grab-text");
    this.promptUseText = document.getElementById("prompt-use-text");
    this.toastT = 0;
  },

  toast(msg) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove("show");
    void this.toastEl.offsetWidth; // restart the pop-in
    this.toastEl.classList.add("show");
    this.toastT = 1.8;
  },

  update(dt, desc) {
    if (this.toastT > 0) {
      this.toastT -= dt;
      if (this.toastT <= 0) this.toastEl.classList.remove("show");
    }
    // button labels follow what the button would do right now
    const g = desc.grab, u = desc.use;
    if (this._g !== g) {
      this._g = g;
      this.grabLabel.textContent = g || "Grab";
      this.grabBtn.classList.toggle("live", !!g);
      this.promptGrab.classList.toggle("hidden", !g);
      this.promptGrabText.textContent = g || "";
    }
    if (this._u !== u) {
      this._u = u;
      this.useLabel.textContent = u || "Use";
      this.useBtn.classList.toggle("live", !!u);
      this.promptUse.classList.toggle("hidden", !u);
      this.promptUseText.textContent = u || "";
    }
  },
};

// ------------------------------------------------------------
// The prep checklist: a little tutorial for the controls
// ------------------------------------------------------------
const Tutorial = {
  steps: [
    { id: "seat", text: "Greet a customer at the door, then lead them to a free table" },
    { id: "order", text: "Take their order when they wave you over" },
    { id: "plate", text: "Make it: veg from the crates, chop it, put it on a plate" },
    { id: "serve", text: "Take the dish to their table" },
    { id: "clear", text: "Clear their plates when they've finished" },
    { id: "bill", text: "Bring them the bill from the till by the door" },
    { id: "wash", text: "Wash the dirty plates in the sink (hold Use)" },
    { id: "lure", text: "Someone on their own with a 🍖? Lead them into the kitchen instead of to a table..." },
    { id: "butcher", text: "...and on into the walk-in freezer. Then hold Use. Chop chop!" },
    { id: "cook", text: "Take meat from the chest freezer and cook it on the stove" },
    { id: "apron", text: "Scrub the evidence off your apron at the sink (hold Use)" },
    { id: "chain", text: "Or put a 🍖 guest to work: lead them to a chain (sink, board or stove) and Grab. Leave things on their IN counter" },
    { id: "encourage", text: "Staff slacking? Press Use at their station to encourage them" },
  ],
  doneSet: new Set(),

  init() {
    this.el = document.getElementById("checklist");
    this.listEl = document.getElementById("checklist-items");
    this.countEl = document.getElementById("checklist-count");
    this.nextEl = document.getElementById("checklist-next");
    // it starts folded down to the next step (tap to see them all)
    this.el.addEventListener("pointerdown", (e) => { e.stopPropagation(); this.el.classList.toggle("collapsed"); });
    this.render();
  },

  reset() {
    this.doneSet.clear();
    this.el.classList.remove("finished");
    this.render();
  },

  done(id) {
    if (this.doneSet.has(id) || !this.steps.some((s) => s.id === id)) return;
    this.doneSet.add(id);
    this.render();
    const li = this.listEl.querySelector(`[data-id="${id}"]`);
    if (li) li.classList.add("just");
    if (this.doneSet.size === this.steps.length) {
      setTimeout(() => {
        UI.toast("You've got the hang of it. Keep them happy... and fed.");
        this.el.classList.add("finished");
      }, 900);
    }
  },

  render() {
    this.countEl.textContent = this.doneSet.size + "/" + this.steps.length;
    const next = this.steps.find((s) => !this.doneSet.has(s.id));
    this.nextEl.textContent = next ? next.text : "All done!";
    this.listEl.innerHTML = "";
    for (const s of this.steps) {
      const li = document.createElement("li");
      li.dataset.id = s.id;
      li.textContent = s.text;
      if (this.doneSet.has(s.id)) li.classList.add("done");
      this.listEl.appendChild(li);
    }
  },
};

// ------------------------------------------------------------
// Fx: dust puffs, chopped bits and sparkles
// ------------------------------------------------------------
const Fx = {
  parts: [],
  colors: { tomato: 0xe0372e, lettuce: 0x6cbf4a, onion: 0xe6c3d0, potato: 0xf2d27a },

  init(scene) {
    this.scene = scene;
    this.geo = new THREE.IcosahedronGeometry(1, 0);
  },

  spawn(x, y, z, color, size, vx, vy, vz, life, gravity, opacity = 1) {
    const m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity }));
    m.position.set(x, y, z);
    m.scale.setScalar(size);
    this.scene.add(m);
    this.parts.push({ m, vx, vy, vz, life, max: life, gravity, size, opacity });
  },

  dust(x, z, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      this.spawn(x + Math.cos(a) * 0.15, 0.08, z + Math.sin(a) * 0.15, 0xffffff, 0.07 + Math.random() * 0.05,
        Math.cos(a) * 0.6, 0.5 + Math.random() * 0.4, Math.sin(a) * 0.6, 0.45, 0, 0.7);
    }
  },

  bubbles(x, y, z) {
    for (let i = 0; i < 3; i++) {
      this.spawn(x + (Math.random() - 0.5) * 0.4, y, z + (Math.random() - 0.5) * 0.3, 0xffffff, 0.04 + Math.random() * 0.03,
        (Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.5, (Math.random() - 0.5) * 0.3, 0.8, -0.2, 0.85);
    }
  },

  coins(x, y, z) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.spawn(x, y, z, 0xf2c14e, 0.06, Math.cos(a) * 1.2, 2.5 + Math.random(), Math.sin(a) * 1.2, 0.9, 7);
    }
  },

  // cartoon blood: chunky red drops that splat on the floor
  blood(x, y, z) {
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2;
      this.spawn(x, y, z, i % 2 ? 0xb3202a : 0xd9343f, 0.035 + Math.random() * 0.03, Math.cos(a) * 1.6, 1.5 + Math.random() * 1.5, Math.sin(a) * 1.6, 0.7, 9);
    }
    // a splat left on the floor for a while
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.12 + Math.random() * 0.12, 7), new THREE.MeshBasicMaterial({ color: 0x9e1b25, transparent: true, opacity: 0.85, depthWrite: false }));
    s.rotation.x = -Math.PI / 2;
    s.position.set(x + (Math.random() - 0.5) * 0.9, 0.012, z + (Math.random() - 0.5) * 0.9);
    this.scene.add(s);
    this.parts.push({ m: s, vx: 0, vy: 0, vz: 0, life: 12, max: 12, gravity: 0, size: 1, opacity: 0.85, flat: true });
  },

  // a drop of blood left on the floor (a trail behind someone hurt)
  drip(x, z) {
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.05 + Math.random() * 0.06, 6), new THREE.MeshBasicMaterial({ color: 0x9e1b25, transparent: true, opacity: 0.85, depthWrite: false }));
    s.rotation.x = -Math.PI / 2;
    s.position.set(x + (Math.random() - 0.5) * 0.3, 0.013, z + (Math.random() - 0.5) * 0.3);
    this.scene.add(s);
    this.parts.push({ m: s, vx: 0, vy: 0, vz: 0, life: 15, max: 15, gravity: 0, size: 1, opacity: 0.85, flat: true });
  },

  poof(x, y, z) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      this.spawn(x, y, z, 0xffffff, 0.12, Math.cos(a) * 0.8, 0.6, Math.sin(a) * 0.8, 0.5, 0, 0.8);
    }
  },

  sizzle(x, y, z) {
    const a = Math.random() * Math.PI * 2;
    this.spawn(x + Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.12, 0xfff1b8, 0.02, Math.cos(a) * 0.8, 1.2, Math.sin(a) * 0.8, 0.35, 6);
  },

  smoke(x, y, z, dark) {
    this.spawn(x + (Math.random() - 0.5) * 0.2, y, z + (Math.random() - 0.5) * 0.2, dark ? 0x3a3a3a : 0xbfbfbf, 0.1 + Math.random() * 0.06,
      (Math.random() - 0.5) * 0.2, 0.9, (Math.random() - 0.5) * 0.2, 1.4, -0.3, 0.6);
  },

  bits(x, y, z, type) {
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2;
      this.spawn(x, y, z, this.colors[type] || 0xffffff, 0.03, Math.cos(a) * 1.2, 1.6 + Math.random(), Math.sin(a) * 1.2, 0.5, 9);
    }
  },

  sparkle(x, y, z) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      this.spawn(x, y, z, 0xfff2a8, 0.045, Math.cos(a) * 1.4, 1 + Math.random(), Math.sin(a) * 1.4, 0.6, 3);
    }
  },

  update(dt) {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.m);
        p.m.material.dispose();
        this.parts.splice(i, 1);
        continue;
      }
      if (p.flat) { p.m.material.opacity = p.opacity * Math.min(1, (p.life / p.max) * 4); continue; }
      p.vy -= p.gravity * dt;
      p.m.position.x += p.vx * dt;
      p.m.position.y = Math.max(0.02, p.m.position.y + p.vy * dt);
      p.m.position.z += p.vz * dt;
      const k = p.life / p.max;
      p.m.material.opacity = p.opacity * k;
      p.m.scale.setScalar(p.size * (0.4 + 0.6 * k));
    }
  },
};
