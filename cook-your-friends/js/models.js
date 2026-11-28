// ============================================================
// models.js — low-poly building blocks
// ============================================================
// Everything in the game is made out of simple flat-shaded shapes built
// here: boxes, cylinders and chunky spheres, plus painted canvas textures
// for signs and floors. No model files to load.

const Models = {
  _mats: {},

  // One shared flat-shaded material per colour (cheap on phones)
  mat(color, opts) {
    const key = color + (opts ? JSON.stringify(opts) : "");
    if (!this._mats[key]) {
      this._mats[key] = new THREE.MeshPhongMaterial(Object.assign({
        color, flatShading: true, shininess: 8, specular: 0x111111,
      }, opts || {}));
    }
    return this._mats[key];
  },

  _shadows(mesh, cast = true, receive = true) {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    return mesh;
  },

  // A box sitting on y (its bottom), centred on x / z
  box(w, h, d, color, x = 0, y = 0, z = 0, opts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.mat(color, opts));
    m.position.set(x, y + h / 2, z);
    return this._shadows(m);
  },

  // A cylinder sitting on y
  cyl(rTop, rBot, h, color, segs = 8, x = 0, y = 0, z = 0, opts) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), this.mat(color, opts));
    m.position.set(x, y + h / 2, z);
    return this._shadows(m);
  },

  // A chunky low-poly ball centred on x / y / z
  ball(r, color, detail = 1, x = 0, y = 0, z = 0, opts) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), this.mat(color, opts));
    m.position.set(x, y, z);
    return this._shadows(m);
  },

  // Merge every untextured mesh under `root` into one mesh per material, so
  // the whole static restaurant is a handful of draw calls instead of
  // hundreds. Textured meshes are just moved to the scene as they are.
  mergeStatic(root, scene) {
    root.updateMatrixWorld(true);
    const buckets = new Map(), keep = [];
    root.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m.map || !m.flatShading || m.transparent) { keep.push(o); return; }
      const key = m.uuid + (o.castShadow ? "c" : "") + (o.receiveShadow ? "r" : "");
      if (!buckets.has(key)) buckets.set(key, { mat: m, cast: o.castShadow, receive: o.receiveShadow, parts: [], count: 0 });
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      const b = buckets.get(key);
      b.parts.push(g.attributes.position.array);
      b.count += g.attributes.position.array.length;
      g.dispose();
    });
    for (const o of keep) scene.attach(o);
    for (const b of buckets.values()) {
      const arr = new Float32Array(b.count);
      let off = 0;
      for (const p of b.parts) { arr.set(p, off); off += p.length; }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, b.mat);
      mesh.castShadow = b.cast;
      mesh.receiveShadow = b.receive;
      scene.add(mesh);
    }
    scene.remove(root);
  },

  // ---------- canvas textures ----------
  canvasTexture(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  },

  // A flat painted panel (signs, pictures), facing +z
  panel(w, h, texture) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshPhongMaterial({ map: texture, shininess: 4, specular: 0x080808 }));
    m.receiveShadow = true;
    return m;
  },

  // ---------- people ----------
  // An Animal Crossing-ish chibi: big round head, small body, stubby limbs.
  // Returns a group with named pivots for animation:
  //   body, head, armL, armR, legL, legR, handR (where held tools go)
  character(look) {
    look = Object.assign({
      skin: 0xf2c6a0, hair: 0x4a2e1f, shirt: 0xffffff, apron: 0xd8584c,
      trousers: 0x2f3b52, shoes: 0x2a2220, chefHat: true, cheeks: 0xf08f8f,
    }, look || {});
    const g = new THREE.Group();

    // Legs (pivot at the hip)
    const legs = [];
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(0.1 * side, 0.32, 0);
      const leg = this.cyl(0.065, 0.06, 0.24, look.trousers, 6, 0, -0.26, 0);
      const shoe = this.box(0.13, 0.08, 0.19, look.shoes, 0, -0.32, 0.025);
      pivot.add(leg, shoe);
      g.add(pivot);
      legs.push(pivot);
    }

    // Body
    const body = new THREE.Group();
    body.position.y = 0.3;
    g.add(body);
    const torso = this.cyl(0.17, 0.22, 0.36, look.shirt, 8, 0, 0, 0);
    body.add(torso);
    if (look.apron) {
      // apron: a bib on the front and a skirt round the waist
      const bib = this.box(0.2, 0.18, 0.03, look.apron, 0, 0.13, 0.17);
      bib.rotation.x = -0.12;
      const skirt = this.cyl(0.225, 0.235, 0.14, look.apron, 8, 0, 0, 0.004);
      skirt.scale.set(1.02, 1, 1.02);
      body.add(bib, skirt);
      // buttons on the chef's jacket
      for (let i = 0; i < 2; i++) body.add(this.ball(0.018, 0x2b2b2b, 0, 0.07, 0.26 - i * 0.08, 0.165));
    } else if (look.collar) {
      // a little collar or scarf in a second colour
      body.add(this.cyl(0.18, 0.2, 0.07, look.collar, 8, 0, 0.33, 0));
      body.add(this.ball(0.03, look.collar, 0, 0, 0.27, 0.18));
    }

    // Arms (pivot at the shoulder)
    const arms = [];
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(0.2 * side, 0.31, 0);
      const arm = this.cyl(0.055, 0.05, 0.24, look.shirt, 6, 0, -0.24, 0);
      const hand = this.ball(0.06, look.skin, 0, 0, -0.27, 0);
      pivot.add(arm, hand);
      pivot.rotation.z = 0.12 * side;
      body.add(pivot);
      arms.push(pivot);
      if (side === 1) pivot.userData.hand = hand;
    }

    // Head
    const head = new THREE.Group();
    head.position.y = 0.42;
    body.add(head);
    const skull = this.ball(0.3, look.skin, 1, 0, 0.24, 0);
    skull.scale.set(1, 0.93, 0.95);
    head.add(skull);
    if (look.animal) this.animalFace(head, look);
    else {
      // hair: a cap over the back and top, with a little fringe
      const hair = this.ball(0.315, look.hair, 1, 0, 0.29, -0.035);
      hair.scale.set(1.0, 0.85, 0.95);
      const fringe = this.box(0.42, 0.08, 0.1, look.hair, 0, 0.36, 0.23);
      fringe.rotation.x = -0.35;
      head.add(hair, fringe);
      if (look.longHair) {
        // long hair: locks framing the face down to the shoulders, a curtain
        // at the back, a side-swept fringe and a ponytail under the hat
        for (const side of [-1, 1]) {
          const lock = this.ball(0.1, look.hair, 1, 0.255 * side, 0.12, 0.02);
          lock.scale.set(0.75, 2.0, 0.9);
          lock.rotation.z = -0.12 * side;
          const tip = this.ball(0.075, look.hair, 1, 0.24 * side, -0.07, 0.04);
          tip.scale.set(0.8, 1.2, 0.8);
          head.add(lock, tip);
        }
        const back = this.ball(0.28, look.hair, 1, 0, 0.12, -0.12);
        back.scale.set(1.05, 1.15, 0.8);
        const sweep = this.box(0.2, 0.07, 0.08, look.hair, 0.1, 0.34, 0.26);
        sweep.rotation.set(-0.35, 0, -0.35);
        const tail = this.ball(0.11, look.hair, 1, 0, 0.3, -0.36);
        tail.scale.set(0.9, 1.9, 0.9);
        tail.rotation.x = 0.5;
        const tie = this.cyl(0.05, 0.05, 0.05, look.hairTie || 0xd8584c, 8, 0, 0.42, -0.31);
        tie.rotation.x = 0.9;
        head.add(back, sweep, tail, tie);
      }
      this.eyes(head, look, 0.24);
      if (look.lashes) {
        // a flick of eyelashes at the outer corner of each eye
        for (const side of [-1, 1]) {
          const lash = this.box(0.04, 0.012, 0.012, 0x1d1712, 0.145 * side, 0.285, 0.262);
          lash.rotation.z = 0.5 * side;
          head.add(lash);
        }
      }
      const nose = this.ball(0.03, 0xe9a888, 0, 0, 0.19, 0.29);
      // a proper curved smile (half a ring, turned to a U)
      const smile = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 4, 10, Math.PI), this.mat(0x7a3b2b));
      smile.rotation.set(-0.25, 0, Math.PI);
      smile.position.set(0, 0.155, 0.275);
      head.add(nose, smile);
      // ears
      for (const side of [-1, 1]) head.add(this.ball(0.06, look.skin, 0, 0.29 * side, 0.22, 0));
    }

    // Chef's hat: a band and a puffy top
    if (look.chefHat) {
      const band = this.cyl(0.22, 0.21, 0.12, 0xffffff, 10, 0, 0.47, -0.02);
      head.add(band);
      for (const [px, pz, r] of [[0, 0, 0.19], [-0.12, 0.05, 0.13], [0.12, 0.05, 0.13], [0, -0.13, 0.14], [0, 0.1, 0.13]]) {
        head.add(this.ball(r, 0xffffff, 1, px, 0.66, pz - 0.02));
      }
    }

    g.userData = { body, head, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1] };
    return g;
  },

  // dot eyes with a shine, and rosy cheeks
  eyes(head, look, y, z = 0.265, spread = 0.105) {
    for (const side of [-1, 1]) {
      const eye = this.ball(0.045, 0x1d1712, 1, spread * side, y, z);
      eye.scale.set(0.8, 1.15, 0.6);
      const shine = this.ball(0.013, 0xffffff, 0, (spread + 0.01) * side, y + 0.025, z + 0.025);
      const cheek = this.ball(0.045, look.cheeks, 0, 0.18 * side, y - 0.075, z - 0.03);
      cheek.scale.set(1.2, 0.6, 0.5);
      head.add(eye, shine, cheek);
    }
  },

  // Animal villager heads: ears, muzzle and nose for each kind of animal
  animalFace(head, look) {
    const fur = look.skin, inner = look.inner || 0xf2c6c6, kind = look.animal;
    if (kind === "frog") {
      // eyes up on top in two bumps, a wide grin
      for (const side of [-1, 1]) {
        head.add(this.ball(0.11, fur, 1, 0.14 * side, 0.46, 0.1));
        const eye = this.ball(0.06, 0x1d1712, 1, 0.14 * side, 0.48, 0.18);
        eye.scale.set(0.8, 1, 0.6);
        head.add(eye, this.ball(0.018, 0xffffff, 0, 0.15 * side, 0.51, 0.215));
        const cheek = this.ball(0.045, look.cheeks, 0, 0.19 * side, 0.17, 0.235);
        cheek.scale.set(1.2, 0.6, 0.5);
        head.add(cheek);
      }
      const grin = this.box(0.22, 0.015, 0.02, 0x3c5a2c, 0, 0.16, 0.282);
      head.add(grin);
      return;
    }
    this.eyes(head, look, 0.27);
    // ears
    for (const side of [-1, 1]) {
      if (kind === "bear" || kind === "mouse") {
        const r = kind === "mouse" ? 0.13 : 0.095;
        const ear = this.ball(r, fur, 1, 0.21 * side, 0.47, -0.03);
        ear.scale.z = 0.6;
        const inn = this.ball(r * 0.6, inner, 0, 0.21 * side, 0.47, 0.01);
        inn.scale.z = 0.4;
        head.add(ear, inn);
      } else if (kind === "cat" || kind === "pig" || kind === "fox") {
        const h = kind === "pig" ? 0.12 : 0.18;
        const ear = this.cyl(0.0, 0.085, h, fur, 4, 0.17 * side, 0.43, -0.02);
        ear.rotation.z = -0.35 * side;
        head.add(ear);
      } else if (kind === "rabbit") {
        const ear = this.ball(0.075, fur, 1, 0.1 * side, 0.68, -0.03);
        ear.scale.set(0.8, 2.8, 0.55);
        ear.rotation.z = -0.15 * side;
        const inn = this.ball(0.04, inner, 0, 0.1 * side, 0.68, 0.0);
        inn.scale.set(0.8, 3.6, 0.4);
        inn.rotation.z = -0.15 * side;
        head.add(ear, inn);
      } else if (kind === "dog") {
        const ear = this.ball(0.1, look.ear || fur, 1, 0.3 * side, 0.25, 0);
        ear.scale.set(0.55, 1.5, 0.6);
        ear.rotation.z = 0.25 * side;
        head.add(ear);
      }
    }
    // muzzle and nose
    if (kind === "pig") {
      const snout = this.cyl(0.08, 0.085, 0.07, inner, 8, 0, 0.13, 0.25);
      snout.rotation.x = Math.PI / 2;
      head.add(snout);
      for (const side of [-1, 1]) head.add(this.ball(0.015, 0x7a3b4b, 0, 0.03 * side, 0.165, 0.295));
    } else {
      const muzzle = this.ball(0.11, look.muzzle || 0xf5e6d0, 1, 0, 0.16, 0.22);
      muzzle.scale.set(1.25, 0.8, 0.85);
      const nose = this.ball(0.035, look.nose || 0x3a2a24, 0, 0, 0.2, 0.31);
      nose.scale.set(1.3, 0.9, 0.8);
      head.add(muzzle, nose);
      if (kind === "fox") muzzle.scale.set(1.0, 0.7, 1.2);
    }
  },

  // ---------- food & kitchenware ----------
  // Each returns a group whose origin is where it rests on a surface.
  ingredient(type, chopped) {
    if (type === "meat") return this.meat(chopped ? "cooked" : "raw");
    const g = new THREE.Group();
    const add = (m) => { g.add(m); return m; };
    if (type === "tomato") {
      if (!chopped) {
        const t = add(this.ball(0.17, 0xe0372e, 1, 0, 0.15, 0));
        t.scale.set(1, 0.85, 1);
        for (let i = 0; i < 5; i++) {
          const leaf = add(this.box(0.04, 0.015, 0.11, 0x3f8f3a, 0, 0.29, 0));
          leaf.rotation.y = (i / 5) * Math.PI * 2;
          leaf.position.x = Math.sin(leaf.rotation.y) * 0.04;
          leaf.position.z = Math.cos(leaf.rotation.y) * 0.04;
        }
        add(this.cyl(0.012, 0.015, 0.05, 0x3f8f3a, 4, 0, 0.29, 0));
      } else {
        // slices
        for (let i = 0; i < 4; i++) {
          const s = add(this.cyl(0.11, 0.11, 0.035, 0xe0372e, 8, -0.12 + i * 0.08, 0.02 + i * 0.012, (i % 2) * 0.03));
          s.rotation.z = 0.35;
          add(this.cyl(0.08, 0.08, 0.037, 0xf27c5e, 8, -0.12 + i * 0.08, 0.021 + i * 0.012, (i % 2) * 0.03)).rotation.z = 0.35;
        }
      }
    } else if (type === "lettuce") {
      if (!chopped) {
        add(this.ball(0.2, 0x6cbf4a, 1, 0, 0.17, 0)).scale.set(1, 0.8, 1);
        for (let i = 0; i < 4; i++) {
          const leaf = add(this.ball(0.12, i % 2 ? 0x8fd468 : 0x57a83b, 0, 0, 0.16, 0));
          const a = (i / 4) * Math.PI * 2 + 0.4;
          leaf.position.set(Math.sin(a) * 0.12, 0.13, Math.cos(a) * 0.12);
          leaf.scale.set(1, 0.7, 0.45);
          leaf.rotation.y = a;
        }
      } else {
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4, r = 0.04 + (i % 3) * 0.05;
          const s = add(this.box(0.1, 0.02, 0.06, i % 2 ? 0x8fd468 : 0x57a83b, Math.sin(a) * r, 0.01 + (i % 3) * 0.02, Math.cos(a) * r));
          s.rotation.set(0.3 * (i % 2), a, 0.2);
        }
      }
    } else if (type === "onion") {
      if (!chopped) {
        add(this.ball(0.16, 0xb2617a, 1, 0, 0.15, 0)).scale.set(1, 0.95, 1);
        add(this.cyl(0.005, 0.07, 0.12, 0xb2617a, 6, 0, 0.26, 0));
        add(this.cyl(0.004, 0.012, 0.06, 0xc9b27a, 4, 0, 0.37, 0));
      } else {
        for (let i = 0; i < 4; i++) {
          const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.075 - i * 0.008, 0.018, 4, 10), this.mat(i % 2 ? 0xe6c3d0 : 0xb2617a)));
          ring.rotation.x = Math.PI / 2;
          ring.position.set(-0.08 + i * 0.06, 0.02 + i * 0.005, (i % 2) * 0.06 - 0.03);
          this._shadows(ring);
        }
      }
    } else if (type === "potato") {
      if (!chopped) {
        const p = add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), this.mat(0xb98a4f)));
        p.scale.set(1.25, 0.8, 0.9);
        p.position.y = 0.12;
        p.rotation.y = 0.5;
        this._shadows(p);
        for (let i = 0; i < 3; i++) add(this.ball(0.015, 0x7a5530, 0, -0.08 + i * 0.08, 0.17 + (i % 2) * 0.03, 0.1));
      } else {
        for (let i = 0; i < 8; i++) {
          const a = i * 0.8;
          const s = add(this.box(0.04, 0.04, 0.2, 0xf2d27a, Math.sin(a) * 0.07, 0.02 + (i % 2) * 0.04, Math.cos(a) * 0.03));
          s.rotation.y = a;
        }
      }
    }
    return g;
  },

  plate() {
    const g = new THREE.Group();
    g.add(this.cyl(0.3, 0.22, 0.05, 0xf7f4ee, 12, 0, 0, 0));
    const rim = this.cyl(0.24, 0.24, 0.052, 0xe8e2d6, 12, 0, 0.001, 0);
    g.add(rim);
    return g;
  },

  // Generic meat: a chunky steak. state = "raw" | "cooked" | "burnt"
  meat(state) {
    const g = new THREE.Group();
    const col = { raw: 0xd9545e, cooked: 0x9a5a34, burnt: 0x2b2421 }[state];
    const fat = { raw: 0xf6e3dc, cooked: 0xd9b27a, burnt: 0x3a322e }[state];
    const slab = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), this.mat(col));
    slab.scale.set(1.35, 0.45, 1.0);
    slab.position.y = 0.07;
    slab.rotation.y = 0.4;
    this._shadows(slab);
    g.add(slab);
    // a strip of fat round one edge, and a little bone
    const rim = this.box(0.05, 0.08, 0.22, fat, -0.17, 0.03, 0.0);
    rim.rotation.y = 0.4;
    g.add(rim);
    if (state !== "burnt") {
      const bone = this.cyl(0.025, 0.025, 0.14, 0xfff6e8, 5, 0.17, 0.05, 0.06);
      bone.rotation.z = Math.PI / 2;
      g.add(bone);
      g.add(this.ball(0.035, 0xfff6e8, 0, 0.25, 0.12, 0.06));
    }
    if (state === "cooked") {
      // grill marks
      for (let i = 0; i < 3; i++) {
        const m = this.box(0.03, 0.01, 0.26, 0x4a2a18, -0.08 + i * 0.08, 0.13, 0);
        m.rotation.y = 0.9;
        m.castShadow = false;
        g.add(m);
      }
    }
    return g;
  },

  // a paper-wrapped parcel of meat, tied with string (hangs in the freezer)
  parcel() {
    const g = new THREE.Group();
    const p = this.box(0.26, 0.2, 0.18, 0xf2e6d0, 0, -0.2, 0);
    g.add(p);
    g.add(this.box(0.27, 0.025, 0.19, 0xb0473f, 0, -0.11, 0));
    g.add(this.box(0.025, 0.21, 0.19, 0xb0473f, 0, -0.205, 0));
    g.add(this.box(0.012, 0.08, 0.012, 0xb0473f, 0, -0.01 - 0.07, 0));
    // a little name tag
    g.add(this.box(0.08, 0.05, 0.01, 0xfffaf0, 0.08, -0.17, 0.095));
    return g;
  },

  // Red splats on the chef's apron and hands (hidden until you've been busy)
  addBlood(parts) {
    const red = 0xb3202a, splats = [];
    const add = (parent, x, y, z, s) => {
      const m = this.ball(s, red, 0, x, y, z);
      m.scale.set(1.3, 1, 0.35);
      m.castShadow = false;
      m.visible = false;
      parent.add(m);
      splats.push(m);
    };
    add(parts.body, 0.05, 0.15, 0.19, 0.05);
    add(parts.body, -0.07, 0.07, 0.205, 0.035);
    add(parts.body, 0.1, 0.02, 0.22, 0.03);
    add(parts.body, -0.02, 0.22, 0.17, 0.025);
    add(parts.armL, 0, -0.27, 0.0, 0.065);
    add(parts.armR, 0, -0.27, 0.0, 0.065);
    return splats;
  },

  // a used plate: smears and crumbs
  dirtyPlate() {
    const g = this.plate();
    const smear = this.cyl(0.13, 0.13, 0.004, 0xc9a77a, 7, 0.03, 0.052, -0.02);
    smear.castShadow = false;
    g.add(smear);
    for (let i = 0; i < 4; i++) g.add(this.ball(0.018, i % 2 ? 0x8a6a3a : 0x6cbf4a, 0, -0.12 + i * 0.07, 0.06, 0.08 - (i % 2) * 0.12));
    return g;
  },

  // the bill on a little tray
  bill() {
    const g = new THREE.Group();
    g.add(this.box(0.3, 0.02, 0.22, 0x3d4a52, 0, 0, 0));
    const paper = this.box(0.16, 0.012, 0.24, 0xfffaf0, -0.02, 0.02, 0);
    paper.rotation.y = 0.15;
    g.add(paper);
    for (let i = 0; i < 4; i++) {
      const line = this.box(0.1, 0.004, 0.012, 0x8c8c8c, -0.02, 0.033, -0.07 + i * 0.045);
      line.rotation.y = 0.15;
      g.add(line);
    }
    g.add(this.cyl(0.035, 0.035, 0.012, 0xe8c25c, 8, 0.1, 0.02, 0.06)); // a mint
    return g;
  },

  knife() {
    const g = new THREE.Group();
    g.add(this.box(0.04, 0.03, 0.12, 0x3b2a20, 0, 0, -0.06));
    const blade = this.box(0.015, 0.06, 0.2, 0xd8dde3, 0, -0.005, 0.1, { shininess: 60, specular: 0x888888 });
    g.add(blade);
    return g;
  },
};
