// ============================================================
// world.js — the restaurant: shopfront at the front, kitchen at the back
// ============================================================
// Layout (1 tile = 1 m, looking down from above, north = back = -z):
//
//   z -9  ┌───────────────────────────────────────┐  tall back wall
//         │FREEZER │ . st st . si . ch ch . . .  c │
//         │ (hooks)│                             T │  T L O P = ingredient
//         │        D       Pl . . ch .           L │  crates on the east wall
//         │────────┘                             O │
//   z -5  │ Bn c                                 P │
//         │                                        │
//   z -3  │ ▬▬  ↕↕  PASS PASS PASS PASS PASS  ↕↕  ▬▬│  pass counter + café doors
//         │                                        │
//         │   ▣ table     ○       ○      table ▣   │  the shopfront / dining room
//         │                                        │
//         │   ▣ table                    table ▣   │
//   z  7  └──────────────── ⇕ door ───────────────┘  low front wall
//                pavement · sign · street
//
// Walls between you and the camera (front, east, and the inside walls)
// are cut away to waist height so you can always see in.

const World = {
  colliders: [],   // { minX, maxX, minZ, maxZ } boxes you can't walk through
  stations: [],    // counters etc. — see Kitchen for what each one does
  doors: [],       // swinging doors that open as you walk up to them
  zones: [],       // floor areas: { name, minX, maxX, minZ, maxZ }
  tables: [],      // dining tables, with their seats (see addTable)
  freezerSpot: { x: -6.3, z: -7.5 },   // where a lured customer ends up
  static: null,    // everything that never moves (merged into a few meshes)

  X0: -8.5, X1: 8.5, Z0: -9.5, Z1: 7.5,
  TALL: 2.8, LOW: 1.05,

  build(scene) {
    this.scene = scene;
    this.static = new THREE.Group();
    scene.add(this.static);

    this.buildGround();
    this.buildFloors();
    this.buildWalls();
    this.buildKitchen();
    this.buildFreezer();
    this.buildDining();
    this.buildOutside();

    Models.mergeStatic(this.static, scene);
  },

  // ---------- helpers ----------
  add(obj) { this.static.add(obj); return obj; },

  collide(minX, maxX, minZ, maxZ) {
    this.colliders.push({ minX, maxX, minZ, maxZ });
  },

  // A wall box from (x0, z0) to (x1, z1), with a darker cap if it's a cut-away one
  wall(x0, z0, x1, z1, h, color, capColor) {
    const w = x1 - x0, d = z1 - z0;
    this.add(Models.box(w, h, d, color, (x0 + x1) / 2, 0, (z0 + z1) / 2));
    if (capColor) this.add(Models.box(w + 0.02, 0.06, d + 0.02, capColor, (x0 + x1) / 2, h, (z0 + z1) / 2));
    this.collide(x0, x1, z0, z1);
  },

  zoneAt(x, z) {
    for (const zn of this.zones) if (x >= zn.minX && x <= zn.maxX && z >= zn.minZ && z <= zn.maxZ) return zn.name;
    return "outside";
  },

  // ---------- ground and floors ----------
  buildGround() {
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), Models.mat(0x7fb069));
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -0.02;
    grass.receiveShadow = true;
    this.scene.add(grass);
  },

  floor(x0, z0, x1, z1, texture, repeatX, repeatZ) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatZ);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0),
      new THREE.MeshLambertMaterial({ map: texture }));
    m.rotation.x = -Math.PI / 2;
    m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    m.receiveShadow = true;
    this.scene.add(m);
    return m;
  },

  buildFloors() {
    // Kitchen: cream and teal checkerboard tiles (0.5 m)
    const checker = Models.canvasTexture(128, 128, (c, w, h) => {
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? "#5e9e98" : "#efe7d4";
        c.fillRect(i * 64, j * 64, 64, 64);
      }
      c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 2;
      for (let i = 0; i <= 2; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); }
    });
    this.floor(-4.5, this.Z0, this.X1, -2.5, checker, 13, 7);
    this.floor(this.X0, -5.5, -4.5, -2.5, checker.clone(), 4, 3);
    this.zones.push({ name: "kitchen", minX: this.X0, maxX: this.X1, minZ: this.Z0, maxZ: -2.5 });

    // Walk-in freezer: cold blue-grey tread plate
    const tread = Models.canvasTexture(128, 128, (c, w, h) => {
      c.fillStyle = "#8299a6"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#9fb3bf";
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        c.save(); c.translate(i * 32 + 16, j * 32 + 16); c.rotate(((i + j) % 2 ? 1 : -1) * 0.7);
        c.fillRect(-10, -3, 20, 6); c.restore();
      }
    });
    this.floor(this.X0, this.Z0, -4.5, -5.5, tread, 4, 4);
    this.zones.unshift({ name: "freezer", minX: this.X0, maxX: -4.5, minZ: this.Z0, maxZ: -5.5 });

    // Dining room: warm wooden planks
    const planks = Models.canvasTexture(256, 256, (c, w, h) => {
      const tones = ["#c08a57", "#b57e4c", "#c99662", "#ad7646"];
      for (let row = 0; row < 8; row++) {
        const off = (row % 2) * 128;
        for (let k = -1; k < 2; k++) {
          c.fillStyle = tones[(row * 3 + k + 4) % 4];
          c.fillRect(off + k * 256 / 1, row * 32, 256, 32);
        }
        c.fillStyle = "rgba(60,30,10,0.35)";
        c.fillRect(0, row * 32, w, 2);
        c.fillRect((off + 64) % 256, row * 32, 2, 32);
        c.fillRect((off + 192) % 256, row * 32, 2, 32);
      }
    });
    this.floor(this.X0, -2.5, this.X1, this.Z1, planks, 4.25, 2.5);
    this.zones.push({ name: "dining", minX: this.X0, maxX: this.X1, minZ: -2.5, maxZ: this.Z1 + 0.3 });

    // Doormat in the entrance
    this.add(Models.box(1.8, 0.02, 0.8, 0x6b3b3b, 0, 0, 7.0));
  },

  // ---------- walls ----------
  buildWalls() {
    const T = 0.25, X0 = this.X0, X1 = this.X1, Z0 = this.Z0, Z1 = this.Z1;
    const tile = 0xf1eee6, dining = 0xa9cba4, brick = 0xb8644e, cap = 0x5b4636, steel = 0xdfe6ea;

    // Back wall (tall): white kitchen tiles inside
    this.wall(X0 - T, Z0 - T, X1 + T, Z0, this.TALL, tile);
    // a band of teal tiles along it, and a skirting board
    this.add(Models.box(X1 - X0 + 0.5, 0.18, 0.02, 0x5e9e98, 0, 1.55, Z0 + 0.01));

    // West wall (tall): freezer, kitchen, then the dining room's green with a wooden dado rail
    this.wall(X0 - T, Z0, X0, -5.5, this.TALL, steel);
    this.wall(X0 - T, -5.5, X0, -2.5, this.TALL, tile);
    this.wall(X0 - T, -2.5, X0, Z1 + T, this.TALL, dining);
    this.add(Models.box(0.04, 0.9, Z1 + 2.5, 0x8c5f3c, X0 + 0.02, 0, (Z1 - 2.5) / 2));
    this.add(Models.box(0.06, 0.06, Z1 + 2.5, 0x6e4a2f, X0 + 0.03, 0.9, (Z1 - 2.5) / 2));

    // East wall (cut away)
    this.wall(X1, Z0, X1 + T, -2.5, this.LOW, tile, cap);
    this.wall(X1, -2.5, X1 + T, Z1 + T, this.LOW, dining, cap);

    // Front wall (cut away) with the entrance in the middle
    this.wall(X0 - T, Z1, -1, Z1 + T, this.LOW, brick, cap);
    this.wall(1, Z1, X1 + T, Z1 + T, this.LOW, brick, cap);
    // window boxes full of flowers along the front
    for (const x of [-6.5, -3.5, 3.5, 6.5]) {
      this.add(Models.box(2.0, 0.25, 0.3, 0x7a4f32, x, 0.55, Z1 + T + 0.15));
      this.collide(x - 1, x + 1, Z1 + T, Z1 + T + 0.3);
      for (let i = 0; i < 6; i++) {
        const col = [0xf28fb0, 0xffd45c, 0xffffff, 0xf26b5b][i % 4];
        this.add(Models.ball(0.11, 0x5f9a45, 0, x - 0.8 + i * 0.32, 0.86, Z1 + T + 0.15));
        this.add(Models.ball(0.07, col, 0, x - 0.8 + i * 0.32, 0.96, Z1 + T + 0.12));
      }
    }
    // door frame posts
    for (const x of [-1, 1]) this.add(Models.box(0.12, 2.2, 0.32, cap, x, 0, Z1 + T / 2));
    this.add(Models.box(2.12, 0.14, 0.32, cap, 0, 2.2, Z1 + T / 2));
    // glass entrance doors (swing as you walk through)
    for (const side of [-1, 1]) {
      this.door(side * 1, Z1 + T / 2, "x", -side, 0.98, (leaf) => {
        leaf.add(Models.box(0.98, 2.05, 0.06, cap, 0.49, 0.05, 0));
        const glass = Models.box(0.72, 1.4, 0.07, 0xbfe3ec, 0.49, 0.55, 0, { transparent: true, opacity: 0.55 });
        glass.castShadow = false;
        leaf.add(glass);
        leaf.add(Models.box(0.05, 0.4, 0.12, 0xd8c08a, 0.85, 0.85, 0));
      });
    }

    // Kitchen / dining divide: short walls at each end, café doors, the pass in the middle
    this.wall(X0, -3.15, -6.5, -2.85, this.LOW, dining, cap);
    this.wall(6.5, -3.15, X1, -2.85, this.LOW, dining, cap);
    // Saloon-style kitchen doors in a frame: two slatted leaves per doorway
    // that swing away from whoever walks through, then flap shut
    for (const cx of [-5.5, 5.5]) {
      for (const sx of [-1, 1]) this.add(Models.box(0.1, 1.9, 0.34, cap, cx + sx * 1.0, 0, -3));
      this.add(Models.box(2.1, 0.12, 0.34, cap, cx, 1.9, -3));
    }
    for (const [hinge, dir] of [[-6.45, 1], [-4.55, -1], [4.55, 1], [6.45, -1]]) {
      this.door(hinge, -3, "x", dir, 0.94, (leaf) => {
        const wood = 0xd08a4a, dark = 0x8c5a32;
        // frame: stiles and rails
        leaf.add(Models.box(0.07, 1.0, 0.07, dark, 0.035, 0.38, 0));
        leaf.add(Models.box(0.07, 0.86, 0.07, dark, 0.905, 0.38, 0));
        leaf.add(Models.box(0.94, 0.08, 0.07, dark, 0.47, 0.38, 0));
        leaf.add(Models.box(0.94, 0.08, 0.07, dark, 0.47, 1.16, 0));
        // louvres
        for (let i = 0; i < 6; i++) {
          const slat = Models.box(0.8, 0.09, 0.03, wood, 0.47, 0.48 + i * 0.11, 0);
          slat.rotation.x = 0.5;
          leaf.add(slat);
        }
        // a curved top that rises towards the hinge
        leaf.add(Models.box(0.5, 0.1, 0.07, dark, 0.25, 1.24, 0));
        leaf.add(Models.ball(0.04, 0xe8c25c, 0, 0.86, 0.8, 0.05));
      }, { flap: true });
    }
    // little "STAFF ONLY" plaques on the end walls, facing the dining room
    for (const x of [-7.5, 7.5]) {
      const t = Models.canvasTexture(256, 96, (c, w, h) => {
        c.fillStyle = "#2f3b52"; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#e8d9b0"; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = "#e8d9b0"; c.font = "bold 36px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("STAFF ONLY", w / 2, h / 2 + 2);
      });
      const p = Models.panel(0.9, 0.34, t);
      p.position.set(x, 0.62, -2.84);
      this.scene.add(p);
    }
  },

  // A swinging door. The leaf is built along +x (or +z) from the hinge;
  // `dir` flips which way along the wall it points.
  door(hx, hz, along, dir, length, buildLeaf, opts) {
    const pivot = new THREE.Group();
    pivot.position.set(hx, 0, hz);
    const leaf = new THREE.Group();
    buildLeaf(leaf);
    // turn the leaf so it lies along the wall in the right direction
    if (along === "x") leaf.rotation.y = dir > 0 ? 0 : Math.PI;
    else leaf.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    pivot.add(leaf);
    this.scene.add(pivot);
    const dx = along === "x" ? dir : 0, dz = along === "z" ? dir : 0;
    this.doors.push(Object.assign({
      pivot, angle: 0, swing: 0, sound: "door",
      cx: hx + dx * length / 2, cz: hz + dz * length / 2,
      dx, dz, maxAngle: 1.45,
    }, opts || {}));
  },

  updateDoors(dt, people) {
    for (const d of this.doors) {
      // the nearest person within reach pushes it open, away from themselves
      let near = null, best = 1.25;
      for (const p of people) {
        const dist = Math.hypot(p.x - d.cx, p.z - d.cz);
        if (dist < best) { best = dist; near = p; }
      }
      if (near && Math.abs(d.angle) < 0.25 && d.swing === 0) {
        const nx = -d.dz, nz = d.dx; // the leaf's normal
        const side = (near.x - d.cx) * nx + (near.z - d.cz) * nz;
        d.swing = side > 0 ? -1 : 1;
        Sound[d.sound] && Sound[d.sound]();
      }
      if (!near) d.swing = 0;
      d.vel = d.vel || 0;
      if (d.swing !== 0) {
        // pushed open: chase the open angle quickly
        const target = d.swing * d.maxAngle;
        d.angle += (target - d.angle) * (1 - Math.exp(-12 * dt));
        d.vel = 0;
      } else {
        // let go: a spring back to closed (saloon doors overshoot and flap)
        const k = d.flap ? 40 : 30, c = d.flap ? 2.2 : 9;
        d.vel += (-k * d.angle - c * d.vel) * dt;
        d.angle += d.vel * dt;
        if (Math.abs(d.angle) < 0.002 && Math.abs(d.vel) < 0.01) { d.angle = 0; d.vel = 0; }
      }
      // (with rotation.y = -angle, a positive angle swings the tip towards +normal)
      d.pivot.rotation.y = -d.angle;
    }
  },

  // ---------- the kitchen ----------
  // facing: which way the front of the station points (where you stand)
  station(type, x, z, facing, extra) {
    const rot = { S: 0, W: -Math.PI / 2, E: Math.PI / 2, N: Math.PI }[facing || "S"];
    const g = new THREE.Group(), dyn = new THREE.Group();  // static parts / parts that move
    for (const o of [g, dyn]) { o.position.set(x, 0, z); o.rotation.y = rot; }
    const st = Object.assign({ type, x, z, rot, group: g, dyn, topY: 0.95, item: null }, extra || {});
    Stations.build[type](st, g, dyn);
    this.add(g);
    this.scene.add(dyn);
    this.collide(x - 0.5, x + 0.5, z - 0.5, z + 0.5);
    this.stations.push(st);
    return st;
  },

  buildKitchen() {
    // Back row, against the wall
    const back = ["counter", "stove", "stove", "counter", "sink", "counter", "chop", "chop", "counter", "counter", "counter"];
    back.forEach((t, i) => this.station(t, -3 + i, -9, "S"));
    this.station("counter", 8, -9, "W");
    // Ingredient crates down the east wall
    ["tomato", "lettuce", "onion", "potato"].forEach((ing, i) => this.station("crate", 8, -8 + i, "W", { ingredient: ing }));
    // The island
    this.station("plates", -1, -6, "S");
    this.station("counter", 0, -6, "S");
    this.station("counter", 1, -6, "S");
    this.station("chop", 2, -6, "S");
    this.station("counter", 3, -6, "S");
    // By the freezer
    this.station("bin", -8, -5, "S");
    this.station("counter", -7, -5, "S");
    // Chains bolted under three back-row stations, for... staff (see staff.js).
    // Each is a little production line: an IN counter where you leave things
    // for them, and an OUT counter where they put what they've done.
    const backRow = (x) => this.stations.find((s) => s.x === x && s.z === -9);
    const lines = [
      // [station with the chain, where they stand, task, IN, OUT(s), stoves]
      [1, 1, "sink", null, [], []],
      [3, 3, "chop", 2, [4, 5], []],
      [-2, -1.5, "stove", -3, [0], [-2, -1]],
    ];
    for (const [x, spotX, task, inX, outXs, stoveXs] of lines) {
      const st = backRow(x);
      st.chainSpot = {
        x: spotX, z: -8.12, task,
        input: inX === null ? null : backRow(inX),
        outputs: outXs.map(backRow),
        stoves: stoveXs.map(backRow),
        labels: [],
      };
      // painted IN / OUT labels on the counters (shown while someone's chained here)
      const label = (stn, text, colour) => {
        const tex = Models.canvasTexture(256, 64, (c, w, h) => {
          c.fillStyle = colour; c.globalAlpha = 0.85;
          c.beginPath(); c.roundRect ? c.roundRect(4, 4, w - 8, h - 8, 14) : c.rect(4, 4, w - 8, h - 8); c.fill();
          c.globalAlpha = 1; c.fillStyle = "#fffaf0"; c.font = "bold 34px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(text, w / 2, h / 2 + 2);
        });
        const m = Models.panel(0.92, 0.26, tex);
        m.rotation.x = -Math.PI / 2;
        m.position.set(stn.x, stn.topY + 0.004, stn.z + 0.33);
        m.visible = false;
        this.scene.add(m);
        st.chainSpot.labels.push(m);
      };
      if (task === "chop") {
        label(backRow(2), "IN ▸ raw veg", "#3f8f3a");
        label(backRow(4), "OUT ▸ chopped", "#2f3b52");
        label(backRow(5), "OUT ▸ chopped", "#2f3b52");
      }
      if (task === "stove") {
        label(backRow(-3), "IN ▸ raw meat", "#b0473f");
        label(backRow(0), "OUT ▸ cooked", "#2f3b52");
      }
      // a heavy ring bolt on the cupboard, and a coil of chain on the floor
      this.add(Models.box(0.16, 0.16, 0.03, 0x3d4a52, x + 0.25, 0.06, -8.49));
      const bolt = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 4, 8), Models.mat(0x6c7880, { shininess: 50, specular: 0x777777 }));
      bolt.position.set(x + 0.25, 0.14, -8.46);
      this.add(bolt);
      const coil = new THREE.Group();
      for (let i = 0; i < 7; i++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 4, 6), Models.mat(0x6c7880, { shininess: 50, specular: 0x777777 }));
        const a = i * 0.95;
        link.position.set(x + 0.25 + Math.cos(a) * 0.1, 0.02 + (i % 2) * 0.01, -8.3 + Math.sin(a) * 0.08);
        link.rotation.set(Math.PI / 2 + (i % 2) * 0.6, a, 0);
        coil.add(link);
      }
      // an open shackle at the end
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 4, 8, Math.PI * 1.6), Models.mat(0x5d6b73, { shininess: 50, specular: 0x777777 }));
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(x + 0.05, 0.02, -8.2);
      coil.add(cuff);
      this.scene.add(coil);
      st.chainCoil = coil;
    }

    // The pass: where finished dishes go out to the dining room
    for (let x = -4; x <= 4; x++) this.station("pass", x, -3, "S", { bell: x === 0, end: x === -4 ? -1 : x === 4 ? 1 : 0 });

    // ---- things on the back wall ----
    const Z0 = this.Z0;
    // extractor hood over the stoves
    const hood = Models.box(2.1, 0.3, 0.6, 0xc9d1d6, -1.5, 1.4, Z0 + 0.3, { shininess: 40, specular: 0x666666 });
    this.add(hood);
    this.add(Models.box(2.14, 0.05, 0.64, 0x9aa5ad, -1.5, 1.38, Z0 + 0.3));
    // magnetic knife strip over the chopping boards
    this.add(Models.box(1.4, 0.08, 0.04, 0x333333, 3.5, 1.55, Z0 + 0.03));
    for (let i = 0; i < 5; i++) {
      const k = Models.knife();
      k.rotation.x = Math.PI / 2;
      k.position.set(2.95 + i * 0.27, 1.5, Z0 + 0.07);
      k.scale.setScalar(1.2 + (i === 2 ? 0.6 : 0));  // the big one in the middle
      this.add(k);
    }
    // a shelf of jars and pots
    this.add(Models.box(2.6, 0.06, 0.32, 0x8c5f3c, 6, 1.5, Z0 + 0.17));
    const jarCols = [0xe8a33d, 0x9bc46b, 0xd9553f, 0xf2e3b6, 0x7a5a44];
    for (let i = 0; i < 7; i++) {
      this.add(Models.cyl(0.08, 0.08, 0.2 + (i % 3) * 0.05, jarCols[i % 5], 7, 4.95 + i * 0.35, 1.56, Z0 + 0.17));
    }
    // The restaurant's name, painted big on the back wall where you can
    // always see it
    const nameTex = Models.canvasTexture(1024, 248, (c, w, h) => {
      c.fillStyle = "#2c5f5b"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#e8c25c"; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20);
      c.lineWidth = 3; c.strokeRect(26, 26, w - 52, h - 52);
      c.fillStyle = "#fbf3e1"; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "italic bold 120px Georgia, 'Times New Roman', serif";
      c.fillText("Rosie's", w / 2, 100);
      c.font = "bold 58px Georgia, serif";
      c.fillText("R E S T A U R A N T", w / 2, 190);
      // little hearts either side
      c.fillStyle = "#f2b8c6";
      for (const x of [150, w - 150]) {
        c.beginPath(); c.moveTo(x, 132); c.bezierCurveTo(x - 34, 104, x - 22, 72, x, 92); c.bezierCurveTo(x + 22, 72, x + 34, 104, x, 132); c.fill();
      }
    });
    // It hangs from the top of the wall and tilts out to face the camera, so
    // it reads clearly from up here. (Centre-left: the camera's angle shifts
    // the back wall right on screen, so this lands mid-view in the kitchen.)
    const SX = -0.95, SW = 3.6, SH = 1.0, TILT = -0.94;
    const hang = new THREE.Group();
    hang.position.set(SX, 2.74, Z0 + 0.06);
    hang.rotation.x = TILT;
    const board = Models.box(SW + 0.14, SH + 0.12, 0.06, 0x5b4636, 0, -SH - 0.06, -0.04);
    hang.add(board);
    const nameSign = Models.panel(SW, SH * 0.9, nameTex);
    nameSign.position.set(0, -SH / 2, 0.0);
    hang.add(nameSign);
    this.scene.add(hang);
    // brackets from the wall to the bottom corners
    for (const dx of [-SW / 2 + 0.2, SW / 2 - 0.2]) {
      const len = SH * Math.sin(-TILT);
      const br = Models.box(0.05, 0.05, len, 0x3d4a52, SX + dx, 2.74 - SH * Math.cos(TILT) - 0.04, Z0 + len / 2);
      this.add(br);
    }

    // a wall clock
    const clock = Models.canvasTexture(128, 128, (c, w) => {
      c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill();
      c.lineWidth = 8; c.strokeStyle = "#2f3b52"; c.stroke();
      c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 24); c.moveTo(64, 64); c.lineTo(92, 74); c.stroke();
    });
    const cp = Models.panel(0.55, 0.55, clock);
    cp.position.set(7.7, 2.25, Z0 + 0.02);
    this.scene.add(cp);
    // hygiene certificate (a suspiciously glowing review)
    const cert = Models.canvasTexture(128, 160, (c, w, h) => {
      c.fillStyle = "#fbf6e6"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#c2a14a"; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = "#3b7d3a"; c.font = "bold 72px serif"; c.textAlign = "center"; c.fillText("A", 64, 92);
      c.fillStyle = "#555"; c.font = "13px sans-serif"; c.fillText("HYGIENE RATING", 64, 30); c.fillText("Very clean!", 64, 130);
    });
    const ce = Models.panel(0.36, 0.45, cert);
    ce.position.set(-3.4, 1.85, Z0 + 0.02);
    this.scene.add(ce);
  },

  // ---------- the walk-in freezer ----------
  // Out of sight in the back corner. Nothing in here yet... except the hooks.
  buildFreezer() {
    const ins = 0xe3ecf0, cap = 0x7d8f9a;
    // insulated walls (cut away): east wall with a doorway, and the south wall
    this.wall(-4.62, this.Z0, -4.38, -7.6, this.LOW, ins, cap);
    this.wall(-4.62, -6.4, -4.38, -5.38, this.LOW, ins, cap);
    this.wall(this.X0, -5.62, -4.38, -5.38, this.LOW, ins, cap);
    // heavy door
    this.door(-4.5, -7.6, "z", 1, 1.2, (leaf) => {
      leaf.add(Models.box(1.18, 1.0, 0.14, 0xd6e0e5, 0.59, 0.02, 0));
      leaf.add(Models.box(0.08, 0.35, 0.2, 0x5d6b73, 1.0, 0.45, 0));
      leaf.add(Models.box(0.3, 0.3, 0.16, 0xa9d4e6, 0.6, 0.6, 0, { transparent: true, opacity: 0.7 }));
    }, { sound: "freezer", maxAngle: 1.6 });
    // a frosty strip curtain hint above the door
    this.add(Models.box(0.3, 0.12, 1.4, cap, -4.5, this.LOW, -7));

    // meat hooks hanging from a rail
    this.add(Models.box(3.6, 0.06, 0.06, 0x6c7880, -6.5, 2.2, -8.6, { shininess: 50, specular: 0x777777 }));
    for (const x of [-8.1, -4.9]) this.add(Models.box(0.06, 0.3, 0.9, 0x6c7880, x, 2.0, -9.05));
    for (let i = 0; i < 5; i++) {
      const x = -8 + i * 0.75;
      const len = 0.35 + (i % 2) * 0.15;
      this.add(Models.box(0.025, len, 0.025, 0x9aa5ad, x, 2.2 - len, -8.6));
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 4, 8, Math.PI * 1.3), Models.mat(0xb4bec5, { shininess: 60, specular: 0x999999 }));
      hook.position.set(x - 0.06, 2.2 - len - 0.06, -8.6);
      hook.rotation.z = Math.PI * 0.85;
      hook.castShadow = true;
      this.add(hook);
      // a parcel hangs here once there's meat in stock
      const parcel = Models.parcel();
      parcel.position.set(x, 2.2 - len - 0.1, -8.6);
      parcel.rotation.y = (i % 2 ? 0.3 : -0.2);
      parcel.visible = false;
      this.scene.add(parcel);
      this.hookParcels = this.hookParcels || [];
      this.hookParcels.push(parcel);
    }
    // the chest freezer where the meat ends up
    this.meatStore = this.station("meatstore", -8, -6.1, "E");
    // shelving with boxes against the back wall
    for (const y of [0.5, 1.1, 1.7]) this.add(Models.box(1.1, 0.05, 0.5, 0x9aa5ad, -5.3, y, -9.2));
    for (const [x, y, c] of [[-5.55, 0.55, 0xc9a87a], [-5.05, 0.55, 0xd8b98a], [-5.3, 1.15, 0xc9a87a], [-5.5, 1.75, 0xe6dcc8]]) {
      this.add(Models.box(0.4, 0.3, 0.4, c, x, y, -9.2));
    }
    this.collide(-5.9, -4.62, -9.5, -8.9);
    // frost on the floor
    for (let i = 0; i < 6; i++) {
      const f = Models.box(0.5 + (i % 3) * 0.3, 0.01, 0.4, 0xeef6fa, -8 + (i * 1.3) % 3.3, 0.005, -9 + (i * 0.9) % 3, { transparent: true, opacity: 0.6 });
      f.castShadow = false;
      this.add(f);
    }
    // cold blue light inside
    const cold = new THREE.PointLight(0x9fd3ff, 0.45, 5, 1.5);
    cold.position.set(-6.5, 2.3, -7.5);
    this.scene.add(cold);
  },

  // ---------- the shopfront ----------
  chair(x, z, rotY, color) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
      g.add(Models.box(0.05, 0.45, 0.05, 0x6e4a2f, lx, 0, lz));
    }
    g.add(Models.box(0.44, 0.07, 0.44, color, 0, 0.45, 0));
    g.add(Models.box(0.44, 0.45, 0.06, 0x8c5f3c, 0, 0.52, -0.2));
    g.add(Models.box(0.44, 0.08, 0.07, color, 0, 0.92, -0.2));
    this.add(g);
    this.collide(x - 0.24, x + 0.24, z - 0.24, z + 0.24);
    return { x, z, facing: rotY };
  },

  // Remember a table for the customers: its seats, where to step out of
  // each chair, and a ring of corner points to walk round it on
  addTable(x, z, kind, chairs, R) {
    const n = this.tables.length + 1;
    const ring = [[x - R, z - R], [x + R, z - R], [x + R, z + R], [x - R, z + R]].map(([a, b]) => ({ x: a, z: b }));
    const seats = chairs.map((c) => {
      const ox = c.x - x, oz = c.z - z, l = Math.hypot(ox, oz);
      return Object.assign(c, {
        exit: { x: c.x + (ox / l) * 0.7, z: c.z + (oz / l) * 0.7 },
        // where a plate goes on the table in front of this seat
        plate: { x: x + (ox / l) * (kind === "round" ? 0.2 : 0.32), z: z + (oz / l) * (kind === "round" ? 0.2 : 0.32) },
        customer: null,
      });
    });
    const t = { n, x, z, kind, seats, ring, R, topY: 0.78, reach: kind === "round" ? 0.75 : 0.95, party: null, dirty: [] };
    this.tables.push(t);
    // a little number card on the table
    const tex = Models.canvasTexture(64, 48, (c, w, h) => {
      c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#2f3b52"; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
      c.fillStyle = "#2f3b52"; c.font = "bold 34px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(n, w / 2, h / 2 + 2);
    });
    const card = Models.panel(0.16, 0.12, tex);
    const off = kind === "round" ? 0.22 : 0.38;
    card.position.set(x - off * 0.6, 0.84, z + off);
    card.rotation.x = -0.35;
    this.scene.add(card);
    return t;
  },

  table4(x, z, cloth) {
    this.add(Models.box(0.12, 0.72, 0.12, 0x6e4a2f, x, 0, z));
    this.add(Models.box(0.6, 0.04, 0.6, 0x6e4a2f, x, 0, z));
    this.add(Models.box(1.2, 0.05, 1.2, 0x9c6b43, x, 0.72, z));
    // gingham cloth
    const t = Models.canvasTexture(64, 64, (c) => {
      c.fillStyle = "#fff"; c.fillRect(0, 0, 64, 64);
      c.fillStyle = cloth; for (let i = 0; i < 4; i++) { c.globalAlpha = 0.5; c.fillRect(i * 16, 0, 8, 64); c.fillRect(0, i * 16, 64, 8); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
    const clothMesh = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.01, 1.05), new THREE.MeshLambertMaterial({ map: t }));
    clothMesh.position.set(x, 0.775, z);
    clothMesh.receiveShadow = true;
    this.scene.add(clothMesh);
    // a little vase and salt & pepper
    this.add(Models.cyl(0.05, 0.06, 0.16, 0x7fb3d5, 6, x, 0.78, z));
    this.add(Models.ball(0.06, 0xffd45c, 0, x, 0.98, z));
    this.add(Models.cyl(0.025, 0.03, 0.08, 0xffffff, 6, x + 0.2, 0.78, z + 0.15));
    this.add(Models.cyl(0.025, 0.03, 0.08, 0x333333, 6, x + 0.28, 0.78, z + 0.15));
    this.collide(x - 0.6, x + 0.6, z - 0.6, z + 0.6);
    const chairCol = 0xd8584c;
    // (seats listed so opposite pairs come first: a party of 2 sits face to face)
    this.addTable(x, z, "square", [
      this.chair(x, z - 0.95, 0, chairCol),
      this.chair(x, z + 0.95, Math.PI, chairCol),
      this.chair(x - 0.95, z, Math.PI / 2, chairCol),
      this.chair(x + 0.95, z, -Math.PI / 2, chairCol),
    ], 1.65);
  },

  table2(x, z) {
    this.add(Models.cyl(0.05, 0.05, 0.72, 0x444444, 6, x, 0, z));
    this.add(Models.cyl(0.25, 0.3, 0.04, 0x444444, 8, x, 0, z));
    this.add(Models.cyl(0.45, 0.45, 0.05, 0xf3ead8, 12, x, 0.72, z));
    this.add(Models.cyl(0.04, 0.05, 0.12, 0xe07a9b, 6, x, 0.77, z));
    this.collide(x - 0.42, x + 0.42, z - 0.42, z + 0.42);
    this.addTable(x, z, "round", [
      this.chair(x - 0.8, z, Math.PI / 2, 0x5e9e98),
      this.chair(x + 0.8, z, -Math.PI / 2, 0x5e9e98),
    ], 1.45);
  },

  plant(x, z, big) {
    const s = big ? 1.3 : 1;
    this.add(Models.cyl(0.24 * s, 0.18 * s, 0.4 * s, 0xc96f4a, 8, x, 0, z));
    this.add(Models.cyl(0.26 * s, 0.26 * s, 0.06, 0xa85a3a, 8, x, 0.4 * s, z));
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26;
      const leaf = Models.ball(0.2 * s, i % 2 ? 0x5f9a45 : 0x76b35a, 0, x + Math.sin(a) * 0.14 * s, (0.62 + (i % 3) * 0.18) * s, z + Math.cos(a) * 0.14 * s);
      leaf.scale.set(0.7, 1.4, 0.7);
      this.add(leaf);
    }
    this.collide(x - 0.28 * s, x + 0.28 * s, z - 0.28 * s, z + 0.28 * s);
  },

  // A framed picture hung on the west wall, facing into the room
  picture(z, y, w, h, draw) {
    const t = Models.canvasTexture(256, Math.round(256 * h / w), draw);
    this.add(Models.box(0.05, h + 0.1, w + 0.1, 0x5b4636, this.X0 + 0.03, y - (h + 0.1) / 2, z));
    const p = Models.panel(w, h, t);
    p.rotation.y = Math.PI / 2;
    p.position.set(this.X0 + 0.065, y, z);
    this.scene.add(p);
  },

  buildDining() {
    this.table4(-5.5, 0.5, "#d8584c");
    this.table4(5.5, 0.5, "#d8584c");
    this.table4(-5.5, 4.6, "#5e9e98");
    this.table4(5.5, 4.6, "#5e9e98");
    this.table2(-2.1, 2.6);
    this.table2(2.1, 2.6);

    this.plant(-8, 7, true);
    this.plant(8, 7, true);
    this.plant(-8, -2, false);
    this.plant(8, -2, false);

    // The till by the door: bills come from here
    this.till = this.station("till", 6.5, 6.95, "N");

    // Pictures of the regulars on the wall
    const face = (c, w, h, bg, furCol, ears) => {
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      c.fillStyle = furCol;
      if (ears === "round") { c.beginPath(); c.arc(w * 0.3, h * 0.3, w * 0.1, 0, 7); c.arc(w * 0.7, h * 0.3, w * 0.1, 0, 7); c.fill(); }
      if (ears === "pointy") { c.beginPath(); c.moveTo(w * 0.25, h * 0.45); c.lineTo(w * 0.3, h * 0.15); c.lineTo(w * 0.45, h * 0.35); c.moveTo(w * 0.75, h * 0.45); c.lineTo(w * 0.7, h * 0.15); c.lineTo(w * 0.55, h * 0.35); c.fill(); }
      if (ears === "frog") { c.beginPath(); c.arc(w * 0.35, h * 0.33, w * 0.11, 0, 7); c.arc(w * 0.65, h * 0.33, w * 0.11, 0, 7); c.fill(); }
      c.beginPath(); c.ellipse(w / 2, h * 0.56, w * 0.26, h * 0.27, 0, 0, 7); c.fill();
      c.fillStyle = "#1d1712";
      const ey = ears === "frog" ? h * 0.33 : h * 0.52;
      c.beginPath(); c.arc(w * (ears === "frog" ? 0.35 : 0.42), ey, w * 0.03, 0, 7); c.arc(w * (ears === "frog" ? 0.65 : 0.58), ey, w * 0.03, 0, 7); c.fill();
      c.strokeStyle = "#1d1712"; c.lineWidth = 4; c.beginPath(); c.arc(w / 2, h * 0.62, w * 0.08, 0.2, Math.PI - 0.2); c.stroke();
      c.fillStyle = "rgba(240,120,120,0.6)"; c.beginPath(); c.arc(w * 0.33, h * 0.64, w * 0.045, 0, 7); c.arc(w * 0.67, h * 0.64, w * 0.045, 0, 7); c.fill();
    };
    this.picture(-0.8, 1.7, 0.8, 0.8, (c, w, h) => face(c, w, h, "#f7e7b4", "#b07a4f", "round"));   // a bear
    this.picture(5.6, 1.7, 0.8, 0.8, (c, w, h) => face(c, w, h, "#d6ecf3", "#e8a25c", "pointy"));    // a cat
    this.picture(6.9, 1.55, 0.5, 0.5, (c, w, h) => face(c, w, h, "#f3d6e4", "#7cc46a", "frog"));     // a frog
    // Specials board
    this.picture(2.4, 1.65, 1.5, 1.0, (c, w, h) => {
      c.fillStyle = "#2c3a33"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#f3efe3"; c.textAlign = "center";
      c.font = "bold 30px cursive, sans-serif"; c.fillText("Today's Specials", w / 2, 38);
      c.font = "22px cursive, sans-serif";
      c.fillText("Friendship Stew ......... 8", w / 2, 82);
      c.fillText("Neighbour Pie ............ 7", w / 2, 116);
      c.fillText("Mystery Burger ......... 9", w / 2, 150);
      c.fillStyle = "#f2b8c6"; c.font = "18px cursive, sans-serif"; c.fillText("made with love ♥ & locally sourced", w / 2, 160 + 0);
    });
  },

  // ---------- out front ----------
  buildOutside() {
    const Z1 = this.Z1 + 0.25;
    // pavement, kerb and road
    const slabs = Models.canvasTexture(64, 64, (c) => {
      c.fillStyle = "#cfcac0"; c.fillRect(0, 0, 64, 64);
      c.strokeStyle = "#b3ada2"; c.lineWidth = 2; c.strokeRect(1, 1, 62, 62);
    });
    this.floor(-14, Z1, 14, Z1 + 3.6, slabs, 28, 3.6).position.y = 0.01;
    this.add(Models.box(28, 0.12, 0.25, 0xa7a197, 0, 0, Z1 + 3.72));
    const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 8), Models.mat(0x4a4d55));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.0, Z1 + 7.85);
    road.receiveShadow = true;
    this.scene.add(road);
    for (let x = -18; x < 18; x += 3) this.add(Models.box(1.5, 0.01, 0.15, 0xf2efe6, x, 0.005, Z1 + 7.5));

    // the restaurant's sign, on posts by the door. "FOR" is on its own
    // little board, hanging on by one nail...
    const signX = -4.2, signZ = Z1 + 1.1;
    for (const dx of [-1.55, 1.55]) {
      this.add(Models.box(0.12, 2.6, 0.12, 0x5b4636, signX + dx, 0, signZ));
      this.collide(signX + dx - 0.1, signX + dx + 0.1, signZ - 0.1, signZ + 0.1);
    }
    this.add(Models.box(3.3, 1.25, 0.1, 0x5b4636, signX, 1.3, signZ - 0.02));
    const SW = 3.1, SH = 1.12, CW = 768, CH = 278;   // sign size in metres / canvas pixels
    const signTex = Models.canvasTexture(CW, CH, (c, w, h) => {
      c.fillStyle = "#f6e7c1"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#d8584c"; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20);
      c.fillStyle = "#2c5f5b"; c.textBaseline = "middle"; c.textAlign = "center";
      c.font = "italic bold 92px Georgia, serif";
      c.fillText("Rosie's Restaurant", w / 2, 88);
      // the tagline, with a gap where "for" used to be
      c.fillStyle = "#d8584c";
      c.font = "bold 46px Georgia, serif";
      c.textAlign = "left";
      c.fillText("COOK", 70, 196);
      c.textAlign = "right";
      c.fillText("YOUR FRIENDS", w - 36, 196);
      c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(232, 160, 104, 72);
      c.fillStyle = "#5b4636"; c.beginPath(); c.arc(242, 168, 5, 0, 7); c.arc(326, 168, 5, 0, 7); c.fill();
    });
    const sign = Models.panel(SW, SH, signTex);
    sign.position.set(signX, 1.92, signZ + 0.04);
    this.scene.add(sign);
    const forTex = Models.canvasTexture(192, 96, (c, w, h) => {
      c.fillStyle = "#f6e7c1"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#d8584c"; c.lineWidth = 8; c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = "#d8584c"; c.font = "italic bold 64px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("for", w / 2, h / 2 + 2);
      c.fillStyle = "#5b4636"; c.beginPath(); c.arc(16, 16, 5, 0, 7); c.fill();
    });
    const forBoard = new THREE.Group();
    // hangs by its one remaining nail (the left one)
    forBoard.position.set(signX - SW / 2 + SW * (242 / CW), 1.92 + SH * (0.5 - 168 / CH), signZ + 0.09);
    const fb = Models.panel(0.46, 0.23, forTex);
    fb.position.set(0.23 - 0.04, -0.115 + 0.04, 0);
    forBoard.add(fb);
    forBoard.rotation.z = -0.55;
    this.scene.add(forBoard);
    this.forBoard = forBoard;

    // a chalkboard A-frame by the door
    const board = Models.canvasTexture(128, 160, (c, w, h) => {
      c.fillStyle = "#2c3a33"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#8c5f3c"; c.lineWidth = 10; c.strokeRect(0, 0, w, h);
      c.fillStyle = "#f3efe3"; c.textAlign = "center"; c.font = "bold 22px cursive, sans-serif";
      c.fillText("OPEN!", w / 2, 36);
      c.font = "16px cursive, sans-serif";
      c.fillText("Everyone's", w / 2, 72); c.fillText("welcome :)", w / 2, 94);
      c.fillStyle = "#f2b8c6"; c.fillText("♥", w / 2, 128);
    });
    for (const s of [-1, 1]) {
      const p = Models.panel(0.75, 0.95, board);
      p.position.set(2, 0.48, Z1 + 1.2 + s * 0.13);
      p.rotation.x = s * 0.25;
      if (s < 0) p.rotation.y = Math.PI;
      this.scene.add(p);
    }
    this.collide(1.6, 2.4, Z1 + 0.95, Z1 + 1.45);

    // street lamp, bench and trees
    const lampX = 6.5, lampZ = Z1 + 2.9;
    this.add(Models.cyl(0.07, 0.1, 3.0, 0x2f3b52, 6, lampX, 0, lampZ));
    this.add(Models.box(0.35, 0.3, 0.35, 0x2f3b52, lampX, 3.0, lampZ));
    this.add(Models.box(0.25, 0.22, 0.25, 0xfff1b8, lampX, 3.03, lampZ, { emissive: 0x8a7a40 }));
    this.collide(lampX - 0.12, lampX + 0.12, lampZ - 0.12, lampZ + 0.12);
    // bench
    this.add(Models.box(1.6, 0.08, 0.45, 0x9c6b43, 9.5, 0.42, Z1 + 1.0));
    this.add(Models.box(1.6, 0.4, 0.08, 0x9c6b43, 9.5, 0.55, Z1 + 0.8));
    for (const dx of [-0.7, 0.7]) this.add(Models.box(0.08, 0.42, 0.4, 0x2f3b52, 9.5 + dx, 0, Z1 + 1.0));
    this.collide(8.7, 10.3, Z1 + 0.75, Z1 + 1.25);
    for (const [x, z, s] of [[-11.5, Z1 + 1.5, 1], [11.8, Z1 + 2.2, 0.9], [-13, -2, 1.3], [13, -4, 1.2], [-12.5, -8, 1.1], [12.5, 3, 1]]) {
      this.add(Models.cyl(0.12 * s, 0.16 * s, 1.0 * s, 0x7a5232, 6, x, 0, z));
      this.add(Models.ball(0.8 * s, 0x5f9a45, 0, x, 1.6 * s, z));
      this.add(Models.ball(0.55 * s, 0x76b35a, 0, x + 0.3 * s, 2.15 * s, z - 0.1));
      this.collide(x - 0.2, x + 0.2, z - 0.2, z + 0.2);
    }
    // the building's outside walls are brick; fences down the sides keep you on the street
    this.add(Models.box(0.25, this.TALL, 0.01, 0xb8644e, this.X0 - 0.125, 0, this.Z1 + 0.25));
    // invisible edges of the world
    this.collide(-30, this.X0 - 0.25, -30, this.Z1 + 0.25);
    this.collide(this.X1 + 0.25, 30, -30, this.Z1 + 0.25);
    this.collide(-30, -12.5, -30, 30);
    this.collide(12.5, 30, -30, 30);
    this.collide(-30, 30, Z1 + 3.6, 30);
  },
};
