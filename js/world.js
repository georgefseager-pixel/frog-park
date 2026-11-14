// ============================================================
// world.js — Lilypad Park after dark
// ============================================================
// A fenced square park (100 x 100 m) with paths, a giant Friggle Fraggle
// statue in the central plaza, lamp posts, trees, benches and frog bins,
// life-size Friggle Fraggle figures and signs about him. The gates on the
// north, east and west sides are chained shut: those are the areas that will
// unlock on later nights. A ferris wheel and a big top loom beyond the fence.
//
// Solid things register round colliders in World.colliders ({ x, z, r }),
// and the fence keeps you inside World.bounds.

const World = {
  colliders: [],
  occluders: [],         // things you can't see through at eye height ({ x, z, r }): trees, the statue
  bounds: 48.6,          // how far from the centre you can walk (fence is at 50)
  flickerLamps: [],
  wheel: null,

  build(scene) {
    this.scene = scene;
    this.rand = mulberry32(1337); // seeded, so the park is laid out the same every time

    scene.background = new THREE.Color(0x070b12);
    scene.fog = new THREE.FogExp2(0x070b12, 0.032);

    this.buildSky();
    this.buildLights();
    this.buildGround();
    this.buildPaths();
    this.buildPlaza();
    this.buildFence();
    this.buildGates();
    this.buildStoreroom();
    this.setStoreroomOpen(false);
    this.buildLamps();
    this.buildBenchesAndBins();
    this.buildFriggles();
    this.buildSigns();
    this.buildTrees();
    this.buildDistantRides();
  },

  // ---------- helpers ----------
  mats: {},
  mat(color, extra) {
    const key = color + JSON.stringify(extra || {});
    if (!this.mats[key]) {
      this.mats[key] = new THREE.MeshPhongMaterial(Object.assign({ color, flatShading: true, shininess: 4 }, extra));
    }
    return this.mats[key];
  },
  add(geo, material, x, y, z, parent) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    (parent || this.scene).add(m);
    return m;
  },
  collide(x, z, r) { this.colliders.push({ x, z, r }); },

  // Is this spot on (or near) a path or the plaza? Keeps trees off the paths.
  nearPath(x, z, margin) {
    if (Math.abs(x) < 1.5 + margin && z > -50 && z < 50) return true;   // north-south path
    if (Math.abs(z) < 1.5 + margin) return true;                         // east-west path
    const d = Math.hypot(x, z);
    if (Math.abs(d - 20) < 1.5 + margin) return true;                   // ring path
    if (d < 9 + margin) return true;                                     // plaza
    return false;
  },

  // ---------- sky ----------
  buildSky() {
    const starGeo = new THREE.BufferGeometry();
    const pts = [];
    for (let i = 0; i < 700; i++) {
      const theta = this.rand() * Math.PI * 2;
      const phi = Math.acos(0.08 + this.rand() * 0.92); // upper sky only
      const r = 400;
      pts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xaabbdd, size: 1.4, sizeAttenuation: false, fog: false }));
    this.scene.add(stars);

    const moon = this.add(new THREE.IcosahedronGeometry(12, 1),
      new THREE.MeshBasicMaterial({ color: 0xdfe6d2, fog: false }), -150, 170, -260);
    // Faint halo round the moon
    const halo = new THREE.Mesh(new THREE.CircleGeometry(30, 24),
      new THREE.MeshBasicMaterial({ color: 0x6f7f90, transparent: true, opacity: 0.12, fog: false, depthWrite: false }));
    halo.position.copy(moon.position).multiplyScalar(1.01);
    halo.lookAt(0, 0, 0);
    this.scene.add(halo);
  },

  buildLights() {
    this.scene.add(new THREE.HemisphereLight(0x2c3a5a, 0x0b120b, 0.55));
    const moonLight = new THREE.DirectionalLight(0x8090c0, 0.35);
    moonLight.position.set(-150, 170, -260);
    this.scene.add(moonLight);
  },

  // ---------- ground ----------
  buildGround() {
    // Big flat ground; every triangle gets a slightly different green for a low-poly look
    let geo = new THREE.PlaneGeometry(400, 400, 80, 80).toNonIndexed();
    geo.rotateX(-Math.PI / 2);
    const colors = [];
    const c = new THREE.Color();
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      const x = pos.getX(i), z = pos.getZ(i);
      const inside = Math.abs(x) < 50 && Math.abs(z) < 50;
      const v = this.rand() * 0.035;
      if (inside) c.setRGB(0.07 + v, 0.13 + v * 1.4, 0.06 + v);
      else c.setRGB(0.05 + v, 0.08 + v, 0.05 + v);
      for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    this.add(geo, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 0 }), 0, 0, 0);

    // Grass tufts scattered about (one instanced mesh, cheap to draw)
    const tuftGeo = new THREE.ConeGeometry(0.12, 0.35, 3);
    tuftGeo.translate(0, 0.17, 0);
    const count = 900;
    const tufts = new THREE.InstancedMesh(tuftGeo, this.mat(0x1d3a17), count);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    let n = 0;
    while (n < count) {
      const x = (this.rand() - 0.5) * 98, z = (this.rand() - 0.5) * 98;
      if (this.nearPath(x, z, 0.2)) continue;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.rand() * 6.28);
      const k = 0.6 + this.rand() * 0.9;
      s.set(k, k, k);
      p.set(x, 0, z);
      tufts.setMatrixAt(n++, m.compose(p, q, s));
    }
    this.scene.add(tufts);
  },

  buildPaths() {
    const pathMat = new THREE.MeshPhongMaterial({ color: 0x4a4740, flatShading: true, shininess: 2 });
    const ns = new THREE.Mesh(new THREE.PlaneGeometry(3, 100), pathMat);
    ns.rotation.x = -Math.PI / 2; ns.position.y = 0.02;
    this.scene.add(ns);
    const ew = new THREE.Mesh(new THREE.PlaneGeometry(100, 3), pathMat);
    ew.rotation.x = -Math.PI / 2; ew.position.y = 0.021;
    this.scene.add(ew);
    const ring = new THREE.Mesh(new THREE.RingGeometry(18.5, 21.5, 48), pathMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.022;
    this.scene.add(ring);
  },

  // ---------- central plaza with the mascot statue ----------
  buildPlaza() {
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(9, 16), this.mat(0x5a564c));
    plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.03;
    this.scene.add(plaza);
    // Lily-pad pattern on the plaza
    const pad = new THREE.Mesh(new THREE.CircleGeometry(6, 14, 0.3, Math.PI * 2 - 0.6), this.mat(0x2f4a2a));
    pad.rotation.x = -Math.PI / 2; pad.position.y = 0.035;
    this.scene.add(pad);

    // Pedestal
    this.add(new THREE.CylinderGeometry(2.4, 2.8, 1.2, 8), this.mat(0x6b665c), 0, 0.6, 0);
    this.add(new THREE.CylinderGeometry(2.1, 2.1, 0.25, 8), this.mat(0x7c776b), 0, 1.32, 0);
    this.collide(0, 0, 3.0);
    this.occluders.push({ x: 0, z: 0, r: 2.2 });

    // A giant Friggle Fraggle waving from the pedestal. His head slowly turns to follow you.
    const statue = makeFriggle("wave");
    statue.position.set(0, 1.45, 0);
    statue.scale.setScalar(1.9);
    this.scene.add(statue);
    this.statue = statue;
    // Brass plaque on the front of the pedestal
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.45), new THREE.MeshPhongMaterial({
      map: this.signTexture("FRIGGLE FRAGGLE", "#6b5a2a", "#e8d79a", 512, 144), flatShading: true,
    }));
    plaque.position.set(0, 0.62, 2.62);
    plaque.rotation.x = -0.32; // the pedestal slopes outwards
    this.scene.add(plaque);

    // A sickly green uplight on the statue
    const up = new THREE.SpotLight(0x9dff7a, 1.2, 16, 0.55, 0.6, 1);
    up.position.set(0, 0.3, 5);
    up.target = statue.userData.neck;
    this.scene.add(up);
  },

  // ---------- Friggle Fraggle figures dotted round the park ----------
  // Life-size figures in different poses. They don't move... yet.
  buildFriggles() {
    const spots = [
      // x, z, pose, look towards (x, z)
      [4.5, 30, "stand", 0, 30],
      [-5, 12.5, "wave", 0, 20],
      [12, 24, "sit", 2, 24],
      [24, 6, "hug", 20, 0],
      [-14, -24, "slump", -2, -24],
      [-30, 5, "point", -30, 0],
      [30, -10, "peek", 30, 0],
      [-6, -42, "cheer", 0, -42],
      [40, 40, "stand", 0, 0],
      [-40, 30, "sit", 0, 0],
      [6, -14, "peek", 0, 0],
      [-44, -44, "slump", 0, 0],
      [15, 44, "wave", 0, 44],
      [-12, 27, "stand", -2, 27],
      [42, -30, "hug", 30, -30],
      [-24, 38, "point", 0, 44],
    ];
    this.friggles = [];
    for (const [x, z, pose, lx, lz] of spots) {
      const f = makeFriggle(pose);
      f.position.set(x, 0, z);
      f.rotation.y = Math.atan2(lx - x, lz - z) + (this.rand() - 0.5) * 0.4;
      this.scene.add(f);
      this.collide(x, z, 0.55);
      this.friggles.push(f);
    }
    this.poseTimer = 40 + Math.random() * 40;
  },

  // Very rarely, a figure you aren't looking at quietly takes up a new pose.
  // Sometimes it turns to face where you're standing, too.
  updateFriggles(dt, playerPos, camera) {
    this.poseTimer -= dt;
    if (this.poseTimer > 0 || !camera) return;
    this.poseTimer = 45 + Math.random() * 75; // roughly once every one to two minutes

    const frustum = new THREE.Frustum().setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const sphere = new THREE.Sphere(new THREE.Vector3(), 1.4);
    const unseen = this.friggles.filter((f) => {
      sphere.center.set(f.position.x, 1, f.position.z);
      const far = Math.hypot(f.position.x - playerPos.x, f.position.z - playerPos.z) > 6;
      return far && !frustum.intersectsSphere(sphere);
    });
    if (!unseen.length) { this.poseTimer = 5; return; } // try again soon
    const old = unseen[Math.floor(Math.random() * unseen.length)];
    const choices = FRIGGLE_POSES.filter((p) => p !== old.userData.pose);
    const f = makeFriggle(choices[Math.floor(Math.random() * choices.length)]);
    f.position.copy(old.position);
    if (old.userData.dirt > 0) setFriggleDirt(f, old.userData.dirt); // still grubby
    f.rotation.y = Math.random() < 0.5
      ? Math.atan2(playerPos.x - f.position.x, playerPos.z - f.position.z) // now facing you...
      : old.rotation.y + (Math.random() - 0.5) * 1.2;
    this.scene.remove(old);
    this.scene.add(f);
    this.friggles[this.friggles.indexOf(old)] = f;
  },

  // Tip a bin's lid open for a moment (when you empty your bag into it)
  openBin(bin) { bin.t = 0; },
  updateBins(dt) {
    for (const b of this.bins) {
      if (b.t < 0) continue;
      b.t += dt;
      const t = b.t;
      let a;
      if (t < 0.15) a = t / 0.15;                                   // lift
      else if (t < 0.85) a = 1 + Math.sin((t - 0.15) * 30) * 0.04;  // jiggle while the bag empties
      else if (t < 1.0) a = 1 - (t - 0.85) / 0.15;                  // drop shut
      else if (t < 1.2) a = Math.sin((t - 1.0) / 0.2 * Math.PI) * 0.12; // little bounce
      else { a = 0; b.t = -1; }
      b.lid.rotation.x = -0.5 * a;
    }
  },

  // ---------- signs about Friggle Fraggle ----------
  buildSigns() {
    const signs = [
      // x, z, facing (x, z), text
      [-2.7, 42, 0, 42, "Welcome to Lilypad Park! Friggle Fraggle is SO happy you're here."],
      [-2.7, 32, 0, 32, "Friggle Fraggle hates litterbugs."],
      [2.7, -12, 0, -12, "Please do not feed Friggle Fraggle."],
      [12, 2.7, 12, 0, "No running! Friggle Fraggle loves a chase."],
      [-12, -2.7, -12, 0, "Smile! Friggle Fraggle is smiling at you."],
      [-2.7, -32, 0, -32, "Friggle Fraggle never sleeps."],
      [34.5, 2.7, 34.5, 0, "Friggle Fraggle loves hugs. Friggle Fraggle never lets go."],
      [-32, -2.7, -32, 0, "Lost? Stay where you are. Friggle Fraggle will find you."],
      [-2.7, -45, 0, -45, "Friggle Fraggle's Rule #1: Be out before dark!"],
      [16.4, 16.4, 0, 0, "Have you seen Friggle Fraggle? He's closer than you think!"],
      [-16.4, 16.4, 0, 0, "Friggle Fraggle counts everyone in... and everyone out."],
      [16.4, -16.4, 0, 0, "Keep the park tidy and Friggle Fraggle stays happy :)"],
      [-16.4, -16.4, 0, 0, "Friggle Fraggle is always watching. (He loves watching!)"],
    ];
    const wood = this.mat(0x4a3420);
    for (const [x, z, fx, fz, text] of signs) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = Math.atan2(fx - x, fz - z);
      this.scene.add(g);
      for (const s of [-0.62, 0.62]) this.add(new THREE.BoxGeometry(0.1, 1.95, 0.1), wood, s, 0.97, -0.05, g);
      const tex = this.friggleSignTexture(text);
      const face = new THREE.MeshPhongMaterial({ map: tex, emissiveMap: tex, emissive: 0x3a3a3a, flatShading: true });
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.06), [wood, wood, wood, wood, face, wood]);
      board.position.y = 1.45;
      board.rotation.z = (this.rand() - 0.5) * 0.05; // hung a bit crooked
      g.add(board);
      // Colliders on the posts and the middle
      const c = Math.cos(g.rotation.y), sn = Math.sin(g.rotation.y);
      for (const s of [-0.62, 0, 0.62]) this.collide(x + c * s, z - sn * s, 0.2);
    }
  },

  // A cute sign face: cream board, green border, a little Friggle face, and the words.
  // Each one is a bit weathered and grubby.
  friggleSignTexture(text) {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 320;
    const g = cv.getContext("2d");
    g.fillStyle = "#efe6c8"; g.fillRect(0, 0, 512, 320);
    // Grime and water stains
    for (let i = 0; i < 18; i++) {
      g.fillStyle = `rgba(${60 + this.rand() * 40},${50 + this.rand() * 30},20,${0.04 + this.rand() * 0.08})`;
      g.beginPath();
      g.ellipse(this.rand() * 512, this.rand() * 320, 10 + this.rand() * 60, 6 + this.rand() * 40, this.rand() * 3, 0, Math.PI * 2);
      g.fill();
    }
    // Drips running down from the top
    for (let i = 0; i < 4; i++) {
      const x = 30 + this.rand() * 450, h = 30 + this.rand() * 90;
      g.fillStyle = "rgba(70,55,25,0.12)";
      g.fillRect(x, 0, 3 + this.rand() * 4, h);
    }
    g.strokeStyle = "#4f8a35"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 300);
    g.strokeStyle = "#8cc85c"; g.lineWidth = 4; g.strokeRect(24, 24, 464, 272);

    // Friggle's face on the left
    const fx = 92, fy = 160;
    g.fillStyle = "#8cc85c"; g.strokeStyle = "#3f6a2c"; g.lineWidth = 4;
    for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * 34, fy - 32, 22, 0, Math.PI * 2); g.fill(); g.stroke(); }
    g.beginPath(); g.ellipse(fx, fy, 58, 40, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * 34, fy - 32, 22, Math.PI * 1.05, Math.PI * 1.95); g.fill(); }
    g.fillStyle = "#111";
    for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * 35, fy - 30, 6, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#3f6a2c";
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * 8, fy - 6, 2.5, 4, 0, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.moveTo(fx - 38, fy + 8); g.quadraticCurveTo(fx, fy + 22, fx + 38, fy + 8); g.stroke();

    // The words, wrapped to fit
    g.fillStyle = "#2b3a22";
    g.textAlign = "center"; g.textBaseline = "middle";
    const maxW = 300, cx = 330;
    let size = 40, lines;
    do {
      g.font = `bold ${size}px "Trebuchet MS", sans-serif`;
      lines = [];
      let line = "";
      for (const w of text.split(" ")) {
        const test = line ? line + " " + w : w;
        if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
      }
      lines.push(line);
      size -= 2;
    } while (lines.length * size * 1.2 > 240 && size > 18);
    const lh = (size + 2) * 1.2;
    lines.forEach((l, i) => g.fillText(l, cx, 160 + (i - (lines.length - 1) / 2) * lh));

    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    return tex;
  },

  // ---------- fence round the edge ----------
  buildFence() {
    const postGeo = new THREE.BoxGeometry(0.15, 1.4, 0.15);
    postGeo.translate(0, 0.7, 0);
    const posts = [];
    const gateGap = (v) => Math.abs(v) < 3; // leave gaps in the middle of each side for the gates
    for (let v = -50; v <= 50; v += 2) {
      if (gateGap(v)) continue;
      posts.push([v, -50], [v, 50], [-50, v], [50, v]);
    }
    const inst = new THREE.InstancedMesh(postGeo, this.mat(0x2b2620), posts.length);
    const m = new THREE.Matrix4();
    posts.forEach(([x, z], i) => inst.setMatrixAt(i, m.makeTranslation(x, 0, z)));
    this.scene.add(inst);

    // Two rails along each side (in two halves, either side of the gate)
    const railMat = this.mat(0x3a3229);
    for (const h of [0.5, 1.2]) {
      for (const half of [-1, 1]) {
        const len = 47, mid = half * (3 + len / 2);
        this.add(new THREE.BoxGeometry(len, 0.1, 0.08), railMat, mid, h, -50);
        this.add(new THREE.BoxGeometry(len, 0.1, 0.08), railMat, mid, h, 50);
        this.add(new THREE.BoxGeometry(0.08, 0.1, len), railMat, -50, h, mid);
        this.add(new THREE.BoxGeometry(0.08, 0.1, len), railMat, 50, h, mid);
      }
    }
  },

  // A canvas texture with some words on it (for signs)
  signTexture(text, bg, fg, w, h) {
    const cv = document.createElement("canvas");
    cv.width = w || 512; cv.height = h || 128;
    const g = cv.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, cv.width - 16, cv.height - 16);
    g.fillStyle = fg;
    g.font = "bold " + Math.floor(cv.height * 0.5) + "px Trebuchet MS, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, cv.width / 2, cv.height / 2 + 4);
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    return tex;
  },

  // ---------- gates ----------
  buildGates() {
    // Main entrance (south), behind you at the start
    this.buildGate(0, 50, 0, "LILYPAD PARK", 0x2d5a26, 0xc9e08a, false);
    // Locked gates to areas that open on later nights
    this.buildGate(0, -50, Math.PI, "CLOSED", 0x4a1414, 0xe0c8a0, true);
    this.buildGate(50, 0, -Math.PI / 2, "CLOSED", 0x4a1414, 0xe0c8a0, true);
    // West gate: to the storeroom (opens on Night 3)
    this.westGate = this.buildGate(-50, 0, Math.PI / 2, "STAFF ONLY", 0x4a1414, 0xe0c8a0, true);
  },

  buildGate(x, z, rotY, text, signBg, signFg, chained) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    this.scene.add(g);
    const stone = this.mat(0x4e4a42);
    for (const side of [-1, 1]) {
      this.add(new THREE.BoxGeometry(1, 4.2, 1), stone, side * 3, 2.1, 0, g);
      // Frog-eye knobs on the pillars
      this.add(new THREE.IcosahedronGeometry(0.45, 0), this.mat(0x3f8a34), side * 3, 4.5, 0, g);
    }
    // Arch sign
    const sign = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.1, 0.2), [
      stone, stone, stone, stone,
      new THREE.MeshPhongMaterial({ map: this.signTexture(text, "#" + signBg.toString(16).padStart(6, "0"), "#" + signFg.toString(16).padStart(6, "0")), flatShading: true }),
      new THREE.MeshPhongMaterial({ map: this.signTexture(text, "#" + signBg.toString(16).padStart(6, "0"), "#" + signFg.toString(16).padStart(6, "0")), flatShading: true }),
    ]);
    sign.position.set(0, 3.7, 0);
    g.add(sign);
    // Iron bars across the opening: two halves that can swing open
    const bar = new THREE.CylinderGeometry(0.04, 0.04, 3, 4);
    const halves = [-1, 1].map((side) => {
      const h = new THREE.Group();
      h.position.set(side * 2.5, 0, 0); // hinged at the pillar
      g.add(h);
      for (let i = 0.25; i <= 2.25; i += 0.5) this.add(bar, this.mat(0x1a1a1c), -side * i, 1.5, 0, h);
      this.add(new THREE.BoxGeometry(2.5, 0.1, 0.1), this.mat(0x1a1a1c), -side * 1.25, 0.4, 0, h);
      this.add(new THREE.BoxGeometry(2.5, 0.1, 0.1), this.mat(0x1a1a1c), -side * 1.25, 2.6, 0, h);
      return h;
    });
    const chain = new THREE.Group();
    g.add(chain);
    if (chained) {
      // Chain and padlock in the middle
      for (let i = 0; i < 6; i++) {
        const link = this.add(new THREE.TorusGeometry(0.09, 0.025, 3, 6), this.mat(0x6a6a6a), -0.3 + i * 0.12, 1.45 + Math.sin(i) * 0.04, 0.08, chain);
        link.rotation.y = (i % 2) * Math.PI / 2;
      }
      this.add(new THREE.BoxGeometry(0.25, 0.3, 0.12), this.mat(0x8a7a3a), 0, 1.25, 0.1, chain);
    }
    return { group: g, halves, chain };
  },

  // ---------- the storeroom (behind the west gate) ----------
  // A corrugated metal shed outside the fence, full of old broken-down Friggle
  // Fraggle figures, with a flashlight on the workbench. You can see it through
  // the west gate every night, but it's only open on Night 3.
  storeroom: { x0: -66.2, x1: -55.8, z0: -5.7, z1: 5.7, doorZ: 1.2 },
  wallSegs: [],   // walls you can't see through ({ ax, az, bx, bz })

  buildStoreroom() {
    const S = this.storeroom;
    const metal = this.mat(0x4a4f48), metalDark = this.mat(0x3a3e38), rust = this.mat(0x5a3a22);
    const cx = (S.x0 + S.x1) / 2, cz = 0, w = S.x1 - S.x0 + 0.6, d = S.z1 - S.z0 + 0.6, H = 3.4;
    // Floor and a gravel path to the gate
    const floor = this.add(new THREE.PlaneGeometry(w, d), this.mat(0x2e2c28), cx, 0.015, cz);
    floor.rotation.x = -Math.PI / 2;
    const path = this.add(new THREE.PlaneGeometry(6, 2.6), this.mat(0x3e3a32), -52.8, 0.02, 0);
    path.rotation.x = -Math.PI / 2;
    // Walls (front wall has a doorway)
    const wall = (x, z, sx, sz, m) => this.add(new THREE.BoxGeometry(sx, H, sz), m || metal, x, H / 2, z);
    wall(S.x0 - 0.15, cz, 0.3, d);                            // back
    wall(cx, S.z0 - 0.15, w, 0.3, metalDark);                 // sides
    wall(cx, S.z1 + 0.15, w, 0.3, metalDark);
    const fw = (S.z1 - S.doorZ);
    wall(S.x1 + 0.15, S.z1 - fw / 2, 0.3, fw);               // front, either side of the door
    wall(S.x1 + 0.15, S.z0 + fw / 2, 0.3, fw);
    this.add(new THREE.BoxGeometry(0.3, H - 2.3, S.doorZ * 2), metal, S.x1 + 0.15, 2.3 + (H - 2.3) / 2, 0); // above the door
    // Corrugation ribs and rust streaks on the outside of the front wall
    for (let z = S.z0; z <= S.z1; z += 0.5) {
      if (Math.abs(z) < S.doorZ + 0.1) continue;
      this.add(new THREE.BoxGeometry(0.06, H, 0.08), metalDark, S.x1 + 0.32, H / 2, z);
    }
    for (const [z, h] of [[-3.2, 1.4], [2.6, 2.0], [4.4, 0.9]]) this.add(new THREE.BoxGeometry(0.02, h, 0.3), rust, S.x1 + 0.37, H - h / 2, z);
    // Sloping roof
    const roof = this.add(new THREE.BoxGeometry(w + 0.8, 0.15, d + 0.8), this.mat(0x34372f), cx, H + 0.25, cz);
    roof.rotation.z = 0.08;
    // Sign over the door
    const sign = this.add(new THREE.PlaneGeometry(2.2, 0.5), new THREE.MeshPhongMaterial({ map: this.signTexture("STOREROOM", "#2a2e28", "#d8d0b0", 512, 116) }), S.x1 + 0.33, 2.75, 0);
    sign.rotation.y = Math.PI / 2;
    // A caged lamp over the door
    this.add(new THREE.BoxGeometry(0.2, 0.2, 0.2), this.mat(0x1a1a1a), S.x1 + 0.4, 3.15, 0);
    this.storeLampMat = new THREE.MeshBasicMaterial({ color: 0xffc070 });
    const doorLight = new THREE.PointLight(0xffb060, 0.7, 6, 1.6); // always on, so you can see the shed from the park
    doorLight.position.set(S.x1 + 0.9, 2.9, 0);
    this.scene.add(doorLight);
    this.add(new THREE.IcosahedronGeometry(0.1, 0), this.storeLampMat, S.x1 + 0.5, 3.05, 0);

    // The door: hinged at one side, shut except on Night 3
    const door = new THREE.Group();
    door.position.set(S.x1 + 0.15, 0, -S.doorZ);
    this.scene.add(door);
    this.add(new THREE.BoxGeometry(0.08, 2.3, S.doorZ * 2), metalDark, 0, 1.15, S.doorZ, door);
    this.add(new THREE.IcosahedronGeometry(0.05, 0), this.mat(0x8a7a3a), 0.08, 1.1, S.doorZ * 1.8, door);
    this.storeDoor = door;

    // Walls block sight (for the monsters' "can you see it?" checks)
    const X0 = S.x0 - 0.15, X1 = S.x1 + 0.15, Z0 = S.z0 - 0.15, Z1 = S.z1 + 0.15;
    this.wallSegs.push(
      { ax: X0, az: Z0, bx: X0, bz: Z1 }, { ax: X0, az: Z0, bx: X1, bz: Z0 }, { ax: X0, az: Z1, bx: X1, bz: Z1 },
      { ax: X1, az: Z0, bx: X1, bz: -S.doorZ }, { ax: X1, az: S.doorZ, bx: X1, bz: Z1 }
    );

    // ---- inside ----
    // A bare bulb that flickers
    this.storeBulbMat = new THREE.MeshBasicMaterial({ color: 0x222210 });
    this.add(new THREE.CylinderGeometry(0.005, 0.005, 0.6, 3), this.mat(0x111111), cx, H - 0.3, cz);
    this.add(new THREE.IcosahedronGeometry(0.07, 0), this.storeBulbMat, cx, H - 0.62, cz);
    this.storeLight = new THREE.PointLight(0xffd9a0, 0, 11, 1.6);
    this.storeLight.position.set(cx, H - 0.7, cz);
    this.scene.add(this.storeLight);

    // Shelving along both side walls, with old Friggle heads on them
    const shelfWood = this.mat(0x3a2a1a);
    for (const side of [-1, 1]) {
      const z = side * (S.z1 - 0.35);
      for (let x = S.x0 + 1.2; x < S.x1 - 1.5; x += 3) {
        for (const y of [0.05, 0.85, 1.65, 2.45]) this.add(new THREE.BoxGeometry(2.6, 0.05, 0.6), shelfWood, x + 1.3, y, z);
        for (const dx of [0, 2.6]) this.add(new THREE.BoxGeometry(0.06, 2.6, 0.6), shelfWood, x + dx, 1.3, z);
        this.collide(x + 0.65, z, 0.45); this.collide(x + 1.95, z, 0.45);
      }
    }
    const shelfHeads = [[-64.8, 1.65, -5.35, 0.3], [-62.6, 0.85, -5.35, -0.4], [-61.4, 2.45, 5.35, 2.9], [-58.9, 1.65, 5.35, 3.6], [-60.0, 0.85, -5.35, 0.9]];
    for (const [x, y, z, ry] of shelfHeads) this.brokenFriggle("head", x, y, z, ry);
    // Broken figures slumped about: no head, missing arms, toppled over, a heap of parts
    this.brokenFriggle("headless", -65.3, 0, -3.6, 1.2);
    this.brokenFriggle("armless", -65.4, 0, 3.4, 2.0);
    this.brokenFriggle("toppled", -60.5, 0, -3.4, 0.4);
    this.brokenFriggle("toppled", -63.2, 0, 3.6, 2.6);
    this.brokenFriggle("headless", -57.3, 0, 4.4, -2.2);
    this.brokenFriggle("armless", -58.0, 0, -4.4, -0.8);
    // Crates
    for (const [x, z, s] of [[-56.8, -4.6, 0.8], [-57.4, -3.9, 0.6], [-65.5, -1.6, 0.7], [-65.5, -0.8, 0.5]]) {
      const c = this.add(new THREE.BoxGeometry(s, s, s), this.mat(0x5a4a30), x, s / 2, z);
      c.rotation.y = x * 3;
      this.collide(x, z, s * 0.6);
    }
    // The workbench at the back, where the flashlight is
    this.add(new THREE.BoxGeometry(1.0, 0.08, 2.2), shelfWood, -65.55, 0.9, 1.2);
    for (const [dx, dz] of [[-0.4, -1], [0.4, -1], [-0.4, 1], [0.4, 1]]) this.add(new THREE.BoxGeometry(0.06, 0.9, 0.06), shelfWood, -65.55 + dx, 0.45, 1.2 + dz);
    this.collide(-65.6, 0.6, 0.6); this.collide(-65.6, 1.8, 0.6);
    this.flashlightSpot = new THREE.Vector3(-65.35, 0.97, 1.2);
  },

  // One of the old figures, in a sorry state
  brokenFriggle(kind, x, y, z, ry) {
    const f = makeFriggle(kind === "toppled" ? "slump" : kind === "armless" ? "slump" : "stand");
    const ud = f.userData;
    // Faded, dusty plush
    const dusty = FriggleMats.get().plush.clone();
    dusty.color.set(0x7a9a5a);
    f.traverse((o) => { if (o.isMesh && o.material === FriggleMats.get().plush) o.material = dusty; });
    if (kind === "head") {
      // Just the head, sat on a shelf
      const head = ud.neck;
      f.remove(head);
      head.position.set(x, y - 0.03, z);
      head.rotation.set(0, ry, (Math.random() - 0.5) * 0.4);
      this.scene.add(head);
      return;
    }
    if (kind === "headless") { ud.neck.visible = false; ud.shoulderL.rotation.z = -0.1; }
    if (kind === "armless") { ud.shoulderR.visible = false; ud.neck.rotation.set(0.7, 0, -0.4); }
    f.position.set(x, y, z);
    f.rotation.y = ry;
    if (kind === "toppled") { f.rotation.z = Math.PI / 2 - 0.1; f.position.y = 0.42; }
    f.scale.setScalar(0.95);
    this.scene.add(f);
    this.collide(x, z, 0.5);
  },

  // Open the west gate and the storeroom (Night 3), or lock them up again
  setStoreroomOpen(open) {
    this.storeOpen = open;
    const wg = this.westGate;
    wg.chain.visible = !open;
    wg.halves[0].rotation.y = open ? 1.9 : 0;   // swung open, back against the fence
    wg.halves[1].rotation.y = open ? -1.9 : 0;
    this.storeDoor.rotation.y = open ? -1.7 : 0;
    this.storeLight.intensity = open ? 1.0 : 0;
    this.storeBulbMat.color.set(open ? 0xffe2b0 : 0x222210);

  },

  // Can you (or a monster) stand here? The park, plus the storeroom when it's open.
  walkable(x, z, r) {
    r = r || 0;
    const b = this.bounds;
    if (Math.abs(x) <= b && Math.abs(z) <= b) return true;
    if (!this.storeOpen) return false;
    const S = this.storeroom;
    if (x >= -57 && x <= -48 && Math.abs(z) <= 1.3 - r * 0.5) return true;                  // through the gate to the door
    if (x >= S.x0 + r && x <= S.x1 - r && z >= S.z0 + r && z <= S.z1 - r) return true;        // inside
    return false;
  },

  // What's underfoot here? (for footstep sounds)
  surfaceAt(x, z) {
    if (x < this.storeroom.x1) return "floor";
    if (x < -48.6) return "gravel";
    if (Math.hypot(x, z) < 9) return "path"; // the plaza
    return this.nearPath(x, z, 0) ? "path" : "grass";
  },

  // Move from `prev` to `pos`, sliding along the edges of where you can walk
  keepWalkable(pos, prev, r) {
    if (this.walkable(pos.x, pos.z, r)) return;
    if (this.walkable(pos.x, prev.z, r)) { pos.z = prev.z; return; }
    if (this.walkable(prev.x, pos.z, r)) { pos.x = prev.x; return; }
    pos.x = prev.x; pos.z = prev.z;
    if (!this.walkable(pos.x, pos.z, r)) { // (somehow outside: back into the park)
      const b = this.bounds;
      pos.x = Math.max(-b, Math.min(b, pos.x));
      pos.z = Math.max(-b, Math.min(b, pos.z));
    }
  },

  // Is the straight line from a to b hidden behind a storeroom wall?
  wallBetween(ax, az, bx, bz) {
    const cross = (x1, z1, x2, z2) => x1 * z2 - z1 * x2;
    for (const s of this.wallSegs) {
      const rx = bx - ax, rz = bz - az, sx = s.bx - s.ax, sz = s.bz - s.az;
      const den = cross(rx, rz, sx, sz);
      if (Math.abs(den) < 1e-9) continue;
      const t = cross(s.ax - ax, s.az - az, sx, sz) / den;
      const u = cross(s.ax - ax, s.az - az, rx, rz) / den;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) return true;
    }
    return false;
  },

  // ---------- lamp posts ----------
  buildLamps() {
    const spots = [];
    // Along the north-south and east-west paths
    for (const t of [-40, -30, 30, 40]) {
      spots.push([2.2, t], [-2.2, t + 5]);
      spots.push([t, 2.2], [t + 5, -2.2]);
    }
    // Round the ring
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      spots.push([Math.cos(a) * 22.4, Math.sin(a) * 22.4]);
    }
    // Round the plaza
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      spots.push([Math.cos(a) * 9.5, Math.sin(a) * 9.5]);
    }

    const poleGeo = new THREE.CylinderGeometry(0.07, 0.1, 3.6, 6);
    const glowTex = this.glowTexture();
    spots.forEach(([x, z], i) => {
      const lamp = new THREE.Group();
      lamp.position.set(x, 0, z);
      this.scene.add(lamp);
      this.add(poleGeo, this.mat(0x1c2a1c), 0, 1.8, 0, lamp);
      this.add(new THREE.CylinderGeometry(0.22, 0.28, 0.2, 6), this.mat(0x1c2a1c), 0, 0.1, 0, lamp);
      this.add(new THREE.ConeGeometry(0.38, 0.3, 6), this.mat(0x1c2a1c), 0, 3.95, 0, lamp);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd08a });
      const bulb = this.add(new THREE.IcosahedronGeometry(0.2, 0), bulbMat, 0, 3.65, 0, lamp);

      // A pool of light on the ground (fake, cheap) ...
      const poolMat = new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffb860, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = 0.05;
      lamp.add(pool);
      // ... and a real light on about half of them
      let light = null;
      if (i % 2 === 0) {
        light = new THREE.PointLight(0xffc27a, 1.1, 13, 1.5);
        light.position.y = 3.4;
        lamp.add(light);
      }
      this.collide(x, z, 0.25);
      // A few lamps flicker
      if (i % 7 === 3) this.flickerLamps.push({ bulbMat, poolMat, light, base: light ? light.intensity : 0, t: this.rand() * 10 });
    });
  },

  glowTexture() {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    const g = cv.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(cv);
  },

  // ---------- benches and frog bins ----------
  buildBenchesAndBins() {
    const wood = this.mat(0x5a3d24), iron = this.mat(0x1d1d1d);
    const bench = (x, z, rotY) => {
      const b = new THREE.Group();
      b.position.set(x, 0, z);
      b.rotation.y = rotY;
      this.scene.add(b);
      this.add(new THREE.BoxGeometry(1.8, 0.08, 0.5), wood, 0, 0.45, 0, b);
      const back = this.add(new THREE.BoxGeometry(1.8, 0.4, 0.06), wood, 0, 0.75, -0.24, b);
      back.rotation.x = -0.15;
      for (const s of [-0.8, 0.8]) this.add(new THREE.BoxGeometry(0.06, 0.45, 0.45), iron, s, 0.22, 0, b);
      // Two round colliders cover a bench
      const dx = Math.cos(rotY) * 0.55, dz = -Math.sin(rotY) * 0.55;
      this.collide(x + dx, z + dz, 0.5);
      this.collide(x - dx, z - dz, 0.5);
    };
    // Facing the statue round the plaza
    for (let i = 0; i < 8; i++) {
      if (i % 2 === 0) continue; // leave the path openings clear
      const a = (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * 8, z = Math.sin(a) * 8;
      bench(x, z, Math.atan2(-x, -z));
    }
    // Along the paths
    bench(3.2, 25, -Math.PI / 2);
    bench(-3.2, -26, Math.PI / 2);
    bench(26, -3.2, 0);
    bench(-25, 3.2, Math.PI);

    // Frog bins: green bins with two eyes on the lid. You'll be emptying litter into these.
    const binSpots = [[2.4, 15], [-2.4, -15], [15, -2.4], [-15, 2.4], [2.4, 35], [-2.4, -36], [35, 2.4], [-36, -2.4]];
    this.bins = [];
    for (const [x, z] of binSpots) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      // Face the nearest path, so the eyes look at you as you walk by
      g.rotation.y = Math.abs(x) < Math.abs(z) ? Math.atan2(-x, 0) : Math.atan2(0, -z);
      this.scene.add(g);
      this.add(new THREE.CylinderGeometry(0.38, 0.32, 0.95, 8), this.mat(0x2f6e2a), 0, 0.48, 0, g);
      // Dark inside, seen when the lid lifts
      const hole = this.add(new THREE.CircleGeometry(0.34, 8), this.mat(0x050805), 0, 0.94, 0, g);
      hole.rotation.x = -Math.PI / 2;
      // The lid is hinged at the back: it tips up at the front when you empty your bag
      const lid = new THREE.Group();
      lid.position.set(0, 0.95, -0.4);
      g.add(lid);
      this.add(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 8), this.mat(0x255a22), 0, 0.05, 0.4, lid);
      for (const s of [-1, 1]) {
        this.add(new THREE.IcosahedronGeometry(0.12, 0), this.mat(0xe8e6d8), s * 0.16, 0.17, 0.6, lid);
        this.add(new THREE.IcosahedronGeometry(0.05, 0), this.mat(0x111111), s * 0.16, 0.18, 0.71, lid);
      }
      this.collide(x, z, 0.45);
      this.bins.push({ x, z, lid, t: -1 });
    }
  },

  // ---------- trees and bushes ----------
  buildTrees() {
    const trunk = this.mat(0x2e2218);
    const leaves = [this.mat(0x16301a), this.mat(0x1b3a1e), this.mat(0x12281a)];
    let placed = 0, tries = 0;
    while (placed < 110 && tries < 3000) {
      tries++;
      const x = (this.rand() - 0.5) * 94, z = (this.rand() - 0.5) * 94;
      if (this.nearPath(x, z, 2.2)) continue;
      if (this.colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 2.2)) continue;
      const s = 0.8 + this.rand() * 0.7;
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      tree.rotation.y = this.rand() * 6.28;
      tree.scale.setScalar(s);
      this.scene.add(tree);
      this.add(new THREE.CylinderGeometry(0.15, 0.22, 1.6, 5), trunk, 0, 0.8, 0, tree);
      const leaf = leaves[Math.floor(this.rand() * leaves.length)];
      this.add(new THREE.ConeGeometry(1.5, 2.2, 6), leaf, 0, 2.3, 0, tree);
      this.add(new THREE.ConeGeometry(1.15, 1.8, 6), leaf, 0, 3.3, 0, tree);
      this.add(new THREE.ConeGeometry(0.75, 1.4, 6), leaf, 0, 4.2, 0, tree);
      this.collide(x, z, 0.35 * s);
      this.occluders.push({ x, z, r: 1.1 * s }); // foliage at eye height
      placed++;
    }
    // Bushes (no collision, you brush through them)
    const bushGeo = new THREE.IcosahedronGeometry(0.7, 0);
    for (let i = 0; i < 70; i++) {
      const x = (this.rand() - 0.5) * 96, z = (this.rand() - 0.5) * 96;
      if (this.nearPath(x, z, 0.8)) continue;
      const b = this.add(bushGeo, leaves[i % 3], x, 0.3, z);
      b.scale.set(1 + this.rand(), 0.6 + this.rand() * 0.4, 1 + this.rand());
      b.rotation.y = this.rand() * 6.28;
    }
  },

  // ---------- rides beyond the fence (later nights) ----------
  buildDistantRides() {
    // Ferris wheel to the north
    const wheel = new THREE.Group();
    wheel.position.set(-8, 17, -78);
    this.scene.add(wheel);
    const steel = this.mat(0x3a3f48);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(14, 0.3, 4, 24), steel);
    wheel.add(rim);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(13.6, 0.15, 4, 24), steel);
    rim2.position.z = 0.6;
    wheel.add(rim2);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0x9a3b3b, fog: false });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.15, 14, 0.15), steel);
      spoke.position.set(Math.cos(a) * 7, Math.sin(a) * 7, 0);
      spoke.rotation.z = a - Math.PI / 2;
      wheel.add(spoke);
      const car = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), this.mat(0x2b4a2a));
      car.position.set(Math.cos(a) * 14, Math.sin(a) * 14 - 1, 0.3);
      wheel.add(car);
      const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 0), bulbMat);
      bulb.position.set(Math.cos(a) * 14, Math.sin(a) * 14, 0.5);
      wheel.add(bulb);
    }
    this.wheel = wheel;
    for (const side of [-1, 1]) {
      const leg = this.add(new THREE.BoxGeometry(0.5, 20, 0.5), steel, -8 + side * 5, 9, -79);
      leg.rotation.z = side * 0.27;
    }

    // Big top tent to the east
    const tent = new THREE.Group();
    tent.position.set(80, 0, 12);
    this.scene.add(tent);
    const stripes = [this.mat(0x5a1a1a), this.mat(0x6a6a52)];
    for (let i = 0; i < 10; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 7, 1, 1, true, (i / 10) * Math.PI * 2, Math.PI * 2 / 10), stripes[i % 2]);
      seg.position.y = 3.5;
      tent.add(seg);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(13, 8, 1, 1, true, (i / 10) * Math.PI * 2, Math.PI * 2 / 10), stripes[(i + 1) % 2]);
      roof.position.y = 11;
      tent.add(roof);
    }
    const flagLight = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), new THREE.MeshBasicMaterial({ color: 0xb04040, fog: false }));
    flagLight.position.y = 15.5;
    tent.add(flagLight);
    this.tentLight = flagLight;
  },

  // ---------- every frame ----------
  update(dt, time, playerPos, camera) {
    this.updateFriggles(dt, playerPos, camera);
    this.updateBins(dt);
    for (const f of this.flickerLamps) {
      f.t += dt;
      // Mostly on, with sudden stutters
      const on = Math.sin(f.t * 1.3) > -0.85 || Math.sin(f.t * 37) > 0.4;
      const k = on ? 0.85 + Math.sin(f.t * 23) * 0.15 : 0.08;
      f.bulbMat.color.setRGB(1 * k, 0.82 * k, 0.54 * k);
      f.poolMat.opacity = 0.35 * k;
      if (f.light) f.light.intensity = f.base * k;
    }
    // The ferris wheel turns, very slowly, though the park is closed
    if (this.wheel) this.wheel.rotation.z += dt * 0.02;
    if (this.tentLight) this.tentLight.visible = Math.sin(time * 2.2) > 0;

    // The statue's head slowly turns to follow you (as far as a neck can turn)
    if (this.statue && playerPos) {
      const lx = playerPos.x - this.statue.position.x, lz = playerPos.z - this.statue.position.z;
      const want = Math.max(-1.1, Math.min(1.1, Math.atan2(lx, lz)));
      const neck = this.statue.userData.neck;
      neck.rotation.y += (want - neck.rotation.y) * (1 - Math.exp(-0.6 * dt));
    }
  },
};

// Small seeded random number generator
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
