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
//     the sink: wash up, or scrub the evidence off your apron
//   The stove cooks meat by itself: take it off before it burns!
//   The chest freezer in the walk-in holds the meat (see customers.js)
//
//     the sink ..... (Grab) drop dirty plates in, (hold Use) wash them:
//                    clean plates go back on the plate stack
//     the till ..... (Grab) print a bill to take to a table
//   Customers and tables: see customers.js
//
// Veg is ready to plate once chopped; meat once cooked (not burnt).

const INGREDIENTS = {
  tomato: { name: "Tomato", choppable: true },
  lettuce: { name: "Lettuce", choppable: true },
  onion: { name: "Onion", choppable: true },
  potato: { name: "Potato", choppable: true },
  meat: { name: "Meat", cookable: true },   // ...locally sourced
};
const CHOP_TIME = 1.4;   // seconds of chopping
const WASH_TIME = 1.1;   // seconds to wash one plate
const PLATES_MAX = 8;    // how many fit on the plate stack
const COOK_TIME = 6;     // seconds on the stove until meat is done
const BURN_TIME = 9;     // ...and then this long until it's burnt
const CLEAN_TIME = 1.6;  // seconds to scrub your apron clean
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
      if (st.type === "meatstore") { st.count = 0; st.refresh(); }
    }
    this.ctarget = null;
    this.chopping = null;
    this.chopSoundT = 0;
    const at = (x, z) => World.stations.find((s) => s.x === x && s.z === z);
    this.place(this.makePlate(), at(0, -6));
    this.place(this.makeIngredient("tomato"), at(7, -9));   // (clear of the chopper's OUT counters)
    this.apronClean = 0;
    for (const b of Object.values(this.bars || {})) b.visible = false;
  },

  // ---------- items ----------
  makeIngredient(type) {
    const it = { kind: "ingredient", type, chopped: false, progress: 0, cook: 0, burn: 0, cooked: false, burnt: false, mesh: new THREE.Group() };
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
    if (it.kind === "ingredient" && it.type === "meat") {
      m.add(Models.meat(it.burnt ? "burnt" : it.cooked ? "cooked" : "raw"));
    } else if (it.kind === "ingredient") {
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
    if (it.type === "meat") return it.burnt ? "burnt meat" : it.cooked ? "cooked meat" : "raw meat";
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
    if (ing.type === "meat") {
      if (ing.burnt) return "It's burnt to a crisp!";
      if (!ing.cooked) return "Cook it first! (on the stove)";
    } else if (!ing.chopped) return "Chop it first!";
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
    if (st && Staff.canChain(st)) return { grab: "Chain here", use: null };
    if (this.ctarget) return Customers.describe(this.ctarget, p);
    if (st && Staff.needsEncouraging(st)) use = "Encourage";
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
          if (use) break;   // (encouraging the washer-upper comes first)
          if (!held && p.bloody) use = "Clean apron";
          else if (!held && st.dirty) use = "Wash";
          break;
        case "meatstore":
          if (!held && st.count) grab = "Take meat";
          else if (held && held.kind === "ingredient" && held.type === "meat" && !held.cooked) grab = "Put back";
          break;
        default:
          if (!held && it) grab = "Pick up";
          else if (held && !it) grab = "Put down";
          else if (held && it) {
            if (held.kind === "plate" && !this.canPlate(held, it)) grab = "Plate it";
            else if (it.kind === "plate" && !this.canPlate(it, held)) grab = "Plate it";
          }
          if (st.type === "pass" && grab === "Put down") grab = held.kind === "plate" && held.contents.length ? "Put on pass" : null;
          if (st.type === "stove" && grab === "Put down" && held.type === "meat" && !held.cooked) grab = "Cook it";
          if (st.type === "sink" && grab === "Put down") grab = null;
      }
      if (st.chopSurface && !held && it && it.kind === "ingredient" && !it.chopped && !use) use = "Chop";
      if (st.worker && !held && !it && !grab && !Customers.leading) grab = "Unchain";
    }
    return { grab, use };
  },

  // ---------- Grab ----------
  grab(p) {
    const st0 = this.target;
    // leading a "tour guest" (or dragging an escapee) to a chain? Shackle them
    if (st0 && Staff.canChain(st0)) { Staff.chain(Customers.leading, st0); return; }
    if (Customers.dragging) { this.nope("Your hands are full... of " + Customers.leading.members[0].name); return; }
    if (this.ctarget) { Customers.interact(this.ctarget, p); return; }
    const st = this.target, held = p.held;
    // empty-handed at a worker's station with nothing to pick up: let them go
    if (st && st.worker && !held && !st.item && !Customers.leading) { Staff.unchain(st, p); return; }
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
    if (st.type === "meatstore") {
      if (!held && st.count > 0) {
        st.count--; st.refresh();
        p.hold(this.makeIngredient("meat"));
        Sound.freezer();
      } else if (held && held.kind === "ingredient" && held.type === "meat" && !held.cooked) {
        this.destroy(p.drop());
        st.count++; st.refresh();
        Sound.putdown();
      } else this.nope(held ? "Hands full!" : "No meat... yet");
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
    this.barsUsed = {};

    // highlight the target
    const st = this.target;
    this.highlight.visible = !!st;
    if (st) {
      this.highlight.position.set(st.x, st.topY - 0.02, st.z);
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 180);
      this.hlTop.material.opacity = 0.18 + pulse * 0.2;
      this.hlEdge.material.opacity = 0.55 + pulse * 0.4;
    }

    let busy = null;   // what you're working at (for the chopping animation)

    // a worker chained here who's flagging? Use gives them some encouragement
    let encouraged = false;
    if (usePressed && st && Staff.needsEncouraging(st)) { Staff.encourage(st, p); encouraged = true; }

    // customers: luring, and... the other thing
    if (this.ctarget) busy = Customers.use(this.ctarget, p, dt, useHeld, usePressed);

    // chopping veg
    if (!encouraged && st && st.chopSurface && !p.held && st.item && st.item.kind === "ingredient" && INGREDIENTS[st.item.type].choppable && !st.item.chopped && useHeld) {
      const it = st.item;
      busy = st;
      this.chopping = { st, it };
      it.progress += dt / CHOP_TIME;
      if (this.tick(dt, 0.2)) {
        Sound.chop();
        Fx.bits(st.x, st.topY + 0.1, st.z, it.type);
        it.mesh.scale.set(1.08, 0.88, 1.08);   // the food squashes a little with each chop
      }
      if (it.progress >= 1) { this.finishChop(st, it); busy = null; }
    } else if (usePressed && !this.ctarget && !encouraged) {
      if (st && st.chopSurface && st.item && st.item.type === "meat") this.say("Meat goes on the stove");
      else if (st && st.chopSurface && p.held && p.held.kind === "ingredient" && !p.held.chopped) this.say("Put it down on the board first");
      else if (st && st.type === "stove") this.say("Put raw meat on the stove and it cooks by itself");
      else if (st && st.type === "sink" && !st.dirty && !p.bloody) this.say("Nothing to wash");
    }

    // at the sink: scrub your apron first, then wash up
    if (!encouraged && !Staff.needsEncouraging(st) && st && st.type === "sink" && !p.held && useHeld && (p.bloody || st.dirty > 0)) {
      busy = st;
      if (this.tick(dt, 0.35)) { Sound.wash(); Fx.bubbles(st.x, st.topY + 0.1, st.z); }
      if (p.bloody) {
        this.apronClean += dt / CLEAN_TIME;
        this.showBar("apron", st.x, st.topY + 0.75, st.z, this.apronClean, 0x8fd3ff);
        if (this.apronClean >= 1) {
          this.apronClean = 0;
          p.setBloody(false);
          Sound.chopped();
          Fx.sparkle(p.pos.x, 1.0, p.pos.z);
          this.say("Squeaky clean. Nothing to see here!");
          Tutorial.done("apron");
        }
      } else {
        st.wash += dt / WASH_TIME;
        if (st.wash >= 1) this.washOne(st);
      }
    }
    p.chopping = busy;

    // your chained staff get on with things
    Staff.work(dt);

    // stoves cook meat by themselves, then burn it
    for (const s of World.stations) {
      if (s.type !== "stove") continue;
      const it = s.item;
      if (!it || it.type !== "meat" || it.burnt) { if (s.glow) s.glow.visible = !!it; continue; }
      s.glow.visible = true;
      s.glow.material.emissiveIntensity = 0.7 + Math.sin(performance.now() / 90) * 0.3;
      const helper = Staff.cookHelping(s);   // a chained grill cook: quicker, and nothing burns
      if (!it.cooked) {
        it.cook += (dt / COOK_TIME) * (helper ? 1.3 : 1);
        this.showBar(s, s.x, s.topY + 0.75, s.z, it.cook, 0xf2a03c);
        if (Math.random() < dt * 6) Fx.sizzle(s.x, s.topY + 0.15, s.z);
        if (Math.random() < dt * 3) Sound.sizzle();
        if (it.cook >= 1) {
          it.cooked = true;
          this.refresh(it);
          Sound.chopped();
          Fx.sparkle(s.x, s.topY + 0.3, s.z);
          Tutorial.done("cook");
        }
      } else if (helper) {
        if (Math.random() < dt * 2) Fx.sizzle(s.x, s.topY + 0.15, s.z);
      } else {
        it.burn += dt / BURN_TIME;
        if (it.burn > 0.5) {
          // a flashing warning bar as it starts to catch
          this.showBar(s, s.x, s.topY + 0.75, s.z, it.burn, Math.floor(performance.now() / 200) % 2 ? 0xe0372e : 0xf2c14e);
          if (this.tick(dt, 0.5, s)) Sound.warn();
        }
        if (Math.random() < dt * 4 * it.burn) Fx.smoke(s.x, s.topY + 0.2, s.z, it.burn > 0.7);
        if (it.burn >= 1) {
          it.burnt = true;
          this.refresh(it);
          Sound.nope();
          this.say("Burnt! Bin it and start again");
        }
      }
    }

    // springy squash back for every item
    for (const it of this.items) {
      const sc = it.mesh.scale;
      if (sc.x !== 1 && it.mesh.parent === this.scene && !it.onTable) {
        sc.x += (1 - sc.x) * Math.min(1, dt * 12);
        sc.z = sc.x;
        sc.y += (1 - sc.y) * Math.min(1, dt * 12);
      }
    }

    // progress bars: veg being chopped, plates being washed
    const chop = this.chopping && this.chopping.st.item === this.chopping.it && this.chopping.it.progress > 0 && !this.chopping.it.chopped;
    if (chop) { const c = this.chopping.st; this.showBar("chop", c.x, c.topY + 0.75, c.z, this.chopping.it.progress, 0x7ad36b); }
    const sink = World.stations.find((x) => x.type === "sink" && x.wash > 0);
    if (sink && !p.bloody) this.showBar("wash", sink.x, sink.topY + 0.75, sink.z, sink.wash, 0x8fd3ff);
    for (const [k, b] of Object.entries(this.bars)) if (!this.barsUsed[k]) b.visible = false;

    // knives disappear from boards while they're in your hand
    for (const s of World.stations) if (s.knife) s.knife.visible = p.chopping !== s;
    // bin lids flap shut
    for (const s of World.stations) if (s.lid) {
      s.lidOpen = Math.max(0, s.lidOpen - dt * 2.2);
      s.lid.rotation.x = -Math.min(1, s.lidOpen * 2) * 1.2;
    }
  },

  // A chopping board's veg is done (by you or your staff)
  finishChop(st, it) {
    it.chopped = true;
    it.progress = 0;
    this.refresh(it);
    Sound.chopped();
    Fx.sparkle(st.x, st.topY + 0.3, st.z);
    Tutorial.done("chop");
  },

  // One plate washed (by you or your staff): back on the stack
  washOne(st) {
    st.wash = 0;
    st.dirty--;
    st.refresh();
    const rack = World.stations.find((s) => s.type === "plates");
    if (rack.count < PLATES_MAX) { rack.count++; rack.refresh(); }
    Sound.chopped();
    Fx.sparkle(st.x, st.topY + 0.3, st.z);
    Tutorial.done("wash");
    if (!st.dirty) this.say("Clean plates are back on the stack");
  },

  // true every `every` seconds while something keeps happening
  tick(dt, every, key) {
    const k = key || this;
    k._tickT = (k._tickT || 0) - dt;
    if (k._tickT <= 0) { k._tickT = every; return true; }
    return false;
  },

  // A little progress bar floating over something (one per key, reused)
  bars: {},
  showBar(key, x, y, z, frac, color) {
    const k = typeof key === "string" ? key : "st" + key.x + "," + key.z;
    let b = this.bars[k];
    if (!b) {
      b = new THREE.Group();
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.16), new THREE.MeshBasicMaterial({ color: 0x2f3b52, depthTest: false, transparent: true }));
      const fillGeo = new THREE.PlaneGeometry(0.72, 0.09);
      fillGeo.translate(0.36, 0, 0);
      const fill = new THREE.Mesh(fillGeo, new THREE.MeshBasicMaterial({ color: 0x7ad36b, depthTest: false, transparent: true }));
      fill.position.set(-0.36, 0, 0.001);
      bg.renderOrder = 10; fill.renderOrder = 11;
      b.add(bg, fill);
      b.fill = fill;
      this.scene.add(b);
      this.bars[k] = b;
    }
    b.visible = true;
    b.position.set(x, y, z);
    b.quaternion.copy(this.camera.quaternion);
    b.fill.scale.x = Math.max(0.01, Math.min(1, frac));
    b.fill.material.color.setHex(color);
    this.barsUsed[k] = true;
  },

  cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); },
  say(msg) { UI.toast(msg); },
  nope(msg) { Sound.nope(); UI.toast(msg); },
};
