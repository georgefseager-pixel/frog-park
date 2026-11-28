// ============================================================
// stations.js — what each kitchen station looks like
// ============================================================
// Every station is one 1 m tile. `g` gets the parts that never move (they
// are merged into the static scene); `dyn` gets parts that change (plate
// stacks, the knife, the bin lid, burner glow). Both are already placed
// and turned so local +z is the front, where you stand.
// st.topY is the height things sit at when put down on it.

const Stations = {
  CABINET: 0x6f9fb5,
  TOP: 0xebe4d6,
  STEEL: 0xd2dade,

  cabinet(g, body, top) {
    g.add(Models.box(0.98, 0.1, 0.9, 0x3d4a52, 0, 0, -0.03));            // kick plate
    g.add(Models.box(0.98, 0.78, 0.96, body, 0, 0.1, 0));
    g.add(Models.box(1.0, 0.07, 1.0, top, 0, 0.88, 0));
    // two cupboard doors with knobs
    for (const s of [-1, 1]) {
      g.add(Models.box(0.44, 0.62, 0.02, this.shade(body, 1.08), s * 0.235, 0.18, 0.485));
      g.add(Models.ball(0.025, 0xe9dcc0, 0, s * 0.06, 0.68, 0.5));
    }
  },

  shade(hex, k) {
    const c = new THREE.Color(hex);
    c.r = Math.min(1, c.r * k); c.g = Math.min(1, c.g * k); c.b = Math.min(1, c.b * k);
    return c.getHex();
  },

  build: {
    counter(st, g) {
      Stations.cabinet(g, Stations.CABINET, Stations.TOP);
    },

    pass(st, g, dyn) {
      // wood on the dining room side, steel on top
      g.add(Models.box(0.98, 0.1, 0.9, 0x3d4a52, 0, 0, 0));
      g.add(Models.box(0.98, 0.78, 0.94, 0x9c6b43, 0, 0.1, 0));
      for (const s of [-1, 1]) g.add(Models.box(0.98, 0.06, 0.02, 0x7a5232, 0, 0.45, s * 0.475));
      g.add(Models.box(1.0, 0.07, 1.0, Stations.STEEL, 0, 0.88, 0, { shininess: 50, specular: 0x777777 }));
      // heat lamp bar overhead
      g.add(Models.box(1.0, 0.06, 0.16, 0x3d4a52, 0, 1.72, 0));
      if (st.end) g.add(Models.box(0.06, 0.78, 0.06, 0x3d4a52, st.end * 0.46, 0.95, 0));
      const lamp = Models.box(0.9, 0.03, 0.08, 0xffb36b, 0, 1.69, 0, { emissive: 0xcc5a1a });
      lamp.castShadow = false;
      g.add(lamp);
      if (st.bell) {
        g.add(Models.cyl(0.07, 0.07, 0.02, 0x3d4a52, 8, -0.32, 0.95, -0.3));
        const dome = Models.ball(0.08, 0xe8c25c, 1, -0.32, 0.98, -0.3, { shininess: 80, specular: 0xaa9966 });
        dome.scale.y = 0.75;
        g.add(dome);
        g.add(Models.cyl(0.012, 0.012, 0.05, 0x3d4a52, 4, -0.32, 1.04, -0.3));
      }
    },

    chop(st, g, dyn) {
      Stations.cabinet(g, Stations.CABINET, Stations.TOP);
      g.add(Models.box(0.74, 0.05, 0.56, 0xd9a868, 0, 0.95, 0.02));
      g.add(Models.box(0.6, 0.002, 0.42, 0xc99858, 0, 1.0, 0.02));
      const knife = Models.knife();
      knife.rotation.set(Math.PI / 2, 0, -1.2);
      knife.position.set(0.25, 1.01, 0.2);
      knife.rotation.set(0, 1.9, Math.PI / 2);
      dyn.add(knife);
      st.knife = knife;
      st.topY = 1.0;
      st.chopSurface = true;
    },

    stove(st, g, dyn) {
      g.add(Models.box(0.98, 0.1, 0.9, 0x22262b, 0, 0, -0.03));
      g.add(Models.box(0.98, 0.78, 0.96, 0x4d5560, 0, 0.1, 0));
      g.add(Models.box(1.0, 0.07, 1.0, 0x2a2e33, 0, 0.88, 0));
      // oven door with a window and a handle, and knobs
      g.add(Models.box(0.8, 0.5, 0.02, 0x3a4048, 0, 0.18, 0.485));
      g.add(Models.box(0.5, 0.24, 0.02, 0x1b1d21, 0, 0.3, 0.495));
      g.add(Models.box(0.6, 0.04, 0.06, 0xc9d1d6, 0, 0.72, 0.5));
      for (const s of [-1, 1]) {
        const knob = Models.cyl(0.035, 0.035, 0.04, 0xc9d1d6, 6, s * 0.3, 0.8, 0.49);
        knob.rotation.x = Math.PI / 2;
        g.add(knob);
      }
      // burners
      for (const [bx, bz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) {
        g.add(Models.cyl(0.15, 0.15, 0.02, 0x111111, 8, bx, 0.95, bz));
        g.add(Models.cyl(0.08, 0.08, 0.025, 0x555555, 8, bx, 0.95, bz));
      }
      // glow when something's on it
      const glow = Models.cyl(0.13, 0.13, 0.012, 0xff7a2a, 8, 0, 0.972, 0, { emissive: 0xff5a00 });
      glow.castShadow = false;
      glow.visible = false;
      dyn.add(glow);
      st.glow = glow;
      st.topY = 0.97;
    },

    sink(st, g, dyn) {
      Stations.cabinet(g, 0xeeeeee, Stations.STEEL);
      g.add(Models.box(0.7, 0.02, 0.58, 0x9aa5ad, 0, 0.95, 0.04, { shininess: 60, specular: 0x888888 }));
      g.add(Models.box(0.6, 0.012, 0.48, 0x6c7880, 0, 0.964, 0.04));   // sits just proud of the rim: no flicker
      // tap
      g.add(Models.cyl(0.03, 0.035, 0.32, 0xc9d1d6, 6, 0, 0.95, -0.38, { shininess: 80, specular: 0xaaaaaa }));
      g.add(Models.box(0.05, 0.05, 0.25, 0xc9d1d6, 0, 1.24, -0.27, { shininess: 80, specular: 0xaaaaaa }));
      g.add(Models.box(0.12, 0.03, 0.03, 0xd8584c, -0.12, 1.0, -0.42));
      g.add(Models.box(0.12, 0.03, 0.03, 0x5b8fd8, 0.12, 1.0, -0.42));
      st.topY = 0.97;
      // dirty plates waiting in the basin
      st.dirty = 0;
      st.wash = 0;
      st.pile = [];
      for (let i = 0; i < 8; i++) {
        const pl = Models.dirtyPlate();
        pl.scale.setScalar(0.8);
        pl.position.set(0.02 * (i % 2), 0.98 + i * 0.045, 0.04);
        pl.rotation.set(0.15, i * 1.1, 0);
        dyn.add(pl);
        st.pile.push(pl);
      }
      // soap bubbles
      st.suds = Models.ball(0.12, 0xffffff, 1, 0.1, 1.0, 0.12, { transparent: true, opacity: 0.8 });
      st.suds.scale.set(1.6, 0.5, 1.2);
      dyn.add(st.suds);
      st.refresh = () => {
        st.pile.forEach((pl, i) => (pl.visible = i < st.dirty));
        st.suds.visible = st.dirty > 0;
      };
      st.refresh();
    },

    crate(st, g) {
      // an open wooden crate full of whatever it's for
      // (every face kept a few mm clear of its neighbours so nothing flickers)
      g.add(Models.box(0.9, 0.74, 0.9, 0xb98a57, 0, 0, 0));
      for (const y of [0.12, 0.38, 0.62]) {
        g.add(Models.box(0.94, 0.08, 0.94, 0x9a6d40, 0, y, 0));
      }
      // the rim round the open top
      for (const s of [-1, 1]) {
        g.add(Models.box(0.88, 0.1, 0.05, 0x9a6d40, 0, 0.74, s * 0.425));
        g.add(Models.box(0.05, 0.1, 0.8, 0x9a6d40, s * 0.425, 0.74, 0));
      }
      for (const [cx, cz] of [[-0.44, -0.44], [0.44, -0.44], [-0.44, 0.44], [0.44, 0.44]]) {
        g.add(Models.box(0.09, 0.88, 0.09, 0x7a5232, cx, 0, cz));
      }
      g.add(Models.box(0.8, 0.03, 0.8, 0x5c3f24, 0, 0.745, 0));
      const spots = [[-0.2, -0.2, 0.3], [0.2, -0.18, -0.5], [-0.18, 0.2, 1.2], [0.2, 0.2, 2.0], [0, 0, 0.8]];
      for (const [px, pz, r] of spots) {
        const ing = Models.ingredient(st.ingredient, false);
        ing.scale.setScalar(0.85);
        ing.position.set(px, 0.72, pz);
        ing.rotation.y = r;
        g.add(ing);
      }
      // a label on the front
      const colors = { tomato: "#e0372e", lettuce: "#6cbf4a", onion: "#b2617a", potato: "#b98a4f" };
      const label = Models.canvasTexture(128, 64, (c, w, h) => {
        c.fillStyle = "#f6e7c1"; c.fillRect(0, 0, w, h);
        c.fillStyle = colors[st.ingredient]; c.font = "bold 28px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(st.ingredient.toUpperCase(), w / 2, h / 2 + 2);
      });
      const p = Models.panel(0.6, 0.3, label);
      p.position.set(0, 0.42, 0.505);
      g.add(p);
      st.topY = 0.9;
    },

    plates(st, g, dyn) {
      Stations.cabinet(g, Stations.CABINET, Stations.TOP);
      st.count = 5;
      st.stack = [];
      for (let i = 0; i < 8; i++) {
        const p = Models.plate();
        p.position.y = 0.95 + i * 0.055;
        dyn.add(p);
        st.stack.push(p);
      }
      st.topY = 0.95;
      st.refresh = () => st.stack.forEach((p, i) => (p.visible = i < st.count));
      st.refresh();
    },

    // the chest freezer: meat goes in, meat comes out
    meatstore(st, g, dyn) {
      g.add(Models.box(0.96, 0.8, 0.92, 0xf4f7f8, 0, 0, 0));
      g.add(Models.box(0.98, 0.08, 0.96, 0xcfd9de, 0, 0.8, 0));
      g.add(Models.box(0.4, 0.05, 0.06, 0x5d6b73, 0, 0.7, 0.48));
      const label = Models.canvasTexture(128, 48, (c, w, h) => {
        c.fillStyle = "#e3ecf0"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#b0473f"; c.font = "bold 30px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("MEAT", w / 2, h / 2 + 2);
      });
      const p = Models.panel(0.4, 0.15, label);
      p.position.set(0, 0.45, 0.47);
      g.add(p);
      // a peek of what's inside, on the lid
      st.pile = [];
      for (let i = 0; i < 6; i++) {
        const m = Models.meat("raw");
        m.scale.setScalar(0.8);
        m.position.set(-0.25 + (i % 3) * 0.25, 0.88 + Math.floor(i / 3) * 0.06, -0.12 + Math.floor(i / 3) * 0.22);
        m.rotation.y = i * 1.3;
        dyn.add(m);
        st.pile.push(m);
      }
      st.count = 0;
      st.topY = 0.9;
      st.refresh = () => {
        st.pile.forEach((m, i) => (m.visible = i < st.count));
        (World.hookParcels || []).forEach((p, i) => (p.visible = i < Math.min(5, st.count)));
      };
    },

    till(st, g) {
      g.add(Models.box(0.98, 0.88, 0.9, 0x8c5f3c, 0, 0, 0));
      g.add(Models.box(1.0, 0.07, 0.96, 0xe9dcc0, 0, 0.88, 0));
      g.add(Models.box(0.5, 0.26, 0.36, 0x3a4a5e, -0.12, 0.95, -0.12));
      const screen = Models.box(0.36, 0.16, 0.04, 0x9fe2b0, -0.12, 1.12, 0.04, { emissive: 0x3c7a50 });
      screen.rotation.x = -0.4;
      g.add(screen);
      g.add(Models.box(0.12, 0.08, 0.1, 0xfffaf0, 0.2, 0.95, -0.25)); // receipt roll
      g.add(Models.cyl(0.09, 0.08, 0.13, 0xf2c14e, 8, 0.3, 0.95, 0.2)); // tip jar
      for (let i = 0; i < 3; i++) g.add(Models.cyl(0.03, 0.03, 0.01, 0xe8c25c, 6, 0.28 + i * 0.02, 1.08, 0.2));
      st.topY = 0.96;
    },

    bin(st, g, dyn) {
      g.add(Models.cyl(0.32, 0.28, 0.78, 0xa9b4bb, 10, 0, 0, 0, { shininess: 40, specular: 0x666666 }));
      g.add(Models.cyl(0.33, 0.33, 0.05, 0x7d8a92, 10, 0, 0.74, 0));
      g.add(Models.box(0.2, 0.04, 0.12, 0x3d4a52, 0, 0.02, 0.33)); // pedal
      const lid = new THREE.Group();
      lid.position.set(0, 0.8, -0.32);
      const top = Models.cyl(0.34, 0.34, 0.05, 0x8c979e, 10, 0, 0, 0.32, { shininess: 40, specular: 0x666666 });
      lid.add(top);
      lid.add(Models.box(0.12, 0.04, 0.04, 0x3d4a52, 0, 0.05, 0.62));
      dyn.add(lid);
      st.lid = lid;
      st.lidOpen = 0;
      st.topY = 0.86;
    },
  },
};
