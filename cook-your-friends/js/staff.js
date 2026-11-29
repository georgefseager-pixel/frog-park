// ============================================================
// staff.js — "staff": customers chained up to do the chores
// ============================================================
// Three stations along the kitchen's back wall have a chain bolted to the
// cupboard below them: the sink, a chopping board and the stoves. Bring a
// 🍖 "tour guest" (or an escapee you're dragging) to one and Grab
// ("Chain here"): they're shackled at the ankle and get to work. Each is a
// little production line, with IN / OUT labels on the counters:
//
//   Sink 🧽 ... washes the dirty plates you drop in; clean ones go back on
//               the plate stack
//   Board 🔪 .. takes raw veg you leave on the counter to their left (IN),
//               chops it, and puts it on the board to their right (OUT)
//   Grill 🍳 .. takes raw meat you leave on the counter to their left (IN),
//               puts it on a free stove (they mind both), takes it off the
//               moment it's cooked and puts it on the counter to their
//               right (OUT). If OUT is full they keep it off the heat, so
//               nothing burns while they're on the job.
//
// Their motivation (the ring round their bubble) runs down as they work.
// At zero they slump on the floor 😩 and stop. Face their station and press
// Use ("Encourage") to get them going again. Leave them slumped too long
// and they start shouting for help 😭, which leaks suspicion.
//
// Grab their station with empty hands ("Unchain") to take them off the
// chain: they come along like someone you're dragging (to the freezer,
// say, or another chain).

const STAFF_SPEED = 0.6;       // they work at 60% of your speed
const SHOUT_AFTER = 6;         // seconds slumped before they start yelling
const ENCOURAGE_LINES = ["Chop chop!", "No breaks!", "Back to work!", "Smile! You're part of the family now!", "Less moping, more mopping!", "Who said you could sit down?"];
const TASKS = {
  sink: { icon: "🧽", name: "washing up" },
  chop: { icon: "🔪", name: "chopping" },
  stove: { icon: "🍳", name: "grill" },
};
const MOVE_TIME = 0.4;    // how long it takes them to move something (and between moves)

const Staff = {
  // The stations with chains (set up by World.buildKitchen)
  posts() { return World.stations.filter((s) => s.chainSpot); },

  reset() {
    for (const st of this.posts()) {
      st.worker = null;
      st.chainCoil.visible = true;
      for (const l of st.chainSpot.labels) l.visible = false;
    }
    this.moves = [];
  },

  // Things being passed from one counter to another, flying in a little arc
  moves: [],

  // A worker moves an item from one station to another
  move(w, from, to) {
    const it = Kitchen.take(from);
    const start = it.mesh.position.clone();
    Kitchen.place(it, to);
    const end = it.mesh.position.clone();
    this.moves.push({ it, start, end, t: 0 });
    // they turn and reach towards where it's going
    w.reachT = MOVE_TIME;
    w.reachX = to.x;
    w.moveCool = MOVE_TIME + 0.25;
    Sound.pickup();
  },

  updateMoves(dt) {
    for (let i = this.moves.length - 1; i >= 0; i--) {
      const m = this.moves[i];
      // (snatched mid-air by Rosie? fine, it's hers now)
      if (m.it.mesh.parent !== Kitchen.scene) { this.moves.splice(i, 1); continue; }
      m.t = Math.min(1, m.t + dt / MOVE_TIME);
      m.it.mesh.position.lerpVectors(m.start, m.end, m.t);
      m.it.mesh.position.y += Math.sin(m.t * Math.PI) * 0.35;
      if (m.t >= 1) { m.it.mesh.position.copy(m.end); this.moves.splice(i, 1); Sound.putdown(); }
    }
  },

  workerAt(st) { return st && st.worker && st.worker.state === "chained" ? st.worker : null; },
  workingAt(st) { const w = this.workerAt(st); return w && w.motivation > 0 ? w : null; },

  // Is a (motivated) grill cook minding this stove?
  cookHelping(stove) {
    for (const post of this.posts()) {
      if (post.chainSpot.stoves.includes(stove)) return this.workingAt(post);
    }
    return null;
  },
  needsEncouraging(st) { const w = this.workerAt(st); return !!(w && w.motivation < 0.35); },

  // leading a tour guest (or dragging someone) to a free chain?
  canChain(st) {
    const L = Customers.leading;
    return !!(st.chainSpot && !st.worker && L && L.lured && L.size === 1 && (L.state === "luring" || L.state === "dragged"));
  },

  chain(party, st) {
    const c = party.members[0];
    Customers.leading = null;
    c.path = [{ x: st.chainSpot.x, z: st.chainSpot.z }];
    c.pose = "stand";
    Customers.setState(party, "chained");
    party.station = st;
    party.motivation = 1;
    party.drain = this.newDrain();
    party.slumped = 0;
    party.shouting = false;
    party.wounded = false;
    st.worker = party;
    st.chainCoil.visible = false;
    party.moveCool = 0;
    for (const l of st.chainSpot.labels) l.visible = true;
    // the chain itself, from the bolt on the cupboard to their ankle
    party.chainMesh = this.makeChain(st);
    Customers.scene.add(party.chainMesh);
    // a shackle round one ankle (and a knife, for the chopper)
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 4, 8), Models.mat(0x5d6b73, { shininess: 50, specular: 0x777777 }));
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.27;
    c.parts.legL.add(cuff);
    party.cuff = cuff;
    if (st.chainSpot.task === "chop") {
      party.tool = Models.knife();
      party.tool.position.set(0, -0.29, 0.02);
      party.tool.rotation.set(-Math.PI / 2 + 0.3, 0, 0);
      c.parts.armR.add(party.tool);
    }
    Sound.chain();
    UI.toast(c.name + " is on " + TASKS[st.chainSpot.task].name + " duty now. Welcome to the team!");
    Tutorial.done("chain");
  },

  unchain(st, p) {
    const party = st.worker;
    const c = party.members[0];
    st.worker = null;
    st.chainCoil.visible = true;
    for (const l of st.chainSpot.labels) l.visible = false;
    this.removeChain(party);
    party.station = null;
    Customers.drag(party, p);
    Sound.chain();
    UI.toast("Unchained " + c.name + ". Where to now?");
  },

  removeChain(party) {
    if (party.chainMesh) { Customers.scene.remove(party.chainMesh); party.chainMesh = null; }
    if (party.cuff) { party.cuff.parent && party.cuff.parent.remove(party.cuff); party.cuff = null; }
    if (party.tool) { party.tool.parent && party.tool.parent.remove(party.tool); party.tool = null; }
  },

  newDrain() { return 1 / (18 + Math.random() * 22); },   // 18-40 s of work per wind-up

  // a line of little links from the bolt to where they stand
  makeChain(st) {
    const g = new THREE.Group();
    const a = new THREE.Vector3(st.x + 0.25, 0.14, st.z + 0.5);
    const b = new THREE.Vector3(st.chainSpot.x - 0.1, 0.05, st.chainSpot.z);
    const n = 9, geo = new THREE.TorusGeometry(0.035, 0.011, 4, 6), mat = Models.mat(0x6c7880, { shininess: 50, specular: 0x777777 });
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const link = new THREE.Mesh(geo, mat);
      link.position.lerpVectors(a, b, t);
      link.position.y -= Math.sin(t * Math.PI) * 0.06;   // a little sag
      link.rotation.set(i % 2 ? Math.PI / 2 : 0, Math.atan2(b.x - a.x, b.z - a.z), 0);
      link.castShadow = true;
      g.add(link);
    }
    return g;
  },

  encourage(st, p) {
    const w = this.workerAt(st);
    const c = w.members[0];
    const wasSlumped = w.motivation <= 0;
    w.motivation = 1;
    w.drain = this.newDrain();
    w.slumped = 0;
    w.shouting = false;
    w.dirtyUI = true;
    c.flinch = 1;
    p.encourageT = 0.5;
    Sound.encourage();
    UI.toast(ENCOURAGE_LINES[Math.floor(Math.random() * ENCOURAGE_LINES.length)] + (wasSlumped ? "" : " (" + c.name + " perks up)"));
    Tutorial.done("encourage");
  },

  // Every frame: each worker gets on with their job (or doesn't)
  work(dt) {
    this.updateMoves(dt);
    for (const st of this.posts()) {
      const w = this.workerAt(st);
      if (!w) continue;
      const c = w.members[0];
      const spot = st.chainSpot, task = spot.task;
      const arrived = !c.path.length;
      const able = arrived && w.motivation > 0;
      w.moveCool = Math.max(0, (w.moveCool || 0) - dt);
      if (w.reachT > 0) w.reachT -= dt;
      const free = (stn) => stn && !stn.item;
      const rawVeg = (it) => it && it.kind === "ingredient" && INGREDIENTS[it.type].choppable && !it.chopped;
      const rawMeat = (it) => it && it.kind === "ingredient" && it.type === "meat" && !it.cooked && !it.burnt;

      // ---- what's there to do? (and do the next bit of it) ----
      let job = false;
      if (task === "sink") {
        job = st.dirty > 0;
        if (able && job) {
          st.wash += (dt / WASH_TIME) * STAFF_SPEED;
          if (Kitchen.tick(dt, 0.45, st)) { Sound.wash(); Fx.bubbles(st.x, st.topY + 0.1, st.z); }
          Kitchen.showBar("staffwash", st.x, st.topY + 0.75, st.z, st.wash, 0x8fd3ff);
          if (st.wash >= 1) Kitchen.washOne(st);
        }
      } else if (task === "chop") {
        const board = st, it = board.item;
        const out = spot.outputs.find(free);
        if (rawVeg(it)) {
          job = true;
          if (able) {
            it.progress += (dt / CHOP_TIME) * STAFF_SPEED;
            w.chopping = true;
            if (Kitchen.tick(dt, 0.3, st)) { Sound.chop(); Fx.bits(st.x, st.topY + 0.1, st.z, it.type); it.mesh.scale.set(1.08, 0.88, 1.08); }
            Kitchen.showBar("staffchop", st.x, st.topY + 0.75, st.z, it.progress, 0x7ad36b);
            if (it.progress >= 1) { Kitchen.finishChop(st, it); w.moveCool = 0.35; }
          }
        } else if (it && it.chopped && out) {
          job = true;   // pass the chopped veg along
          if (able && !w.moveCool) this.move(w, board, out);
        } else if (!it && spot.input && rawVeg(spot.input.item)) {
          job = true;   // fetch the next one from IN
          if (able && !w.moveCool) this.move(w, spot.input, board);
        }
        if (!rawVeg(board.item)) w.chopping = false;
      } else if (task === "stove") {
        const out = spot.outputs.find(free);
        const done = spot.stoves.find((s) => s.item && s.item.type === "meat" && s.item.cooked && !s.item.burnt);
        const emptyStove = spot.stoves.find(free);
        if (done && out) {
          job = true;   // cooked: straight off the heat and onto OUT
          if (able && !w.moveCool) this.move(w, done, out);
        } else if (spot.input && rawMeat(spot.input.item) && emptyStove) {
          job = true;   // fresh meat from IN onto a free stove
          if (able && !w.moveCool) this.move(w, spot.input, emptyStove);
        } else if (spot.stoves.some((s) => s.item && s.item.type === "meat" && !s.item.burnt)) {
          job = true;   // keeping an eye on what's cooking (and holding it off the heat if OUT's full)
        }
      }
      w.busy = arrived && job && w.motivation > 0;

      // ---- motivation wears off: quickly while working, slowly while waiting about ----
      if (w.motivation > 0) {
        w.motivation = Math.max(0, w.motivation - dt * (w.busy ? w.drain : w.drain * 0.3));
        if (w.motivation <= 0) {
          Sound.sigh();
          w.dirtyUI = true;
          w.chopping = false;
          UI.toast(c.name + " has stopped working. Go and encourage them!");
        }
      } else {
        w.slumped += dt;
        if (w.slumped > SHOUT_AFTER && !w.shouting) {
          w.shouting = true;
          w.dirtyUI = true;
          UI.toast(c.name + " is shouting for help! Shut them up!");
        }
        if (w.shouting && Kitchen.tick(dt, 1.6, w)) Sound.help();
      }
    }
  },

  // Poses for chained workers (called after the usual animation)
  pose(c, party, dt) {
    const P = c.parts, t = c.t;
    const st = party.station;
    if (!st || c.path.length) return;
    // face the counter while working; slumped, they turn their back on it
    c.facing = Player.turnTowards(c.facing, party.motivation <= 0 ? 0.4 : Math.PI, dt * 8);
    c.mesh.rotation.y = c.facing;
    const set = (part, x, z) => { part.rotation.x += (x - part.rotation.x) * Math.min(1, dt * 14); if (z !== undefined) part.rotation.z = z; };
    if (party.motivation <= 0) {
      // slumped on the floor, head in hands; rocking and yelling if it's been a while
      c.mesh.position.y = -0.2;
      P.legL.rotation.x = P.legR.rotation.x = -1.45;
      P.body.rotation.x = 0.25;
      set(P.armL, -1.9, -0.3); set(P.armR, -1.9, 0.3);
      P.head.rotation.x = party.shouting ? -0.35 : 0.45;
      P.body.rotation.z = party.shouting ? Math.sin(t * 10) * 0.08 : 0;
      return;
    }
    c.mesh.position.y = 0;
    P.legL.rotation.x = 0; P.legR.rotation.x = 0;
    P.body.rotation.x = 0.08;
    P.body.rotation.z = 0;
    const task = st.chainSpot.task;
    if (c.flinch > 0) { c.flinch -= dt * 3; P.body.position.y = 0.3 + Math.abs(Math.sin(t * 30)) * 0.05; }
    if (!party.busy) {
      // waiting for something to do: shifting from foot to foot
      set(P.armL, -0.2, -0.15); set(P.armR, -0.2, 0.15);
      P.body.rotation.z = Math.sin(t * 2) * 0.05;
      P.head.rotation.x = 0;
      P.head.rotation.z = Math.sin(t * 1.3) * 0.15;
      return;
    }
    P.head.rotation.x = 0.35;
    if (party.reachT > 0) {
      // reaching over to move something along the line
      const side = Math.sign(party.reachX - c.pos.x) || 1;
      c.mesh.rotation.y = c.facing - side * 0.5;
      set(P.armL, -1.4, 0.2); set(P.armR, -1.4, -0.2);
      return;
    }
    if (task === "sink") {
      set(P.armL, -1.15 + Math.sin(t * 16) * 0.25, 0.25); set(P.armR, -1.15 - Math.sin(t * 16) * 0.25, -0.25);
      P.body.rotation.z = Math.sin(t * 8) * 0.04;
    } else if (task === "chop" && party.chopping) {
      set(P.armL, -0.9, 0.2);
      P.armR.rotation.x = -1.5 + Math.max(0, Math.sin(t * 22)) * 0.9;
    } else if (task === "chop") {
      set(P.armL, -0.5, 0.1); set(P.armR, -0.7, -0.1);
    } else {
      set(P.armL, -0.7, 0.1);
      P.armR.rotation.x = -1.2 + Math.sin(t * 6) * 0.35;   // poking at the pan
    }
  },

  bubble(party) {
    const task = party.station ? TASKS[party.station.chainSpot.task] : { icon: "⛓️" };
    if (party.motivation <= 0) return party.shouting ? '<span class="big wave">😭</span><span class="small">HELP!!</span>' : '<span class="big">😩</span>';
    return '<span class="big">' + task.icon + "</span>";
  },
};
