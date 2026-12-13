// ============================================================
// quad.js — the Cloister Quad, the heart of Godsworn Academy
// ============================================================
// A walled courtyard about 44 m square. North is -Z.
//   North: the Great Hall (steps, great door, rose window, two towers)
//   East / West: cloister walks behind pointed arches (dormitory / library doors)
//   South: the gatehouse and its portcullis
//   Middle: the statue of the Unseeing, ringed by braziers; four dead lawns
//
// A place (see world.js). Its doors lead to the Great Hall (north), the
// dormitory and the schoolroom (east cloister) and the library (west).

GW.world.register((function () {
  const api = { id: "quad", name: "The Cloister Quad", indoor: false, interactables: [], flames: [], fireLights: [], boxes: [], circles: [], spots: {}, doors: [] };
  const boxes = api.boxes, circles = api.circles;
  const HALF = 22;                       // half the width of the open court
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  const COL = {
    stone: 0x6f6b73, stoneDark: 0x56535b, trim: 0x8d8982, slate: 0x2b2e39,
    wood: 0x2e1e16, woodLight: 0x4a3324, iron: 0x1b1b20, bronze: 0x4c5f57,
    moss: 0x29311f, bark: 0x231c1a, straw: 0x9b8550, parchment: 0xcdbf9f, flag: 0x4b4850,
  };

  const WELL = [-15, -11.5], FOUNT = [0, -3.3];
  const addBox = (minX, maxX, minZ, maxZ) => boxes.push({ minX, maxX, minZ, maxZ });
  const addCircle = (x, z, r) => circles.push({ x, z, r });

  api.build = function (scene) {
    const rand = GW.rng(20261211);       // the Academy itself is always the same
    const B = GW.build;
    const S = new B.Builder(rand);       // textured stone
    const P = new B.Builder(rand);       // plain flat-shaded props
    const G = new B.Builder(rand);       // window glass (glows at night)

    // ---------- Ground ----------
    const flagTex = B.flagTexture(rand);
    flagTex.repeat.set(40, 40);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160),
      new THREE.MeshLambertMaterial({ map: flagTex, color: 0x77747c }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    scene.add(ground);

    // Four dead lawns, each with a bite taken out by the round plaza
    {
      const s = new THREE.Shape();
      const a0 = Math.atan2(3, Math.sqrt(49 - 9)), a1 = Math.PI / 2 - a0;
      s.moveTo(3, 19.5); s.lineTo(19.5, 19.5); s.lineTo(19.5, 3); s.lineTo(Math.cos(a0) * 7, 3);
      s.absarc(0, 0, 7, a0, a1, false); s.lineTo(3, 19.5);
      const lawn = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 6 });
      lawn.rotateX(-Math.PI / 2);
      for (let k = 0; k < 4; k++) P.add(lawn, 0, 0, 0, COL.moss, { ry: k * Math.PI / 2, jitter: 0.12 });
      api.lawnGeo = lawn;
    }
    P.add(new THREE.CylinderGeometry(6.2, 6.2, 0.05, 20), 0, 0.025, 0, COL.flag, { jitter: 0 });

    // ---------- East and west cloisters ----------
    const bays = 11, bayW = (HALF * 2) / bays;
    const holes = [];
    for (let i = 0; i < bays; i++) holes.push({ x: -HALF + bayW * (i + 0.5), w: 2.9, spring: 2.5, rise: 2.0 });
    const arcade = B.archedWall(HALF * 2, 5.8, 0.7, holes);
    const lancet = new THREE.ShapeGeometry(B.archShape(1.0, 1.7, 0.95), 4);
    const smallLancet = new THREE.ShapeGeometry(B.archShape(0.7, 1.1, 0.7), 4);
    const sideDoor = new THREE.ShapeGeometry(B.archShape(2.2, 2.3, 1.2), 5);
    const sideDoorFrame = new THREE.ShapeGeometry(B.archShape(2.9, 2.5, 1.5), 5);
    const warm = [0xffb35c, 0xffc477, 0xf59a45, 0xffd28a];
    // a window: glowing glass with dark glazing bars just in front of it
    const win = (geo, x, y, z, w, h, o) => {
      o = o || {};
      const ry = o.ry || 0, sx = o.sx || 1, sy = o.sy || 1, nx = Math.sin(ry) * 0.03, nz = Math.cos(ry) * 0.03;
      G.add(geo, x, y, z, rand.pick(warm), o);
      P.box(0.07 * sx, h * sy, 0.03, x + nx, y + h * sy / 2, z + nz, 0x15131a, { ry, jitter: 0 });
      for (const k of [0.3, 0.62]) P.box(w * sx * 0.96, 0.06, 0.03, x + nx, y + h * sy * k, z + nz, 0x15131a, { ry, jitter: 0 });
    };
    for (const s of [-1, 1]) {
      S.add(arcade, s * 22.35, 0, 0, COL.stone, { ry: Math.PI / 2 });
      S.box(0.95, 0.35, HALF * 2 + 0.4, s * 22.35, 5.97, 0, COL.trim);
      for (let i = 0; i <= bays; i++) {
        const z = -HALF + bayW * i;
        S.box(0.4, 4.3, 0.75, s * 21.82, 2.15, z, COL.stoneDark);                  // pier buttress
        S.box(0.5, 0.25, 0.9, s * 21.82, 4.42, z, COL.trim);
        addBox(Math.min(s * 21.6, s * 22.7), Math.max(s * 21.6, s * 22.7), z - 0.62, z + 0.62);
      }
      S.box(1, 9.5, 56, s * 27, 4.75, 0, COL.stone);                               // back wall
      S.box(4.95, 0.25, HALF * 2 + 0.6, s * 24.3, 7.0, 0, COL.slate, { rz: s * 0.335 });   // lean-to roof
      addBox(Math.min(s * 26.5, s * 40), Math.max(s * 26.5, s * 40), -40, 40);
      for (let i = 0; i < bays; i++) {
        if (i === 5 || (s === 1 && i === 2)) continue;                              // the door bays
        if (i % 2 === 0) win(lancet, s * 26.47, 1.9, -HALF + bayW * (i + 0.5), 1.0, 2.6, { ry: -s * Math.PI / 2 });
      }
      P.add(sideDoorFrame, s * 26.48, 0, 0, COL.trim, { ry: -s * Math.PI / 2 });
      P.add(sideDoor, s * 26.45, 0, 0, COL.wood, { ry: -s * Math.PI / 2 });
      P.box(0.05, 0.1, 2.0, s * 26.42, 0.9, 0, COL.iron); P.box(0.05, 0.1, 2.0, s * 26.42, 2.1, 0, COL.iron);
      if (s === 1) {                                                                 // the schoolroom door
        P.add(sideDoorFrame, 26.48, 0, -12, COL.trim, { ry: -Math.PI / 2, sx: 0.8, sy: 0.85 });
        P.add(sideDoor, 26.45, 0, -12, COL.woodLight, { ry: -Math.PI / 2, sx: 0.8, sy: 0.85 });
      }

      // The wing behind the cloister (dormitory to the east, library to the west)
      S.box(9, 14, 46, s * 32, 7, 0, COL.stoneDark);
      const ridge = new THREE.Shape(); ridge.moveTo(-4.9, 0); ridge.lineTo(4.9, 0); ridge.lineTo(0, 3.6); ridge.lineTo(-4.9, 0);
      const ridgeGeo = new THREE.ExtrudeGeometry(ridge, { depth: 46.6, bevelEnabled: false });
      ridgeGeo.translate(0, 0, -23.3);
      S.add(ridgeGeo, s * 32, 14, 0, COL.slate);
      for (let z = -18; z <= 18; z += 4) win(smallLancet, s * 27.47, 10.6, z, 0.7, 1.75, { ry: -s * Math.PI / 2 });
    }
    // Bell tower behind the east wing, chapel spire behind the west
    S.box(5.5, 34, 5.5, 33, 17, 12, COL.stone);
    S.add(new THREE.ConeGeometry(4.4, 9, 4), 33, 38.5, 12, COL.slate, { ry: Math.PI / 4 });
    win(lancet, 30.22, 27, 12, 1.0, 2.6, { ry: -Math.PI / 2, sx: 1.6, sy: 1.5 });
    S.box(5, 25, 5, -33, 12.5, -8, COL.stone);
    S.add(new THREE.ConeGeometry(3.7, 17, 6), -33, 33.5, -8, COL.slate);
    win(lancet, -30.47, 18, -8, 1.0, 2.6, { ry: Math.PI / 2, sx: 1.3, sy: 1.6 });

    // ---------- North: the Great Hall ----------
    S.box(56, 9.5, 1, 0, 4.75, -22.6, COL.stone);
    S.box(28, 13, 8, 0, 6.5, -25.5, COL.stone);
    {
      const gable = new THREE.Shape(); gable.moveTo(-14, 0); gable.lineTo(14, 0); gable.lineTo(0, 6.2); gable.lineTo(-14, 0);
      const gg = new THREE.ExtrudeGeometry(gable, { depth: 8, bevelEnabled: false });
      S.add(gg, 0, 13, -29.5, COL.stone);
      const slope = Math.atan2(6.2, 14);
      for (const s of [-1, 1]) S.box(15.9, 0.35, 8.7, s * 7.1, 16.3, -25.5, COL.slate, { rz: -s * slope });
    }
    S.box(28.5, 0.7, 0.4, 0, 0.35, -21.4, COL.trim);
    S.box(28.5, 0.3, 0.35, 0, 8.0, -21.4, COL.trim);
    for (const x of [-13.6, -9.6, -5.6, 5.6, 9.6, 13.6]) {                         // buttresses with pinnacles
      S.box(0.95, 11.4, 0.95, x, 5.7, -21.25, COL.stoneDark);
      S.add(new THREE.ConeGeometry(0.72, 2.0, 4), x, 12.4, -21.25, COL.trim, { ry: Math.PI / 4 });
    }
    // steps and the great door
    S.box(8.4, 0.6, 1.1, 0, 0.3, -20.95, COL.trim);
    S.box(9.0, 0.4, 0.6, 0, 0.2, -20.1, COL.trim);
    S.box(9.6, 0.2, 0.6, 0, 0.1, -19.5, COL.trim);
    {
      const frame = new THREE.ExtrudeGeometry(B.archShape(4.8, 3.6, 2.7), { depth: 0.45, bevelEnabled: false, curveSegments: 6 });
      S.add(frame, 0, 0.6, -21.6, COL.trim);
      P.add(new THREE.ShapeGeometry(B.archShape(3.7, 3.3, 2.3), 6), 0, 0.6, -21.13, COL.wood, { jitter: 0 });
      P.box(0.07, 5.5, 0.05, 0, 3.3, -21.11, COL.iron);
      for (const y of [1.5, 2.9]) P.box(3.6, 0.14, 0.05, 0, y, -21.11, COL.iron);
      for (const x of [-0.35, 0.35]) P.add(new THREE.TorusGeometry(0.13, 0.03, 4, 8), x, 2.2, -21.08, COL.iron);
    }
    for (const x of [-11.6, -7.6, 7.6, 11.6]) {
      win(lancet, x, 2.6, -21.47, 1.0, 2.6, { sx: 1.25, sy: 1.5 });
      S.box(1.7, 0.2, 0.3, x, 2.5, -21.4, COL.trim);
    }
    S.add(new THREE.TorusGeometry(2.5, 0.28, 5, 18), 0, 10.4, -21.45, COL.trim);
    const rose = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ map: B.roseTexture() }));
    rose.position.set(0, 10.4, -21.46);
    scene.add(rose);
    api.rose = rose;
    for (const s of [-1, 1]) {                                                     // the two towers
      S.box(6, 22, 6, s * 17, 11, -24.5, COL.stone);
      S.box(6.5, 0.5, 6.5, s * 17, 22.1, -24.5, COL.trim);
      S.add(new THREE.ConeGeometry(4.7, 8, 4), s * 17, 26.3, -24.5, COL.slate, { ry: Math.PI / 4 });
      for (const y of [4.5, 10.5, 16.5]) win(lancet, s * 17, y, -21.47, 1.0, 2.6);
    }
    addBox(-20, 20, -40, -21.5);
    addBox(-40, 40, -40, -22.1);
    addBox(4.2, 4.9, -21.6, -19.2); addBox(-4.9, -4.2, -21.6, -19.2);              // the sides of the steps

    // ---------- South: wall and gatehouse ----------
    S.box(56, 8, 1.2, 0, 4, 22.7, COL.stone);
    for (let x = -27; x <= 27; x += 2) if (Math.abs(x) > 6) S.box(1.1, 0.9, 1.2, x, 8.45, 22.7, COL.stoneDark);
    S.add(B.archedWall(10, 11.5, 1.2, [{ x: 0, w: 4.2, spring: 3.4, rise: 2.4 }]), 0, 0, 21.9, COL.stone);
    S.box(10, 11.5, 3, 0, 5.75, 24, COL.stoneDark);
    for (let x = -4.5; x <= 4.5; x += 1.8) S.box(1.0, 0.9, 1.0, x, 11.95, 21.8, COL.stoneDark);
    P.box(4.4, 6, 0.05, 0, 3, 22.05, 0x08080a, { jitter: 0 });                     // the dark beyond the bars
    for (let x = -1.95; x <= 1.96; x += 0.43) P.box(0.09, 5.9, 0.09, x, 2.95, 21.7, COL.iron);
    for (let y = 0.7; y < 5.2; y += 0.85) P.box(4.2, 0.08, 0.07, 0, y, 21.7, COL.iron);
    for (const s of [-1, 1]) {
      S.add(new THREE.CylinderGeometry(1.5, 1.6, 13, 8), s * 6.4, 6.5, 22.4, COL.stone);
      S.add(new THREE.ConeGeometry(1.95, 3.6, 8), s * 6.4, 14.8, 22.4, COL.slate);
      win(smallLancet, s * 6.4, 8.5, 20.88, 0.7, 1.75, { ry: Math.PI });
      addCircle(s * 6.4, 22.4, 1.65);
      for (const z of [-22.6, 22.7]) {                                             // corner turrets
        S.add(new THREE.CylinderGeometry(2.3, 2.4, 12.5, 8), s * 27, 6.25, z, COL.stone);
        S.add(new THREE.ConeGeometry(2.8, 4.4, 8), s * 27, 14.7, z, COL.slate);
        addCircle(s * 27, z, 2.45);
      }
    }
    addBox(-40, 40, 22.1, 40);
    addBox(-5, 5, 21.3, 40);

    // ---------- The Unseeing ----------
    P.add(new THREE.CylinderGeometry(2.4, 2.6, 0.35, 8), 0, 0.2, 0, 0x5d5a60);
    P.add(new THREE.CylinderGeometry(1.7, 1.9, 0.35, 8), 0, 0.55, 0, 0x625f66);
    P.add(new THREE.CylinderGeometry(1.0, 1.15, 1.5, 8), 0, 1.47, 0, 0x5d5a60);
    P.add(new THREE.CylinderGeometry(0.42, 0.98, 3.0, 7), 0, 3.72, 0, COL.bronze);            // robe
    P.add(new THREE.SphereGeometry(0.64, 7, 5), 0, 5.12, 0, COL.bronze, { sx: 1.15, sy: 0.62, sz: 0.85 });
    P.add(new THREE.SphereGeometry(0.44, 7, 6), 0, 5.72, 0.02, COL.bronze, { sy: 1.18, sz: 1.08 });   // hood
    P.add(new THREE.ConeGeometry(0.3, 0.5, 5), 0, 6.3, -0.1, COL.bronze, { rx: -0.5 });
    P.add(new THREE.CircleGeometry(0.27, 7), 0, 5.68, 0.508, 0x040405, { sy: 1.3, jitter: 0 });       // no face
    for (const s of [-1, 1]) {
      P.limb(V(s * 0.6, 5.0, 0.1), V(s * 0.42, 4.45, 0.45), 0.2, 0.16, COL.bronze, 5);
      P.limb(V(s * 0.42, 4.45, 0.45), V(s * 0.06, 4.38, 0.62), 0.15, 0.1, COL.bronze, 5);
    }
    P.box(0.15, 2.05, 0.05, 0, 3.26, 0.64, 0x77827c);                                           // the sword, point down
    P.box(0.74, 0.1, 0.1, 0, 4.26, 0.64, 0x77827c);
    P.box(0.07, 0.34, 0.07, 0, 4.46, 0.64, 0x3d4a44);
    addCircle(0, 0, 2.75);

    // ---------- Braziers ----------
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff7a22, transparent: true, opacity: 0.72, depthWrite: false });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffd98a });
    const haloes = [];
    const brazier = (x, z, base) => {
      const y0 = base || 0;
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI * 2 / 3 + 0.4;
        P.limb(V(x + Math.cos(a) * 0.36, y0, z + Math.sin(a) * 0.36), V(x, y0 + 1.0, z), 0.035, 0.035, COL.iron, 4);
      }
      P.add(new THREE.CylinderGeometry(0.44, 0.22, 0.3, 7), x, y0 + 1.1, z, COL.iron);
      P.add(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 7), x, y0 + 1.24, z, 0x7a2412, { jitter: 0 });
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.75, 5), flameMat);
      flame.position.set(x, y0 + 1.6, z);
      const core = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 4), coreMat);
      core.position.y = -0.1; flame.add(core);
      flame.userData.phase = rand() * 10; flame.userData.y = y0 + 1.6;
      haloes.push([x, y0 + 1.7, z]);
      scene.add(flame);
      api.flames.push(flame);
      addCircle(x, z, 0.45);
    };
    for (const [x, z] of [[3.3, 3.3], [-3.3, 3.3], [3.3, -3.3], [-3.3, -3.3]]) brazier(x, z);
    brazier(5.6, -18.7); brazier(-5.6, -18.7);
    brazier(3.5, 20.2); brazier(-3.5, 20.2);
    for (const [x, y, z] of [[2.6, 2.7, 2.6], [-2.6, 2.7, -2.6], [0, 3.0, -18.2], [0, 2.8, 19.6]]) {
      const l = new THREE.PointLight(0xff9440, 1, 17, 1.6);
      l.position.set(x, y, z);
      scene.add(l);
      api.fireLights.push(l);
    }

    // ---------- Dead trees ----------
    const tree = (x, z, h) => {
      const top = V(x + rand.range(-0.3, 0.3), h, z + rand.range(-0.3, 0.3));
      P.limb(V(x, 0, z), top, 0.36, 0.17, COL.bark, 6);
      const branch = (from, dir, len, rad, depth) => {
        const to = from.clone().addScaledVector(dir, len);
        P.limb(from, to, rad, rad * 0.55, COL.bark, 4);
        if (depth <= 0) return;
        for (let k = 0; k < 2; k++) {
          const d = dir.clone().add(V(rand.range(-0.8, 0.8), rand.range(-0.1, 0.6), rand.range(-0.8, 0.8))).normalize();
          branch(to, d, len * 0.7, rad * 0.55, depth - 1);
        }
      };
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI * 2 / 3 + rand() * 1.2;
        branch(top, V(Math.cos(a) * 0.75, 0.65, Math.sin(a) * 0.75).normalize(), h * 0.42, 0.15, 2);
      }
      const a = rand() * 6.28;
      branch(V(x, h * 0.55, z), V(Math.cos(a), 0.45, Math.sin(a)).normalize(), h * 0.35, 0.1, 1);
      addCircle(x, z, 0.48);
    };
    tree(12.5, -10.5, 3.6); tree(-11, -12.5, 4.2); tree(-14.5, 14, 3.4); tree(16.5, 15.5, 3.9);

    // ---------- Stone benches ----------
    for (const [x, z] of [[9, 3.6], [9, -3.6], [-9, 3.6], [-9, -3.6]]) {
      P.box(2.3, 0.15, 0.62, x, 0.5, z, 0x77737a);
      P.box(0.26, 0.44, 0.52, x - 0.8, 0.22, z, 0x5d5a60); P.box(0.26, 0.44, 0.52, x + 0.8, 0.22, z, 0x5d5a60);
      addBox(x - 1.15, x + 1.15, z - 0.31, z + 0.31);
    }

    // ---------- Notice board (by the path to the hall) ----------
    {
      const x = 5.2, z = -13.5;
      P.limb(V(x - 1.2, 0, z), V(x - 1.2, 2.6, z), 0.08, 0.07, COL.woodLight, 4);
      P.limb(V(x + 1.2, 0, z), V(x + 1.2, 2.6, z), 0.08, 0.07, COL.woodLight, 4);
      P.box(2.5, 1.5, 0.08, x, 1.65, z, COL.wood);
      P.box(2.9, 0.1, 0.5, x, 2.62, z, COL.slate, { rx: 0.25 });
      for (const [dx, dy, r] of [[-0.8, 0.25, 0.06], [-0.2, -0.2, -0.08], [0.35, 0.3, 0.03], [0.85, -0.15, -0.05]]) {
        P.box(0.42, 0.56, 0.012, x + dx, 1.65 + dy, z + 0.05, COL.parchment, { rz: r });
      }
      P.add(new THREE.CircleGeometry(0.05, 6), x + 0.35, 1.78, z + 0.062, 0x8e1f26, { jitter: 0 });
      addBox(x - 1.3, x + 1.3, z - 0.15, z + 0.15);
    }

    // ---------- The Tally Stone ----------
    {
      const x = -7.5, z = 11.5, ry = Math.PI / 4;
      P.box(3.0, 0.3, 1.0, x, 0.15, z, 0x3a3940, { ry });
      P.box(2.4, 3.4, 0.5, x, 2.0, z, 0x1d1d21, { ry, jitter: 0 });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.0),
        new THREE.MeshLambertMaterial({ map: B.tallyTexture(rand) }));
      face.position.set(x + Math.sin(ry) * 0.26, 2.05, z + Math.cos(ry) * 0.26);
      face.rotation.y = ry;
      scene.add(face);
      addCircle(x, z, 1.25);
    }

    // ---------- Training ground ----------
    for (const [x, z, knife] of [[9.5, 9.5, 0], [12.5, 11, 1], [15.5, 9.5, 0]]) {
      P.limb(V(x, 0, z), V(x, 1.95, z), 0.06, 0.05, COL.woodLight, 4);
      P.limb(V(x - 0.6, 1.4, z), V(x + 0.6, 1.4, z), 0.045, 0.045, COL.woodLight, 4);
      P.add(new THREE.CylinderGeometry(0.27, 0.21, 0.72, 6), x, 1.2, z, COL.straw, { jitter: 0.12 });
      P.add(new THREE.SphereGeometry(0.18, 6, 4), x, 1.82, z, COL.straw, { jitter: 0.12 });
      if (knife) { P.box(0.03, 0.05, 0.22, x + 0.05, 1.3, z - 0.3, 0x9aa0a6); P.box(0.04, 0.06, 0.1, x + 0.05, 1.3, z - 0.44, COL.wood); }
      addCircle(x, z, 0.4);
    }
    {
      const x = 12.5, z = 14.8;                                                    // weapon rack
      P.limb(V(x - 1, 0, z), V(x - 1, 1.3, z), 0.05, 0.05, COL.woodLight, 4);
      P.limb(V(x + 1, 0, z), V(x + 1, 1.3, z), 0.05, 0.05, COL.woodLight, 4);
      P.box(2.2, 0.08, 0.1, x, 1.2, z, COL.woodLight); P.box(2.2, 0.08, 0.1, x, 0.35, z, COL.woodLight);
      for (const dx of [-0.6, -0.2, 0.25, 0.65]) P.box(0.05, 1.25, 0.03, x + dx, 0.75, z - 0.08, 0x8b9197, { rx: -0.12 });
      addBox(x - 1.1, x + 1.1, z - 0.2, z + 0.2);
    }

    // ---------- Far crags (the Academy stands alone) ----------
    const far = new B.Builder(rand);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + rand() * 0.3, r = rand.range(120, 150);
      far.add(new THREE.ConeGeometry(rand.range(20, 34), rand.range(34, 70), 5), Math.cos(a) * r, 14, Math.sin(a) * r, 0x14151b, { ry: rand() * 3 });
    }
    const farMesh = new THREE.Mesh(far.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true }));
    scene.add(farMesh);

    // ---------- Fallen leaves, from the dead trees and over the wall ----------
    const LEAF = [0x6a3a1c, 0x7a5222, 0x5a2a18, 0x8a6a2a, 0x4a3a1a, 0x6e4a20];
    const leaf = new THREE.PlaneGeometry(0.17, 0.11);
    const onLawn = (x, z) => Math.abs(x) > 3.1 && Math.abs(z) > 3.1 && Math.abs(x) < 19.4 && Math.abs(z) < 19.4 && Math.hypot(x, z) > 7.1;
    for (let i = 0; i < 260; i++) {
      let x, z;
      if (i < 140) {                                   // heaped under the trees
        const t = [[12.5, -10.5], [-11, -12.5], [-14.5, 14], [16.5, 15.5]][i % 4], a = rand() * 6.28, d = Math.pow(rand(), 0.7) * 3.6;
        x = t[0] + Math.cos(a) * d; z = t[1] + Math.sin(a) * d;
      } else { x = rand.range(-20, 20); z = rand.range(-20, 20); }        // and blown anywhere
      const y = onLawn(x, z) ? 0.036 : 0.006;
      P.add(leaf, x, y + rand() * 0.004, z, rand.pick(LEAF), { rx: -Math.PI / 2, rz: rand() * 6.28, jitter: 0.15 });
    }

    // ---------- Ivy, climbing the south wall and the towers ----------
    const IVY = [0x23361f, 0x2d4426, 0x1c2c1a, 0x35502b, 0x2a3a20];
    const ivyLeaf = new THREE.PlaneGeometry(0.24, 0.22);
    const ivy = (x0, face, wallAt, top, spread) => {
      // face: "s" (the south wall, seen from the north) or "n" (the hall's front, seen from the south)
      const ry = face === "s" ? Math.PI : 0, off = face === "s" ? -0.03 : 0.03;
      for (let stem = 0; stem < 3; stem++) {
        let x = x0 + rand.range(-0.6, 0.6), y = 0;
        while (y < top * rand.range(0.6, 1)) {
          y += rand.range(0.12, 0.24); x += rand.range(-0.16, 0.16) * spread;
          for (let k = 0; k < 3; k++) {
            P.add(ivyLeaf, x + rand.range(-0.25, 0.25), y + rand.range(-0.12, 0.12), wallAt + off * (1 + k * 0.3), rand.pick(IVY), { ry, rz: rand.range(-0.6, 0.6), jitter: 0.15, sx: rand.range(0.7, 1.2), sy: rand.range(0.7, 1.2) });
          }
        }
      }
    };
    for (const x of [-22.5, -16, -9.5, 11, 18, 23.5]) ivy(x, "s", 22.1, rand.range(3.5, 6.5), 1);
    for (const x of [-18.6, 15.2, 18.8]) ivy(x, "n", -21.5, rand.range(5, 8), 1.2);
    for (const x of [-13.4, 13.4]) ivy(x, "n", -21.47, rand.range(3, 4.5), 0.8);

    // ---------- Door names, cut in the stone ----------
    // Over each door a plain stone tablet, set into the wall, with the name cut into
    // it and the door's emblem (cup, key, quill, book) carved at either end; beside
    // the door, at head height, a small worn bronze plate saying the same. All the
    // cutting is one canvas texture on lit quads, so it dims with the day.
    {
      const PLACES = [
        { name: "THE GREAT HALL", badge: "cup" },
        { name: "DORMITORY", badge: "key" },
        { name: "SCHOOLROOM", badge: "quill" },
        { name: "LIBRARY", badge: "book" },
      ];
      const TS = 1024, mottle = GW.rng(5150);       // its own dice, so the rest of the court comes out as before
      const tabletCell = i => [0, i * 160, 1024, 160];
      const plateCell = i => [(i % 2) * 512, 640 + (i >> 1) * 192, 512, 192];
      const emblem = (g, kind, cx, cy, u) => {
        g.save(); g.translate(cx, cy); g.scale(u, u); g.lineCap = "round"; g.lineJoin = "round";
        if (kind === "cup") {
          g.beginPath(); g.moveTo(-0.8, -0.95); g.lineTo(0.8, -0.95); g.quadraticCurveTo(0.8, 0.2, 0, 0.3); g.quadraticCurveTo(-0.8, 0.2, -0.8, -0.95); g.fill();
          g.fillRect(-0.12, 0.2, 0.24, 0.6); g.fillRect(-0.6, 0.78, 1.2, 0.2);
        } else if (kind === "key") {
          g.lineWidth = 0.26; g.beginPath(); g.arc(0, -0.58, 0.36, 0, 6.3); g.stroke();
          g.fillRect(-0.12, -0.25, 0.24, 1.3); g.fillRect(0.1, 0.5, 0.46, 0.2); g.fillRect(0.1, 0.84, 0.34, 0.2);
        } else if (kind === "quill") {
          g.rotate(0.55);
          g.beginPath(); g.moveTo(0, -1.1); g.quadraticCurveTo(0.62, -0.5, 0.3, 0.45); g.lineTo(0, 0.6); g.lineTo(-0.3, 0.45); g.quadraticCurveTo(-0.62, -0.5, 0, -1.1); g.fill();
          g.lineWidth = 0.14; g.beginPath(); g.moveTo(0, 0.4); g.lineTo(0, 1.15); g.stroke();
        } else {
          for (const s of [-1, 1]) {
            g.beginPath(); g.moveTo(s * 0.06, -0.5); g.quadraticCurveTo(s * 0.5, -0.85, s * 1.0, -0.6); g.lineTo(s * 1.0, 0.55);
            g.quadraticCurveTo(s * 0.5, 0.3, s * 0.06, 0.65); g.closePath(); g.fill();
          }
        }
        g.restore();
      };
      // letters spaced out by hand (canvas letter-spacing is not everywhere)
      const spaced = (g, text, cx, cy, px, track, maxW, weight) => {
        g.font = (weight || "600") + " " + px + "px Georgia, 'Times New Roman', serif";
        g.textAlign = "left"; g.textBaseline = "middle";
        const ws = [...text].map(c => g.measureText(c).width), total = ws.reduce((a, b) => a + b, 0) + track * (text.length - 1);
        const k = Math.min(1, maxW / total);
        g.save(); g.translate(cx, cy); g.scale(k, 1);
        let x = -total / 2;
        [...text].forEach((c, j) => { g.fillText(c, x, 0); x += ws[j] + track; });
        g.restore();
      };
      // cut into the stone: a dark groove, its lower lip catching the light
      const incise = (g, draw) => {
        g.fillStyle = g.strokeStyle = "rgba(236,228,214,0.30)"; g.save(); g.translate(0, 3); draw(); g.restore();
        g.fillStyle = g.strokeStyle = "rgba(22,19,24,0.62)"; draw();
      };
      // standing proud of it: shadowed below, lit above
      const relief = (g, draw) => {
        g.fillStyle = g.strokeStyle = "rgba(14,12,16,0.5)"; g.save(); g.translate(3, 4); draw(); g.restore();
        g.fillStyle = g.strokeStyle = "rgba(240,234,222,0.35)"; g.save(); g.translate(-1.5, -2); draw(); g.restore();
        g.fillStyle = g.strokeStyle = "rgba(150,144,138,0.9)"; draw();
      };
      const tex = B.canvasTex(TS, (g) => {
        g.clearRect(0, 0, TS, TS);
        PLACES.forEach((p, i) => {
          // the tablet: a ruled border, the name, a roundel at each end
          let [x, y, w, h] = tabletCell(i);
          incise(g, () => { g.lineWidth = 4; g.strokeRect(x + 14, y + 14, w - 28, h - 28); });
          for (const ex of [x + 82, x + w - 82]) {
            incise(g, () => { g.lineWidth = 4; g.beginPath(); g.arc(ex, y + h / 2, 52, 0, 6.3); g.stroke(); });
            relief(g, () => emblem(g, p.badge, ex, y + h / 2 + 2, 34));
          }
          incise(g, () => spaced(g, p.name, x + w / 2, y + h / 2 + 4, 84, 16, w - 330));
          // the bronze plate: dark, green in the hollows, the raised letters rubbed bright
          [x, y, w, h] = plateCell(i);
          g.fillStyle = "#2c2a20"; g.fillRect(x, y, w, h);
          g.fillStyle = "#4a4631"; g.fillRect(x + 6, y + 6, w - 12, h - 12);
          g.fillStyle = "#38362a"; g.fillRect(x + 18, y + 18, w - 36, h - 36);
          for (let k = 0; k < 140; k++) {
            g.fillStyle = k % 3 ? "rgba(70,104,86,0.16)" : "rgba(20,18,14,0.18)";
            g.beginPath(); g.arc(x + 10 + mottle() * (w - 20), y + 10 + mottle() * (h - 20), 3 + mottle() * 12, 0, 6.3); g.fill();
          }
          for (const [dx, dy] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) {
            g.fillStyle = "#6e6444"; g.beginPath(); g.arc(x + dx, y + dy, 5, 0, 6.3); g.fill();
          }
          const tx = x + 112, ty = y + h / 2;
          g.fillStyle = "rgba(10,9,6,0.7)"; emblem(g, p.badge, x + 62 + 2, ty + 3, 30);
          g.fillStyle = "#a8945f"; emblem(g, p.badge, x + 62, ty, 30);
          g.fillStyle = "rgba(10,9,6,0.7)"; spaced(g, p.name.replace("THE ", ""), tx + (w - 130) / 2 + 2, ty + 6, 70, 6, w - 150, "bold");
          g.fillStyle = "#ccb476"; spaced(g, p.name.replace("THE ", ""), tx + (w - 130) / 2, ty + 2, 70, 6, w - 150, "bold");
        });
      });
      // flat faces: centre, the way they face (nx, nz), size, and their patch of the texture
      const pos = [], nor = [], uv = [];
      const face = (cx, cy, cz, nx, nz, w, h, cell) => {
        const rx = nz * w / 2, rz = -nx * w / 2, hy = h / 2;
        const u0 = (cell[0] + 1) / TS, u1 = (cell[0] + cell[2] - 1) / TS, v1 = 1 - (cell[1] + 1) / TS, v0 = 1 - (cell[1] + cell[3] - 1) / TS;
        pos.push(cx - rx, cy - hy, cz - rz, cx + rx, cy - hy, cz + rz, cx + rx, cy + hy, cz + rz,
          cx - rx, cy - hy, cz - rz, cx + rx, cy + hy, cz + rz, cx - rx, cy + hy, cz - rz);
        for (let k = 0; k < 6; k++) nor.push(nx, 0, nz);
        uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
      };
      // a tablet: a slab of the wall's own stone, a hand's depth proud, the cutting on its face
      const tablet = (cx, cy, cz, nx, nz, w, h, i) => {
        const d = 0.14;
        S.box(nz ? w : d, h, nz ? d : w, cx + nx * d / 2, cy, cz + nz * d / 2, COL.trim, { jitter: 0 });
        face(cx + nx * (d + 0.006), cy, cz + nz * (d + 0.006), nx, nz, w, h, tabletCell(i));
      };
      const plate = (cx, cy, cz, nx, nz, i) => {
        P.box(nz ? 1.04 : 0.03, 0.4, nz ? 0.03 : 1.04, cx + nx * 0.015, cy, cz + nz * 0.015, 0x2c2a20, { jitter: 0 });
        face(cx + nx * 0.034, cy, cz + nz * 0.034, nx, nz, 1.0, 0.375, plateCell(i));
      };
      // the hall: the tablet between the arch of the great door and the string course
      tablet(0, 7.38, -21.5, 0, 1, 3.6, 0.56, 0);
      plate(3.25, 2.35, -21.5, 0, 1, 0);
      // the cloister doors: the tablet over the door's bay of the arcade, facing the court,
      // and the plate on the wall beside the door itself
      for (const [i, s, z] of [[1, 1, 0], [2, 1, -12], [3, -1, 0]]) {
        tablet(s * 22.0, 5.12, z, -s, 0, 3.0, 0.47, i);
        plate(s * 26.5, 1.65, z + (i === 2 ? 1.75 : -2.05), -s, 0, i);
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      sg.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
      sg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      scene.add(new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })));
    }

    // ---------- The old well (north-west lawn) ----------
    // A low ring of stone, a rotten rope, black water a long way down. (No rand() here, and no
    // colour jitter: the seeded sequence stays as it was for everything built after.)
    {
      const [wx, wz] = WELL;
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2;
        S.box(0.46, 0.74, 0.26, wx + Math.sin(a) * 0.84, 0.37, wz + Math.cos(a) * 0.84, COL.stoneDark, { ry: a, jitter: 0 });
        S.box(0.5, 0.1, 0.36, wx + Math.sin(a) * 0.86, 0.79, wz + Math.cos(a) * 0.86, COL.trim, { ry: a, jitter: 0 });
      }
      P.add(new THREE.CircleGeometry(0.72, 12), wx, 0.18, wz, 0x0b1013, { rx: -Math.PI / 2, jitter: 0 });     // the water, far down
      for (const s of [-1, 1]) P.box(0.14, 2.1, 0.14, wx + s * 1.0, 1.05, wz, COL.woodLight, { jitter: 0 });
      P.limb(V(wx - 1.08, 1.86, wz), V(wx + 1.08, 1.86, wz), 0.075, 0.075, COL.wood, 6);
      P.box(0.05, 0.3, 0.05, wx + 1.14, 1.74, wz + 0.12, COL.iron, { jitter: 0 });                       // the winch handle
      for (const s of [-1, 1]) P.box(2.5, 0.06, 0.85, wx, 2.28 + 0.0, wz + s * 0.36, COL.slate, { rx: s * 0.55, jitter: 0 });
      P.box(0.025, 0.95, 0.025, wx, 1.38, wz, 0x7a6a48, { jitter: 0 });                                    // rope
      P.add(new THREE.CylinderGeometry(0.15, 0.12, 0.24, 8), wx, 0.98, wz, COL.wood, { jitter: 0 });         // bucket, hung
      P.add(new THREE.CylinderGeometry(0.15, 0.12, 0.24, 8), wx + 0.52, 0.96, wz + 0.62, COL.woodLight, { jitter: 0 });   // and one on the rim
      addCircle(wx, wz, 1.08);
    }

    // ---------- The fountain at the Unseeing's back ----------
    // A bronze spout from the plinth into a stone basin: the only water in the quad you can reach
    {
      const fz = FOUNT[1];
      S.add(new THREE.CylinderGeometry(0.82, 0.88, 0.5, 14), 0, 0.25, fz, COL.trim, { jitter: 0 });
      P.add(new THREE.CircleGeometry(0.7, 14), 0, 0.49, fz, 0x2e4652, { rx: -Math.PI / 2, jitter: 0 });
      P.limb(V(0, 1.32, -1.05), V(0, 1.26, fz + 0.32), 0.07, 0.06, COL.bronze, 6);                         // the spout
      P.add(new THREE.SphereGeometry(0.17, 7, 5), 0, 1.36, -1.08, COL.bronze, { jitter: 0 });              // a bronze mask on the drum
      api.stream = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.78, 6), new THREE.MeshBasicMaterial({ color: 0xa8c4cc, transparent: true, opacity: 0.55, depthWrite: false }));
      api.stream.position.set(0, 0.88, fz + 0.32);
      scene.add(api.stream);
      addCircle(0, fz, 0.9);
    }

    // ---------- Weld and add ----------
    const stoneTex = B.stoneTexture(rand);
    scene.add(S.build(new THREE.MeshLambertMaterial({ map: stoneTex, vertexColors: true, flatShading: true }), 2));
    scene.add(P.build(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
    api.glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const glass = new THREE.Mesh(G.geometry(), api.glassMat);
    scene.add(glass);

    // the light round the brazier flames
    api.halo = B.glows(haloes, 3.2, 0xff8a3a);
    scene.add(api.halo);

    // ---------- What the weather leaves ----------
    // snow lying on the lawns and dusting the flags; the stones dark with rain
    const SN = new B.Builder(rand);
    for (let k = 0; k < 4; k++) SN.add(api.lawnGeo, 0, 0.008, 0, 0xb4bac6, { ry: k * Math.PI / 2, jitter: 0 });
    const flat = (o) => ({ transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
    api.snowLawn = new THREE.Mesh(SN.geometry(), new THREE.MeshLambertMaterial(flat({ vertexColors: true })));
    api.snowGround = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.MeshLambertMaterial(flat({ color: 0xa4aab6 })));
    api.snowGround.rotation.x = -Math.PI / 2; api.snowGround.position.y = 0.012;
    api.wetGround = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.MeshBasicMaterial(flat({ color: 0x07080c })));
    api.wetGround.rotation.x = -Math.PI / 2; api.wetGround.position.y = 0.01;
    // and standing water where the flags have sunk
    const PU = new B.Builder(rand);
    for (let i = 0; i < 18; i++) {
      const a = rand() * 6.28, onRing = i < 8;
      const x = onRing ? Math.cos(a) * rand.range(3.2, 6.4) : rand.pick([-1, 1]) * rand.range(0, 2.4);
      const z = onRing ? Math.sin(a) * rand.range(3.2, 6.4) : rand.range(-19, 19);
      const [px, pz] = !onRing && i % 2 ? [z, x] : [x, z];
      PU.add(new THREE.CircleGeometry(1, 10), px, 0.014, pz, 0x1a2028, { rx: -Math.PI / 2, sx: rand.range(0.5, 1.3), sy: rand.range(0.3, 0.8), rz: rand() * 3, jitter: 0.1 });
    }
    api.puddles = new THREE.Mesh(PU.geometry(), new THREE.MeshBasicMaterial(flat({ vertexColors: true })));
    for (const m of [api.snowLawn, api.snowGround, api.wetGround, api.puddles]) { m.renderOrder = 1; m.visible = false; m.receiveShadow = true; scene.add(m); }

    // ---------- Mist, lying on the ground at night and in fog ----------
    api.mist = [];
    for (let i = 0; i < 3; i++) {
      const tex = B.mistTexture().clone(); tex.needsUpdate = true; tex.repeat.set(2.2, 2.2);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, color: 0x9aa2b4 }));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.25 + i * 0.35; m.renderOrder = 3; m.visible = false;
      m.userData.drift = [0.004 + i * 0.003, 0.002 - i * 0.002];
      scene.add(m); api.mist.push(m);
    }

    // ---------- Things to examine ----------
    const thing = (id, x, z, r, label, title, lines) => api.interactables.push({ id, x, z, r, label, title, lines });
    thing("statue", 0, 3.6, 2.2, "Examine", "The Unseeing", [
      "A hooded god in green bronze, twice your height, leaning on a sword. There is no face under the hood, only smooth bronze.",
      "Every student swears their oath to it on the first night. The words are cut into the plinth:\n\n“UNSEEN IS UNJUDGED.”",
      "Someone has left a white glove at its feet. There is a brown stain across the palm.",
    ]);
    thing("notices", 5.2, -12.3, 1.9, "Read", "Notice board", [
      "FIRST-YEARS. Lessons begin at the morning bell. The hall serves at midday and at dusk. Curfew is the tenth bell.",
      "The proctors remind all students that the killing of a fellow student is FORBIDDEN, and that any student found to have done so will be hanged.\n\nThe word “found” has been underlined twice, in different inks.",
      "Sworn this year: forty.\nSworn last year: forty.\nGraduated last year: twenty-three.",
      "A smaller note, pinned underneath: “Study partner wanted for Poisons & Remedies. Must be trusting.”",
    ]);
    thing("tally", -6.3, 12.7, 2.0, "Examine", "The Tally Stone", [
      "A slab of black stone, taller than you, covered in names. Each one is a student who did not finish the year.",
      "The oldest are worn almost smooth. The newest are sharp enough to catch a fingernail.",
      "At the bottom there is a wide, clean space, freshly polished, with room for this year's names.",
    ]);
    // doors: open or barred depending on the hour (schedule.js decides)
    const door = (id, to, x, z, r, label, title, locked) => api.interactables.push({ id: "door-" + id, door: id, to, x, z, r, label, title, lines: locked });
    door("hall", "hall", 0, -20.6, 1.7, "Enter the Great Hall", "The Great Hall", [
      "Barred from the inside until the bell. You can hear cutlery through the oak, and somebody laughing.",
      "You knock. The laughing stops.",
    ]);
    door("dorm", "dorm", 25.4, 0, 1.8, "Enter the dormitory", "First-year dormitory", ["Locked."]);
    door("school", "school", 25.4, -12, 1.8, "Enter the schoolroom", "The schoolroom", [
      "Locked. Lessons are at the morning and afternoon bells.",
      "Chalked on the door, in a neat hand: “LATE IS ABSENT. ABSENT IS NOTED.”",
    ]);
    door("library", "library", -25.4, 0, 1.8, "Enter the library", "The Library", [
      "Closed. A slip of paper is wedged into the frame:",
      "“Poisons & Remedies, vol. II is OVERDUE. I know who has it, and I have told your table. — Proctor Vane”",
    ]);
    thing("well", WELL[0], WELL[1] + 1.25, 1.5, "Look down the well", "The old well", [
      "An old well, older than the cloister. The parapet only comes up to your thigh, and the stones on top have worked loose.",
      "The rope is rotten. To reach the bucket you have to lean right out over the drop. The water is a long way down, and black.",
      "Scratched into the coping: “D.H. fell here, 1701.” Someone has added: “fell”.",
    ]);
    thing("fountain", 0, FOUNT[1] - 1.15, 1.4, () => GW.state.blood && (GW.state.blood.bloody || GW.state.blood.knifeBloody) ? "Wash the blood off at the fountain" : "Wash at the fountain", "", []);
    api.interactables[api.interactables.length - 1].action = "wash";
    thing("gate", 0, 20.0, 1.9, "Examine", "The Gate", [
      "The portcullis came down behind your carriage an hour ago. It goes up again in a year.",
      "Or sooner, the driver said, for the cart that takes the dead home.",
    ]);
    thing("yard", 12.5, 8.1, 1.9, () => GW.state.seen.yard ? "Practise" : "Examine", "Training ground", [
      "Three straw dummies, hacked half to pieces by generations of nervous first-years.",
      "One of them still has a knife in it, a real one. You leave it where it is.",
    ]);
    api.interactables[api.interactables.length - 1].action = "practise";
    api.interactables.find(t => t.id === "notices").action = "standing";

    // ---------- Where students go ----------
    // doors: where students come and go. in: the step just inside the quad.
    api.doors = [
      { id: "hall", to: "hall", x: 0, z: -20.4, inX: 0, inZ: -17.2 },
      { id: "dorm", to: "dorm", x: 25.6, z: 0, inX: 20.4, inZ: 0 },
      { id: "school", to: "school", x: 25.6, z: -12, inX: 20.4, inZ: -12 },
      { id: "library", to: "library", x: -25.6, z: 0, inX: -20.4, inZ: 0 },
    ];
    // spots, by what people are doing. free time: chat (a group circles it), or one
    // person leaning, reading, praying, sparring, facing a point (fx, fz).
    const free = api.spots.free = [];
    const spot = (kind, x, z, fx, fz) => free.push({ kind, x, z, fx, fz });
    for (const [x, z] of [[-8.6, 0], [8.6, 0], [-14.5, -6], [14.5, -5], [-14, 6.5], [6.5, -8.5], [-5.5, -8.5], [-16, -16.5],
      [16.5, -17], [5.5, 14.5], [-2.5, 15], [-18, 11], [18.5, 4.5], [-18.5, -2.5], [0, -13.5], [10.5, -15]]) spot("chat", x, z, x, z);
    for (const z of [-14, -7, 7, 13]) { spot("lean", 20.7, z, 0, z); spot("lean", -20.7, z, 0, z); }
    spot("read", 5.2, -11.7, 5.2, -14); spot("read", 4.2, -11.8, 5.2, -14);
    spot("pray", 0, 4.6, 0, 0); spot("pray", 3.3, -4.7, 0, 0); spot("pray", -4.6, 1, 0, 0);
    spot("tally", -6.6, 10.6, -7.5, 11.5);
    spot("well", WELL[0], WELL[1] + 1.15, WELL[0], WELL[1]);
    for (const [x, z] of [[9.5, 9.5], [12.5, 11], [15.5, 9.5]]) spot("spar", x, z - 1.15, x, z);
    spot("watch", 12.5, 6.6, 12.5, 10);
    // the stone benches, three to a bench, facing the statue (get up off the front)
    [[9, 3.6], [9, -3.6], [-9, 3.6], [-9, -3.6]].forEach(([x, z], k) => {
      const s = Math.sign(z);
      for (const dx of [-0.66, 0, 0.66]) free.push({ kind: "seat", seat: true, bench: "q" + k, x: x + dx, z: z + s * 0.06, fx: x + dx, fz: 0, sitY: 0.58, rise: "front" });
    });
    // Swordcraft: three ranks facing the dummies, the master in front of them
    const drill = api.spots.drill = [];
    for (const [z, n, x0] of [[5.3, 7, 8.6], [6.6, 6, 9.3], [7.9, 7, 8.6]]) {
      for (let k = 0; k < n; k++) drill.push({ kind: "drill", x: x0 + k * 1.3, z, fx: x0 + k * 1.3, fz: z + 5 });
    }
    // The Vigil: a ring round the statue, facing it
    const vigil = api.spots.vigil = [];
    for (let k = 0; k < 20; k++) {
      const a = (k + 0.5) / 20 * Math.PI * 2;
      if (Math.abs(Math.sin(a)) < 0.12 && Math.cos(a) > 0) continue;            // leave a gap for the master
      vigil.push({ kind: "vigil", x: Math.sin(a) * 5.6, z: Math.cos(a) * 5.6, fx: 0, fz: 0 });
    }
    // where the staff stand
    api.staff = {
      drill: { x: 12.5, z: 9.6, fx: 12.5, fz: 4 },
      vigil: { x: 0, z: 6.3, fx: 0, fz: 0 },
      posts: [{ x: 3.2, z: -17.6, fx: 3.2, fz: 0 }, { x: -2.6, z: 18.4, fx: -2.6, fz: 0 }],
      // the night round: two proctors walk this loop, half a lap apart
      patrol: [{ x: -16, z: -16 }, { x: 0, z: -16.5 }, { x: 16, z: -16 }, { x: 18, z: 0 }, { x: 16, z: 16 }, { x: 0, z: 16.5 },
        { x: -16, z: 16 }, { x: -18, z: 0 }],
    };
    api.join = { drill: { x: 12.5, z: 7.0, r: 7 }, vigil: { x: 0, z: 3.0, r: 9 } };
  };


  // The hall steps are the only ground that isn't flat (a ramp, as far as feet are concerned)
  api.heightAt = function (x, z) {
    if (Math.abs(x) > 4.3 || z > -19.2) return 0;
    return GW.clamp((-19.2 - z) / 1.3, 0, 1) * 0.6;
  };

  api.placeAt = function (x, z) {
    if (x > 22.5) return z < -6 ? "East Cloister · the schoolroom door" : "East Cloister";
    if (x < -22.5) return "West Cloister";
    if (z < -17 && Math.abs(x) < 7) return "The Great Hall steps";
    if (z > 17 && Math.abs(x) < 7) return "The Gate";
    if (Math.hypot(x, z) < 7) return "The Unseeing";
    if (Math.hypot(x - WELL[0], z - WELL[1]) < 3) return "The old well";
    if (x > 6 && z > 6) return "Training ground";
    return "The Cloister Quad";
  };

  // Where the camera is allowed to be (inside the walls)
  api.bounds = { minX: -26, maxX: 26, minZ: -21, maxZ: 21.7, maxY: 60 };
  // the way round the statue, rather than through it
  api.route = function (from, to) {
    const out = [];
    const dx = to.x - from.x, dz = to.z - from.z, L2 = dx * dx + dz * dz;
    const t = L2 > 0 ? GW.clamp(-(from.x * dx + from.z * dz) / L2, 0, 1) : 0;
    const cx = from.x + dx * t, cz = from.z + dz * t, d = Math.hypot(cx, cz);
    if (d < 4.1 && t > 0.02 && t < 0.98) {
      let nx = cx, nz = cz;
      if (d < 0.01) { nx = -dz; nz = dx; }
      const k = 4.7 / Math.hypot(nx, nz);
      out.push({ x: nx * k, z: nz * k });
    }
    out.push({ x: to.x, z: to.z });
    return out;
  };

  const MIST = new THREE.Color(0xd0d4dc);
  api.WELL = WELL; api.FOUNT = FOUNT;
  api.update = function (dt, time, night) {
    if (api.stream) { api.stream.material.opacity = 0.45 + Math.sin(time * 9) * 0.08; api.stream.scale.x = api.stream.scale.z = 1 + Math.sin(time * 13) * 0.12; }
    for (const f of api.flames) {
      const p = f.userData.phase, k = 0.82 + 0.18 * Math.sin(time * 9 + p) + 0.1 * Math.sin(time * 23 + p * 2);
      f.scale.set(0.9 + 0.2 * Math.sin(time * 13 + p), k * 1.1, 0.9 + 0.2 * Math.cos(time * 11 + p));
      f.position.y = f.userData.y + (k - 1) * 0.3;
      f.rotation.y += dt * 2;
    }
    const flick = 0.9 + 0.1 * Math.sin(time * 10.3) + 0.06 * Math.sin(time * 27.1);
    for (let i = 0; i < api.fireLights.length; i++) {
      api.fireLights[i].intensity = (0.35 + 1.25 * night) * (flick + 0.05 * Math.sin(time * 17 + i * 2));
    }
    // haloes round the fires, brighter after dark
    api.halo.material.opacity = (0.12 + 0.55 * night) * flick;
    // what the weather has left on the ground
    const W = GW.weather, now = W.now();
    const cover = W.cover || 0, wet = W.wet || 0;
    api.snowLawn.material.opacity = cover * 0.92; api.snowGround.material.opacity = cover * 0.4;
    api.wetGround.material.opacity = wet * 0.22; api.puddles.material.opacity = wet * 0.55;
    api.snowLawn.visible = api.snowGround.visible = cover > 0.01;
    api.wetGround.visible = api.puddles.visible = wet > 0.01;
    const mist = GW.clamp(night * 0.55 + now.fog * 0.7, 0, 1) * (GW.quality && GW.quality.level >= 4 ? 0.6 : 1);
    const layers = GW.quality && GW.quality.level >= 3 ? 2 : 3;
    for (let i = 0; i < api.mist.length; i++) {
      const m = api.mist[i];
      m.visible = mist > 0.02 && i < layers;
      if (!m.visible) continue;
      m.material.opacity = mist * 0.55;
      m.material.color.copy(GW.scene.fog.color).lerp(MIST, 0.35 * (1 - night));
      m.material.map.offset.x += dt * m.userData.drift[0]; m.material.map.offset.y += dt * m.userData.drift[1];
    }
    // windows: dull by day, glowing by night
    const g = 0.2 + 0.8 * night;
    api.glassMat.color.setRGB(g, g * (0.9 + 0.1 * night), g * (1.05 - 0.2 * night));
    api.rose.material.color.setScalar(0.3 + 0.7 * night);
  };

  return api;
})());
