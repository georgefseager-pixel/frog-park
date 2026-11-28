// ============================================================
// kitchen.js — food, plates, and what Grab / Use do at each station
// ============================================================
//   Grab  (pick up / put down)
//     crate ........ take a fresh ingredient
//     plates ....... take a clean plate (or put an empty one back)
//     bin .......... throw away what you're holding (plates get scraped)
//     any counter .. put down / pick up; chopped food goes onto plates
//     the pass ..... only finished dishes (a plate with food on it)
//   Use   (hold)
//     chopping board with something raw on it: chop chop chop
//
//     the sink ..... (Grab) drop dirty plates in, (hold Use) wash them:
//                    clean plates go back on the plate stack
//     the till ..... (Grab) print a bill to take to a table
//   Customers and tables: see customers.js
//
// Cooking on the stove comes later; for now it's just a hot counter.

const INGREDIENTS = {
  tomato: { name: "Tomato", choppable: true },
  lettuce: { name: "Lettuce", choppable: true },
  onion: { name: "Onion", choppable: true },
  potato: { name: "Potato", choppable: true },
};
const CHOP_TIME = 1.4;   // seconds of chopping
const WASH_TIME = 1.1;   // seconds to wash one plate
const PLATES_MAX = 8;    // how many fit on the plate stack
const PLATE_MAX = 3;

const Kitchen = {
  items: [],
  target: null,

  init(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    // the glow on whichever station you're facing
    const hl = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 1.0),
      new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: 0.35, depthWrite: false }));
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 0.06, 1.02)),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
    hl.add(top, edge);
    hl.visible = false;
    scene.add(hl);
    this.highlight = hl;
    this.hlTop = top;
    this.hlEdge = edge;

    // a chopping progress bar that floats over the board
    const bar = new THREE.Group();
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.16), new THREE.MeshBasicMaterial({ color: 0x2f3b52, depthTest: false, transparent: true }));
    const fillGeo = new THREE.PlaneGeometry(0.72, 0.09);
    fillGeo.translate(0.36, 0, 0);
    const fill = new THREE.Mesh(fillGeo, new THREE.MeshBasicMaterial({ color: 0x7ad36b, depthTest: false, transparent: true }));
    fill.position.set(-0.36, 0, 0.001);
    bg.renderOrder = 10; fill.renderOrder = 11;
    bar.add(bg, fill);
    bar.visible = false;
    scene.add(bar);
    this.bar = bar;
    this.barFill = fill;

    this.reset();
  },

  // Clear every counter and put a few things out to start with
  reset() {
    for (const it of this.items) if (it.mesh.parent) it.mesh.parent.remove(it.mesh);
    this.items = [];
    for (const st of World.stations) {
      st.item = null;
      if (st.type === "plates") { st.count = 5; st.refresh(); }
      if (st.type === "sink") { st.dirty = 0; st.wash = 0; st.refresh(); }
    }
    this.ctarget = null;
    this.chopping = null;
    this.chopSoundT = 0;
    const at = (x, z) => World.stations.find((s) => s.x === x && s.z === z);
    this.place(this.makePlate(), at(0, -6));
    this.place(this.makeIngredient("tomato"), at(5, -9));
  },

  // ---------- items ----------
  makeIngredient(type) {
    const it = { kind: "ingredient", type, chopped: false, progress: 0, mesh: new THREE.Group() };
    this.items.push(it);
    this.refresh(it);
    return it;
  },

  makePlate() {
    const it = { kind: "plate", contents: [], mesh: new THREE.Group() };
    this.items.push(it);
    this.refresh(it);
    return it;
  },

  // a stack of dirty plates, carried back from the tables
  makeDirty(count) {
    const it = { kind: "dirty", count, mesh: new THREE.Group() };
    this.items.push(it);
    this.refresh(it);
    return it;
  },

  makeBill() {
    const it = { kind: "bill", mesh: Models.bill() };
    this.items.push(it);
    return it;
  },

  destroy(it) {
    if (it.mesh.parent) it.mesh.parent.remove(it.mesh);
    this.items = this.items.filter((x) => x !== it);
  },

  // Rebuild an item's look after it changes
  refresh(it) {
    const m = it.mesh;
    while (m.children.length) m.remove(m.children[0]);
    if (it.kind === "ingredient") {
      m.add(Models.ingredient(it.type, it.chopped));
    } else if (it.kind === "dirty") {
      for (let i = 0; i < it.count; i++) {
        const pl = Models.dirtyPlate();
        pl.position.set((i % 2) * 0.02, i * 0.06, 0);
        pl.rotation.y = i * 0.9;
        m.add(pl);
      }
    } else if (it.kind === "bill") {
      m.add(Models.bill());
    } else if (it.dirty) {
      m.add(Models.dirtyPlate());
    } else {
      m.add(Models.plate());
      // arrange what's on it in a little cluster
      const spots = [[[0, 0]], [[-0.09, 0], [0.09, 0]], [[-0.1, 0.06], [0.1, 0.06], [0, -0.1]]][it.contents.length - 1] || [];
      it.contents.forEach((c, i) => {
        const food = Models.ingredient(c, true);
        food.scale.setScalar(0.72);
        food.position.set(spots[i][0], 0.05, spots[i][1]);
        food.rotation.y = i * 1.7;
        m.add(food);
      });
    }
  },

  label(it) {
    if (it.kind === "dirty") return it.count + " dirty plate" + (it.count > 1 ? "s" : "");
    if (it.kind === "bill") return "bill";
    if (it.kind === "plate") {
      if (!it.contents.length) return "plate";
      return it.contents.map((c) => INGREDIENTS[c].name.toLowerCase()).join(" & ");
    }
    return (it.chopped ? "chopped " : "") + INGREDIENTS[it.type].name.toLowerCase();
  },

  place(it, st) {
    st.item = it;
    this.scene.add(it.mesh);
    it.mesh.position.set(st.x, st.topY, st.z);
    it.mesh.rotation.set(0, st.rot || 0, 0);
    it.mesh.scale.setScalar(1);
    if (st.glow) st.glow.visible = true;
  },

  take(st) {
    const it = st.item;
    st.item = null;
    if (st.glow) st.glow.visible = false;
    return it;
  },

  // Can this chopped ingredient go onto this plate?
  canPlate(plate, ing) {
    if (ing.kind !== "ingredient" || plate.kind !== "plate") return "nope";
    if (!ing.chopped) return "Chop it first!";
    if (plate.contents.length >= PLATE_MAX) return "That plate's full";
    if (plate.contents.includes(ing.type)) return "Already got " + INGREDIENTS[ing.type].name.toLowerCase() + " on it";
    return null;
  },

  // ---------- which station am I facing? ----------
  findTarget(p) {
    let best = null, bestScore = Infinity;
    const fx = Math.sin(p.facing), fz = Math.cos(p.facing);
    for (const st of World.stations) {
      const dx = st.x - p.pos.x, dz = st.z - p.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 1.45) continue;
      const dot = (dx * fx + dz * fz) / (dist || 1);
      if (dot < 0.25) continue;
      const score = dist - dot * 0.9;
      if (score < bestScore) { bestScore = score; best = st; }
    }
    return best;
  },

  // Face a station, or a customer / table (whichever is more in front of you)
  pickTarget(p) {
    const st = this.findTarget(p);
    const ct = Customers.findTarget(p);
    let stScore = Infinity;
    if (st) {
      const dx = st.x - p.pos.x, dz = st.z - p.pos.z, dist = Math.hypot(dx, dz);
      const dot = (dx * Math.sin(p.facing) + dz * Math.cos(p.facing)) / (dist || 1);
      stScore = dist - 0.5 - dot * 0.9;
    }
    if (ct && ct.score < stScore) { this.ctarget = ct; this.target = null; }
    else { this.ctarget = null; this.target = st; }
  },

  // What would Grab / Use do right now? (for the button labels)
  describe(p) {
    const st = this.target, held = p.held;
    let grab = null, use = null;
    if (this.ctarget) return { grab: Customers.describe(this.ctarget, p), use: null };
    if (st) {
      const it = st.item;
      switch (st.type) {
        case "crate":
          if (!held) grab = "Take " + INGREDIENTS[st.ingredient].name.toLowerCase();
          break;
        case "plates":
          if (!held && st.count > 0) grab = "Take plate";
          else if (held && held.kind === "plate" && !held.contents.length && st.count < PLATES_MAX) grab = "Put back";
          break;
        case "bin":
          if (held && (held.kind === "ingredient" || held.kind === "bill" || (held.kind === "plate" && held.contents.length))) grab = "Bin it";
          break;
        case "till":
          if (!held) grab = "Print bill";
          else if (held.kind === "bill") grab = "Put back";
          break;
        case "sink":
          if (held && held.kind === "dirty") grab = "Wash up";
          if (!held && st.dirty) use = "Wash";
          break;
        default:
          if (!held && it) grab = "Pick up";
          else if (held && !it) grab = "Put down";
          else if (held && it) {
            if (held.kind === "plate" && !this.canPlate(held, it)) grab = "Plate it";
            else if (it.kind === "plate" && !this.canPlate(it, held)) grab = "Plate it";
          }
          if (st.type === "pass" && grab === "Put down") grab = held.kind === "plate" && held.contents.length ? "Put on pass" : null;
          if (st.type === "sink" && grab === "Put down") grab = null;
      }
      if (st.chopSurface && !held && it && it.kind === "ingredient" && !it.chopped) use = "Chop";
    }
    return { grab, use };
  },

  // ---------- Grab ----------
  grab(p) {
    if (this.ctarget) { Customers.interact(this.ctarget, p); return; }
    const st = this.target, held = p.held;
    if (!st) { if (held) this.say("Find a counter to put it on"); return; }
    const it = st.item;

    if (st.type === "crate") {
      if (held) { this.nope("Hands full!"); return; }
      p.hold(this.makeIngredient(st.ingredient));
      Sound.crate();
      Tutorial.done("crate");
      return;
    }
    if (st.type === "plates") {
      if (!held && st.count > 0) {
        st.count--; st.refresh();
        p.hold(this.makePlate());
        Sound.plate();
      } else if (held && held.kind === "dirty") {
        this.nope("Wash them first");
      } else if (held && held.kind === "plate" && !held.contents.length && st.count < PLATES_MAX) {
        this.destroy(p.drop());
        st.count++; st.refresh();
        Sound.plate();
      } else this.nope(held ? "Hands full!" : "Out of plates");
      return;
    }
    if (st.type === "till") {
      if (!held) { p.hold(this.makeBill()); Sound.receipt(); }
      else if (held.kind === "bill") { this.destroy(p.drop()); Sound.putdown(); }
      else this.nope("Hands full!");
      return;
    }
    if (st.type === "sink" && held && held.kind === "dirty") {
      st.dirty += held.count;
      this.destroy(p.drop());
      st.refresh();
      Sound.plate();
      this.say("Hold " + (Input.mode === "touch" ? "Use" : Input.mode === "pad" ? "X" : "E") + " to wash up");
      return;
    }
    if (st.type === "bin") {
      if (!held) { this.nope("Nothing to throw away"); return; }
      if (held.kind === "dirty" || held.dirty) { this.nope("Wash them in the sink!"); return; }
      if (held.kind === "plate") {
        if (!held.contents.length) { this.nope("It's already clean"); return; }
        held.contents = [];
        this.refresh(held);
      } else {
        this.destroy(p.drop());
      }
      st.lidOpen = 1;
      Sound.bin();
      return;
    }

    // counters, chopping boards, stoves, the sink and the pass
    if (!held && it) {
      if (this.chopping && this.chopping.st === st) this.chopping = null;
      p.hold(this.take(st));
      Sound.pickup();
    } else if (held && !it) {
      if (st.type === "sink" && held.kind !== "dirty") { this.nope("The sink's for washing up"); return; }
      if (st.type === "pass" && !(held.kind === "plate" && held.contents.length)) {
        this.nope(held.kind === "plate" ? "Put some food on it first" : "Dishes go out on a plate");
        return;
      }
      if (st.chopSurface && held.kind === "plate") { this.nope("That's a chopping board"); return; }
      this.place(p.drop(), st);
      if (st.type === "pass") {
        Sound.bell();
        this.say("Order up! " + this.cap(this.label(st.item)));
      } else Sound.putdown();
    } else if (held && it) {
      // combining: chopped food onto a plate (either way round)
      if (held.kind === "plate" && it.kind === "ingredient") {
        const why = this.canPlate(held, it);
        if (why) { this.nope(why === "nope" ? "No room there" : why); return; }
        held.contents.push(it.type);
        this.destroy(this.take(st));
        this.refresh(held);
        Sound.putdown();
        Tutorial.done("plate");
      } else if (held.kind === "ingredient" && it.kind === "plate") {
        const why = this.canPlate(it, held);
        if (why) { this.nope(why === "nope" ? "No room there" : why); return; }
        it.contents.push(held.type);
        this.destroy(p.drop());
        this.refresh(it);
        Sound.putdown();
        Tutorial.done("plate");
      } else this.nope("No room there");
    } else {
      this.nope("Nothing there");
    }
  },

  // ---------- Use (held) ----------
  update(dt, p, useHeld, usePressed) {
    this.pickTarget(p);

    // highlight the target
    const st = this.target;
    this.highlight.visible = !!st;
    if (st) {
      this.highlight.position.set(st.x, st.topY - 0.02, st.z);
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 180);
      this.hlTop.material.opacity = 0.18 + pulse * 0.2;
      this.hlEdge.material.opacity = 0.55 + pulse * 0.4;
    }

    // chopping
    let chopping = false;
    if (st && st.chopSurface && !p.held && st.item && st.item.kind === "ingredient" && !st.item.chopped && useHeld) {
      const it = st.item;
      chopping = true;
      this.chopping = { st, it };
      it.progress += dt / CHOP_TIME;
      this.chopSoundT -= dt;
      if (this.chopSoundT <= 0) {
        this.chopSoundT = 0.2;
        Sound.chop();
        Fx.bits(st.x, st.topY + 0.1, st.z, it.type);
        // the food squashes a little with each chop
        it.mesh.scale.set(1.08, 0.88, 1.08);
      }
      if (it.progress >= 1) {
        it.chopped = true;
        it.progress = 0;
        this.refresh(it);
        Sound.chopped();
        Fx.sparkle(st.x, st.topY + 0.3, st.z);
        Tutorial.done("chop");
        chopping = false;
      }
    } else if (usePressed) {
      if (st && st.chopSurface && p.held && p.held.kind === "ingredient" && !p.held.chopped) this.say("Put it down on the board first");
      else if (st && st.type === "stove") this.say("The stove isn't hooked up yet");
      else if (st && st.type === "sink" && !st.dirty) this.say("Nothing to wash");
    }
    // washing up
    if (st && st.type === "sink" && st.dirty > 0 && !p.held && useHeld) {
      chopping = true;
      st.wash += dt / WASH_TIME;
      this.chopSoundT -= dt;
      if (this.chopSoundT <= 0) { this.chopSoundT = 0.35; Sound.wash(); Fx.bubbles(st.x, st.topY + 0.1, st.z); }
      if (st.wash >= 1) {
        st.wash = 0;
        st.dirty--;
        st.refresh();
        const rack = World.stations.find((s) => s.type === "plates");
        if (rack.count < PLATES_MAX) { rack.count++; rack.refresh(); }
        Sound.chopped();
        Fx.sparkle(st.x, st.topY + 0.3, st.z);
        Tutorial.done("wash");
        if (!st.dirty) this.say("Clean plates are back on the stack");
      }
      this.washing = st;
    } else this.washing = null;
    p.chopping = chopping ? st : null;

    // springy squash back for every item
    for (const it of this.items) {
      const s = it.mesh.scale;
      if (s.x !== 1 && it.mesh.parent === this.scene) {
        s.x += (1 - s.x) * Math.min(1, dt * 12);
        s.z = s.x;
        s.y += (1 - s.y) * Math.min(1, dt * 12);
      }
    }

    // the progress bar over whatever's part-chopped and being looked at
    const show = this.chopping && this.chopping.st.item === this.chopping.it && this.chopping.it.progress > 0 && !this.chopping.it.chopped;
    const sink = World.stations.find((s) => s.type === "sink" && s.wash > 0);
    this.bar.visible = !!(show || sink);
    if (show || sink) {
      const s = show ? this.chopping.st : sink;
      this.bar.position.set(s.x, s.topY + 0.75, s.z);
      this.bar.quaternion.copy(this.camera.quaternion);
      this.barFill.scale.x = Math.max(0.01, show ? this.chopping.it.progress : sink.wash);
    }

    // knives disappear from boards while they're in your hand
    for (const s of World.stations) if (s.knife) s.knife.visible = p.chopping !== s;
    // bin lids flap shut
    for (const s of World.stations) if (s.lid) {
      s.lidOpen = Math.max(0, s.lidOpen - dt * 2.2);
      s.lid.rotation.x = -Math.min(1, s.lidOpen * 2) * 1.2;
    }
  },

  cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); },
  say(msg) { UI.toast(msg); },
  nope(msg) { Sound.nope(); UI.toast(msg); },
};
