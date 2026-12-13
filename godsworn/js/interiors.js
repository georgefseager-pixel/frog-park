// ============================================================
// interiors.js — the rooms off the quad
// ============================================================
// The Great Hall (meals, and Courtesy lessons), the schoolroom (Histories and
// Ciphers), the library, the first-year dormitory corridor and your own
// room. Each is a place (see world.js), built the first time you go in.
// Rooms are drawn from the inside only: plain stone or plaster walls, tall
// windows that brighten and darken with the hour, candles, and four lights.

(function () {
  // your house's colour (built when you first walk in, after you've chosen it)
  const mine = () => { const H = GW.cast.HOUSE && GW.cast.HOUSE[GW.state.me ? GW.state.me.house : "halloran"]; return H ? H.lining : 0x3c4868; };
  const B = GW.build;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const COL = {
    stone: 0x77727a, stoneDark: 0x5b575f, plaster: 0x8f877c, trim: 0x8d8982, wood: 0x3a2619, woodDark: 0x24170f,
    woodLight: 0x5a3e2a, iron: 0x1b1b20, cloth: 0x3c2a2a, parchment: 0xcdbf9f, slate: 0x2b2e39, flame: 0xffa040,
  };
  const flameColors = [0xffb35c, 0xffc477, 0xf59a45];

  function plankTexture(rand) {
    return B.canvasTex(256, (g, S) => {
      g.fillStyle = "#bdbdbd"; g.fillRect(0, 0, S, S);
      const rows = 8, rh = S / rows;
      for (let r = 0; r < rows; r++) {
        let x = -rand() * 120;
        while (x < S) {
          const w = 70 + rand() * 120, v = 150 + Math.floor(rand() * 70);
          g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, r * rh + 1, w - 2, rh - 2);
          g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x + w - 2, r * rh, 2, rh);
          for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(60,60,60,${0.08 + rand() * 0.1})`; g.fillRect(x, r * rh + rand() * rh, w, 1); }
          x += w;
        }
        g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, r * rh, S, 1);
      }
    });
  }

  // A room: floor, walls, ceiling beams, collision, the camera's box, and
  // helpers for windows, doors, candles and lights. x0..x1, z0..z1 is the inside.
  function room(api, group, o) {
    const rand = GW.rng(o.seed || 1);
    const S = new B.Builder(rand), P = new B.Builder(rand), G = new B.Builder(rand), F = new B.Builder(rand);
    const { x0, x1, z0, z1, h } = o;
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, T = 0.6;
    const R = { S, P, G, F, rand, lights: [], api, haloes: [], bigHaloes: [] };
    // floor
    const tex = o.floor === "wood" ? plankTexture(rand) : B.flagTexture(rand);
    tex.repeat.set(w / (o.floor === "wood" ? 3 : 4), d / (o.floor === "wood" ? 3 : 4));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: tex, color: o.floor === "wood" ? 0x6a4a34 : 0x6c6970 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz); floor.receiveShadow = true;
    group.add(floor);
    // walls (thick boxes just outside the room) and a skirting
    const wc = o.wall || COL.stone;
    S.box(w + 2 * T, h, T, cx, h / 2, z0 - T / 2, wc); S.box(w + 2 * T, h, T, cx, h / 2, z1 + T / 2, wc);
    S.box(T, h, d, x0 - T / 2, h / 2, cz, wc); S.box(T, h, d, x1 + T / 2, h / 2, cz, wc);
    P.box(w, 0.18, 0.06, cx, 0.09, z0 + 0.03, COL.woodDark); P.box(w, 0.18, 0.06, cx, 0.09, z1 - 0.03, COL.woodDark);
    P.box(0.06, 0.18, d, x0 + 0.03, 0.09, cz, COL.woodDark); P.box(0.06, 0.18, d, x1 - 0.03, 0.09, cz, COL.woodDark);
    // ceiling, with beams across the short way
    P.box(w + 0.2, 0.2, d + 0.2, cx, h + 0.1, cz, COL.woodDark, { jitter: 0 });
    const across = w < d;
    const span = across ? d : w, n = Math.max(2, Math.round(span / 3.2));
    for (let i = 1; i < n; i++) {
      const t = (across ? z0 : x0) + span * i / n;
      if (across) P.box(w, 0.32, 0.3, cx, h - 0.16, t, COL.wood); else P.box(0.3, 0.32, d, t, h - 0.16, cz, COL.wood);
    }
    api.boxes.push({ minX: x0 - 5, maxX: x0, minZ: z0 - 5, maxZ: z1 + 5 }, { minX: x1, maxX: x1 + 5, minZ: z0 - 5, maxZ: z1 + 5 },
      { minX: x0 - 5, maxX: x1 + 5, minZ: z0 - 5, maxZ: z0 }, { minX: x0 - 5, maxX: x1 + 5, minZ: z1, maxZ: z1 + 5 });
    api.bounds = { minX: x0 + 0.25, maxX: x1 - 0.25, minZ: z0 + 0.25, maxZ: z1 - 0.25, maxY: h - 0.45 };

    // a window on a wall. side: "n", "s", "e", "w" (which wall); along: position along it
    const lancet = (ww, hh) => new THREE.ShapeGeometry(B.archShape(ww, hh, ww * 0.9), 4);
    R.window = function (side, along, y, ww, hh) {
      const g = lancet(ww, hh), ry = { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 }[side];
      const x = side === "w" ? x0 + 0.01 : side === "e" ? x1 - 0.01 : along;
      const z = side === "n" ? z0 + 0.01 : side === "s" ? z1 - 0.01 : along;
      G.add(g, x, y, z, 0xdfe6f0, { ry, jitter: 0.05 });
      const nx = Math.sin(ry) * 0.03, nz = Math.cos(ry) * 0.03;
      P.add(new THREE.ShapeGeometry(B.archShape(ww + 0.3, hh, ww * 0.9 + 0.15), 4), x - nx * 0.2, y - 0.1, z - nz * 0.2, COL.trim, { ry, jitter: 0 });
      P.box(0.06, hh + ww * 0.8, 0.03, x + nx, y + (hh + ww * 0.8) / 2, z + nz, 0x15131a, { ry, jitter: 0 });
      for (const k of [0.33, 0.66]) P.box(ww * 0.96, 0.05, 0.03, x + nx, y + hh * k, z + nz, 0x15131a, { ry, jitter: 0 });
      P.box(ww + 0.4, 0.12, 0.3, x + nx * 4, y - 0.1, z + nz * 4, COL.trim, { ry, jitter: 0 });
    };
    // a door in a wall: x, z on the wall line, facing into the room
    R.door = function (side, along, ww, hh, color) {
      const ry = { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 }[side];
      const x = side === "w" ? x0 + 0.02 : side === "e" ? x1 - 0.02 : along;
      const z = side === "n" ? z0 + 0.02 : side === "s" ? z1 - 0.02 : along;
      const nx = Math.sin(ry) * 0.02, nz = Math.cos(ry) * 0.02;
      P.add(new THREE.ShapeGeometry(B.archShape(ww + 0.5, hh, ww * 0.55 + 0.2), 5), x, 0, z, COL.trim, { ry, jitter: 0 });
      P.add(new THREE.ShapeGeometry(B.archShape(ww, hh, ww * 0.55), 5), x + nx, 0, z + nz, color || COL.wood, { ry, jitter: 0 });
      P.box(side === "n" || side === "s" ? ww * 0.9 : 0.04, 0.09, side === "n" || side === "s" ? 0.04 : ww * 0.9, x + nx * 2, 0.9, z + nz * 2, COL.iron, { jitter: 0 });
      P.box(side === "n" || side === "s" ? ww * 0.9 : 0.04, 0.09, side === "n" || side === "s" ? 0.04 : ww * 0.9, x + nx * 2, hh - 0.3, z + nz * 2, COL.iron, { jitter: 0 });
    };
    // a candle (or several): a stub with a flame
    R.candle = function (x, y, z, s) {
      s = s || 1;
      P.add(new THREE.CylinderGeometry(0.03 * s, 0.035 * s, 0.22 * s, 5), x, y + 0.11 * s, z, 0xe8dcc0, { jitter: 0.03 });
      F.add(new THREE.ConeGeometry(0.03 * s, 0.1 * s, 4), x, y + 0.27 * s, z, rand.pick(flameColors), { jitter: 0 });
      R.haloes.push([x, y + 0.28 * s, z]);
    };
    R.candelabrum = function (x, y, z) {
      P.limb(V(x, y, z), V(x, y + 0.35, z), 0.025, 0.02, COL.iron, 4);
      P.box(0.5, 0.03, 0.03, x, y + 0.35, z, COL.iron, { jitter: 0 });
      for (const dx of [-0.24, 0, 0.24]) R.candle(x + dx, y + (dx ? 0.36 : 0.42), z, 0.9);
    };
    R.light = function (x, y, z, intensity, dist) {
      const l = new THREE.PointLight(0xffa25a, intensity, dist || 16, 1.5);
      l.position.set(x, y, z); l.userData.base = intensity;
      group.add(l); R.lights.push(l);
      return l;
    };
    // bookshelf, filled with coloured spines
    R.shelf = function (x, z, len, hh, alongX) {
      const sx = alongX ? len : 0.55, sz = alongX ? 0.55 : len;
      P.box(sx, hh, sz, x, hh / 2, z, COL.woodDark);
      const rows = Math.floor(hh / 0.42);
      for (let r = 0; r < rows; r++) {
        let t = -len / 2 + 0.05;
        while (t < len / 2 - 0.1) {
          const bw = 0.05 + rand() * 0.07, bh = 0.26 + rand() * 0.1;
          const c = rand.pick([0x5a2020, 0x2a3a5a, 0x3a4a2a, 0x6a5030, 0x40302a, 0x2a2a2a, 0x704a30, 0x4a2a40]);
          for (const face of [-1, 1]) {
            const off = 0.24 * face;
            if (alongX) P.box(bw, bh, 0.08, x + t + bw / 2, 0.1 + r * 0.42 + bh / 2, z + off, c, { jitter: 0.1 });
            else P.box(0.08, bh, bw, x + off, 0.1 + r * 0.42 + bh / 2, z + t + bw / 2, c, { jitter: 0.1 });
          }
          t += bw + 0.005;
        }
      }
      api.boxes.push({ minX: x - sx / 2, maxX: x + sx / 2, minZ: z - sz / 2, maxZ: z + sz / 2 });
    };
    R.solid = (minX, maxX, minZ, maxZ) => api.boxes.push({ minX, maxX, minZ, maxZ });
    R.finish = function () {
      const stoneTex = B.stoneTexture(rand);
      group.add(S.build(new THREE.MeshLambertMaterial({ map: stoneTex, vertexColors: true, flatShading: true }), 2));
      const props = P.build(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
      props.castShadow = false; props.receiveShadow = true;
      group.add(props);
      R.glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
      group.add(new THREE.Mesh(G.geometry(), R.glassMat));
      group.add(new THREE.Mesh(F.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true })));
      // a halo round every flame, and dust turning in the light from the windows
      if (R.haloes.length) group.add(R.halo = B.glows(R.haloes, 0.5, 0xffa860));
      if (R.bigHaloes.length) group.add(R.bigHalo = B.glows(R.bigHaloes, 2.6, 0xff8a3a));
      if (o.dust) {
        const pts = [], r2 = GW.rng(o.seed + 7);
        for (let i = 0; i < 140; i++) pts.push([x0 + 0.6 + r2() * (w - 1.2), 0.5 + r2() * (h - 1.5), z0 + 0.6 + r2() * (d - 1.2)]);
        R.dust = B.glows(pts, 0.05, 0xfff0d0);
        R.dustHome = R.dust.geometry.attributes.position.array.slice();
        group.add(R.dust);
      }
    };
    // daylight in the windows, flicker in the lights
    R.update = function (dt, time, night) {
      const g = GW.lerp(0.95, 0.13, night);
      R.glassMat.color.setRGB(g * 0.92, g * 0.96, g * (1.0 + 0.2 * night));
      const flick = 0.92 + 0.08 * Math.sin(time * 9.7) + 0.04 * Math.sin(time * 23.3);
      R.lights.forEach((l, i) => { l.intensity = l.userData.base * (flick + 0.04 * Math.sin(time * 13 + i * 2)) * (1 + 0.25 * night); });
      if (R.halo) R.halo.material.opacity = (0.5 + 0.35 * night) * flick;
      if (R.bigHalo) R.bigHalo.material.opacity = (0.3 + 0.25 * night) * flick;
      if (R.dust) {
        // motes drift and turn, seen only while the daylight comes in
        R.dust.material.opacity = 0.75 * (1 - night);
        if (R.dust.material.opacity > 0.02) {
          const a = R.dust.geometry.attributes.position, h0 = R.dustHome;
          for (let i = 0; i < a.count; i++) {
            const k = i * 3, p = i * 1.7;
            a.array[k] = h0[k] + Math.sin(time * 0.13 + p) * 0.5;
            a.array[k + 1] = h0[k + 1] + Math.sin(time * 0.09 + p * 1.3) * 0.35;
            a.array[k + 2] = h0[k + 2] + Math.cos(time * 0.11 + p) * 0.5;
          }
          a.needsUpdate = true;
        }
      }
    };
    return R;
  }

  const exit = (api, id, to, toDoor, x, z, inX, inZ, label, r) => {
    api.doors.push({ id, to, toDoor, x, z, inX, inZ });
    api.interactables.push({ id: "door-" + id, door: id, to, x: inX, z: inZ, r: r || 1.6, label: label, title: "", lines: ["Locked."] });
  };
  const thing = (api, id, x, z, r, label, title, lines, action) => api.interactables.push({ id, x, z, r, label, title, lines, action });

  // ============================================================
  // The Great Hall: four long tables... three, and the high table on a dais
  // ============================================================
  GW.world.register((function () {
    const api = { id: "hall", name: "The Great Hall", indoor: true };
    const X0 = -7, X1 = 7, Z0 = -16, Z1 = 16, H = 11;
    const TABLES = [-4, 0, 4];
    api.build = function (group) {
      const R = room(api, group, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: "stone", seed: 31, dust: true });
      const { S, P } = R;
      // the dais and the high table
      S.box(14, 0.4, 4.2, 0, 0.2, -13.9, COL.stoneDark);
      P.box(14, 0.06, 0.1, 0, 0.42, -11.8, COL.trim, { jitter: 0 });
      P.box(8, 0.12, 1.1, 0, 1.15, -14.2, COL.wood); P.box(7.6, 0.75, 0.9, 0, 0.77, -14.2, COL.woodDark);
      P.box(8.2, 0.9, 0.05, 0, 0.85, -13.66, 0x3a1a1e, { jitter: 0 });                     // a red cloth down the front
      for (const x of [-3, -1, 1, 3]) {                                                       // the masters' chairs
        P.box(0.6, 0.08, 0.55, x, 0.85, -15.05, COL.wood); P.box(0.6, 1.5, 0.08, x, 1.4, -15.35, COL.woodDark);
        P.add(new THREE.ConeGeometry(0.08, 0.2, 4), x, 2.25, -15.35, COL.woodLight);
      }
      R.solid(-4.1, 4.1, -14.8, -13.6);
      for (const x of [-3, 0, 3]) R.candelabrum(x, 1.22, -14.2);
      // three long tables with benches
      for (const x of TABLES) {
        P.box(1.0, 0.08, 18, x, 0.76, 3, COL.wood);
        for (const z of [-5.6, 3, 11.6]) P.box(0.12, 0.72, 0.12, x, 0.36, z, COL.woodDark);
        for (const s of [-1, 1]) {
          P.box(0.34, 0.06, 18, x + s * 0.72, 0.44, 3, COL.woodLight);
          for (const z of [-5.6, 3, 11.6]) P.box(0.08, 0.42, 0.08, x + s * 0.72, 0.21, z, COL.woodDark);
        }
        for (let z = -4.5; z <= 11; z += 3.1) R.candelabrum(x, 0.8, z);
        for (let z = -5; z <= 11.5; z += 1.6) P.box(0.3, 0.02, 0.3, x + 0.24 * (z % 3.2 > 1.6 ? 1 : -1), 0.81, z, 0x8a8a90, { jitter: 0.05 });   // plates
        R.solid(x - 0.92, x + 0.92, -6.05, 12.05);
      }
      // windows down both long walls, banners between them
      const banners = GW.cast.HOUSES;
      for (let i = 0; i < 6; i++) {
        const z = -11 + i * 4.6;
        R.window("w", z, 4.2, 1.2, 3.4); R.window("e", z, 4.2, 1.2, 3.4);
      }
      banners.forEach((h, i) => {
        const side = i % 2 ? 1 : -1, z = -8.7 + Math.floor(i / 2) * 4.6;
        const x = side * (X1 - 0.06);
        P.box(0.04, 3.2, 1.05, x, 5.6, z, new THREE.Color(h.css).multiplyScalar(0.55).getHex(), { jitter: 0.03 });
        P.box(0.05, 0.4, 0.5, x - side * 0.01, 6.2, z, h.lining, { jitter: 0 });
        P.box(0.08, 0.06, 1.3, x - side * 0.02, 7.25, z, COL.iron, { jitter: 0 });
      });
      // the rose window over the door, from inside
      const rose = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20), new THREE.MeshBasicMaterial({ map: B.roseTexture(R.rand), side: THREE.DoubleSide }));
      rose.position.set(0, 7.6, Z1 - 0.03); rose.rotation.y = Math.PI; group.add(rose);
      api.rose = rose;
      R.door("s", 0, 2.4, 2.8, COL.wood);
      // braziers either side of the dais
      for (const x of [-6, 6]) {
        P.add(new THREE.CylinderGeometry(0.42, 0.22, 0.32, 7), x, 1.05, -11.2, COL.iron);
        P.limb(V(x, 0, -11.2), V(x, 0.95, -11.2), 0.05, 0.04, COL.iron, 4);
        R.F.add(new THREE.ConeGeometry(0.3, 0.7, 5), x, 1.5, -11.2, 0xff8a30, { jitter: 0 });
        R.bigHaloes.push([x, 1.6, -11.2]);
        api.circles.push({ x, z: -11.2, r: 0.45 });
      }
      R.light(0, 5, -11.5, 1.5, 20); R.light(-3, 4.5, -1, 1.1, 16); R.light(3, 4.5, 6, 1.1, 16); R.light(0, 5, 13.5, 1.0, 16);
      R.finish();
      api.R = R;
      exit(api, "quad", "quad", "hall", 0, Z1, 0, Z1 - 1.6, "Go out to the quad");
      // honey cakes at the end of the east table, at mealtimes
      P.box(0.62, 0.04, 0.4, 4, 0.82, 11.55, 0x8a8a90, { jitter: 0 });
      for (const [dx, dz] of [[-0.15, -0.08], [0.1, -0.06], [-0.05, 0.1], [0.16, 0.09]]) P.box(0.12, 0.07, 0.12, 4 + dx, 0.875, 11.55 + dz, 0xc08a40, { jitter: 0.01 });
      thing(api, "cakes", 4, 12.85, 1.15, () => GW.day.mealtime() ? "Take a honey cake" : "Examine", "Honey cakes", [
        "A platter of honey cakes, the one thing the Academy's kitchen does well. Between meals it's empty, and a kitchen boy guards the crumbs.",
      ], "cake");

      // seats: both sides of every table, facing in
      const seats = api.spots.meal = [];
      for (const x of TABLES) for (const s of [-1, 1]) for (let z = -5.3; z <= 11.4; z += 0.8) {
        seats.push({ kind: "seat", seat: true, x: x + s * 0.72, z, fx: x, fz: z, sitY: 0.47 });
      }
      api.spots.free = seats.concat([{ kind: "chat", x: -3.2, z: 14, fx: -3.2, fz: 14 }, { kind: "chat", x: 3.2, z: 14, fx: 3.2, fz: 14 }]);
      // Courtesy: two rows of partners facing each other
      const grace = api.spots.grace = [];
      for (const z of [-10.2, -8.4]) for (const x of [-5.2, -2.6, 0, 2.6, 5.2]) {
        grace.push({ kind: "grace", x: x - 0.55, z, fx: x + 1, fz: z }, { kind: "grace", x: x + 0.55, z, fx: x - 1, fz: z });
      }
      api.staff = {
        grace: { x: 0, z: -11.3, fx: 0, fz: 0 },
        meal: [-3, -1, 1, 3].map(x => ({ x, z: -15.05, fx: x, fz: 0, seat: true, sitY: 0.49 })),   // (the chair is 0.89 up, from a dais 0.4 up)
        posts: [{ x: -5.6, z: 14.6, fx: 0, fz: 0 }],
      };
      api.join = { grace: { x: 0, z: -9.3, r: 6 } };
    };
    api.heightAt = (x, z) => z < -11.8 ? 0.4 : 0;
    api.route = GW.world.laneRoute([-6.15, -2, 2, 6.15], [13.6, -7.4]);
    api.placeAt = (x, z) => z < -11.8 ? "The Great Hall · the high table" : "The Great Hall";
    api.update = (dt, time, night) => { api.R.update(dt, time, night); api.rose.material.color.setScalar(GW.lerp(1, 0.3, night)); };
    return api;
  })());

  // ============================================================
  // The schoolroom: twenty desks, a lectern, a slate
  // ============================================================
  GW.world.register((function () {
    const api = { id: "school", name: "The Schoolroom", indoor: true };
    const X0 = -7, X1 = 7, Z0 = -9, Z1 = 9, H = 6;
    const COLS = [-4.5, -1.5, 1.5, 4.5], ROWS = [-3.6, -1.6, 0.4, 2.4, 4.4];
    api.build = function (group) {
      const R = room(api, group, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: "wood", wall: 0x8a8278, seed: 41, dust: true });
      const { P } = R;
      const desks = api.spots.desk = [];
      for (const z of ROWS) for (const x of COLS) {
        P.box(1.2, 0.06, 0.62, x, 0.74, z - 0.35, COL.woodLight);
        P.box(1.16, 0.7, 0.05, x, 0.37, z - 0.64, COL.wood);
        for (const s of [-1, 1]) P.box(0.05, 0.72, 0.6, x + s * 0.56, 0.36, z - 0.35, COL.wood);
        P.box(0.9, 0.05, 0.36, x, 0.45, z + 0.22, COL.wood);                                   // the bench
        P.box(0.9, 0.42, 0.05, x, 0.68, z + 0.42, COL.woodDark);
        P.box(0.18, 0.01, 0.24, x - 0.25, 0.775, z - 0.35, COL.parchment, { jitter: 0.05 });
        R.solid(x - 0.62, x + 0.62, z - 0.68, z + 0.46);
        desks.push({ kind: "desk", seat: true, x, z: z + 0.2, fx: x, fz: z - 5, sitY: 0.47 });
      }
      // the player's desk: the back row, right; the rest are for the others
      api.playerDesk = desks.splice(desks.length - 1, 1)[0];
      P.box(0.3, 0.06, 0.06, api.playerDesk.x, 0.79, api.playerDesk.z - 0.5, mine(), { jitter: 0 });   // a ribbon in your house's colour on it
      // lectern, slate, the master's chair
      P.box(0.7, 1.15, 0.5, 0, 0.58, -6.6, COL.wood); P.box(0.8, 0.06, 0.6, 0, 1.2, -6.6, COL.woodLight, { rx: -0.25 });
      R.solid(-0.45, 0.45, -6.9, -6.3);
      P.box(6.5, 2.4, 0.08, 0, 2.6, Z0 + 0.06, 0x1c2220, { jitter: 0 });
      P.box(6.8, 0.12, 0.14, 0, 1.36, Z0 + 0.1, COL.wood, { jitter: 0 });
      // chalk marks on the slate
      for (let i = 0; i < 14; i++) P.box(0.3 + R.rand() * 1.4, 0.03, 0.01, -2.6 + R.rand() * 5.2, 1.7 + R.rand() * 1.9, Z0 + 0.11, 0xb8bcb4, { jitter: 0.1 });
      for (const z of [-5, 0, 5]) R.window("w", z, 1.6, 1.0, 2.6);
      R.shelf(5.6, Z0 + 0.4, 2.4, 2.2, true);
      R.candelabrum(-0.3, 1.25, -6.45);
      R.door("s", 5, 1.5, 2.2, COL.woodLight);
      R.light(-3, 4.2, -4, 0.9, 13); R.light(3, 4.2, -4, 0.9, 13); R.light(-3, 4.2, 4, 0.8, 13); R.light(3, 4.2, 4, 0.8, 13);
      R.finish();
      api.R = R;
      exit(api, "quad", "quad", "school", 5, Z1, 5, Z1 - 1.5, "Go out to the quad");
      api.staff = { lesson: { x: 0, z: -7.2, fx: 0, fz: 0 } };
      api.join = { lesson: { x: api.playerDesk.x, z: api.playerDesk.z + 0.4, r: 4 } };
    };
    api.route = GW.world.laneRoute([-6.15, -3, 0, 3, 6.15], [6.9, -5.6]);
    api.update = (dt, time, night) => { api.R.update(dt, time, night); };
    return api;
  })());

  // ============================================================
  // The library: shelves north and south, reading tables in the middle
  // ============================================================
  GW.world.register((function () {
    const api = { id: "library", name: "The Library", indoor: true };
    const X0 = -8, X1 = 8, Z0 = -11, Z1 = 11, H = 8;
    api.build = function (group) {
      const R = room(api, group, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: "wood", seed: 51, dust: true });
      const { P } = R;
      for (const z of [-9.9, -7.4, -4.9, 4.9, 7.4, 9.9]) { R.shelf(-4.3, z, 6.4, 2.9, true); R.shelf(4.3, z, 6.4, 2.9, true); }
      const seats = [];
      for (const x of [-4, 4]) for (const s of [-1, 1]) {
        const z = s * 1.75;
        P.box(4, 0.07, 1.0, x, 0.76, z, COL.wood);
        for (const dx of [-1.8, 1.8]) P.box(0.1, 0.72, 0.8, x + dx, 0.36, z, COL.woodDark);
        R.solid(x - 2, x + 2, z - 0.5, z + 0.5);
        for (const dx of [-1.3, 0, 1.3]) {
          const sz = z + s * 0.78;
          P.box(0.46, 0.05, 0.42, x + dx, 0.46, sz, COL.woodLight); P.box(0.46, 0.5, 0.05, x + dx, 0.72, sz + s * 0.2, COL.woodDark);
          seats.push({ kind: "seat", seat: true, x: x + dx, z: sz, fx: x + dx, fz: z, sitY: 0.48 });
          if (R.rand() < 0.5) P.box(0.3, 0.05, 0.22, x + dx, 0.82, z + s * 0.2, R.rand.pick([0x5a2020, 0x2a3a5a, 0x6a5030]), { ry: R.rand() - 0.5 });
        }
        R.candle(x - 0.6, 0.8, z); R.candle(x + 0.8, 0.8, z);
        thing(api, "study" + x + s, x, z + s * 1.3, 1.4, "Study an hour", "", [], "study");
      }
      // the librarian's desk by the door
      P.box(2.2, 1.0, 0.8, 6.4, 0.5, -2.9, COL.woodDark); P.box(2.3, 0.06, 0.9, 6.4, 1.02, -2.9, COL.wood);
      R.candle(5.7, 1.05, -2.8, 1.2);
      R.solid(5.3, 7.5, -3.3, -2.5);
      for (const z of [-6, 6]) R.window("w", z, 3.2, 1.1, 3.0);
      R.window("w", 0, 3.6, 1.4, 3.4);
      R.door("e", 0, 1.8, 2.5, COL.wood);
      // the old press at the north end of the aisle: five metres of oak and folios, leaning out from
      // the wall, held up by a hymnal folded under its front foot
      {
        const a = 0.075, pz = -10.7, ca = Math.cos(a), sa = Math.sin(a);
        const lean = (w, h, d, lx, ly, lz, col) => P.box(w, h, d, lx, ly * ca - lz * sa, pz + ly * sa + lz * ca, col, { rx: a, jitter: 0 });
        lean(1.9, 5.2, 0.08, 0, 2.6, -0.26, COL.woodDark);
        for (const s of [-1, 1]) lean(0.1, 5.2, 0.6, s * 0.92, 2.6, 0, COL.woodDark);
        lean(2.0, 0.12, 0.66, 0, 5.24, 0, COL.wood);
        const books = [0x5a2020, 0x2a3a5a, 0x6a5030, 0x3a4a2a, 0x4a2a3a, 0x7a6040];
        for (let k = 0; k < 7; k++) {
          const y = 0.12 + k * 0.72;
          lean(1.74, 0.06, 0.56, 0, y, 0, COL.wood);
          if (k) for (let j = 0; j < 6; j++) lean(0.24, 0.5, 0.42, -0.62 + j * 0.25, y + 0.28, 0.04, books[(j + k * 2) % 6]);
        }
        P.box(0.3, 0.07, 0.2, 0.55, 0.035, -10.26, 0x6a1c1c, { jitter: 0, ry: 0.3 });                 // the hymnal
        R.solid(-1.0, 1.0, -11, -10.25);
      }
      R.light(-4, 5, -2, 1.0, 16); R.light(4, 5, 2, 1.0, 16); R.light(-4, 4, 8, 0.7, 12); R.light(4, 4, -8, 0.7, 12);
      R.finish();
      api.R = R;
      exit(api, "quad", "quad", "library", X1, 0, X1 - 1.5, 0, "Go out to the quad");
      // (the old press first: someone is often reaching for something on it)
      api.spots.free = [{ kind: "browse", x: 0, z: -9.6, fx: 0, fz: -11 }].concat(seats).concat([-6.15, -3.65, 3.65, 6.15].flatMap(z => [{ kind: "browse", x: -3, z, fx: -3, fz: z - Math.sign(z) * 3 }, { kind: "browse", x: 2.5, z, fx: 2.5, fz: z + Math.sign(z) * 3 }]));
      api.staff = { posts: [{ x: 6.4, z: -3.8, fx: 6.4, fz: 0 }] };
      // a low door in the west wall, and the stair down
      P.box(0.12, 1.7, 1.0, X0 + 0.07, 0.85, 3.3, COL.woodDark); P.box(0.06, 0.1, 0.1, X0 + 0.16, 0.9, 3.0, COL.iron, { jitter: 0 });
      exit(api, "undercroft", "undercroft", "library", X0, 3.3, X0 + 1.0, 3.3, "Go down to the undercroft", 1.1);
      thing(api, "borrow", 7.25, -2.0, 1.0, "Borrow a book", "", [], "book");
      thing(api, "press", 0, -9.4, 1.5, "Examine", "The old press", [
        "A bookcase as tall as three men, crammed with folios. It has been leaning out from the wall for as long as anyone remembers.",
        "A hymnal has been folded and pushed under the front foot to hold it level. Most days somebody is on tiptoe beneath it, reaching for something.",
        "If that hymnal came out, the whole case would come down on whoever was standing there.",
      ]);
      thing(api, "herbals", -6.6, -6.15, 1.2, () => GW.blood && GW.blood.canBrew() ? "Copy out a receipt" : "Read the herbals", "Poisons & Remedies", [], "brew");
      thing(api, "overdue", 5.6, -2.0, 1.0, "Examine", "The librarian's ledger", [
        "A ledger of who has borrowed what. Most of the year has borrowed something from Poisons & Remedies.",
        "Two lines have been scratched out so hard the nib went through the page.",
      ]);
    };
    api.route = GW.world.laneRoute([0], [0]);
    api.update = (dt, time, night) => { api.R.update(dt, time, night); };
    return api;
  })());

  // ============================================================
  // The undercroft: under the library. Barrels, the old bones, and nobody
  // ============================================================
  GW.world.register((function () {
    const api = { id: "undercroft", name: "The Undercroft", indoor: true, secluded: true };
    const X0 = -5, X1 = 5, Z0 = -6.5, Z1 = 6.5, H = 3.3;
    api.build = function (group) {
      const R = room(api, group, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: "stone", wall: COL.stoneDark, seed: 91, dust: true });
      const { P, S } = R;
      // squat piers down the middle
      for (const z of [-3.2, 0, 3.2]) { S.box(0.7, H, 0.7, 0, H / 2, z, COL.stone); R.solid(-0.35, 0.35, z - 0.35, z + 0.35); }
      // tuns along the north-west, on their sides
      for (const x of [-4.2, -3.1, -2.0]) {
        P.box(0.95, 0.95, 1.3, x, 0.6, -5.6, 0x4a3020); P.box(1.0, 0.08, 0.08, x, 0.6, -5.2, COL.iron, { jitter: 0 }); P.box(1.0, 0.08, 0.08, x, 0.6, -6.0, COL.iron, { jitter: 0 });
        P.box(1.0, 0.12, 1.3, x, 0.06, -5.6, COL.woodDark);
      }
      R.solid(-4.8, -1.4, -6.5, -4.9);
      // crates, a broken desk, the things a school puts out of sight
      P.box(0.9, 0.7, 0.9, 4.2, 0.35, -5.4, COL.wood); P.box(0.7, 0.6, 0.7, 4.3, 1.0, -5.5, COL.woodLight, { ry: 0.3 }); P.box(0.8, 0.5, 0.6, 3.2, 0.25, -5.8, COL.woodDark);
      R.solid(2.7, 4.8, -6.4, -4.9);
      P.box(1.3, 0.06, 0.7, -4.2, 0.5, 2.2, COL.wood, { rz: 0.25 }); P.box(0.08, 0.7, 0.6, -4.7, 0.35, 2.2, COL.woodDark);
      R.solid(-4.9, -3.6, 1.8, 2.6);
      // the ossuary niches in the east wall: shelves of old bone
      for (const z of [3.2, 4.6, 6.0]) {
        P.box(0.5, 0.06, 1.1, X1 - 0.27, 0.7, z, COL.stoneDark); P.box(0.5, 0.06, 1.1, X1 - 0.27, 1.4, z, COL.stoneDark);
        for (let k = 0; k < 5; k++) P.box(0.16, 0.14, 0.15, X1 - 0.3 + (R.rand() - 0.5) * 0.2, 0.8 + (k % 2) * 0.7, z - 0.4 + k * 0.2, 0xc9c2ad, { ry: R.rand() });
      }
      // a bench somebody dragged down here, and candle ends
      P.box(1.6, 0.07, 0.4, 2.6, 0.45, 0.2, COL.wood); P.box(0.08, 0.45, 0.36, 1.9, 0.22, 0.2, COL.woodDark); P.box(0.08, 0.45, 0.36, 3.3, 0.22, 0.2, COL.woodDark);
      R.solid(1.8, 3.4, 0.0, 0.4);
      R.candle(2.3, 0.5, 0.2); R.candle(-4.3, 1.1, -4.9); R.candle(4.6, 0.75, 3.2);
      // the old cistern: a square stone tank of cold black water, fed from somewhere under the quad
      for (const [w, d, x, z] of [[1.5, 0.22, -3.0, -2.55], [1.5, 0.22, -3.0, -1.05], [0.22, 1.28, -3.64, -1.8], [0.22, 1.28, -2.36, -1.8]]) S.box(w, 0.6, d, x, 0.3, z, COL.stone);
      P.box(1.08, 0.02, 1.08, -3.0, 0.46, -1.8, 0x16222a, { jitter: 0 });
      P.box(0.08, 0.3, 0.08, -2.3, 0.75, -2.55, COL.iron, { jitter: 0 }); P.add(new THREE.CylinderGeometry(0.11, 0.09, 0.16, 8), -2.32, 0.7, -2.42, 0x6a7078, { jitter: 0 });
      R.solid(-3.75, -2.25, -2.66, -0.94);
      // the stair up, in the south wall
      for (let i = 0; i < 4; i++) P.box(1.4, 0.22, 0.35, -3.4, 0.11 + i * 0.22, Z1 - 0.2, COL.stone);
      R.door("s", -3.4, 1.2, 1.9, COL.woodDark);
      R.light(2.4, 1.6, 0.4, 0.75, 8); R.light(-3.6, 1.8, -4.4, 0.45, 7); R.light(-3.2, 2.2, 5.4, 0.5, 6);
      R.finish();
      api.R = R;
      exit(api, "library", "library", "undercroft", -3.4, Z1, -3.4, Z1 - 1.2, "Go up to the library", 1.2);
      thing(api, "bones", 4.1, 4.6, 1.1, "Examine", "The ossuary", [
        "Skulls, shelved like books. Each has a year cut into the brow, and a House mark. The newest is forty years old.",
        "There are empty places at the end of the lowest shelf, and they have been dusted.",
      ]);
      thing(api, "cistern", -1.95, -1.8, 1.1, () => GW.state.blood && (GW.state.blood.bloody || GW.state.blood.knifeBloody) ? "Wash the blood off in the cistern" : "Wash in the cistern", "", [], "wash");
      thing(api, "tuns", -3.1, -4.4, 1.1, "Examine", "The tuns", [
        "Wine for the high table, and behind the last tun a gap a person could lie down in.",
        "Scratched on the stone back there: initials, a date, and under them, in another hand, “NOBODY COMES DOWN HERE.”",
      ]);
      api.spots.free = [];
    };
    api.placeAt = () => "The Undercroft";
    api.update = (dt, time, night) => { api.R.update(dt, time, night); };
    return api;
  })());

  // ============================================================
  // The dormitory corridor: forty doors and one more
  // ============================================================
  GW.world.register((function () {
    const api = { id: "dorm", name: "First-year dormitory", indoor: true };
    const X0 = -2, X1 = 2, Z0 = -16, Z1 = 16, H = 4.2;
    const MINE = { side: 1, z: 4.5 };
    let plates, plateCanvas, crests = null, crestMat = null, dormGroup = null;
    const CREST_ORDER = ["halloran", "ashgrave", "morrow", "thornwick", "corvane", "aurel", "pell", "rook"];
    // each house's crest cut into the stone over its doors (one atlas of all eight, art/crests/etched.webp)
    function carveCrests(houses) {
      if (!dormGroup) return;
      if (crests) { dormGroup.remove(crests); crests.geometry.dispose(); crests = null; }
      if (!crestMat) {
        const t = new THREE.TextureLoader().load("art/crests/etched.webp");
        crestMat = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.04, depthWrite: false });
      }
      const pos = [], uv = [], nrm = [];
      api.slots.forEach((s, i) => {
        const hi = CREST_ORDER.indexOf(houses[i]);
        if (hi < 0) return;
        const u0 = hi / 8, u1 = (hi + 1) / 8;
        const x = s.side * (X1 - 0.05), y0 = 2.64, y1 = 3.12, hw = 0.19;
        const a = [x, y0, s.z - hw * s.side], b = [x, y0, s.z + hw * s.side], c = [x, y1, s.z + hw * s.side], d = [x, y1, s.z - hw * s.side];
        pos.push(...a, ...b, ...c, ...a, ...c, ...d);
        uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
        for (let j = 0; j < 6; j++) nrm.push(-s.side, 0, 0);
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
      crests = new THREE.Mesh(g, crestMat);
      dormGroup.add(crests);
    }
    api.build = function (group) {
      dormGroup = group;
      const R = room(api, group, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: "wood", wall: 0x857d70, seed: 61 });
      const { P } = R;
      // the doors: east wall all the way along, west wall either side of the way in
      api.slots = [];
      for (let z = -15; z <= 15.01; z += 1.5) {
        for (const side of [-1, 1]) {
          if (side === -1 && Math.abs(z) < 1) continue;
          api.slots.push({ side, z });
          R.door(side < 0 ? "w" : "e", z, 0.9, 1.9, side === MINE.side && z === MINE.z ? COL.woodLight : COL.wood);
        }
      }
      // name plates: one texture of all the names, a strip for each door
      plateCanvas = document.createElement("canvas"); plateCanvas.width = 512; plateCanvas.height = 1024;
      const tex = new THREE.CanvasTexture(plateCanvas);
      const pos = [], uv = [];
      api.slots.forEach((s, i) => {
        const col = i % 2, row = Math.floor(i / 2), u0 = col * 0.5, u1 = u0 + 0.5, v1 = 1 - row / 32, v0 = v1 - 1 / 32;
        const x = s.side * (X1 - 0.075), y = 2.15, hw = 0.24, hh = 0.06;      // proud of the door face (which stands 0.04 off the wall)
        const a = [x, y - hh, s.z - hw * s.side], b = [x, y - hh, s.z + hw * s.side], c = [x, y + hh, s.z + hw * s.side], d = [x, y + hh, s.z - hw * s.side];
        // facing into the corridor: west wall plates face +x, east wall plates face -x
        pos.push(...a, ...b, ...c, ...a, ...c, ...d);
        uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      plates = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
      group.add(plates);
      api.paintPlates();
      for (const z of [-12, -4, 4, 12]) { P.box(0.12, 0.3, 0.12, X0 + 0.08, 2.4, z, COL.iron); R.candle(X0 + 0.14, 2.55, z, 1.1); }
      // the way out to the quad: wider and taller than the room doors, with a lamp over it
      R.door("w", 0, 1.4, 2.6, COL.woodDark);
      P.box(0.12, 0.3, 0.12, X0 + 0.08, 3.05, 0, COL.iron); R.candle(X0 + 0.14, 3.2, 0, 1.2);
      R.window("n", 0, 1.4, 1.0, 1.9); R.window("s", 0, 1.4, 1.0, 1.9);
      R.light(-1, 3, -12, 1.0, 10); R.light(-1, 3, -4, 1.0, 10); R.light(-1, 3, 4, 1.0, 10); R.light(-1, 3, 12, 1.0, 10);
      R.finish();
      api.R = R;
      exit(api, "quad", "quad", "dorm", X0, 0, X0 + 1.2, 0, "Go out to the quad");
      api.doors[api.doors.length - 1].face = 0;     // come in looking down the corridor, towards your door
      exit(api, "mine", "room", "dorm", X1, MINE.z, X1 - 1.0, MINE.z, "Your room", 1.0);
      api.doors[api.doors.length - 1].face = Math.PI;   // back out of your room, facing down the corridor to the quad
      const free = api.spots.free = [];
      for (const z of [-13, -9, -6, 8, 11, 14]) free.push({ kind: "lean", x: (z % 2 ? 1 : -1) * 1.45, z, fx: 0, fz: z });
      for (const z of [-11, 10]) free.push({ kind: "chat", x: 0, z, fx: 0, fz: z });
      api.staff = { posts: [{ x: 1.3, z: -15, fx: 0, fz: 0 }] };
    };
    // whose name is on which door: the year's students, house by house, yours by your room
    api.paintPlates = function () {
      if (!plateCanvas) return;
      const g = plateCanvas.getContext("2d");
      g.clearRect(0, 0, 512, 1024);
      const names = GW.cast.students.map(st => st.full);
      let k = 0;
      api.roomOf = {};
      const houses = [];
      api.slots.forEach((s, i) => {
        const col = i % 2, row = Math.floor(i / 2), x = col * 256, y = row * 32;
        g.fillStyle = "#c9b98f"; g.fillRect(x, y, 256, 32);
        g.strokeStyle = "#5a4a30"; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, 252, 28);
        const mine = s.side === MINE.side && s.z === MINE.z, scraped = s.side === MINE.side && s.z === MINE.z + 1.5;
        g.fillStyle = "#2a1e14"; g.font = "bold 19px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
        houses[i] = mine ? GW.cast.PLAYER_HOUSE : scraped ? null : (GW.cast.students[k] && GW.cast.students[k].house);
        if (scraped) {
          g.fillStyle = "#8a7a58"; for (let j = 0; j < 9; j++) g.fillRect(x + 40 + Math.random() * 150, y + 9 + Math.random() * 12, 20 + Math.random() * 30, 3);
        } else {
          if (!mine && k < names.length) api.roomOf[GW.cast.students[k].id] = s;
          g.fillText(mine ? "— " + GW.year.houseName() + " —" : (names[k++] || ""), x + 128, y + 17);
        }
      });
      plates.material.map.needsUpdate = true;
      carveCrests(houses);
      // every named door is a thing you can walk up to: search it while they're out, knock, listen,
      // or (with a bloody knife in your sleeve) slide the knife under it
      api.interactables = api.interactables.filter(it => it.room == null && it.id !== "scraped");
      for (const st of GW.cast.students) {
        const s = api.roomOf[st.id];
        if (s) api.interactables.push({ id: "room-" + st.id, room: st.id, x: s.side * 1.3, z: s.z, r: 0.95, action: "room", label: () => GW.day.roomLabel(st.id), title: "", lines: [] });
      }
      api.interactables.push({ id: "scraped", x: MINE.side * 1.3, z: MINE.z + 1.5, r: 0.9, label: "The door with no name", title: "The door with no name",
        lines: ["The plate has been scraped back to the brass. Somebody slept here last year. The latch is tied shut with a black cord, and the knot has been sealed with wax."] });
    };
    // the door to a student's own room
    api.roomDoor = function (id) {
      const s = api.roomOf && api.roomOf[id];
      if (!s) return null;
      return { x: s.side * (X1 - 0.05), z: s.z, inX: s.side * 1.1, inZ: s.z };
    };
    api.route = GW.world.laneRoute([0], [0]);
    api.update = (dt, time, night) => { api.R.update(dt, time, night); };
    return api;
  })());

  // ============================================================
  // Your room
  // ============================================================
  GW.world.register((function () {
    const api = { id: "room", name: "Your room", indoor: true };
    const X0 = -2.4, X1 = 2.4, Z0 = -3, Z1 = 4.6, H = 3.6;
    api.build = function (group) {
      const R = room(api, group, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, floor: "wood", wall: 0x857d70, seed: 71 });
      const { P } = R;
      // bed against the east wall
      P.box(1.1, 0.4, 2.1, 1.75, 0.2, -1.8, COL.woodDark);
      P.box(1.0, 0.16, 2.0, 1.75, 0.48, -1.8, 0xb8b0a0);
      P.box(1.02, 0.12, 1.3, 1.75, 0.6, -1.45, mine(), { jitter: 0.02 });     // a blanket in your house's colour
      P.box(0.7, 0.12, 0.35, 1.75, 0.62, -2.55, 0xd8d0c0);
      P.box(1.1, 0.9, 0.08, 1.75, 0.45, -2.88, COL.woodDark);
      R.solid(1.15, 2.4, -2.9, -0.7);
      // the trunk at the foot, desk and stool by the window
      P.box(0.9, 0.5, 0.5, 1.75, 0.25, -0.2, COL.wood); P.box(0.94, 0.06, 0.54, 1.75, 0.52, -0.2, COL.woodLight);
      P.box(0.2, 0.04, 0.05, 1.75, 0.4, 0.06, 0xc9a35a, { jitter: 0 });
      R.solid(1.25, 2.25, -0.5, 0.1);
      P.box(1.3, 0.06, 0.6, -1.4, 0.76, -2.55, COL.woodLight); P.box(1.2, 0.72, 0.05, -1.4, 0.36, -2.82, COL.wood);
      P.box(0.4, 0.45, 0.4, -1.4, 0.23, -1.95, COL.wood);
      P.box(0.22, 0.01, 0.3, -1.6, 0.795, -2.5, COL.parchment); P.box(0.03, 0.14, 0.03, -1.2, 0.86, -2.6, 0x1c1c22);
      R.candle(-0.95, 0.79, -2.6, 1.2);
      R.solid(-2.1, -0.7, -2.9, -2.2);
      R.window("n", 0.2, 1.3, 0.8, 1.5);
      R.door("w", 2.6, 0.9, 1.9, COL.woodLight);
      // a washstand under the window, where you can see it from the door: a marble top, a pewter
      // basin and ewer, a towel on the rail
      const wx = 0.3, wz = -2.7;
      P.box(0.62, 0.78, 0.5, wx, 0.39, wz, COL.woodDark);
      for (const dx of [-0.25, 0.25]) P.box(0.06, 0.12, 0.06, wx + dx, 0.06, wz + 0.24, COL.woodDark);
      P.box(0.68, 0.06, 0.56, wx, 0.81, wz, 0xc9c2b4, { jitter: 0 });
      P.add(new THREE.CylinderGeometry(0.2, 0.12, 0.1, 10), wx - 0.06, 0.89, wz + 0.04, 0x8a929a, { jitter: 0 });
      P.add(new THREE.CircleGeometry(0.17, 10), wx - 0.06, 0.925, wz + 0.04, 0x5a6a74, { rx: -Math.PI / 2, jitter: 0 });
      P.add(new THREE.CylinderGeometry(0.06, 0.08, 0.26, 8), wx + 0.22, 0.97, wz - 0.12, 0x8a929a, { jitter: 0 });
      P.add(new THREE.ConeGeometry(0.05, 0.08, 6), wx + 0.22, 1.13, wz - 0.12, 0x8a929a, { jitter: 0 });
      P.box(0.04, 0.04, 0.5, wx + 0.36, 0.7, wz, COL.woodDark);                                           // towel rail
      P.box(0.02, 0.34, 0.3, wx + 0.38, 0.56, wz + 0.04, 0xd8d0bc, { jitter: 0 });                         // towel
      R.light(-1, 1.6, -2.3, 0.9, 7); R.light(1.5, 2.8, -1, 0.45, 6); R.light(-1, 2.8, 1.5, 0.45, 6); R.light(1.5, 2.8, 2, 0.35, 6);
      R.finish();
      api.R = R;
      exit(api, "dorm", "dorm", "mine", X0, 2.6, X0 + 1.0, 2.6, "Out to the corridor", 1.1);
      api.doors[api.doors.length - 1].face = Math.PI * 0.85;
      thing(api, "bed", 1.0, -1.8, 1.4, "Sleep", "", [], "sleep");
      R.solid(-0.05, 0.7, -3, -2.42);
      thing(api, "wash", 0.3, -1.95, 0.95, () => GW.state.blood && (GW.state.blood.bloody || GW.state.blood.knifeBloody) ? "Wash the blood off" : "Wash", "", [], "wash");
      thing(api, "trunk", 1.0, -0.2, 1.1, () => !GW.state.blood ? "Open your trunk" : GW.state.blood.knife === "trunk" ? "Take the knife from your trunk" : GW.state.blood.knife === "carried" ? "Put the knife back in your trunk" : "Open your trunk", "Your trunk", [
        "Three shirts, a winter cloak, the good boots, a letter from your mother you haven't opened.",
        "And, wrapped in an old " + GW.year.houseName() + " pennant at the very bottom, the knife your father gave you at the gate. “For the year,” was all he said.",
      ], "trunk");
      thing(api, "desk", -1.4, -1.6, 1.1, "Sit at the desk", "Your desk", [
        "A candle, a quill, paper with the Academy's crest. Everything you write here goes out through the porter's lodge, and the porter reads everything.",
        "You write that you have arrived safely, and leave out the rest.",
      ], "desk");
      api.spots.free = [];
    };
    api.placeAt = () => "Your room";
    api.fixedCam = { x: 0.6, y: 3.1, z: 4.45, lookX: 0, lookZ: -1.4 };
    api.update = (dt, time, night) => { api.R.update(dt, time, night); };
    return api;
  })());
})();
