// ============================================================
// customers.js — your animal neighbours, and the service loop
// ============================================================
// A party (1 or 2 villagers) goes through:
//
//   arriving ─▶ waiting at the door ─(Grab them)─▶ following you
//     ─(Grab a free table)─▶ seating ─▶ reading the menu
//     ─▶ ready to order (hand up) ─(Grab the table)─▶ waiting for food
//     ─(bring each plate)─▶ eating ─▶ finished (dirty plates)
//     ─(Grab the table: collect the plates)─▶ wants the bill
//     ─(bring a bill from the till)─▶ paying ─▶ leaving
//
// Every waiting stage has patience. Run out and they storm off without
// paying (any plates they leave behind still need clearing).
//
// The secret menu: some customers who come in on their own are "lurable"
// (🍖 on their bubble). Greet them as usual, but instead of a table, lead
// them through the café doors: they think it's a "tour of the kitchen".
// (Anyone else stops at the doors: staff only!) Lead them on into the
// walk-in freezer and they're trapped. Hold Use to chop them up like anything else: they fall
// to pieces, and the pieces become meat in the chest freezer. Meat is
// cooked on the stove and goes into the expensive dishes. Anyone who sees
// you leading someone into the back, or sees blood on your apron, gets
// suspicious (see suspicion.js).
//
// Don't stop halfway! Let go of Use mid-chop (or leave someone in the
// freezer too long) and they break free and limp off towards the front
// door, bleeding. Anyone who sees them gets very suspicious very fast, and
// if they make it out of the front door it's all over. Grab them to drag
// them back to the freezer (slowly, with your hands full).

const MENU = [
  { id: "green", name: "Green Salad", ing: ["lettuce"], price: 6 },
  { id: "tomonion", name: "Tomato & Onion", ing: ["onion", "tomato"], price: 8 },
  { id: "garden", name: "Garden Salad", ing: ["lettuce", "onion", "tomato"], price: 11 },
  // the house specials (made with locally sourced meat)
  { id: "special", name: "Chef's Special", ing: ["meat"], price: 15, meat: true },
  { id: "burger", name: "Mystery Burger", ing: ["lettuce", "meat", "tomato"], price: 20, meat: true },
  { id: "stew", name: "Friendship Stew", ing: ["meat", "onion", "potato"], price: 22, meat: true },
];
const ICONS = { lettuce: "🥬", tomato: "🍅", onion: "🧅", potato: "🥔", meat: "🍖" };
// what people say when they tuck into the special
const MEAT_LINES = [
  "Mmm! Tastes just like {v}!",
  "This reminds me of {v}, somehow...",
  "Where do you get such fresh meat?",
  "So tender! Is it local?",
  "Hey, has anyone seen {v} lately? ...Pass the salt.",
  "My compliments to the chef!",
  "I could eat my neighbours under the table!",
];
// what a 🍖 customer says as you take them into the kitchen
const LURE_LINES = [
  "Ooh, a tour of the kitchen?",
  "Is this where the free dessert is?",
  "Are we going to meet the chef?",
  "I've always wanted to see behind the scenes!",
];
const KITCHEN_Z = -2.6;   // anywhere further back than this is the kitchen

const SPECIES = [
  { animal: "bear", skin: 0xa0714a, muzzle: 0xe8cfa8, inner: 0x7a4f32 },
  { animal: "bear", skin: 0xe6dccb, muzzle: 0xffffff, inner: 0xd9a8a8 },
  { animal: "cat", skin: 0xf0a04b, muzzle: 0xfff1de },
  { animal: "cat", skin: 0x6f6f7a, muzzle: 0xdedde6 },
  { animal: "rabbit", skin: 0xf4efe8, muzzle: 0xffffff, inner: 0xf2b8c6 },
  { animal: "rabbit", skin: 0xc8a27c, muzzle: 0xf3e3cf, inner: 0xf2b8c6 },
  { animal: "frog", skin: 0x7cc46a, cheeks: 0xf08f8f },
  { animal: "dog", skin: 0xe8c896, muzzle: 0xfff4e2, ear: 0x9a6a3a },
  { animal: "pig", skin: 0xf2b8c0, inner: 0xe58f9e },
  { animal: "mouse", skin: 0xb9b4c2, muzzle: 0xeae6ef, inner: 0xf2b8c6, nose: 0xd86a8a },
  { animal: "fox", skin: 0xe2763a, muzzle: 0xffffff },
];
const SHIRTS = [0x6fb3d9, 0xf2c14e, 0x9bc46b, 0xe07a9b, 0xb394d6, 0xf28f6b, 0x5e9e98, 0xfff1de];
const NAMES = ["Pip", "Bramble", "Mabel", "Otto", "Juniper", "Biscuit", "Clover", "Fern", "Waffles", "Hazel",
  "Pickles", "Rosie", "Tofu", "Marigold", "Nutmeg", "Basil", "Poppy", "Dumpling", "Sorrel", "Bean"];

// Patience for each waiting stage, in seconds
const PATIENCE = { waiting: 55, ready: 45, waitingFood: 110, finished: 50, wantsBill: 45, luring: 40, trapped: 35 };
const CHOP_PERSON = 2.6;    // seconds of chopping
const CHOP_LETGO = 0.4;     // stop chopping this long and they break free
const LIMP_SPEED = 0.95;    // how fast a wounded escapee hobbles (m/s)
const FLEE_SPEED = 1.5;     // ...and an unhurt one
const DOOR_OUT_Z = 7.7;     // past here, they're out of the front door
// The first few arrivals are set, so you get to learn the ropes and then
// meet a 🍖 customer early: a normal regular, then a lone lurable one, a
// pair, and another lone lurable one. After that it's random, but never
// more than LURABLE_GAP seconds without a lurable loner turning up.
const EARLY = [{ size: 1, lurable: false }, { size: 1, lurable: true }, { size: 2, lurable: false }, { size: 1, lurable: true }];
const LURABLE_GAP = 60;
const MEAT_PER_PERSON = 3;
const COLUMNS = [-7.6, -3.6, 0, 3.6, 7.6];        // clear walkways down the dining room
const QUEUE = [{ x: 0, z: 6.1 }, { x: 0, z: 8.7 }, { x: -1.9, z: 9.0 }, { x: 1.9, z: 9.0 }];
const STREET_Z = 9.4;

const Customers = {
  parties: [],
  timer: 3,
  money: 0,
  happy: 0,
  walkouts: 0,
  trail: [],
  victims: [],     // names of everyone who's... in stock
  gibs: [],        // bits flying about the freezer
  arrivals: 0,
  sinceLurable: 0,   // seconds since the last lurable customer arrived
  meatOrders: 0,

  init(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.bubbleLayer = document.getElementById("bubbles");
    this.ticketsEl = document.getElementById("tickets");
    this.moneyEl = document.getElementById("money");

    // a soft ring on the floor round whatever customer / table you're facing
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 32),
      new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: 0.6, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    ring.visible = false;
    scene.add(ring);
    this.ring = ring;
    this.reset();
  },

  reset() {
    for (const p of this.parties) this.removeParty(p);
    this.parties = [];
    for (const t of World.tables) {
      t.party = null;
      for (const pl of t.dirty) if (pl.mesh.parent) pl.mesh.parent.remove(pl.mesh);
      t.dirty = [];
      for (const s of t.seats) s.customer = null;
    }
    Staff.reset();
    for (const g of this.gibs) this.scene.remove(g.mesh);
    this.gibs = [];
    this.victims = [];
    this.arrivals = 0;
    this.escapedName = null;
    this.sinceLurable = 0;
    this.meatOrders = 0;
    this.timer = 3;
    this.money = 0;
    this.happy = 0;
    this.walkouts = 0;
    this.leading = null;
    this.updateMoney();
  },

  // ---------- arrivals ----------
  queued() { return this.parties.filter((p) => p.state === "arriving" || p.state === "waiting"); },

  spawn() {
    const early = EARLY[this.arrivals];
    const overdue = this.sinceLurable > LURABLE_GAP;
    const size = early ? early.size : overdue || Math.random() < 0.65 ? 1 : 2;
    const lurable = early ? early.lurable : size === 1 && (overdue || Math.random() < 0.75);
    if (lurable) this.sinceLurable = 0;
    const side = Math.random() < 0.5 ? -1 : 1;
    const party = { size, members: [], state: "arriving", patience: 1, patienceMax: 1, timer: 0, table: null, mood: [], slot: -1,
      // people on their own are sometimes... available
      lurable, chop: 0, alarm: 0 };
    this.arrivals++;
    const usedNames = new Set(this.parties.flatMap((p) => p.members.map((m) => m.name)));
    for (let i = 0; i < size; i++) {
      const sp = SPECIES[Math.floor(Math.random() * SPECIES.length)];
      const look = Object.assign({}, sp, {
        chefHat: false, apron: null, cheeks: sp.cheeks || 0xf08f8f,
        shirt: SHIRTS[Math.floor(Math.random() * SHIRTS.length)],
        trousers: [0x2f3b52, 0x6e4a2f, 0x4a5a3a, 0x7a6a8a][Math.floor(Math.random() * 4)],
        collar: Math.random() < 0.5 ? SHIRTS[Math.floor(Math.random() * SHIRTS.length)] : null,
      });
      const mesh = Models.character(look);
      mesh.scale.setScalar(0.92 + Math.random() * 0.12);
      this.scene.add(mesh);
      let name;
      do name = NAMES[Math.floor(Math.random() * NAMES.length)]; while (usedNames.has(name) && usedNames.size < NAMES.length);
      usedNames.add(name);
      const c = {
        name, mesh, parts: mesh.userData, party,
        pos: new THREE.Vector3(side * (13.5 + i * 0.8), 0, STREET_Z + i * 0.3),
        facing: -side * Math.PI / 2, path: [], speed: 2.3,
        pose: "stand", walkPhase: Math.random() * 6, walkAmt: 0, t: Math.random() * 10,
        seat: null, dish: null, plate: null, served: false,
      };
      party.members.push(c);
    }
    // the bubble over their heads
    const el = document.createElement("div");
    el.className = "bubble";
    el.innerHTML = '<div class="bubble-ring"></div><div class="bubble-body"></div>';
    this.bubbleLayer.appendChild(el);
    party.el = el;
    party.ringEl = el.firstChild;
    party.bodyEl = el.lastChild;
    this.parties.push(party);
    Sound.chime();
    if (!Tutorial.doneSet.has("seat") && this.parties.length === 1) UI.toast("A customer! Greet them at the door");
  },

  removeParty(p) {
    Staff.removeChain(p);
    for (const c of p.members) {
      this.scene.remove(c.mesh);
      if (c.seat) c.seat.customer = null;
    }
    if (p.el) p.el.remove();
    if (p.ticketEl) p.ticketEl.remove();
    if (p.table && p.table.party === p) p.table.party = null;
    if (this.leading === p) this.leading = null;
  },

  setState(p, state) {
    p.state = state;
    if (PATIENCE[state]) { p.patienceMax = PATIENCE[state]; p.patience = PATIENCE[state]; }
    p.dirtyUI = true;
  },

  // ---------- routes ----------
  // Walk round a table's ring of corners to a seat, so nobody walks through it
  routeToSeat(from, table, seat) {
    const ring = table.ring;
    const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    if (d(from, seat.exit) < 1.0) return [seat.exit, seat];
    let i0 = 0;
    ring.forEach((c, i) => { if (d(from, c) < d(from, ring[i0])) i0 = i; });
    // the corners on either side of this seat's exit
    const near = ring.map((c, i) => i).sort((a, b) => d(ring[a], seat.exit) - d(ring[b], seat.exit)).slice(0, 2);
    let best = null;
    for (const goal of near) for (const dir of [1, -1]) {
      const path = [];
      let i = i0, len = d(from, ring[i0]);
      path.push(ring[i]);
      while (i !== goal) { const j = (i + dir + 4) % 4; len += d(ring[i], ring[j]); i = j; path.push(ring[i]); }
      len += d(ring[goal], seat.exit);
      if (!best || len < best.len) best = { path, len };
    }
    return best.path.concat([seat.exit, seat]);
  },

  // From a seat back out of the front door and off down the street
  routeOut(c) {
    const path = [];
    const side = c.pos.x < 0 ? -1 : 1;
    if (c.seat) {
      const t = c.party.table, ex = c.seat.exit;
      path.push(ex);
      // the corner beside the exit that's nearest the front
      const corners = t.ring.slice().sort((a, b) => Math.hypot(a.x - ex.x, a.z - ex.z) - Math.hypot(b.x - ex.x, b.z - ex.z)).slice(0, 2);
      corners.sort((a, b) => b.z - a.z);
      const k = corners[0];
      path.push(k);
      const col = COLUMNS.reduce((a, b) => (Math.abs(b - k.x) < Math.abs(a - k.x) ? b : a));
      path.push({ x: col, z: k.z }, { x: col, z: 6.0 });
    }
    if (c.pos.z < -2.5) {
      // out of the freezer / kitchen, through the café doors
      if (c.pos.x < -4.5 && c.pos.z < -5.5) path.push({ x: -3.9, z: -7 });
      path.push({ x: -5.5, z: -4.2 }, { x: -5.5, z: -1.8 }, { x: -3.6, z: -1.8 }, { x: -3.6, z: 6.0 });
    }
    if (c.pos.z < 7.4 || c.seat) path.push({ x: 0, z: 6.0 }, { x: 0, z: 7.6 });
    path.push({ x: 0, z: STREET_Z }, { x: side * 14, z: STREET_Z });
    return path;
  },

  // ---------- the player's targets ----------
  // Returns { kind: "party"|"table", ref, score } for what you're facing, or null
  findTarget(p) {
    const fx = Math.sin(p.facing), fz = Math.cos(p.facing);
    let best = null;
    const consider = (kind, ref, x, z, reach) => {
      const dx = x - p.pos.x, dz = z - p.pos.z, dist = Math.hypot(dx, dz);
      const edge = dist - reach;
      if (edge > 0.95) return;
      const dot = (dx * fx + dz * fz) / (dist || 1);
      if (dot < 0.15) return;
      const score = edge - dot * 0.9;
      if (!best || score < best.score) best = { kind, ref, score };
    };
    for (const party of this.parties) {
      if (party.state !== "waiting" && party.state !== "arriving" && party.state !== "trapped" && party.state !== "escaping") continue;
      for (const c of party.members) consider("party", party, c.pos.x, c.pos.z, 0.3);
    }
    for (const t of World.tables) consider("table", t, t.x, t.z, t.reach);
    return best;
  },

  // What Grab and Use would do (for the button labels)
  describe(target, p) {
    const party = target.kind === "party" ? target.ref : target.ref.party;
    if (party && party.state === "trapped") return { grab: null, use: p.held ? null : "Chop" };
    return { grab: this.describeGrab(target, p), use: null };
  },

  describeGrab(target, p) {
    if (target.kind === "party" && target.ref.state === "escaping") return p.held || this.leading ? null : "Grab them!";
    if (target.kind === "party") return this.leading ? null : "Follow me";
    const t = target.ref, party = t.party, held = p.held;
    if (!party) {
      if (this.leading && !t.dirty.length && t.seats.length >= this.leading.size) return "Sit here";
      if (t.dirty.length && (!held || held.kind === "dirty")) return "Clear plates";
      return null;
    }
    if (party.state === "ready") return "Take order";
    if (party.state === "waitingFood" && held && held.kind === "plate" && this.matchDish(party, held)) return "Serve";
    if ((party.state === "finished" || t.dirty.length) && (!held || held.kind === "dirty")) return "Clear plates";
    if (party.state === "wantsBill" && held && held.kind === "bill") return "Give bill";
    return null;
  },

  // Grab on a party / table
  interact(target, p) {
    if (target.kind === "party") {
      const party = target.ref;
      if (party.state === "escaping") {
        if (p.held) { Kitchen.nope("Drop what you're carrying first!"); return; }
        if (this.leading) { Kitchen.nope("Your hands are full!"); return; }
        this.drag(party, p);
        return;
      }
      if (this.leading) { Kitchen.nope("You're already showing someone to a table"); return; }
      if (party.state === "trapped") { Kitchen.say("Brrr..."); return; }
      if (party.state !== "waiting") { Kitchen.nope("Let them get through the door first"); return; }
      this.leading = party;
      this.setState(party, "following");
      // start a breadcrumb trail from them to you
      this.trail = [...party.members.map((c) => ({ x: c.pos.x, z: c.pos.z })).reverse(), { x: p.pos.x, z: p.pos.z }];
      Sound.call();
      UI.toast(party.lurable ? "Table for one? Follow me... 🍖" : party.size > 1 ? "Table for two! Follow me..." : "Table for one! Follow me...");
      return;
    }
    const t = target.ref, party = t.party, held = p.held;
    if (!party) {
      if (this.leading) {
        if (t.dirty.length) { Kitchen.nope("Clear that table first"); return; }
        if (t.seats.length < this.leading.size) { Kitchen.nope("Not enough seats there"); return; }
        this.seat(this.leading, t);
        return;
      }
      if (t.dirty.length) { this.clearPlates(t, p); return; }
      Kitchen.say("Table " + t.n + " is free");
      return;
    }
    switch (party.state) {
      case "following": case "seating": case "luring": case "trapped": return;
      case "browsing": Kitchen.say("They're still reading the menu"); return;
      case "ready": this.takeOrder(party); return;
      case "waitingFood":
        if (held && held.kind === "plate") { this.serve(party, p); return; }
        if (t.dirty.length) { this.clearPlates(t, p); return; }
        Kitchen.say(this.orderText(party));
        return;
      case "eating": Kitchen.say("Let them eat!"); return;
      case "finished": this.clearPlates(t, p); return;
      case "wantsBill":
        if (held && held.kind === "bill") { this.pay(party, p); return; }
        Kitchen.say("They'd like the bill (it's at the till)");
        return;
      default:
        if (t.dirty.length) this.clearPlates(t, p);
    }
  },

  seat(party, t) {
    this.leading = null;
    party.lured = false;
    party.table = t;
    t.party = party;
    // pairs sit opposite each other (the first two seats in each table's list)
    party.members.forEach((c, i) => {
      const seat = t.seats[i];
      seat.customer = c;
      c.seat = seat;
      c.path = this.routeToSeat(c.pos, t, seat);
    });
    this.setState(party, "seating");
    Sound.pickup();
    Tutorial.done("seat");
    this.score(party, 1);
  },

  // Use on a customer / table: lure them, or chop them. Returns what you're
  // busy working at (for the chopping animation), or null.
  use(target, p, dt, held, pressed) {
    const party = target.kind === "party" ? target.ref : target.ref.party;
    if (!party) return null;
    if (party.state === "trapped") {
      if (p.held) { if (pressed) Kitchen.nope("You need both hands for this"); return null; }
      if (!held) return null;
      return this.chopPerson(party, p, dt);
    }
    return null;
  },

  // A 🍖 customer you're leading has followed you into the kitchen
  lure(party) {
    party.lured = true;
    this.setState(party, "luring");
    Sound.call();
    UI.toast(LURE_LINES[Math.floor(Math.random() * LURE_LINES.length)] + (Tutorial.doneSet.has("lure") ? "" : " (Freezer, or a chain?)"));
    Tutorial.done("lure");
  },

  // They got away from the chopping block: off they go for the front door
  escape(party) {
    const c = party.members[0];
    if (this.leading === party) this.leading = null;
    party.wounded = party.chop > 0;
    c.speed = party.wounded ? LIMP_SPEED : FLEE_SPEED;
    c.pose = "stand";
    c.path = this.routeOut(c);
    this.setState(party, "escaping");
    Sound.squeak();
    UI.toast(c.name + (party.wounded ? " is limping away! Grab them!" : " escaped from the freezer! Grab them!"));
  },

  // Grab an escapee and drag them back
  drag(party, p) {
    const c = party.members[0];
    c.path = [];
    this.leading = party;
    this.trail = [{ x: c.pos.x, z: c.pos.z }, { x: p.pos.x, z: p.pos.z }];
    this.setState(party, "dragged");
    Sound.pickup();
    UI.toast("Got you! Back to the freezer...");
  },

  get dragging() { return !!(this.leading && this.leading.state === "dragged"); },

  chopPerson(party, p, dt) {
    const c = party.members[0];
    party.chopIdle = 0;
    party.chop += dt / CHOP_PERSON;
    c.flinch = 1;
    if (Kitchen.tick(dt, 0.22, party)) {
      Sound.chop();
      if (Math.random() < 0.5) Sound.squeak();
      Fx.blood(c.pos.x, 0.8, c.pos.z);
      // a new cut appears
      if ((c.cuts || 0) < 7) this.addCut(c);
    }
    if (party.chop >= 1) {
      this.dismember(party, p);
      return null;
    }
    Kitchen.showBar("person", c.pos.x, 1.7, c.pos.z, party.chop, 0xe0372e);
    return { x: c.pos.x, z: c.pos.z };
  },

  // a red slash somewhere on them
  addCut(c) {
    c.cuts = (c.cuts || 0) + 1;
    const parts = [c.parts.body, c.parts.head, c.parts.armL, c.parts.armR, c.parts.legL, c.parts.legR];
    const part = parts[c.cuts % parts.length];
    const cut = Models.box(0.2, 0.025, 0.02, 0xb3202a, 0, 0, 0);
    cut.castShadow = false;
    const y = part === c.parts.head ? 0.25 : part === c.parts.body ? 0.15 : -0.15;
    cut.position.set((Math.random() - 0.5) * 0.08, y + (Math.random() - 0.5) * 0.1, 0.2);
    if (part !== c.parts.body && part !== c.parts.head) cut.position.z = 0.06;
    cut.rotation.z = (Math.random() - 0.5) * 1.4;
    part.add(cut);
  },

  // They fall to pieces. Literally.
  dismember(party, p) {
    const c = party.members[0];
    const P = c.parts;
    c.mesh.updateMatrixWorld(true);
    const pieces = [P.head, P.armL, P.armR, P.legL, P.legR, P.body];
    for (const piece of pieces) {
      this.scene.attach(piece);   // keeps where it is in the world
      const a = Math.random() * Math.PI * 2;
      this.gibs.push({
        mesh: piece,
        vx: Math.cos(a) * (1 + Math.random() * 1.5), vy: 2.5 + Math.random() * 2, vz: Math.sin(a) * (1 + Math.random() * 1.5),
        spin: new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12),
        life: 1.8 + Math.random() * 0.3,
      });
    }
    this.scene.remove(c.mesh);
    for (let i = 0; i < 4; i++) Fx.blood(c.pos.x, 0.9, c.pos.z);
    Sound.splat();
    this.victims.push(c.name);
    p.setBloody(true);
    UI.toast(c.name + " is now... ingredients");
    Tutorial.done("butcher");
    // they're gone from the restaurant
    if (party.el) party.el.remove();
    this.parties.splice(this.parties.indexOf(party), 1);
  },

  updateGibs(dt) {
    const F = { x0: -8.3, x1: -4.7, z0: -9.3, z1: -5.75 };
    for (let i = this.gibs.length - 1; i >= 0; i--) {
      const g = this.gibs[i], m = g.mesh;
      g.vy -= 14 * dt;
      m.position.x = Math.max(F.x0, Math.min(F.x1, m.position.x + g.vx * dt));
      m.position.z = Math.max(F.z0, Math.min(F.z1, m.position.z + g.vz * dt));
      m.position.y += g.vy * dt;
      if (m.position.y < 0.08) {
        m.position.y = 0.08;
        g.vy = -g.vy * 0.35; g.vx *= 0.6; g.vz *= 0.6; g.spin.multiplyScalar(0.5);
      }
      m.rotation.x += g.spin.x * dt; m.rotation.y += g.spin.y * dt; m.rotation.z += g.spin.z * dt;
      g.life -= dt;
      if (g.life < 0.25) m.scale.setScalar(Math.max(0.01, g.life / 0.25));
      if (g.life <= 0) {
        this.scene.remove(m);
        this.gibs.splice(i, 1);
        Fx.poof(m.position.x, 0.2, m.position.z);
        if (!this.gibs.length) {
          // ...and tidily wrapped and stocked
          const store = World.meatStore;
          store.count = Math.min(9, store.count + MEAT_PER_PERSON);
          store.refresh();
          Sound.pop();
          UI.toast("+" + MEAT_PER_PERSON + " meat in the chest freezer");
        }
      }
    }
  },

  takeOrder(party) {
    // after the first couple of parties, people start asking for the specials
    const veg = MENU.filter((d) => !d.meat), meat = MENU.filter((d) => d.meat);
    for (const c of party.members) {
      // once there's meat to be had, the next order is sure to want some
      const meatAbout = World.meatStore.count > 0 || Kitchen.items.some((it) => it.type === "meat");
      const wantMeat = this.arrivals > 2 && (Math.random() < 0.45 || (meatAbout && this.meatOrders === 0));
      const list = wantMeat ? meat : veg;
      if (wantMeat) this.meatOrders++;
      c.dish = list[Math.floor(Math.random() * list.length)];
    }
    this.score(party);
    this.setState(party, "waitingFood");
    Sound.order();
    UI.toast("Table " + party.table.n + ": " + party.members.map((c) => c.dish.name).join(" + "));
    Tutorial.done("order");
  },

  orderText(party) {
    const left = party.members.filter((c) => !c.served).map((c) => c.dish.name);
    return "Table " + party.table.n + " is waiting for " + left.join(" & ");
  },

  matchDish(party, plate) {
    const have = plate.contents.slice().sort().join(",");
    return party.members.find((c) => !c.served && c.dish.ing.slice().sort().join(",") === have);
  },

  serve(party, p) {
    const plate = p.held;
    if (!plate.contents.length) { Kitchen.nope("That plate's empty!"); return; }
    const c = this.matchDish(party, plate);
    if (!c) { Kitchen.nope("They ordered " + party.members.filter((m) => !m.served).map((m) => m.dish.name).join(" & ")); return; }
    p.drop();
    c.served = true;
    c.plate = plate;
    this.scene.add(plate.mesh);
    plate.mesh.position.set(c.seat.plate.x, party.table.topY, c.seat.plate.z);
    plate.mesh.rotation.set(0, Math.random() * 6, 0);
    plate.mesh.scale.setScalar(0.85);
    Sound.putdown();
    Fx.sparkle(c.seat.plate.x, 1.0, c.seat.plate.z);
    Tutorial.done("serve");
    if (c.dish.meat) {
      const v = this.victims.length ? this.victims[Math.floor(Math.random() * this.victims.length)] : "chicken";
      party.saying = MEAT_LINES[Math.floor(Math.random() * MEAT_LINES.length)].replace("{v}", v);
    }
    if (party.members.every((m) => m.served)) {
      this.score(party);
      this.setState(party, "eating");
      party.timer = 8 + Math.random() * 4;
      UI.toast(party.saying || "Enjoy your meal!");
    }
  },

  // Pick up every plate on a table (adds to a stack you're already carrying)
  clearPlates(t, p) {
    const party = t.party;
    if (party && party.state === "eating") { Kitchen.say("Let them finish!"); return; }
    if (!t.dirty.length) { Kitchen.nope("Nothing to clear"); return; }
    if (p.held && p.held.kind !== "dirty") { Kitchen.nope("Hands full!"); return; }
    let stack = p.held;
    if (!stack) { stack = Kitchen.makeDirty(0); p.hold(stack); }
    for (const pl of t.dirty) Kitchen.destroy(pl);
    stack.count += t.dirty.length;
    Kitchen.refresh(stack);
    t.dirty = [];
    Sound.plate();
    Tutorial.done("clear");
    if (party && party.state === "finished") {
      this.score(party);
      this.setState(party, "wantsBill");
    }
  },

  pay(party, p) {
    const bill = p.drop();
    Kitchen.destroy(bill);
    this.score(party);
    const total = party.members.reduce((s, c) => s + c.dish.price, 0);
    const mood = party.mood.reduce((a, b) => a + b, 0) / Math.max(1, party.mood.length);
    const tip = Math.round(total * 0.4 * mood);
    this.money += total + tip;
    this.happy++;
    this.updateMoney(true);
    Sound.coins();
    const t = party.table;
    Fx.coins(t.x, 1.0, t.z);
    this.float(t.x, 1.6, t.z, "+£" + (total + tip) + (tip ? "  (tip £" + tip + ")" : ""));
    Tutorial.done("bill");
    this.leave(party, false);
  },

  // happiness at each stage = how much patience was left
  score(party, v) {
    party.mood.push(v !== undefined ? v : Math.max(0, party.patience / party.patienceMax));
  },

  leave(party, angry) {
    if (party.table && party.table.party === party) party.table.party = null;
    if (this.leading === party) this.leading = null;
    for (const c of party.members) {
      // any food still on the table is left behind as a dirty plate
      if (c.plate) { this.dirtyOnTable(party.table, c); }
      c.path = this.routeOut(c);
      if (c.seat) { c.seat.customer = null; c.seat = null; }
      c.speed = angry ? 3.0 : 2.3;
      c.pose = "stand";
    }
    party.angry = angry;
    this.setState(party, "leaving");
    party.timer = 2.5;
    if (angry) {
      this.walkouts++;
      Sound.angry();
    }
  },

  dirtyOnTable(t, c) {
    const pl = c.plate;
    c.plate = null;
    pl.contents = [];
    pl.dirty = true;
    Kitchen.refresh(pl);
    t.dirty.push(pl);
  },

  updateMoney(bump) {
    this.moneyEl.textContent = "£" + this.money;
    if (bump) {
      this.moneyEl.classList.remove("bump");
      void this.moneyEl.offsetWidth;
      this.moneyEl.classList.add("bump");
    }
  },

  // a little floating "+£12" over the table
  float(x, y, z, text) {
    const el = document.createElement("div");
    el.className = "float-text";
    el.textContent = text;
    this.bubbleLayer.appendChild(el);
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    el.style.left = ((v.x + 1) / 2) * window.innerWidth + "px";
    el.style.top = ((1 - v.y) / 2) * window.innerHeight + "px";
    setTimeout(() => el.remove(), 1600);
  },

  positions() {
    const out = [];
    for (const p of this.parties) for (const c of p.members) out.push(c.pos);
    return out;
  },

  // ---------- every frame ----------
  update(dt, player) {
    // new arrivals now and then
    this.timer -= dt;
    this.sinceLurable += dt;
    const busyTables = World.tables.filter((t) => t.party || t.dirty.length).length;
    if (this.timer <= 0) {
      const guests = this.parties.filter((p) => p.state !== "chained").length;   // (staff don't count)
      if (this.queued().length < 3 && guests < World.tables.length + 1) this.spawn();
      // come quicker once things are going, but not too quick
      this.timer = this.arrivals < EARLY.length ? 10 + Math.random() * 4 : 16 + Math.random() * 14 + busyTables * 3;
    }

    // the breadcrumb trail behind you, for whoever's following
    if (this.leading) {
      const last = this.trail[this.trail.length - 1];
      if (!last || Math.hypot(player.pos.x - last.x, player.pos.z - last.z) > 0.2) this.trail.push({ x: player.pos.x, z: player.pos.z });
      if (this.trail.length > 80) this.trail.shift();
    }

    // queue spots for everyone still waiting to be seated
    let slot = 0;
    for (const party of this.parties) {
      if (party.state !== "arriving" && party.state !== "waiting") continue;
      const s = Math.min(slot, QUEUE.length - 1);
      if (party.slot !== s) {
        party.slot = s;
        party.members.forEach((c, i) => {
          const goal = { x: QUEUE[s].x + i * 0.7, z: QUEUE[s].z + i * 0.15 };
          const path = [];
          if (c.pos.z > STREET_Z - 0.5) path.push({ x: c.pos.x * 0.15 + i * 0.6, z: STREET_Z });
          if (s === 0 && c.pos.z > 7.0) path.push({ x: i * 0.6, z: 7.8 });
          path.push(goal);
          c.path = path;
        });
        if (party.state === "waiting" && s === 0) party.dirtyUI = true;
      }
      slot++;
    }

    for (const party of this.parties.slice()) {
      if (party.alarm > 0) party.alarm -= dt;
      this.updateParty(dt, party, player);
    }
    this.updateGibs(dt);
    this.updateUI(player);
  },

  updateParty(dt, party, player) {
    const walking = party.members.some((c) => c.path.length);
    // patience ticks down while they wait for you
    if (PATIENCE[party.state]) {
      // (people outside in the queue are a little more patient)
      party.patience -= dt * (party.state === "waiting" && party.slot > 0 ? 0.6 : 1);
      if (party.patience <= 0 && party.state === "trapped") {
        this.escape(party);
        return;
      }
      if (party.patience <= 0 && party.state === "luring") {
        UI.toast(party.members[0].name + " got bored of the tour and left");
        Suspicion.add(6);
        this.leave(party, true);
        return;
      }
      if (party.patience <= 0) {
        UI.toast(party.state === "waitingFood" ? "Table " + party.table.n + " gave up waiting!" : party.members[0].name + " stormed off!");
        if (party.table) for (const c of party.members) if (c.plate) this.dirtyOnTable(party.table, c);
        this.leave(party, true);
      }
    }

    switch (party.state) {
      case "arriving":
        if (!walking) this.setState(party, "waiting");
        break;
      case "following": {
        let refusing = false;
        party.members.forEach((c, i) => {
          const tgt = this.trailPoint((i + 1) * 0.85);
          if (tgt.z < KITCHEN_Z && !party.lurable) {
            // "That's staff only!" They wait by the doors till you come back
            refusing = true;
            c.moving = 0;
            c.facing = Player.turnTowards(c.facing, Math.atan2(player.pos.x - c.pos.x, player.pos.z - c.pos.z), dt * 8);
            return;
          }
          this.steer(c, tgt, dt, 4.8, 0.15);
        });
        if (refusing !== !!party.refusing) {
          party.refusing = refusing;
          party.dirtyUI = true;
          if (refusing) { Sound.nope(); UI.toast(party.size > 1 ? "They won't go in the kitchen. Too many witnesses..." : party.members[0].name + " won't go in the kitchen. Too sharp!"); }
        }
        // a 🍖 customer steps through the café doors...
        if (party.lurable && party.size === 1 && party.members[0].pos.z < KITCHEN_Z) this.lure(party);
        break;
      }
      case "luring": {
        const c = party.members[0];
        this.steer(c, this.trailPoint(0.85), dt, 4.8, 0.15);
        if (World.zoneAt(c.pos.x, c.pos.z) === "freezer") {
          // the door swings shut behind them...
          this.leading = null;
          c.path = [{ x: World.freezerSpot.x, z: World.freezerSpot.z }];
          this.setState(party, "trapped");
          Sound.freezer();
          UI.toast("Brrr! " + c.name + " is in the freezer. Hold Use to...");
        }
        break;
      }
      case "trapped":
        // chopped partway and then left alone? They make a break for it
        if (party.chop > 0) {
          party.chopIdle = (party.chopIdle || 0) + dt;
          if (party.chopIdle > CHOP_LETGO) { this.escape(party); return; }
        }
        break;
      case "escaping": {
        const c = party.members[0];
        if (party.wounded && Kitchen.tick(dt, 0.45, c)) Fx.drip(c.pos.x, c.pos.z);
        if (c.pos.z > DOOR_OUT_Z) { this.escapedName = c.name; return; }   // out! (main.js ends the game)
        if (!walking) { this.escapedName = c.name; return; }
        break;
      }
      case "dragged": {
        const c = party.members[0];
        this.steer(c, this.trailPoint(0.7), dt, 6, 0.1);
        if (party.wounded && Kitchen.tick(dt, 0.5, c)) Fx.drip(c.pos.x, c.pos.z);
        if (World.zoneAt(c.pos.x, c.pos.z) === "freezer") {
          this.leading = null;
          c.path = [{ x: World.freezerSpot.x, z: World.freezerSpot.z }];
          this.setState(party, "trapped");
          party.chopIdle = -1.5;   // a moment to get your knife ready
          Sound.freezer();
          UI.toast("Back in the freezer. Finish the job!");
        }
        break;
      }
      case "seating":
        if (!walking) {
          for (const c of party.members) { c.pose = "sit"; c.facing = c.seat.facing; }
          this.setState(party, "browsing");
          party.timer = 5 + Math.random() * 4;
        }
        break;
      case "browsing":
        party.timer -= dt;
        if (party.timer <= 0) {
          this.setState(party, "ready");
          Sound.call();
        }
        break;
      case "eating":
        party.timer -= dt;
        // the food disappears bite by bite
        for (const c of party.members) {
          if (!c.plate) continue;
          const frac = Math.max(0, party.timer / 10);
          c.plate.mesh.children.forEach((ch, i) => { if (i > 0) ch.scale.setScalar(0.72 * Math.max(0.15, frac)); });
          if (Math.random() < dt * 2) Sound.munch();
        }
        if (party.timer <= 0) {
          for (const c of party.members) if (c.plate) this.dirtyOnTable(party.table, c);
          this.setState(party, "finished");
          Sound.call();
        }
        break;
      case "leaving":
        if (!walking) { this.removeParty(party); this.parties.splice(this.parties.indexOf(party), 1); return; }
        break;
    }

    for (const c of party.members) {
      if (party.state !== "following" && party.state !== "luring" && party.state !== "dragged") this.walkPath(c, dt);
      this.animate(c, dt, party);
    }
  },

  // the point `dist` metres back along the trail from the player
  trailPoint(dist) {
    const tr = this.trail;
    for (let i = tr.length - 1; i > 0; i--) {
      const seg = Math.hypot(tr[i].x - tr[i - 1].x, tr[i].z - tr[i - 1].z);
      if (dist <= seg) {
        const k = dist / seg;
        return { x: tr[i].x + (tr[i - 1].x - tr[i].x) * k, z: tr[i].z + (tr[i - 1].z - tr[i].z) * k };
      }
      dist -= seg;
    }
    return tr[0];
  },

  // move straight at a point; returns true when there
  steer(c, tgt, dt, speed, stopAt = 0.05) {
    const dx = tgt.x - c.pos.x, dz = tgt.z - c.pos.z, d = Math.hypot(dx, dz);
    if (d <= stopAt) { c.moving = Math.max(0, (c.moving || 0) - dt * 6); return true; }
    const step = Math.min(d, speed * dt * Math.min(1, d / 0.4 + 0.3));
    c.pos.x += (dx / d) * step;
    c.pos.z += (dz / d) * step;
    c.facing = Player.turnTowards(c.facing, Math.atan2(dx, dz), dt * 12);
    c.moving = Math.min(1, step / (dt * 2.3));
    return false;
  },

  walkPath(c, dt) {
    if (!c.path.length) { c.moving = 0; return; }
    c.pose = "stand";
    if (this.steer(c, c.path[0], dt, c.speed)) c.path.shift();
  },

  // ---------- animation ----------
  animate(c, dt, party) {
    const P = c.parts;
    c.t += dt;
    const amt = c.moving || 0;
    c.walkAmt += (amt - c.walkAmt) * Math.min(1, dt * 10);
    c.walkPhase += amt * c.speed * dt * 3.4;
    const s = Math.sin(c.walkPhase), a = c.walkAmt;
    const sitting = c.pose === "sit" && !c.path.length;

    let legX = s * 0.8 * a, legY = 0;
    let armL = -s * 0.7 * a, armR = s * 0.7 * a, armRz = 0.12, armLz = -0.12;
    let bodyY = 0.3 + Math.abs(Math.cos(c.walkPhase)) * 0.04 * a, headX = 0, headZ = 0;
    if (sitting) {
      legX = -1.45; bodyY = 0.3; armL = -0.5; armR = -0.5;
      const st = party.state;
      if (st === "browsing") { armL = armR = -1.1; headX = 0.35; armLz = 0.3; armRz = -0.3; }          // reading the menu
      if (st === "ready" || st === "finished" || st === "wantsBill") {                                // waving you over
        armR = -2.9; armRz = 0.35 + Math.sin(c.t * 9) * 0.25;
      }
      if (st === "eating") armR = -1.0 - Math.max(0, Math.sin(c.t * 6 + c.walkPhase)) * 0.9;           // nom
      if (st === "waitingFood") headZ = Math.sin(c.t * 1.3) * 0.12;                                   // looking about
    } else if (party.state === "waiting") {
      headZ = Math.sin(c.t * 1.1) * 0.15;
      if (party.slot === 0 && Math.sin(c.t * 0.9) > 0.85) { armR = -2.7; armRz = 0.4 + Math.sin(c.t * 10) * 0.2; }
    }
    if (party.state === "leaving" && party.angry) headX = -0.15;
    if (party.state === "escaping" && party.wounded) {
      // hobbling: one leg dragged stiff, leaning over, clutching an arm
      legX = Math.max(0, s) * 0.9 * a;
      P.legR.rotation.x = 0.25;
      c.parts.body.rotation.z = 0.18 + Math.sin(c.walkPhase) * 0.08;
      armL = -1.2; armLz = 0.9; armR = -0.3 + Math.sin(c.t * 3) * 0.2;
      headX = 0.2;
    } else if (party.state === "escaping") {
      armL = -2.7 + Math.sin(c.t * 14) * 0.4; armR = -2.7 - Math.sin(c.t * 14) * 0.4;   // arms in the air, fleeing
    }
    if (party.state === "dragged") {
      // being hauled along by one arm, heels dragging
      armR = -2.9; armRz = 0.2; armL = -0.4 + Math.sin(c.t * 9) * 0.6;
      legX = 0.4;
      headX = -0.25;
      c.parts.body.rotation.z = Math.sin(c.t * 7) * 0.1;
    }
    if (party.state === "trapped" && !c.path.length) {
      // shivering, arms hugged round themselves; flailing while being chopped
      const shake = Math.sin(c.t * 40) * 0.04;
      c.parts.body.rotation.z = shake;
      armL = -1.0; armR = -1.0; armLz = 0.8; armRz = -0.8;
      if (c.flinch > 0) {
        armL = -2.6 + Math.sin(c.t * 30) * 0.5; armR = -2.6 - Math.sin(c.t * 30) * 0.5; armLz = -0.5; armRz = 0.5;
        headX = -0.3;
        c.flinch -= dt * 4;
      }
    }

    P.legL.rotation.x = legX;
    if (!(party.state === "escaping" && party.wounded)) P.legR.rotation.x = sitting || party.state === "dragged" ? legX : -legX;
    P.armL.rotation.x += (armL - P.armL.rotation.x) * Math.min(1, dt * 12);
    P.armR.rotation.x += (armR - P.armR.rotation.x) * Math.min(1, dt * 12);
    P.armL.rotation.z = armLz;
    P.armR.rotation.z = armRz;
    P.body.position.y = bodyY + Math.sin(c.t * 2.2) * 0.004;
    P.head.rotation.x += (headX - P.head.rotation.x) * Math.min(1, dt * 6);
    P.head.rotation.z = headZ;
    P.body.rotation.x = sitting ? -0.05 : a * 0.06;
    if (party.state !== "trapped" && party.state !== "escaping" && party.state !== "dragged") P.body.rotation.z = 0;

    c.mesh.position.set(c.pos.x, sitting ? 0.24 : 0, c.pos.z);
    if (sitting) {
      // shuffle back onto the chair seat
      c.mesh.position.x -= Math.sin(c.facing) * 0.08;
      c.mesh.position.z -= Math.cos(c.facing) * 0.08;
      c.facing = Player.turnTowards(c.facing, c.seat.facing, dt * 8);
    }
    c.mesh.rotation.y = c.facing;
    if (party.state === "chained") Staff.pose(c, party, dt);
  },

  // ---------- bubbles, tickets, highlight ----------
  bubbleContent(party) {
    const ing = (dish) => dish.ing.map((i) => ICONS[i]).join("");
    switch (party.state) {
      case "waiting": return party.slot === 0 ? '<span class="big">👋</span><span class="small">' + (party.size > 1 ? "Table for 2" : "Table for 1") + "</span>" : '<span class="big">🙂</span>';
      case "following": return party.refusing ? '<span class="big">🙅</span><span class="small">Staff only!</span>' : '<span class="big">🙂</span>';
      case "luring": return '<span class="big">😊</span><span class="small">Ooh, a tour!</span>';
      case "escaping": return party.wounded ? '<span class="big wave">🤕</span><span class="small">HELP!!</span>' : '<span class="big wave">😨</span><span class="small">HELP!!</span>';
      case "dragged": return '<span class="big">😵</span><span class="small">Noooo...</span>';
      case "chained": return Staff.bubble(party);
      case "trapped": return party.chop > 0 ? '<span class="big">😱</span>' : '<span class="big">🥶</span><span class="small">Where\'s the dessert?</span>';
      case "browsing": return '<span class="big">📖</span>';
      case "ready": return '<span class="big wave">🙋</span><span class="small">Ready to order!</span>';
      case "waitingFood": return party.members.map((c) => '<span class="dish' + (c.served ? " done" : "") + '">' + ing(c.dish) + "</span>").join("");
      case "eating": return '<span class="big">😋</span>';
      case "finished": return '<span class="big wave">🍽️</span><span class="small">All done!</span>';
      case "wantsBill": return '<span class="big wave">🧾</span><span class="small">Bill please!</span>';
      case "leaving": return party.angry ? '<span class="big">😠</span>' : '<span class="big">💖</span>';
    }
    return "";
  },

  updateUI(player) {
    const W = window.innerWidth, H = window.innerHeight, v = new THREE.Vector3();
    for (const party of this.parties) {
      const el = party.el;
      // a witness's raised eyebrow
      const alarmed = party.alarm > 0;
      if (alarmed !== !!party.wasAlarmed) { party.wasAlarmed = alarmed; party.dirtyUI = true; }
      if (party.chop > 0 && !party.choppedUI) { party.choppedUI = true; party.dirtyUI = true; }
      if (party.state === "arriving" || party.state === "seating" || (party.state === "waiting" && party.slot > 1) || (party.state === "leaving" && party.timer <= 0)) {
        el.style.display = "none";
        continue;
      }
      if (party.state === "leaving") party.timer -= 1 / 60;
      el.style.display = "";
      // above the first member's head (or the middle of the table)
      const c = party.members[0];
      if (party.table && party.state !== "following" && party.state !== "leaving" && party.state !== "luring" && party.state !== "escaping" && party.state !== "dragged") v.set(party.table.x, 1.9, party.table.z);
      else v.set(c.pos.x, 1.75 * c.mesh.scale.y, c.pos.z);
      v.project(this.camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px) translate(-50%, -100%)`;
      if (party.dirtyUI) {
        party.dirtyUI = false;
        el.querySelector(".bubble-body").innerHTML = alarmed ? '<span class="big">🤨</span>' : this.bubbleContent(party);
        // 🍖: only you can see who's... available
        if (party.lurable && (party.state === "waiting" || party.state === "following")) el.querySelector(".bubble-body").insertAdjacentHTML("beforeend", '<span class="lure-tag">🍖</span>');
        el.className = "bubble s-" + party.state + (PATIENCE[party.state] || party.state === "chained" ? " timed" : "") + (alarmed ? " alarmed" : "");
      }
      if (PATIENCE[party.state] || party.state === "chained") {
        // (staff: the ring is how motivated they are)
        const f = party.state === "chained" ? party.motivation : Math.max(0, party.patience / party.patienceMax);
        const col = f > 0.5 ? "#7ad36b" : f > 0.25 ? "#f2c14e" : "#e0372e";
        party.ringEl.style.background = `conic-gradient(${col} ${f * 360}deg, rgba(47,59,82,0.18) 0)`;
        el.classList.toggle("urgent", f < 0.25);
      }
    }

    // order tickets along the top
    for (const party of this.parties) {
      const want = party.state === "waitingFood";
      if (want && !party.ticketEl) {
        const tk = document.createElement("div");
        tk.className = "ticket";
        this.ticketsEl.appendChild(tk);
        party.ticketEl = tk;
        party.ticketKey = "";
      }
      if (!want && party.ticketEl) { party.ticketEl.remove(); party.ticketEl = null; }
      if (want) {
        const key = party.members.map((c) => c.served).join();
        if (key !== party.ticketKey) {
          party.ticketKey = key;
          party.ticketEl.innerHTML = '<div class="ticket-n">' + party.table.n + "</div>" +
            party.members.map((c) => '<div class="ticket-dish' + (c.served ? " done" : "") + '" title="' + c.dish.name + '">' + c.dish.ing.map((i) => ICONS[i]).join("") + '<span class="ticket-name">' + c.dish.name + "</span></div>").join("") +
            '<div class="ticket-bar"><div></div></div>';
        }
        const f = Math.max(0, party.patience / party.patienceMax);
        const bar = party.ticketEl.querySelector(".ticket-bar div");
        bar.style.width = f * 100 + "%";
        bar.style.background = f > 0.5 ? "#7ad36b" : f > 0.25 ? "#f2c14e" : "#e0372e";
      }
    }

    // the floor ring under what you're facing
    const tgt = Kitchen.ctarget;
    this.ring.visible = !!tgt;
    if (tgt) {
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 180);
      this.ring.material.opacity = 0.35 + pulse * 0.35;
      if (tgt.kind === "table") {
        this.ring.position.set(tgt.ref.x, 0.02, tgt.ref.z);
        this.ring.scale.setScalar(tgt.ref.kind === "round" ? 1.25 : 1.5);
      } else {
        const m = tgt.ref.members;
        const x = m.reduce((s, c) => s + c.pos.x, 0) / m.length, z = m.reduce((s, c) => s + c.pos.z, 0) / m.length;
        this.ring.position.set(x, 0.02, z);
        this.ring.scale.setScalar(m.length > 1 ? 0.8 : 0.5);
      }
    }
  },
};
