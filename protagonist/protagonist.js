// ============================================================
// protagonist.js — the young mage protagonist (fantasy game)
// ============================================================
// A stylised low-poly character in a painterly "faceted 3D" look: chunky,
// angular brown hair built from flat-shaded shards, a pale narrow face with a
// hand-painted texture (heavy-lidded grey-blue eyes, dark under-eye shadows,
// a sullen frown), a long neck, and layered robes: white under-collar, grey
// cross-wrapped kimono, a dark open over-robe with a stand collar, a slate-blue
// hood/mantle over the shoulders, gold hexagonal clasps joined by a jagged gold
// chain, red cords with gold tassels, wide sleeves with gold cuff trim.
//
// makeProtagonist() returns a THREE.Group, feet at y = 0, facing +Z, about
// 1.75 m tall. Joints you can turn (for animation later), all in
// group.userData: neck, head, shoulderL, shoulderR, elbowL, elbowR,
// hipL, hipR, kneeL, kneeR, spine.
//
// Needs the global THREE (r149, loaded from the CDN like the rest of the game).

const ProtagonistColors = {
  skin: 0xf0e0d6,
  skinShade: 0xd9b8a4,
  hair: 0x46352c,
  hairLight: 0x6a5244,
  hairDark: 0x241a15,
  robe: 0x2b2522,
  robeEdge: 0x1d1917,
  lining: 0x3c4868,
  liningDark: 0x2c3550,
  kimono: 0x9da1a6,
  kimonoDark: 0x7d8186,
  underCollar: 0xcfcdc9,
  trousers: 0x232a3d,
  boots: 0x3a2a20,
  gold: 0xc9a35a,
  goldDark: 0x8d6c34,
  gem: 0x3a2140,
  cord: 0x7d2a2a,
};

function makeProtagonist(opts) {
  opts = opts || {};
  const C = ProtagonistColors;
  const mat = (color, extra) => new THREE.MeshStandardMaterial(Object.assign(
    { color, flatShading: true, roughness: 0.85, metalness: 0 }, extra || {}));
  const M = {
    skin: new THREE.MeshStandardMaterial({ color: C.skin, roughness: 0.75 }),
    skinFlat: mat(C.skin, { roughness: 0.75 }),
    hair: mat(C.hair, { roughness: 0.7 }),
    hairLight: mat(C.hairLight, { roughness: 0.7 }),
    hairDark: mat(C.hairDark, { roughness: 0.75 }),
    robe: mat(C.robe, { side: THREE.FrontSide }),
    robeEdge: mat(C.robeEdge),
    lining: mat(C.lining, { side: THREE.BackSide }),
    liningFront: mat(C.lining),
    liningDark: mat(C.liningDark),
    kimono: mat(C.kimono),
    kimonoDark: mat(C.kimonoDark),
    underCollar: mat(C.underCollar),
    trousers: mat(C.trousers),
    boots: mat(C.boots, { roughness: 0.6 }),
    gold: mat(C.gold, { metalness: 0.5, roughness: 0.45 }),
    goldDark: mat(C.goldDark, { metalness: 0.7, roughness: 0.45 }),
    gem: mat(C.gem, { metalness: 0.2, roughness: 0.3 }),
    cord: mat(C.cord),
  };

  const root = new THREE.Group();
  root.name = "Protagonist";
  const add = (parent, geo, material, x, y, z) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const Y = new THREE.Vector3(0, 1, 0);
  // A box stretched between two points (collar bands, chain links, trims)
  const strip = (parent, a, b, w, t, material, roll) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const len = d.length();
    const m = add(parent, new THREE.BoxGeometry(w, len, t), material);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    if (roll) m.rotateY(roll);
    return m;
  };

  // ---------------------------------------------------------------
  // Skeleton (groups you can rotate)
  // ---------------------------------------------------------------
  const pelvis = new THREE.Group(); pelvis.position.y = 0.9; root.add(pelvis);
  const spine = new THREE.Group(); spine.position.y = 0.1; pelvis.add(spine);
  const neck = new THREE.Group(); neck.position.set(0, 0.47, 0.005); spine.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.235, 0.012); neck.add(head);

  // ---------------------------------------------------------------
  // Head: a hand-built angular mesh. Horizontal cross-sections from crown to
  // chin give it planes like a carved figure: brow ridge, inset eye sockets,
  // high cheekbones, a hollow below them and a straight V jaw to a narrow chin.
  // Edges sharper than ~32 degrees stay crisp; the rest is softly shaded.
  // ---------------------------------------------------------------
  const HS = 0.13; // head scale (head units -> metres); eyes at y = 0
  const headGeo = makeProtagonistHeadGeometry();
  const faceTex = makeProtagonistFaceTexture();
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.78 });
  const skull = add(head, headGeo, faceMat);
  skull.scale.setScalar(HS);

  // Nose: a straight, narrow angular wedge from between the eyes to the tip
  {
    const v = [
      [0, 0.02, 0.71],         // 0 bridge top
      [-0.05, -0.03, 0.67],    // 1 bridge side L
      [0.05, -0.03, 0.67],     // 2 bridge side R
      [0, -0.35, 0.8],         // 3 tip
      [-0.09, -0.38, 0.69],    // 4 wing L
      [0.09, -0.38, 0.69],     // 5 wing R
      [0, -0.4, 0.74],         // 6 under
      [-0.055, -0.3, 0.75],    // 7 side L
      [0.055, -0.3, 0.75],     // 8 side R
    ];
    const tris = [0, 1, 7, 0, 7, 3, 0, 3, 8, 0, 8, 2, 1, 4, 7, 7, 4, 3, 2, 8, 5, 8, 3, 5, 4, 6, 3, 3, 6, 5];
    const pos = [], col = [];
    const skinC = new THREE.Color(0xf0e0d6), pinkC = new THREE.Color(0xe7b0a6);
    for (const i of tris) {
      pos.push(...v[i]);
      const c = i === 3 ? pinkC : (i === 7 || i === 8 || i === 6) ? skinC.clone().lerp(pinkC, 0.6) : skinC;
      col.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    protagonistAutoSmooth(g, 80);
    const nose = add(head, g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    nose.scale.setScalar(HS);
  }
  // Ears (mostly hidden under the hair)
  for (const s of [-1, 1]) {
    const ear = add(head, new THREE.SphereGeometry(1, 5, 4), M.skinFlat);
    ear.scale.set(0.05 * HS, 0.2 * HS, 0.12 * HS);
    ear.position.set(s * 0.71 * HS, -0.15 * HS, -0.1 * HS);
    ear.rotation.y = s * 0.4;
  }

  // ---------------------------------------------------------------
  // Hair: a base shell plus big, wide, folded-ribbon locks, each following
  // a hand-placed curve. Each lock has a raised centre fold (so one side
  // catches the light and the other falls dark, like folded paper), is
  // leaf-shaped (widest a third of the way along) and ends in a sharp point.
  // Undersides and roots are darker, the ridge lighter.
  // ---------------------------------------------------------------
  const hair = new THREE.Group();
  hair.scale.setScalar(HS);
  head.add(hair);
  const hairMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.72, side: THREE.DoubleSide });
  {
    // Base shell over the skull (pushed inside the head at the face)
    const g = new THREE.SphereGeometry(1, 12, 9);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i) * 0.92, y = p.getY(i) * 0.98 + 0.28, z = p.getZ(i) * 1.0 - 0.14;
      if (z > 0.15 && y < 0.62) z = 0.15;          // keep the face clear
      if (y < -0.45) y = -0.45 + (y + 0.45) * 0.4;  // stop at the nape
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    const col = new THREE.Color(C.hairDark);
    const cols = [];
    for (let i = 0; i < p.count; i++) cols.push(col.r, col.g, col.b);
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    add(hair, g, hairMat);
  }
  const hairCentre = new THREE.Vector3(0, 0.2, -0.1);
  const cLight = new THREE.Color(C.hairLight), cMid = new THREE.Color(C.hair), cDark = new THREE.Color(C.hairDark);
  // pts: curve control points (head units), w: max width, d: ridge height
  const hairLock = (pts, w, d) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(a[0], a[1], a[2])), false, "centripetal");
    const N = 4;
    const rings = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const pt = curve.getPoint(t), tan = curve.getTangent(t);
      const out = pt.clone().sub(hairCentre);
      out.addScaledVector(tan, -out.dot(tan)).normalize();
      const side = new THREE.Vector3().crossVectors(tan, out).normalize();
      // leaf profile: 70% at the root, full at t = 0.3, to a point at the tip
      const k = t < 0.3 ? 0.75 + 0.25 * (t / 0.3) : Math.pow((1 - t) / 0.7, 0.7);
      const ww = w * 0.62 * k, dd = d * 0.6 * Math.max(k, 0.15);
      rings.push([
        pt.clone().addScaledVector(side, ww),
        pt.clone().addScaledVector(out, dd),
        pt.clone().addScaledVector(side, -ww),
        pt.clone().addScaledVector(out, -dd * 0.2),
      ]);
    }
    const pos = [], col = [];
    const ringCol = [cMid, cLight, cMid, cDark];
    const push = (v, c, t) => {
      pos.push(v.x, v.y, v.z);
      const cc = c.clone().lerp(cDark, (1 - t) * 0.35); // darker at the root
      col.push(cc.r, cc.g, cc.b);
    };
    for (let i = 0; i < N; i++) {
      const A = rings[i], B = rings[i + 1], ta = i / N, tb = (i + 1) / N;
      for (let j = 0; j < 4; j++) {
        const j2 = (j + 1) % 4;
        push(A[j], ringCol[j], ta); push(B[j], ringCol[j], tb); push(B[j2], ringCol[j2], tb);
        push(A[j], ringCol[j], ta); push(B[j2], ringCol[j2], tb); push(A[j2], ringCol[j2], ta);
      }
    }
    // close the root
    const R = rings[0];
    push(R[0], cDark, 0); push(R[1], cDark, 0); push(R[2], cDark, 0);
    push(R[0], cDark, 0); push(R[2], cDark, 0); push(R[3], cDark, 0);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return add(hair, g, hairMat);
  };
  // Mirror helper for the side and back locks (sx flips left/right)
  const mx = (pts, sx) => pts.map(a => [a[0] * sx, a[1], a[2]]);

  // Crown: big locks rising from the hairline and sweeping up and back to
  // jagged peaks, the tallest a little right of centre
  hairLock([[0.04, 0.8, 0.6], [0.12, 1.28, 0.52], [0.22, 1.68, 0.28], [0.34, 1.95, 0.06]], 0.64, 0.2);
  hairLock([[-0.26, 0.82, 0.55], [-0.36, 1.25, 0.4], [-0.3, 1.58, 0.14], [-0.18, 1.78, -0.08]], 0.6, 0.2);
  hairLock([[0.38, 0.82, 0.48], [0.62, 1.18, 0.34], [0.82, 1.45, 0.1], [1.02, 1.62, -0.06]], 0.56, 0.19);
  hairLock([[-0.52, 0.78, 0.42], [-0.78, 1.08, 0.28], [-0.98, 1.28, 0.06], [-1.14, 1.36, -0.08]], 0.54, 0.18);
  hairLock([[0.02, 1.08, 0.05], [0.06, 1.5, -0.28], [0.0, 1.64, -0.6]], 0.64, 0.2);
  hairLock([[0.42, 1.0, -0.18], [0.7, 1.3, -0.44], [0.84, 1.42, -0.72]], 0.6, 0.2);
  hairLock([[-0.42, 1.0, -0.18], [-0.68, 1.26, -0.46], [-0.8, 1.34, -0.76]], 0.6, 0.2);
  // Fringe: parted in the middle into an M, sweeping out to the temples and
  // showing the forehead, with one thin lock curling into the centre
  hairLock([[0.08, 1.02, 0.55], [0.13, 0.86, 0.86], [0.12, 0.6, 0.86], [0.04, 0.4, 0.8]], 0.24, 0.12);
  hairLock([[0.15, 1.0, 0.6], [0.42, 0.88, 0.8], [0.66, 0.62, 0.74], [0.8, 0.3, 0.6]], 0.46, 0.15);
  hairLock([[-0.12, 1.0, 0.6], [-0.4, 0.86, 0.8], [-0.64, 0.6, 0.74], [-0.8, 0.28, 0.58]], 0.46, 0.15);
  hairLock([[0.55, 0.95, 0.42], [0.78, 0.72, 0.6], [0.9, 0.42, 0.52], [0.96, 0.14, 0.42]], 0.42, 0.15);
  hairLock([[-0.5, 0.95, 0.45], [-0.74, 0.72, 0.62], [-0.88, 0.42, 0.55], [-0.95, 0.12, 0.45]], 0.42, 0.15);
  // Sides: flaring out at the temples and curling outward by the ears
  for (const sx of [-1, 1]) {
    hairLock(mx([[0.82, 0.85, 0.2], [1.08, 0.74, 0.25], [1.3, 0.8, 0.14]], sx), 0.4, 0.15);
    hairLock(mx([[0.8, 0.7, 0.3], [1.02, 0.3, 0.36], [1.12, -0.05, 0.3], [1.38, -0.2, 0.22]], sx), 0.48, 0.16);
    hairLock(mx([[0.86, 0.6, -0.05], [1.08, 0.15, 0.0], [1.12, -0.25, -0.04], [1.4, -0.42, -0.1]], sx), 0.54, 0.17);
    hairLock(mx([[0.76, 0.56, -0.48], [0.98, 0.1, -0.5], [1.0, -0.3, -0.46], [1.2, -0.5, -0.5]], sx), 0.52, 0.17);
  }
  // Back: layered down to the nape, flicking out
  hairLock([[0, 0.72, -0.92], [0, 0.2, -1.06], [0, -0.25, -0.98], [0.04, -0.52, -1.08]], 0.58, 0.18);
  for (const sx of [-1, 1]) {
    hairLock(mx([[0.42, 0.72, -0.86], [0.5, 0.16, -0.98], [0.52, -0.26, -0.9], [0.64, -0.5, -0.98]], sx), 0.56, 0.18);
    hairLock(mx([[0.62, 0.9, -0.58], [0.82, 0.4, -0.72], [0.88, -0.05, -0.7], [1.02, -0.4, -0.76]], sx), 0.52, 0.17);
  }

  // ---------------------------------------------------------------
  // Neck
  // ---------------------------------------------------------------
  add(neck, new THREE.CylinderGeometry(0.027, 0.034, 0.24, 8), new THREE.MeshStandardMaterial({ color: 0xdcc8bf, roughness: 0.8 }), 0, 0.06, -0.008);

  // ---------------------------------------------------------------
  // Torso: kimono, collars, over-robe, mantle, clasps
  // ---------------------------------------------------------------
  const torsoGeo = new THREE.CylinderGeometry(0.155, 0.13, 0.5, 10, 2);
  torsoGeo.scale(1, 1, 0.68);
  add(spine, torsoGeo, M.kimono, 0, 0.22, 0);
  const shoulders = add(spine, new THREE.SphereGeometry(0.16, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), M.kimono, 0, 0.42, 0);
  shoulders.scale.set(1.0, 0.4, 0.55);
  shoulders.material = M.robeEdge;
  // kimono sloping up from the shoulders to the neck (no flat shelf)
  const slopeGeo = new THREE.CylinderGeometry(0.044, 0.155, 0.08, 10, 1, true);
  slopeGeo.scale(1, 1, 0.68);
  add(spine, slopeGeo, M.kimono, 0, 0.49, 0);
  // white under-collar ring round the base of the neck
  add(spine, new THREE.CylinderGeometry(0.034, 0.046, 0.07, 9, 1, true, 0.5, Math.PI * 2 - 1.0), mat(C.underCollar, { side: THREE.DoubleSide }), 0, 0.52, 0.0);
  // Sash at the waist
  const sashGeo = new THREE.CylinderGeometry(0.138, 0.135, 0.075, 10);
  sashGeo.scale(1, 1, 0.72);
  add(spine, sashGeo, M.trousers, 0, 0.02, 0);
  // Kimono skirt down to the knee (under the robe)
  const skirtGeo = new THREE.CylinderGeometry(0.135, 0.19, 0.42, 10, 1, true);
  skirtGeo.scale(1, 1, 0.75);
  const skirt = add(pelvis, skirtGeo, mat(C.kimono, { side: THREE.DoubleSide }), 0, -0.13, 0);

  // Cross-collar: white under-collar, then grey kimono overlap (left over right)
  const zf = 0.104; // chest front surface
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // Collar bands as smooth cloth ribbons hugging the neck slope and chest
  const ribbon = (pts, w, material) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(a[0], a[1], a[2])));
    const N = 12, pos = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const pt = curve.getPoint(i / N), tan = curve.getTangent(i / N);
      const out = new THREE.Vector3(pt.x, 0, pt.z / 0.68).normalize();
      const side = new THREE.Vector3().crossVectors(tan, out).normalize().multiplyScalar(w / 2);
      pos.push(pt.x + side.x, pt.y + side.y, pt.z + side.z, pt.x - side.x, pt.y - side.y, pt.z - side.z);
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return add(spine, g, material);
  };
  const ds = c => mat(c, { side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    ribbon([[s * 0.036, 0.535, 0.028], [s * 0.034, 0.5, 0.062], [s * 0.022, 0.455, 0.108], [0, 0.36, 0.113]], 0.028, ds(C.underCollar));
  }
  ribbon([[-0.054, 0.53, 0.034], [-0.052, 0.49, 0.076], [-0.036, 0.45, 0.114], [0.004, 0.33, 0.119]], 0.034, ds(C.kimono));
  ribbon([[0.054, 0.53, 0.036], [0.052, 0.49, 0.078], [0.036, 0.45, 0.116], [-0.03, 0.3, 0.121], [-0.075, 0.08, 0.119]], 0.034, ds(C.kimonoDark));

  // Over-robe: an open-front flared coat with a slate-blue lining
  const robeLen = 1.08;
  const robeGeo = new THREE.CylinderGeometry(0.175, 0.31, robeLen, 14, 4, true, 0.42, Math.PI * 2 - 0.84);
  {
    const p = robeGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const t = (robeLen / 2 - y) / robeLen; // 0 at the top, 1 at the hem
      const a = Math.atan2(x, z);
      // front edges fall open more towards the hem
      if (Math.abs(a) < 0.9 && z > 0) x += Math.sign(x) * 0.05 * t;
      z *= 0.72 + 0.12 * t;
      // a little hem zig-zag for a faceted cloth feel
      if (t > 0.99) y += (Math.round(a * 4) % 2 === 0 ? 0.02 : -0.01);
      p.setXYZ(i, x, y, z);
    }
    robeGeo.computeVertexNormals();
  }
  const robeY = 0.45 - robeLen / 2;
  add(spine, robeGeo, M.robe, 0, robeY, 0);
  add(spine, robeGeo, M.lining, 0, robeY, 0);
  // Robe front edges (dark facing with a thin gold piping)
  for (const s of [-1, 1]) {
    const top = v3(s * 0.08, 0.44, 0.12), bot = v3(s * 0.185, robeY - robeLen / 2 + 0.03, 0.24);
    strip(spine, top, bot, 0.05, 0.02, M.robeEdge);
    strip(spine, v3(s * 0.103, 0.44, 0.128), v3(s * 0.21, robeY - robeLen / 2 + 0.03, 0.245), 0.005, 0.024, M.goldDark);
  }
  // Stand collar
  const collarGeo = new THREE.CylinderGeometry(0.062, 0.085, 0.12, 10, 1, true, 0.75, Math.PI * 2 - 1.5);
  collarGeo.scale(1, 1, 0.9);
  add(spine, collarGeo, mat(C.robe, { side: THREE.DoubleSide }), 0, 0.5, -0.008);
  // Little gold pins on the collar points
  for (const s of [-1, 1]) {
    const pin = add(spine, new THREE.BoxGeometry(0.014, 0.014, 0.006), M.gold, s * 0.056, 0.53, 0.04);
    pin.rotation.z = Math.PI / 4;
    pin.rotation.y = s * 0.8;
    const pin2 = add(spine, new THREE.BoxGeometry(0.014, 0.014, 0.006), M.gold, s * 0.068, 0.49, 0.054);
    pin2.rotation.z = Math.PI / 4;
    pin2.rotation.y = s * 0.7;
  }
  // Mantle / folded hood over the shoulders (slate blue)
  const mantleGeo = new THREE.CylinderGeometry(0.115, 0.24, 0.24, 14, 3, true, 0.8, Math.PI * 2 - 1.6);
  {
    const p = mantleGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const low = y < 0 ? (z < 0 ? -0.05 * (-z / 0.25) : 0.03 * (z / 0.25)) : 0; // longer at the back
      p.setXYZ(i, x * 1.12, y + low, z * 0.82);
    }
    mantleGeo.computeVertexNormals();
  }
  add(spine, mantleGeo, mat(C.lining, { side: THREE.DoubleSide }), 0, 0.41, -0.01);
  // Folded hood lump at the back of the neck
  const hood = add(spine, new THREE.SphereGeometry(0.1, 7, 5), M.liningDark, 0, 0.49, -0.11);
  hood.scale.set(1.2, 0.6, 0.6);

  // Gold hexagonal clasps on each side of the chest, joined by a jagged chain
  const claspY = 0.24;
  const claspPos = [];
  for (const s of [-1, 1]) {
    const cx = s * 0.13, cz = 0.15;
    const g = new THREE.Group();
    g.position.set(cx, claspY, cz);
    g.rotation.set(0.05, s * 0.32, s * 0.15);
    spine.add(g);
    const plate = add(g, new THREE.CylinderGeometry(0.054, 0.054, 0.014, 6), M.gold);
    plate.rotation.x = Math.PI / 2;
    const inset = add(g, new THREE.CylinderGeometry(0.039, 0.039, 0.016, 6), M.gem, 0, 0, 0.002);
    inset.rotation.x = Math.PI / 2;
    // a chevron glyph in the middle
    strip(g, v3(-0.016, 0.016, 0.012), v3(0.013, 0, 0.012), 0.009, 0.005, M.gold);
    strip(g, v3(-0.016, -0.016, 0.012), v3(0.013, 0, 0.012), 0.009, 0.005, M.gold);
    // points on the hexagon corners
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 6;
      const pt = add(g, new THREE.ConeGeometry(0.009, 0.02, 4), M.gold, Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0);
      pt.rotation.z = a - Math.PI / 2;
    }
    claspPos.push(new THREE.Vector3(cx - s * 0.05, claspY - 0.012, cz + 0.012));
    // Red cord hanging below with a gold tassel
    const cTop = v3(cx + s * 0.01, claspY - 0.035, cz - 0.005);
    const cBot = v3(cx + s * 0.03, claspY - 0.22, cz + 0.012);
    strip(spine, cTop, cBot, 0.016, 0.01, M.cord);
    add(spine, new THREE.SphereGeometry(0.012, 5, 4), M.gold, cBot.x, cBot.y, cBot.z);
    add(spine, new THREE.ConeGeometry(0.018, 0.07, 6), M.goldDark, cBot.x, cBot.y - 0.04, cBot.z).rotation.x = Math.PI;
  }
  {
    // jagged chain: zig-zag of short flat gold links sagging between the clasps
    const a = claspPos[0], b = claspPos[1];
    const n = 11;
    let prev = a.clone();
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const pt = a.clone().lerp(b, t);
      pt.y -= Math.sin(t * Math.PI) * 0.04 + (i % 2 ? 0.016 : -0.006);
      pt.z += Math.sin(t * Math.PI) * 0.035;
      strip(spine, prev, pt, 0.016, 0.008, M.gold, 0.5);
      prev = pt;
    }
  }

  // ---------------------------------------------------------------
  // Arms: wide sleeves with gold cuff trim, low-poly hands
  // ---------------------------------------------------------------
  const arm = (s) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.18, 0.4, -0.005);
    shoulder.rotation.z = s * 0.14;
    spine.add(shoulder);
    // upper sleeve
    const up = add(shoulder, new THREE.CylinderGeometry(0.058, 0.075, 0.3, 8), M.robe, 0, -0.14, 0);
    up.scale.z = 0.9;
    add(shoulder, new THREE.SphereGeometry(0.068, 8, 5), M.robe, 0, 0, 0).scale.set(1.05, 0.9, 1);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    elbow.rotation.x = -0.18;
    shoulder.add(elbow);
    // bell-shaped lower sleeve with blue lining and gold trim
    const lowGeo = new THREE.CylinderGeometry(0.072, 0.115, 0.3, 9, 1, true);
    const low = add(elbow, lowGeo, M.robe, 0, -0.14, 0);
    add(elbow, lowGeo, M.lining, 0, -0.14, 0);
    low.rotation.x = 0.06;
    const trim = add(elbow, new THREE.CylinderGeometry(0.108, 0.117, 0.03, 9, 1, true), mat(C.goldDark, { metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide }), 0, -0.26, 0.012);
    trim.rotation.x = 0.06;
    // a gold leaf motif on the outside of the sleeve
    strip(elbow, v3(s * 0.088, -0.05, 0), v3(s * 0.112, -0.235, 0), 0.006, 0.016, M.gold);
    const leaf = add(elbow, new THREE.OctahedronGeometry(0.018, 0), M.gold, s * 0.103, -0.15, 0);
    leaf.scale.set(0.5, 1.4, 1.2);
    // inner kimono sleeve peeking out
    add(elbow, new THREE.CylinderGeometry(0.045, 0.05, 0.08, 7), M.kimono, 0, -0.27, 0);
    // hand
    const hand = new THREE.Group();
    hand.position.set(0, -0.32, 0.005);
    elbow.add(hand);
    const palm = add(hand, new THREE.BoxGeometry(0.05, 0.075, 0.026), M.skinFlat, 0, -0.03, 0);
    palm.rotation.x = 0.1;
    const fingers = add(hand, new THREE.BoxGeometry(0.046, 0.05, 0.022), M.skinFlat, 0, -0.085, 0.006);
    fingers.rotation.x = 0.35;
    const thumb = add(hand, new THREE.BoxGeometry(0.016, 0.045, 0.018), M.skinFlat, -s * 0.025, -0.035, 0.018);
    thumb.rotation.z = s * 0.4;
    return { shoulder, elbow };
  };
  const L = arm(1), R = arm(-1);

  // ---------------------------------------------------------------
  // Legs: dark trousers and boots
  // ---------------------------------------------------------------
  const leg = (s) => {
    const hip = new THREE.Group();
    hip.position.set(s * 0.075, -0.05, 0);
    pelvis.add(hip);
    add(hip, new THREE.CylinderGeometry(0.065, 0.052, 0.42, 7), M.trousers, 0, -0.2, 0);
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);
    add(knee, new THREE.CylinderGeometry(0.05, 0.044, 0.25, 7), M.trousers, 0, -0.1, 0);
    // boot shaft and foot
    add(knee, new THREE.CylinderGeometry(0.053, 0.05, 0.2, 7), M.boots, 0, -0.29, 0);
    const foot = add(knee, new THREE.BoxGeometry(0.085, 0.06, 0.19), M.boots, 0, -0.4, 0.04);
    const toe = add(knee, new THREE.CylinderGeometry(0.042, 0.042, 0.06, 6, 1, false, 0, Math.PI), M.boots, 0, -0.4, 0.135);
    toe.rotation.z = Math.PI / 2; toe.rotation.y = Math.PI / 2;
    foot.rotation.x = 0;
    const cuff = add(knee, new THREE.CylinderGeometry(0.058, 0.056, 0.03, 7), M.robeEdge, 0, -0.19, 0);
    const buckle = add(knee, new THREE.BoxGeometry(0.022, 0.02, 0.008), M.gold, s * 0.03, -0.31, 0.047);
    buckle.rotation.y = s * 0.5;
    return { hip, knee };
  };
  const LL = leg(1), RL = leg(-1);
  // feet: bottom of the boot is at pelvis.y - 0.05 - 0.42 - 0.43 = 0 (ground)

  // Slight idle attitude: head tilted down a touch, weight on one leg
  head.rotation.x = 0.05;
  neck.rotation.z = -0.02;
  pelvis.rotation.z = 0.015;
  LL.hip.rotation.z = 0.02;
  RL.hip.rotation.z = -0.035;

  root.userData = {
    spine, neck, head, hair,
    shoulderL: L.shoulder, shoulderR: R.shoulder, elbowL: L.elbow, elbowR: R.elbow,
    hipL: LL.hip, hipR: RL.hip, kneeL: LL.knee, kneeR: RL.knee,
  };
  return root;
}

// ------------------------------------------------------------------
// The head mesh: cross-sections from crown to chin. Each row is a half
// profile [x, z] from the front centre round to the back centre (x >= 0),
// mirrored for the other side. Head units: eyes at y = 0, chin at -1.3.
// UVs are a straight front projection, so the face texture is painted flat.
// ------------------------------------------------------------------
const PROTAGONIST_HEAD_ROWS = [
  [1.04, [[0, 0.22], [0.15, 0.2], [0.27, 0.1], [0.32, -0.02], [0.32, -0.14], [0.27, -0.32], [0.15, -0.42], [0, -0.46]]],
  [0.8, [[0, 0.5], [0.3, 0.45], [0.55, 0.3], [0.68, 0.08], [0.7, -0.15], [0.62, -0.46], [0.35, -0.68], [0, -0.75]]],
  [0.45, [[0, 0.66], [0.32, 0.61], [0.6, 0.43], [0.78, 0.15], [0.82, -0.15], [0.74, -0.52], [0.42, -0.8], [0, -0.88]]],
  [0.2, [[0, 0.72], [0.3, 0.69], [0.58, 0.55], [0.8, 0.22], [0.84, -0.12], [0.76, -0.5], [0.43, -0.8], [0, -0.88]]],   // brow ridge
  [0.0, [[0, 0.71], [0.2, 0.64], [0.44, 0.6], [0.76, 0.3], [0.84, -0.05], [0.76, -0.45], [0.42, -0.75], [0, -0.82]]],  // eye sockets
  [-0.24, [[0, 0.72], [0.24, 0.66], [0.52, 0.58], [0.79, 0.3], [0.82, -0.02], [0.72, -0.4], [0.4, -0.65], [0, -0.7]]], // cheekbones
  [-0.52, [[0, 0.74], [0.2, 0.69], [0.44, 0.55], [0.65, 0.28], [0.71, 0.0], [0.62, -0.3], [0.34, -0.5], [0, -0.55]]],  // hollow
  [-0.82, [[0, 0.69], [0.17, 0.64], [0.35, 0.5], [0.51, 0.26], [0.56, 0.02], [0.48, -0.18], [0.27, -0.3], [0, -0.34]]],// mouth
  [-1.06, [[0, 0.61], [0.13, 0.56], [0.25, 0.42], [0.35, 0.22], [0.37, 0.02], [0.31, -0.1], [0.17, -0.18], [0, -0.2]]],// jaw
  [-1.24, [[0, 0.55], [0.085, 0.51], [0.14, 0.4], [0.13, 0.21], [0.12, 0.06], [0.1, -0.02], [0.05, -0.06], [0, -0.08]]],// chin
];

function makeProtagonistHeadGeometry() {
  const XS = 0.86; // overall width (narrow face)
  const LOW = 0.78; // squash the lower face (eyes to chin)
  const rings = PROTAGONIST_HEAD_ROWS.map(([y, half]) => {
    const yy = y < 0 ? y * LOW : y;
    const ring = half.map(([x, z]) => [x * XS, yy, z]);
    for (let i = half.length - 2; i >= 1; i--) ring.push([-half[i][0] * XS, yy, half[i][1]]);
    return ring; // front centre, round the +X side to the back, back round the -X side
  });
  const top = [0, 1.12, -0.1], bottom = [0, -1.34 * LOW, 0.36];
  const n = rings[0].length;
  const tris = [];
  for (let r = 0; r < rings.length - 1; r++) {
    const A = rings[r], B = rings[r + 1];
    for (let i = 0; i < n; i++) {
      const i2 = (i + 1) % n;
      tris.push(A[i], A[i2], B[i]);
      tris.push(A[i2], B[i2], B[i]);
    }
  }
  const A0 = rings[0], AL = rings[rings.length - 1];
  for (let i = 0; i < n; i++) {
    const i2 = (i + 1) % n;
    tris.push(top, A0[i2], A0[i]);
    tris.push(bottom, AL[i], AL[i2]);
  }
  // wind outwards (check each triangle against the direction from the centre)
  const pos = [], uv = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nrm = new THREE.Vector3();
  for (let t = 0; t < tris.length; t += 3) {
    a.fromArray(tris[t]); b.fromArray(tris[t + 1]); c.fromArray(tris[t + 2]);
    nrm.subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    const mid = a.clone().add(b).add(c).divideScalar(3).sub(new THREE.Vector3(0, -0.1, -0.1));
    const order = nrm.dot(mid) < 0 ? [a, c, b] : [a, b, c];
    for (const v of order) {
      pos.push(v.x, v.y, v.z);
      uv.push(0.5 + v.x / 1.8, (v.y + 1.35) / 2.5);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  protagonistAutoSmooth(g, 55);
  // Tilt the chin's normals forward so it catches the light instead of
  // shading dark like stubble
  const pp = g.attributes.position, nn = g.attributes.normal;
  for (let i = 0; i < pp.count; i++) {
    const y = pp.getY(i), z = pp.getZ(i);
    if (y < -0.78 && z > 0) {
      const k = Math.min(1, (-0.78 - y) / 0.3) * 0.7;
      const v = new THREE.Vector3(nn.getX(i), nn.getY(i), nn.getZ(i)).lerp(new THREE.Vector3(0, -0.15, 1), k).normalize();
      nn.setXYZ(i, v.x, v.y, v.z);
    }
  }
  return g;
}

// Smooth normals across edges flatter than `deg`, keep sharper edges crisp
// (like Blender's auto smooth). Works on a non-indexed geometry.
function protagonistAutoSmooth(g, deg) {
  const p = g.attributes.position;
  const cos = Math.cos(deg * Math.PI / 180);
  const faceN = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = new THREE.Vector3().subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b));
    const area = n.length();
    faceN.push({ n: n.normalize(), area });
  }
  const key = i => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  const byPos = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = key(i);
    if (!byPos.has(k)) byPos.set(k, []);
    byPos.get(k).push(i);
  }
  const normals = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const own = faceN[Math.floor(i / 3)].n;
    const sum = new THREE.Vector3();
    for (const j of byPos.get(key(i))) {
      const f = faceN[Math.floor(j / 3)];
      if (f.n.dot(own) >= cos) sum.addScaledVector(f.n, f.area);
    }
    sum.normalize();
    normals.set([sum.x, sum.y, sum.z], i * 3);
  }
  g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
}

// ------------------------------------------------------------------
// Hand-painted face texture, front-projected: canvas x = 0.5 + x / 1.8,
// canvas y from y = 1.15 (top) to -1.35 (bottom), in head units.
// ------------------------------------------------------------------
function makeProtagonistFaceTexture() {
  const S = 1024;
  const cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const g = cv.getContext("2d");
  const P = (x, y) => [(0.5 + x / 1.8) * S, (1 - (y + 1.35) / 2.5) * S];
  const U = S / 1.8; // pixels per head unit (horizontal)
  const path = (pts, close) => {
    g.beginPath();
    pts.forEach((p, i) => { const [cx, cy] = P(p[0], p[1]); i ? g.lineTo(cx, cy) : g.moveTo(cx, cy); });
    if (close) g.closePath();
  };
  const curve = (pts, close) => {
    const q = pts.map(p => P(p[0], p[1]));
    g.beginPath();
    g.moveTo(close ? (q[0][0] + q[1][0]) / 2 : q[0][0], close ? (q[0][1] + q[1][1]) / 2 : q[0][1]);
    const last = close ? q.length : q.length - 1;
    for (let i = 1; i < last; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    if (!close) g.lineTo(q[q.length - 1][0], q[q.length - 1][1]);
    if (close) g.closePath();
  };
  const blob = (x, y, rx, ry, rgb, alpha) => {
    const [cx, cy] = P(x, y);
    g.save();
    g.translate(cx, cy); g.scale(1, ry / rx);
    const R = rx * U;
    const grd = g.createRadialGradient(0, 0, 0, 0, 0, R);
    grd.addColorStop(0, `rgba(${rgb},${alpha})`);
    grd.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grd;
    g.fillRect(-R, -R, R * 2, R * 2);
    g.restore();
  };

  g.fillStyle = "#f1e3da";
  g.fillRect(0, 0, S, S);
  // hairline shadow
  const top = g.createLinearGradient(0, P(0, 0.75)[1], 0, P(0, 0.35)[1]);
  top.addColorStop(0, "rgba(100,72,64,0.4)");
  top.addColorStop(1, "rgba(100,72,64,0)");
  g.fillStyle = top; g.fillRect(0, 0, S, P(0, 0.35)[1]);
  // faint cheek flush, cool grey shading under the cheekbones, a few freckles
  blob(-0.42, -0.28, 0.18, 0.1, "220,160,155", 0.14);
  blob(0.42, -0.28, 0.18, 0.1, "220,160,155", 0.14);
  blob(-0.5, -0.5, 0.16, 0.18, "160,135,132", 0.2);
  blob(0.5, -0.5, 0.16, 0.18, "160,135,132", 0.2);
  g.fillStyle = "rgba(160,110,95,0.22)";
  [[-0.22, -0.2], [-0.3, -0.26], [-0.17, -0.28], [-0.38, -0.21], [0.22, -0.21], [0.31, -0.27], [0.18, -0.29], [0.38, -0.22], [-0.26, -0.33], [0.27, -0.34]]
    .forEach(([x, y]) => { const [fx, fy] = P(x, y); g.beginPath(); g.arc(fx, fy, 2.2, 0, Math.PI * 2); g.fill(); });

  for (const s of [-1, 1]) {
    const ey = -0.02;
    // smoky shadow all round the eye: dark circles below, a dusky lid above,
    // deepest at the outer corner
    blob(s * 0.3, ey, 0.26, 0.15, "130,82,82", 0.32);
    blob(s * 0.32, ey - 0.12, 0.21, 0.08, "100,62,72", 0.55);
    blob(s * 0.45, ey - 0.03, 0.09, 0.08, "95,55,58", 0.4);
    blob(s * 0.3, ey + 0.065, 0.2, 0.06, "140,88,85", 0.4);
    blob(s * 0.14, ey + 0.01, 0.06, 0.08, "150,95,95", 0.3);

    // heavy-lidded almond eye: flat upper lid, outer corner drooping
    const inner = [s * 0.12, ey - 0.005], outer = [s * 0.53, ey - 0.06];
    const upperLid = [inner, [s * 0.19, ey + 0.052], [s * 0.33, ey + 0.062], [s * 0.46, ey + 0.025], outer];
    const lowerLid = [outer, [s * 0.44, ey - 0.088], [s * 0.3, ey - 0.1], [s * 0.18, ey - 0.065], inner];
    const eyeShape = upperLid.concat(lowerLid.slice(1, -1));
    g.fillStyle = "#e4dedb";
    path(eyeShape, true); g.fill();
    g.save();
    path(eyeShape, true); g.clip();
    const [ix, iy] = P(s * 0.31, ey - 0.042);
    const ir = 0.094 * U;
    const ig = g.createRadialGradient(ix, iy, ir * 0.2, ix, iy, ir);
    ig.addColorStop(0, "#a9b8c2"); ig.addColorStop(0.55, "#6f808b"); ig.addColorStop(1, "#38434d");
    g.fillStyle = ig;
    g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1c1f24";
    g.beginPath(); g.arc(ix, iy, ir * 0.36, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath(); g.arc(ix + ir * 0.3, iy - ir * 0.15, ir * 0.13, 0, Math.PI * 2); g.fill();
    // the lid's shadow across the top of the eye
    const ty = P(0, ey + 0.075)[1];
    const lg = g.createLinearGradient(0, ty, 0, ty + ir * 1.0);
    lg.addColorStop(0, "rgba(45,28,26,0.92)"); lg.addColorStop(1, "rgba(50,30,28,0)");
    g.fillStyle = lg; g.fillRect(ix - ir * 3, ty, ir * 6, ir * 1.0);
    g.restore();
    g.lineCap = "round"; g.lineJoin = "round";
    // thick liner along the upper lid
    g.strokeStyle = "#22150f"; g.lineWidth = 9;
    curve(upperLid); g.stroke();
    // lid crease, softer lower lash line
    g.strokeStyle = "rgba(105,62,55,0.5)"; g.lineWidth = 3;
    curve([[s * 0.16, ey + 0.09], [s * 0.3, ey + 0.13], [s * 0.48, ey + 0.08]]); g.stroke();
    g.strokeStyle = "rgba(90,55,52,0.55)"; g.lineWidth = 3;
    curve([[s * 0.5, ey - 0.06], [s * 0.41, ey - 0.093], [s * 0.28, ey - 0.103], [s * 0.18, ey - 0.07]]); g.stroke();

    // brows: thick and low, inner ends pulled down into a scowl, arched outside
    g.fillStyle = "#35241a";
    path([
      [s * 0.06, ey + 0.14], [s * 0.2, ey + 0.21], [s * 0.37, ey + 0.255], [s * 0.52, ey + 0.235], [s * 0.6, ey + 0.18],
      [s * 0.56, ey + 0.175], [s * 0.38, ey + 0.208], [s * 0.21, ey + 0.168], [s * 0.08, ey + 0.105],
    ], true);
    g.fill();
  }
  // faint frown crease between the brows
  g.strokeStyle = "rgba(140,90,80,0.22)"; g.lineWidth = 3;
  path([[-0.035, 0.2], [-0.02, 0.1]]); g.stroke();
  path([[0.035, 0.2], [0.02, 0.1]]); g.stroke();
  // nostrils
  g.fillStyle = "rgba(120,70,65,0.6)";
  for (const s of [-1, 1]) {
    const [nx, ny] = P(s * 0.045, -0.395);
    g.beginPath(); g.ellipse(nx, ny, 5, 3, s * 0.3, 0, Math.PI * 2); g.fill();
  }
  // mouth: small, pale and closed, a slight pout to the lower lip
  const my = -0.67;
  g.fillStyle = "rgba(205,140,135,0.55)";
  curve([[-0.11, my], [-0.05, my - 0.05], [0.05, my - 0.05], [0.11, my], [0, my - 0.015]], true);
  g.fill();
  g.fillStyle = "rgba(195,125,120,0.6)";
  curve([[-0.1, my + 0.004], [-0.04, my + 0.035], [0, my + 0.025], [0.04, my + 0.035], [0.1, my + 0.004], [0, my]], true);
  g.fill();
  g.strokeStyle = "#9a5a55"; g.lineWidth = 3;
  curve([[-0.11, my - 0.008], [-0.06, my + 0.006], [0, my + 0.002], [0.06, my + 0.006], [0.11, my - 0.008]]);
  g.stroke();
  blob(0, my - 0.1, 0.07, 0.035, "160,115,110", 0.25);

  return new THREE.CanvasTexture(cv);
}
if (typeof module !== "undefined") module.exports = { makeProtagonist, ProtagonistColors };
