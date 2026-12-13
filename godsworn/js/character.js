// ============================================================
// character.js — the low-poly people of Godsworn Academy
// ============================================================
// A stylised low-poly character in a painterly "faceted 3D" look: chunky,
// angular hair built from flat-shaded shards, a narrow face with a
// hand-painted texture, a long neck, and the Academy's layered robes: white
// under-collar, grey cross-wrapped kimono, a dark open over-robe with a stand
// collar, a mantle over the shoulders in house colours, hexagonal clasps
// joined by a jagged chain, cords with tassels, wide sleeves with cuff trim.
//
// makeCharacter(look) builds anyone: `look` (see CHARACTER_LOOK) sets skin,
// hair colour and style, eyes, brows, mouth, marks, build and house colours.
// makeProtagonist() is the player, whose look is the defaults.
//
// Returns a THREE.Group, feet at y = 0, facing +Z, about 1.75 m tall.
// Joints you can turn, all in group.userData: pelvis, spine, neck, head,
// shoulderL, shoulderR, elbowL, elbowR, hipL, hipR, kneeL, kneeR; also
// faceMat and hairMat.
//
// Needs the global THREE (r149).

// Everything that varies from person to person. These defaults are the
// protagonist; the cast generator deals out the rest.
const CHARACTER_LOOK = {
  skin: "#e2d6c8",                    // face paint base; hands and neck follow it
  hair: "#46352c", hairStyle: "tousled", hairFlip: false, peaks: 1,
  eye: ["#8d989d", "#59646a", "#2e3438", "#1e2225"],   // iris, centre to rim
  open: 0,                            // 0 heavy-lidded .. 1 wide awake
  smoke: 1, tired: 1, wing: 1,        // shadow round the eyes, under them, liner wing
  browLift: 0, browInner: 0, browThick: 1,
  mouth: [0, 0], full: 1, jaw: 1,     // mouth corners (viewer's left, right), lower lip, jaw width
  freckles: 0, mole: null, scar: null, flush: 0, fringeShade: 1,
  // the shape of the face: cheekbones, chin (width, length), brow; nose; eyes (size, spacing, tilt); brow arch; mouth width
  cheek: 1, chin: 1, chinLen: 1, browW: 1, nose: 1, noseLen: 1, eyeSize: 1, eyeSet: 0, eyeTilt: 0, arch: 1, mouthW: 1,
  specs: null, earring: null,         // spectacles ("round" | "half"), earrings ("stud" | "hoop" | "drop")
  // something over the face: "patch" | "halfmask" (in the house metal) | "domino" (a velvet mask, in faceCol) |
  // "monocle" | "pincenez"; faceSide 1 for the wearer's left eye or half, -1 the right
  facewear: null, faceSide: 1, faceCol: null,
  // what they wear over the uniform
  robeLen: 1, mantle: "hood", scarf: null, vest: null, clasp: "chain", kimono: null, gloves: false, sleeve: "bell", satchel: null,
  // the cut and cloth of it. front: "open" | "closed" (a gown, or cut short a tunic) | "tabard"; mantle may also be
  // "cloak" | "half"; sleeve may also be "fitted" | "rolled"; clasp may also be "buttons" | "none". Colours are null
  // for the plain uniform: robe, robeEdge, mantleCol, sleeveCol, trousers, hose, and the trimmings (a colour, or null
  // for none): facing, hemBand, cuff, armband, belt, bracer, pauldron, skirtBand, mark ("stripe" | "chevron" | "diamond", in markCol)
  front: "open", robe: null, robeEdge: null, mantleCol: null, mantleSide: 1, collar: null, collarCol: null, sleeveCol: null,
  facing: null, hemBand: null, cuff: null, armband: null, belt: null, bracer: null, pauldron: null, skirtBand: null,
  mark: null, markCol: null, mantleTail: 0, trousers: null, hose: null, tallBoots: false, tunicLen: 1, pack: null,
  // a hat: "cap" | "biretta" | "felt" | "tricorn" | "hood" (worn up) | "coif" | "veil" | "circlet" | "bow" (a ribbon);
  // hatCol its cloth (null: the house colour, or the mantle's for a hood), hatTrim its band or trim (null: the metal)
  hat: null, hatCol: null, hatTrim: null,
  lining: 0x3c4868, liningDark: 0x2c3550,            // house colours
  metal: [0xc9a35a, 0x8d6c34], gem: 0x3a2140, cord: 0x7d2a2a, sash: 0x232a3d,
  lower: "trousers",                  // or "skirt" (long pleated hakama)
  height: 1, width: 1,
  faceSize: 2048, seed: 7,
};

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

function makeProtagonist() { return makeCharacter({}); }

function makeCharacter(look) {
  const L = Object.assign({}, CHARACTER_LOOK, look || {});
  if (L.face) { L.eyeSet = 0; L.eyeSize = 1; L.eyeTilt = 0; }    // a painted face (faces.js) has its eyes where the template put them
  const skinBase = new THREE.Color(L.skin);
  const tint = (c, r, g, b) => new THREE.Color(Math.min(1, c.r * r), Math.min(1, c.g * g), Math.min(1, c.b * b)).getHex();
  const C = Object.assign({}, ProtagonistColors, {
    skin: tint(skinBase, 1.06, 1.047, 1.07),
    lining: L.lining, liningDark: L.liningDark, gold: L.metal[0], goldDark: L.metal[1], gem: L.gem, cord: L.cord,
  });
  if (L.kimono != null) { C.kimono = L.kimono; C.kimonoDark = new THREE.Color(L.kimono).multiplyScalar(0.8).getHex(); }
  if (L.boots != null) C.boots = L.boots;
  if (L.robe != null) { C.robe = L.robe; C.robeEdge = new THREE.Color(L.robe).multiplyScalar(0.68).getHex(); }
  if (L.robeEdge != null) C.robeEdge = L.robeEdge;
  if (L.trousers != null) C.trousers = L.trousers;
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
  root.name = "Character";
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
  const strip = (parent, a, b, w, t, material, roll, segs) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const len = d.length();
    const m = add(parent, new THREE.BoxGeometry(w, len, t, 1, segs || 1, 1), material);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    if (roll) m.rotateY(roll);
    return m;
  };

  const v3s = (x, y, z) => new THREE.Vector3(x * 0.13, y * 0.13, z * 0.13);    // head units, scaled
  // ---------------------------------------------------------------
  // Skeleton (groups you can rotate)
  // ---------------------------------------------------------------
  const pelvis = new THREE.Group(); pelvis.position.y = 0.9; root.add(pelvis);
  const spine = new THREE.Group(); spine.position.y = 0.1; pelvis.add(spine);
  const neck = new THREE.Group(); neck.position.set(0, 0.47, 0.005); spine.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.225, 0.012); neck.add(head);

  // ---------------------------------------------------------------
  // Head: a hand-built mesh from cross-sections (see PROTAGONIST_HEAD_ROWS).
  // Shield-shaped face: wide to the cheeks, then a straight taper to a blunt
  // little chin. The look is painted rather than lit: the face texture also
  // glows a little (emissive) so the paint carries it and the lighting only
  // models it softly, and it takes no cast shadows from the hair.
  // ---------------------------------------------------------------
  const HS = 0.13; // head scale (head units -> metres); eyes at y = 0
  const headGeo = makeProtagonistHeadGeometry(L.jaw, L);
  const faceTex = makeCharacterFaceTexture(L);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex, color: 0xb4b4b4, emissive: 0xffffff, emissiveMap: faceTex, emissiveIntensity: 0.34, roughness: 0.9,
  });
  const skull = add(head, headGeo, faceMat);
  skull.scale.setScalar(HS);
  skull.receiveShadow = false;
  faceMat.userData.faceLook = L;                                // so a painted face can be laid on when it arrives (faces.js)
  faceMat.userData.facePainted = !!(faceTex.userData && faceTex.userData.painted);

  // Nose: barely a bridge, just a small soft tip with a peach flush
  {
    const v = [
      [0, -0.2, 0.725],        // 0 bridge top
      [-0.035, -0.23, 0.715],  // 1 bridge side L
      [0.035, -0.23, 0.715],   // 2 bridge side R
      [0, -0.385, 0.79],       // 3 tip
      [-0.1, -0.425, 0.715],   // 4 wing L
      [0.1, -0.425, 0.715],    // 5 wing R
      [0, -0.445, 0.745],      // 6 under
      [-0.055, -0.35, 0.752],  // 7 side L
      [0.055, -0.35, 0.752],   // 8 side R
    ];
    const tris = [0, 1, 7, 0, 7, 3, 0, 3, 8, 0, 8, 2, 1, 4, 7, 7, 4, 3, 2, 8, 5, 8, 3, 5, 4, 6, 3, 3, 6, 5];
    // painted by the face texture (front-projected like the face, which
    // has a peach flush where the nose sits)
    const pos = [], uv = [];
    const { span, yMin } = PROTAGONIST_FACE_UV;
    for (const i of tris) {
      pos.push(...v[i]);
      uv.push(0.5 + v[i][0] / span, (v[i][1] - yMin) / span);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    protagonistAutoSmooth(g, 80);
    // a bigger or smaller nose, longer or shorter, grown from the top of the bridge
    g.translate(0, 0.2, -0.725); g.scale(L.nose, L.nose * L.noseLen, Math.sqrt(L.nose)); g.translate(0, -0.2, 0.725);
    const nose = add(head, g, faceMat);
    nose.scale.setScalar(HS);
    nose.receiveShadow = false;
  }
  // Ears (mostly hidden under the hair)
  for (const s of [-1, 1]) {
    const ear = add(head, new THREE.SphereGeometry(1, 5, 4), M.skinFlat);
    ear.scale.set(0.05 * HS, 0.18 * HS, 0.11 * HS);
    ear.position.set(s * 0.72 * HS, -0.2 * HS, -0.08 * HS);
    ear.rotation.y = s * 0.4;
  }
  // Spectacles: wire rims (round, or half-moons) on a thin bridge, arms back to the ears
  if (L.specs) {
    const wire = mat(L.metal[1], { metalness: 0.6, roughness: 0.4 });
    const set = L.eyeSet || 0, half = L.specs === "half";
    for (const s of [-1, 1]) {
      const rim = add(head, new THREE.TorusGeometry(0.17 * (L.eyeSize || 1), 0.016, 4, 14, half ? Math.PI : Math.PI * 2), wire,
        s * (0.42 + set) * HS, (half ? -0.07 : -0.03) * HS, 0.8 * HS);
      rim.scale.setScalar(HS);
      if (half) rim.rotation.z = Math.PI;
      strip(head, v3s(s * (0.6 + set), -0.0, 0.74), v3s(s * 0.74, -0.06, 0.05), 0.003, 0.003, wire);
    }
    strip(head, v3s(-0.25 - set, 0.02, 0.8), v3s(0.25 + set, 0.02, 0.8), 0.0035, 0.0035, wire);
  }
  if (L.earring) {
    for (const s of [-1, 1]) {
      if (L.earring === "hoop") {
        const h = add(head, new THREE.TorusGeometry(0.065, 0.014, 4, 10), M.gold, s * 0.76 * HS, -0.46 * HS, -0.06 * HS);
        h.scale.setScalar(HS); h.rotation.y = Math.PI / 2;
      } else if (L.earring === "drop") {
        // a jewel on a short chain
        strip(head, v3s(s * 0.77, -0.37, -0.05), v3s(s * 0.78, -0.58, -0.05), 0.0022, 0.0022, M.goldDark);
        const d = add(head, new THREE.OctahedronGeometry(0.055 * HS, 0), M.gem, s * 0.78 * HS, -0.64 * HS, -0.05 * HS);
        d.scale.set(0.8, 1.4, 0.8);
      } else add(head, new THREE.SphereGeometry(0.035 * HS, 5, 4), M.gold, s * 0.77 * HS, -0.37 * HS, -0.05 * HS);
    }
  }

  // ---------------------------------------------------------------
  // Over the face: an eye patch, a half-mask, a velvet mask, a monocle,
  // pince-nez. Built on the face's own surface (faceAt, from the head's
  // cross-sections), so they sit on it whatever its shape.
  // ---------------------------------------------------------------
  if (L.facewear) {
    const side = L.faceSide < 0 ? -1 : 1, set = L.eyeSet || 0, ex = 0.42 + set;
    const faceZ = makeFaceSurface(L.jaw, L);
    // a point on the face (head units) stood out from it by `off`, along its normal
    const normalAt = (x, y) => {
      const e = 0.02;
      return new THREE.Vector3(-(faceZ(x + e, y) - faceZ(x - e, y)) / (2 * e), -(faceZ(x, y + e) - faceZ(x, y - e)) / (2 * e), 1).normalize();
    };
    // what a rigid thing laid on the face must clear: the highest of the face round the point (the head
    // mesh is faceted, so between its rows it can stand proud of the smooth height field), and the nose
    const nz = Math.sqrt(L.nose || 1), nw = 0.11 * (L.nose || 1);
    const clearZ = (x, y) => {
      let z = -9;
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) z = Math.max(z, faceZ(x + i * 0.035, y + j * 0.035));
      if (Math.abs(x) < nw + 0.04 && y < -0.15 && y > -0.5) {
        const t = Math.max(0, 1 - Math.max(0, Math.abs(x) - 0.02) / nw), u = 1 - Math.abs(y + 0.36) / 0.16;
        z = Math.max(z, 0.715 + (0.79 - 0.715) * nz * Math.max(0, Math.min(t, u)) + 0.01);
      }
      return z;
    };
    const onFace = (x, y, off) => new THREE.Vector3(x, y, clearZ(x, y)).addScaledVector(normalAt(x, y), off);
    // a ring of cloth or metal round a centre on the face: rIn(θ)..rOut(θ) (rIn null: filled)
    const facePlate = (cx, cy, rOut, rIn, off, material, n) => {
      n = n || 18;
      const pos = [];
      const P = (r, a) => onFace(cx + Math.cos(a) * r.x, cy + Math.sin(a) * r.y, off);
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
        const o0 = P(rOut(a0), a0), o1 = P(rOut(a1), a1);
        if (rIn) {
          const i0 = P(rIn(a0), a0), i1 = P(rIn(a1), a1);
          pos.push(i0, o0, o1, i0, o1, i1);
        } else pos.push(onFace(cx, cy, off), o0, o1);
      }
      const g = new THREE.BufferGeometry().setFromPoints(pos), nrm = [];
      for (const p of pos) { const n = normalAt(p.x, p.y); nrm.push(n.x, n.y, n.z); }     // smooth, like the face under it
      g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
      const m = add(head, g, material);
      m.scale.setScalar(HS);
      return m;
    };
    // an ellipse with a different reach each way: out (away from the nose), in, up, down
    const reach = (out, inn, up, down, sx) => (a) => {
      const c = Math.cos(a), s = Math.sin(a);
      const rx = (c * sx >= 0 ? out : inn), ry = s >= 0 ? up : down;
      const k = 1 / Math.sqrt((c * c) / (rx * rx) + (s * s) / (ry * ry));
      return { x: k, y: k };
    };
    const holeR = () => ({ x: 0.19 * (L.eyeSize || 1), y: 0.13 * (L.eyeSize || 1) });    // round the eye
    // a cord along the face from a to b (head units), stood off it
    const cordOver = (a, b, off, w, material, steps) => {
      steps = steps || 4;
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, p = onFace(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, off).multiplyScalar(HS);
        if (prev) strip(head, prev, p, w, w * 0.5, material);
        prev = p;
      }
    };
    const fw = L.facewear;
    if (fw === "patch") {
      // black leather over one eye, its strings over the brow and back past the ear
      const leather = mat(0x17141a, { roughness: 0.6, flatShading: false });
      facePlate(side * ex, -0.02, reach(0.22, 0.2, 0.2, 0.19, side), null, 0.05, leather, 12);
      cordOver([side * (ex - 0.14), 0.13], [-side * 0.72, 0.62], 0.035, 0.007, leather, 5);
      cordOver([side * (ex + 0.18), 0.05], [side * 0.76, 0.2], 0.035, 0.007, leather, 2);
    } else if (fw === "halfmask") {
      // one half of the face behind a mask of the house metal, from the brow to the cheekbone
      facePlate(side * ex, 0.02, reach(0.34, 0.46, 0.54, 0.6, side), holeR, 0.05, mat(C.gold, { flatShading: false, metalness: 0.55, roughness: 0.4 }), 22);
    } else if (fw === "domino") {
      // a velvet mask across both eyes, its wings swept up
      const velvet = mat(L.faceCol != null ? L.faceCol : 0x1d1820, { roughness: 0.95, flatShading: false });
      for (const s of [-1, 1]) {
        const out = (a) => { const r = reach(0.36, 0.45, 0.24, 0.2, s)(a), c = Math.cos(a) * s, sn = Math.sin(a);
          const wing = c > 0 && sn > 0 ? 1 + 0.45 * Math.pow(Math.max(0, c * sn * 2), 3) : 1; return { x: r.x * wing, y: r.y * wing }; };
        facePlate(s * ex, 0.02, out, holeR, 0.045 + (s > 0 ? 0.004 : 0), velvet);
      }
    } else if (fw === "monocle") {
      // one round glass rim in the eye, its chain down past the jaw
      const ring = add(head, new THREE.TorusGeometry(0.2 * (L.eyeSize || 1), 0.022, 4, 14), M.gold);
      ring.position.copy(onFace(side * ex, -0.02, 0.09)).multiplyScalar(HS); ring.scale.setScalar(HS);
      ring.rotation.y = side * 0.2;
      cordOver([side * (ex + 0.16), -0.14], [side * 0.6, -0.95], 0.06, 0.0028, M.goldDark, 4);
    } else if (fw === "pincenez") {
      // two little oval rims pinched on the nose, a black ribbon hanging from one
      const wire = mat(L.metal[1], { metalness: 0.6, roughness: 0.4 });
      for (const s of [-1, 1]) {
        const rim = add(head, new THREE.TorusGeometry(0.15 * (L.eyeSize || 1), 0.016, 4, 12), wire);
        rim.position.copy(onFace(s * (ex - 0.02), -0.08, 0.1)).multiplyScalar(HS); rim.scale.set(HS, HS * 0.78, HS);
        rim.rotation.y = s * 0.15;
      }
      const a = onFace(-0.2 - set, -0.04, 0.11).multiplyScalar(HS), b = onFace(0.2 + set, -0.04, 0.11).multiplyScalar(HS);
      const mid = onFace(0, 0.02, 0.14).multiplyScalar(HS);
      strip(head, a, mid, 0.0035, 0.0035, wire); strip(head, mid, b, 0.0035, 0.0035, wire);
      cordOver([side * (ex + 0.15), -0.12], [side * 0.62, -0.9], 0.05, 0.004, mat(0x141216), 3);
    }
  }

  // ---------------------------------------------------------------
  // Hair: flat, hard-edged plates like carved wood, each a hand-placed
  // polyline that bends in sharp kinks and ends in a point. The front plates
  // face the viewer: a jagged wall rising off a parting to two peaks, a big
  // curtain sweeping across the forehead, one thin zig-zag strand, and curls
  // flicking out beside the cheeks. Each plate is folded down the middle
  // (one half lighter, one darker) and carries a streaked texture along its
  // length. More plates round the sides, top and back give it volume from
  // every angle, over a dark base shell.
  // ---------------------------------------------------------------
  const hair = new THREE.Group();
  hair.scale.setScalar(HS);
  head.add(hair);
  const hairTex = characterHairTexture();
  const hairCol = new THREE.Color(L.hair).multiplyScalar(1 / 0.8);
  hairCol.r = Math.min(1, hairCol.r); hairCol.g = Math.min(1, hairCol.g); hairCol.b = Math.min(1, hairCol.b);
  const hairMat = new THREE.MeshStandardMaterial({ map: hairTex, color: hairCol, vertexColors: true, flatShading: true, roughness: 0.85, side: THREE.DoubleSide });
  {
    // Base shell over the skull (pushed inside the head at the face)
    const g = new THREE.SphereGeometry(1, 12, 9);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i) * 0.9, y = p.getY(i) * 0.9 + 0.28, z = p.getZ(i) * 0.98 - 0.14;
      // keep the face clear, but not the temples (above the eyes, out to the sides), where the
      // scalp would otherwise show between the fringe and the hair over the ears
      const temple = Math.abs(x) > 0.5 && y > 0.22;
      if (y < 0.8 && z > (temple ? 0.1 + (Math.abs(x) - 0.5) * 0.9 : 0.1)) z = temple ? 0.1 + (Math.abs(x) - 0.5) * 0.9 : 0.1;
      if (z < -0.2 && y < -0.1) {                    // at the back, hang down over the nape
        y = -0.1 + (y + 0.1) * 1.9; x *= 0.86;
      } else if (y < -0.45) y = -0.45 + (y + 0.45) * 0.4;
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    const cols = [];
    for (let i = 0; i < p.count; i++) cols.push(0.42, 0.42, 0.42);
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    add(hair, g, hairMat);
  }
  const hairCentre = new THREE.Vector3(0, 0.2, -0.1);
  // pts: the plate's centre line (head units); w: full width; o.face: which
  // way its flat side looks (default: outward from the head); o.widths: width
  // multiplier at each point (default: leaf shape ending in a point)
  const mirror = L.hairFlip ? -1 : 1;     // a mirrored style is a different-looking person
  const plate = (pts, w, o) => {
    o = Object.assign({}, o || {});
    if (mirror < 0) {
      pts = pts.map(a => [-a[0], a[1], a[2]]);
      if (o.face) o.face = [-o.face[0], o.face[1], o.face[2]];
      o.flip = o.flip ? 0 : 1;
    }
    const P3 = pts.map(a => new THREE.Vector3(a[0], a[1], a[2]));
    const n = P3.length;
    const widths = o.widths || P3.map((_, i) => i === 0 ? 0.75 : i === n - 1 ? 0 : i === n - 2 && n > 3 ? 0.8 : 1);
    const h = (o.h === undefined ? 0.08 : o.h) * w, th = o.t === undefined ? 0.07 : o.t;
    const lens = [0];
    for (let i = 1; i < n; i++) lens.push(lens[i - 1] + P3[i].distanceTo(P3[i - 1]));
    const rings = P3.map((pt, i) => {
      const tan = new THREE.Vector3().subVectors(P3[Math.min(i + 1, n - 1)], P3[Math.max(i - 1, 0)]).normalize();
      const out = o.face ? new THREE.Vector3(o.face[0], o.face[1], o.face[2]) : pt.clone().sub(hairCentre);
      out.addScaledVector(tan, -out.dot(tan)).normalize();
      const side = new THREE.Vector3().crossVectors(tan, out).normalize();
      const ww = w * 0.5 * widths[i], k = Math.max(widths[i], 0.001);
      return {
        L: pt.clone().addScaledVector(side, ww), M: pt.clone().addScaledVector(out, h * Math.min(k, 1)),
        R: pt.clone().addScaledVector(side, -ww), B: pt.clone().addScaledVector(out, -th * Math.min(k, 1)),
        v: lens[i] / lens[n - 1],
      };
    });
    const pos = [], col = [], uv = [];
    const quad = (a, ua, b, ub, c, uc, d, ud, va, vb, shade) => {
      // a,b on ring i (v = va); d,c on ring i+1 (v = vb)
      for (const [pt, u, v] of [[a, ua, va], [b, ub, va], [c, uc, vb], [a, ua, va], [c, uc, vb], [d, ud, vb]]) {
        pos.push(pt.x, pt.y, pt.z); uv.push(u, v);
        const s = shade * (0.62 + 0.38 * v); // darker at the root
        col.push(s, s, s);
      }
    };
    const flip = o.flip ? 1 : 0;
    for (let i = 0; i < n - 1; i++) {
      const A = rings[i], B = rings[i + 1];
      quad(A.L, 0, A.M, 0.5, B.M, 0.5, B.L, 0, A.v, B.v, flip ? 0.74 : 1);     // lit half
      quad(A.M, 0.5, A.R, 1, B.R, 1, B.M, 0.5, A.v, B.v, flip ? 1 : 0.74);     // shaded half
      quad(A.R, 1, A.B, 0.5, B.B, 0.5, B.R, 1, A.v, B.v, 0.4);                 // underside
      quad(A.B, 0.5, A.L, 0, B.L, 0, B.B, 0.5, A.v, B.v, 0.4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return add(hair, g, hairMat);
  };

  // Each style is a set of plates. "tousled" is the protagonist's.
  const pk = (pts) => pts.map(([x, y, z]) => [x, y > 0.86 ? 0.86 + (y - 0.86) * L.peaks : y, z]);
  const tousledFront = () => {
    // the wall of hair rising off the parting to two jagged peaks
    plate(pk([[0.12, 0.86, 0.62], [-0.04, 1.3, 0.52], [-0.15, 1.72, 0.36]]), 0.62, { face: [0, 0.35, 1] });
    plate(pk([[0.0, 0.9, 0.6], [-0.35, 1.15, 0.5], [-0.62, 1.1, 0.4], [-0.82, 0.9, 0.28]]), 0.5, { face: [-0.2, 0.4, 1], flip: 1 });
    plate(pk([[0.22, 0.88, 0.6], [0.4, 1.18, 0.5], [0.53, 1.42, 0.36]]), 0.46, { face: [0.1, 0.35, 1], flip: 1 });
    plate(pk([[0.3, 0.9, 0.56], [0.62, 1.06, 0.44], [0.9, 0.9, 0.3], [1.1, 0.66, 0.16]]), 0.46, { face: [0.3, 0.4, 1] });
    // fringe: big curtain sweeping left, thin zig-zag strand, right curtain
    plate([[0.14, 0.92, 0.66], [-0.3, 0.68, 0.76], [-0.76, 0.46, 0.62], [-1.24, 0.46, 0.34]], 0.6, { face: [-0.15, 0.2, 1] });
    plate([[0.2, 0.88, 0.7], [0.3, 0.62, 0.76], [0.16, 0.5, 0.76], [0.4, 0.27, 0.72]], 0.16, { face: [0, 0, 1], widths: [0.9, 1, 0.8, 0] });
    plate([[0.4, 0.94, 0.62], [0.62, 0.72, 0.7], [0.74, 0.46, 0.62], [0.74, 0.2, 0.54]], 0.56, { face: [0.2, 0.1, 1], flip: 1 });
  };
  // locks over the temples, between the fringe and the hair over the ears
  const temples = () => {
    for (const sx of [-1, 1]) {
      plate([[sx * 0.55, 1.0, 0.5], [sx * 0.8, 0.7, 0.42], [sx * 0.9, 0.35, 0.3], [sx * 0.94, 0.02, 0.2]], 0.48, { face: [sx * 0.8, 0.2, 0.6], flip: sx < 0 ? 1 : 0 });
    }
  };
  const curls = () => {
    // curls flicking out beside the cheeks (viewer's left, then right)
    plate([[-0.8, 0.7, 0.3], [-1.1, 0.5, 0.24], [-1.3, 0.3, 0.14]], 0.4, { face: [-0.6, 0.2, 1], flip: 1 });
    plate([[-0.74, 0.46, 0.42], [-0.98, 0.16, 0.42], [-1.22, -0.04, 0.34], [-1.48, -0.12, 0.22]], 0.4, { face: [-0.5, 0, 1] });
    plate([[-0.78, 0.22, 0.36], [-0.96, -0.16, 0.38], [-1.08, -0.42, 0.32], [-1.2, -0.55, 0.24]], 0.4, { face: [-0.5, 0, 1], flip: 1 });
    plate([[-0.72, -0.02, 0.3], [-0.86, -0.42, 0.34], [-0.84, -0.76, 0.28]], 0.32, { face: [-0.4, 0, 1] });
    plate([[0.8, 0.6, 0.36], [1.0, 0.4, 0.34], [1.23, 0.16, 0.24]], 0.4, { face: [0.5, 0, 1] });
    plate([[0.8, 0.32, 0.34], [1.0, -0.04, 0.34], [1.2, -0.28, 0.28], [1.38, -0.34, 0.18]], 0.4, { face: [0.5, 0, 1], flip: 1 });
    plate([[0.76, -0.04, 0.28], [0.92, -0.44, 0.3], [0.98, -0.78, 0.24]], 0.32, { face: [0.4, 0, 1] });
  };
  // volume over the ears, the top and the back (facing outward); k < 1 cuts it shorter
  const volume = (k) => {
    const cut = (pts) => pts.map(([x, y, z]) => [x, y < 0.3 ? 0.3 + (y - 0.3) * k : y, z]);
    for (const sx of [-1, 1]) {
      const f = sx < 0 ? 1 : 0;
      plate(cut([[sx * 0.9, 0.75, 0.05], [sx * 1.05, 0.3, 0.0], [sx * 1.08, -0.15, -0.02], [sx * 1.25, -0.45, -0.08]]), 0.55, { flip: f });
      plate(cut([[sx * 0.85, 0.7, -0.4], [sx * 1.0, 0.25, -0.45], [sx * 1.02, -0.2, -0.45], [sx * 1.18, -0.5, -0.5]]), 0.55, { flip: 1 - f });
      plate([[sx * 0.45, 1.1, 0.2], [sx * 0.8, 1.18, -0.05], [sx * 1.0, 0.98, -0.25]], 0.5, { flip: f });
      plate([[sx * 0.35, 1.1, -0.1], [sx * 0.6, 1.3, -0.4], [sx * 0.7, 1.25, -0.75]], 0.55, { flip: 1 - f });
      plate(cut([[sx * 0.45, 0.8, -0.85], [sx * 0.52, 0.2, -1.0], [sx * 0.55, -0.25, -0.92], [sx * 0.68, -0.5, -1.0]]), 0.58, { flip: f });
      plate(cut([[sx * 0.7, 0.95, -0.55], [sx * 0.88, 0.45, -0.72], [sx * 0.92, -0.05, -0.72], [sx * 1.05, -0.4, -0.78]]), 0.55, { flip: 1 - f });
    }
    plate([[0, 1.12, 0.1], [-0.1, 1.45, -0.2], [-0.05, 1.5, -0.55]], 0.6);
    plate(cut([[0, 0.8, -0.95], [0, 0.25, -1.1], [0, -0.25, -1.02], [0.04, -0.55, -1.12]]), 0.6);
  };
  // combed straight back from the hairline, one strand escaping
  const sweptTop = () => {
    for (const x of [-0.56, -0.2, 0.18, 0.54]) {
      plate([[x * 0.9, 0.86, 0.62], [x, 1.2, 0.36], [x * 1.05, 1.3, -0.1], [x * 1.05, 1.1, -0.62], [x, 0.62, -0.96]], 0.5, { flip: x < 0 ? 1 : 0 });
    }
    plate([[0.3, 0.92, 0.66], [0.42, 0.66, 0.76], [0.34, 0.4, 0.76]], 0.14, { face: [0, 0, 1], widths: [0.9, 1, 0] });
  };
  const style = L.hairStyle;
  if (style === "swept") {
    sweptTop(); volume(0.85);
  } else if (style === "crop") {
    // short and neat: a row of little points along the hairline
    for (const [x, len] of [[-0.62, 0.2], [-0.32, 0.27], [0, 0.22], [0.3, 0.3], [0.6, 0.2]]) {
      plate([[x, 0.98, 0.58], [x * 1.08 + 0.06, 0.98 - len, 0.7]], 0.44, { face: [x * 0.4, 0.3, 1] });
    }
    volume(0.45);
  } else if (style === "long") {
    // parted in the middle, curtains framing the face, falling to the shoulders
    for (const sx of [-1, 1]) {
      const f = sx < 0 ? 1 : 0;
      plate([[sx * 0.04, 1.0, 0.64], [sx * 0.45, 0.8, 0.74], [sx * 0.78, 0.34, 0.62], [sx * 0.9, -0.4, 0.46], [sx * 0.95, -1.3, 0.3], [sx * 0.98, -2.0, 0.18]],
        0.55, { face: [sx * 0.35, 0.15, 1], flip: f, widths: [0.75, 1, 1, 1, 0.9, 0] });
      plate([[sx * 0.95, 0.7, 0.0], [sx * 1.1, -0.1, -0.08], [sx * 1.15, -1.1, -0.14], [sx * 1.15, -2.1, -0.2]], 0.62, { flip: 1 - f });
      plate([[sx * 0.55, 0.85, -0.85], [sx * 0.62, -0.2, -1.06], [sx * 0.64, -1.2, -1.06], [sx * 0.62, -2.2, -0.98]], 0.64, { flip: f });
    }
    plate([[0, 0.8, -0.95], [0, -0.2, -1.12], [0, -1.2, -1.1], [0, -2.25, -1.0]], 0.64);
    volume(1);
  } else if (style === "bob") {
    // a blunt fringe and a straight cut at the jaw
    for (const x of [-0.6, -0.3, 0, 0.3, 0.6]) {
      plate([[x * 0.85, 0.98, 0.6], [x, 0.66, 0.74], [x * 1.04, 0.36, 0.73]], 0.42, { face: [x * 0.5, 0.1, 1], widths: [0.85, 1, 0.95] });
      // and the crown, smooth from the fringe back
      plate([[x * 0.85, 0.92, 0.62], [x * 0.95, 1.22, 0.3], [x * 0.95, 1.28, -0.2], [x * 0.9, 1.05, -0.7]], 0.48, { flip: x < 0 ? 1 : 0, widths: [1, 1, 1, 0.6] });
    }
    for (const sx of [-1, 1]) {
      const f = sx < 0 ? 1 : 0;
      plate([[sx * 0.66, 0.9, 0.48], [sx * 0.88, 0.3, 0.44], [sx * 0.92, -0.4, 0.36], [sx * 0.9, -0.88, 0.3]], 0.5, { face: [sx * 0.6, 0, 1], flip: f, widths: [0.8, 1, 1, 0.9] });
      plate([[sx * 0.92, 0.75, -0.1], [sx * 1.08, 0.0, -0.15], [sx * 1.08, -0.85, -0.2]], 0.66, { flip: 1 - f, widths: [0.8, 1, 0.95] });
      plate([[sx * 0.55, 0.85, -0.85], [sx * 0.66, 0.0, -1.05], [sx * 0.66, -0.85, -1.0]], 0.66, { flip: f, widths: [0.8, 1, 0.95] });
    }
    plate([[0, 0.8, -0.95], [0, 0.0, -1.12], [0, -0.85, -1.08]], 0.66, { widths: [0.8, 1, 0.95] });
    volume(0.9);
  } else if (style === "braid") {
    // drawn back hard, and one long braid down the back
    sweptTop(); volume(0.45);
    const tie = mat(L.cord);
    let y = 0.45;
    for (let k = 0; k < 9; k++) {
      const r = 0.2 - k * 0.012;
      const lump = add(hair, new THREE.SphereGeometry(r, 5, 4), hairMat, (k % 2 ? 0.05 : -0.05), y, -1.12 - Math.min(k, 3) * 0.05);
      lump.scale.set(1, 1.35, 0.8); lump.rotation.set(0, k % 2 ? 0.5 : -0.5, k % 2 ? 0.35 : -0.35);
      const cs = []; for (let i = 0; i < lump.geometry.attributes.position.count; i++) cs.push(0.85, 0.85, 0.85);
      lump.geometry.setAttribute("color", new THREE.Float32BufferAttribute(cs, 3));
      y -= r * 2.2;
    }
    add(hair, new THREE.BoxGeometry(0.16, 0.1, 0.16), tie, 0, y + 0.1, -1.28);
    plate([[0, y + 0.05, -1.28], [0.04, y - 0.25, -1.3], [0, y - 0.45, -1.25]], 0.3, { face: [0, 0, -1] });
  } else if (style === "tail") {
    // swept back and tied
    sweptTop(); volume(0.5);
    plate([[0, 0.55, -1.02], [0.02, 0.2, -1.3], [0.05, -0.5, -1.44], [0.02, -1.4, -1.38], [0, -2.0, -1.26]], 0.44, { face: [0, 0, -1] });
    plate([[0, 0.5, -1.0], [-0.08, 0.1, -1.26], [-0.1, -0.7, -1.34], [-0.06, -1.6, -1.26]], 0.32, { face: [-0.3, 0, -1], flip: 1 });
    add(hair, new THREE.BoxGeometry(0.3, 0.14, 0.24), mat(L.cord), 0, 0.42, -1.12);
  } else {
    tousledFront(); temples(); curls(); volume(1);
  }

  // ---------------------------------------------------------------
  // Hats (head units, in the hair group, so they turn and nod with the
  // head). Under a hat the hair is pressed in (tuck) so no style pokes
  // through: into the crown for a hat, into the cloth for a hood or coif,
  // under the band for a circlet. Then the hat goes on over it.
  // ---------------------------------------------------------------
  const hat = L.hat;
  const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // press the hair inside an ellipsoid (centre c, radii r), from height y0 up (fading in over `fade`)
  // or, with `band`, only round a ring at y0 (tilted forward by `tilt`) about that tall
  const tuck = (c, r, y0, fade, band, tilt) => {
    const v = new THREE.Vector3();
    for (const m of hair.children) {
      if (!m.isMesh) continue;
      const g = m.geometry, p = g.attributes.position;
      if (!m.userData.baked) {      // the braid's lumps and the ties are placed; bake that in first
        m.updateMatrix(); g.applyMatrix4(m.matrix);
        m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); m.userData.baked = true;
      }
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const dx = (v.x - c[0]) / r[0], dy = (v.y - c[1]) / r[1], dz = (v.z - c[2]) / r[2];
        let w, d;
        if (band) {
          const at = y0 - (tilt || 0) * (v.z - c[2]);
          w = 1 - smoothstep(band * 0.4, band, Math.abs(v.y - at)); d = Math.sqrt(dx * dx + dz * dz);
          if (w <= 0 || d <= 1) continue;
          v.x = c[0] + (v.x - c[0]) / (1 + (d - 1) * w); v.z = c[2] + (v.z - c[2]) / (1 + (d - 1) * w);
        } else {
          w = smoothstep(y0, y0 + fade, v.y); d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (w <= 0 || d <= 1) continue;
          const k = 1 / (1 + (d - 1) * w);
          v.set(c[0] + (v.x - c[0]) * k, c[1] + (v.y - c[1]) * k, c[2] + (v.z - c[2]) * k);
        }
        p.setXYZ(i, v.x, v.y, v.z);
      }
      p.needsUpdate = true;
      g.computeVertexNormals();
    }
  };
  // a cowl of cloth round the head (hood, coif, veil): rings from the top down, each
  // [y, radius, how far round from the front it opens (radians), z shift]; lined inside
  const cowl = (rings, cz, colOut, colIn, parent) => {
    const N = 12, pos = [], idx = [];
    for (const [y, rad, a, dz] of rings) {
      for (let j = 0; j <= N; j++) {
        const th = a + (Math.PI * 2 - 2 * a) * j / N;
        pos.push(Math.sin(th) * rad, y, cz + (dz || 0) + Math.cos(th) * rad);
      }
    }
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < N; j++) {
        const a = i * (N + 1) + j, b = a + 1, c = a + N + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    add(parent || hair, g, mat(colOut));
    add(parent || hair, g.clone(), mat(colIn, { side: THREE.BackSide }));
  };
  const hatCol = L.hatCol != null ? L.hatCol : C.lining;
  const hoodCol = L.hatCol != null ? L.hatCol : L.mantle !== "none" && L.mantleCol != null ? L.mantleCol : C.lining;
  const shade = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
  const trim = L.hatTrim != null ? mat(L.hatTrim) : M.gold;
  const CROWN = [[0, 0.62, -0.2], [0.95, 0.62, 1.0]];          // the hair is pressed inside this under a hat
  if (hat === "cap" || hat === "biretta" || hat === "felt" || hat === "tricorn") tuck(CROWN[0], CROWN[1], 0.5, 0.3);
  // the band of a hat sits round the head at y = 0.85, a little behind the centre
  const band = new THREE.Group();
  band.position.set(0, 0.85, -0.2);
  if (hat) hair.add(band);
  if (hat === "cap") {
    // a soft cap worn aslant, a jewel pinned at the front
    const hm = mat(hatCol);
    const cap = add(band, new THREE.SphereGeometry(1, 9, 5), hm, 0.08 * mirror, 0.36, 0);
    cap.scale.set(1.08, 0.42, 1.08); cap.rotation.set(0.1, 0, -0.2 * mirror);
    add(band, new THREE.CylinderGeometry(0.97, 1.0, 0.2, 9, 1, true), mat(shade(hatCol, 0.7), { side: THREE.DoubleSide }), 0.02 * mirror, 0.1, 0).rotation.set(0.08, 0, -0.06 * mirror);
    add(band, new THREE.OctahedronGeometry(0.1, 0), M.gold, -0.62 * mirror, 0.24, 0.72);
  } else if (hat === "biretta") {
    // a scholar's square cap: a round band, a square crown, three ridges and a tuft
    const hm = mat(hatCol), dk = mat(shade(hatCol, 0.75));
    add(band, new THREE.CylinderGeometry(0.98, 1.0, 0.3, 9), dk, 0, 0.12, 0).scale.z = 1.04;
    const top = add(band, new THREE.CylinderGeometry(1.0, 1.24, 0.26, 4), hm, 0, 0.38, 0);
    top.rotation.y = Math.PI / 4; top.scale.z = 1.02;
    for (const x of [-0.46, 0, 0.46]) {
      const fin = add(band, new THREE.CylinderGeometry(0.4, 0.4, 0.1, 8, 1, false, -Math.PI / 2, Math.PI), hm, x, 0.5, 0);
      fin.rotation.order = "YXZ"; fin.rotation.set(-Math.PI / 2, Math.PI / 2, 0); fin.scale.set(1, 0.7, 1);
    }
    add(band, new THREE.OctahedronGeometry(0.15, 0), L.hatTrim != null ? trim : mat(C.lining), 0, 0.6, 0).scale.y = 0.8;
  } else if (hat === "felt") {
    // a wide-brimmed felt hat, a band round it
    const hm = mat(hatCol);
    add(band, new THREE.CylinderGeometry(0.78, 0.99, 0.72, 9), hm, 0, 0.36, 0).scale.z = 1.05;
    const top = add(band, new THREE.SphereGeometry(0.78, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 0.72, 0);
    top.scale.set(1, 0.18, 1.05);
    add(band, new THREE.CylinderGeometry(1.0, 1.01, 0.14, 9, 1, true), trim, 0, 0.1, 0).scale.z = 1.05;
    const brim = add(band, new THREE.CylinderGeometry(1.62, 1.62, 0.05, 14), mat(shade(hatCol, 0.85)), 0, 0.0, 0.04);
    brim.rotation.x = 0.07; brim.scale.z = 1.02;
  } else if (hat === "tricorn") {
    // the brim turned up in three corners (one to the front), edged in the metal
    const hm = mat(hatCol);
    const dome = add(band, new THREE.SphereGeometry(1, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 0.05, 0);
    dome.scale.set(0.99, 0.55, 1.04);
    const g = new THREE.CylinderGeometry(1, 1, 0.42, 6, 1, true), p = g.attributes.position;
    const edge = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.round(Math.atan2(x, z) / (Math.PI / 3));
      const corner = ((k % 2) + 2) % 2 === 0, up = y > 0;
      const r = up ? (corner ? 1.58 : 1.12) : (corner ? 1.24 : 1.0), lift = up ? (corner ? 0.2 : -0.04) : 0;
      const len = Math.hypot(x, z);
      p.setXYZ(i, x / len * r, y + lift, z / len * r * 1.03);
      if (up) edge[(k + 6) % 6] = new THREE.Vector3(x / len * r, y + 0.21 + lift, z / len * r * 1.03);
    }
    g.computeVertexNormals();
    add(band, g, mat(shade(hatCol, 0.9), { side: THREE.DoubleSide }), 0, 0.21, 0);
    for (let k = 0; k < 6; k++) if (edge[k] && edge[(k + 1) % 6]) strip(band, edge[k], edge[(k + 1) % 6], 0.07, 0.05, trim);
    add(band, new THREE.OctahedronGeometry(0.13, 0), mat(hatCol !== C.lining ? C.lining : C.underCollar), 0.95 * mirror, 0.32, 0.6).scale.z = 0.5;   // a cockade
  } else if (hat === "hood") {
    // the hood worn up, in the mantle's colour (or the hat's, over no mantle), its point falling back
    const hc = hoodCol;
    tuck([0, 0.3, -0.22], [1.0, 1.12, 1.0], -1.1, 0.3);
    // and below that, whatever hangs down (long hair, a braid, a tail) is gathered in under the cloth:
    // pressed inside a column narrower than the hood, and drawn up short of its hem
    for (const m of hair.children) {
      if (!m.isMesh) continue;
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const w = 1 - smoothstep(-0.2, 0.5, y);
        if (w <= 0) continue;
        const dz = z + 0.22, d = Math.hypot(x, dz), lim = 0.98;
        if (d > lim) { const k = 1 / (1 + (d / lim - 1) * w); x *= k; z = -0.22 + dz * k; }
        if (y < -1.3) y = -1.3 + (y + 1.3) * 0.25;
        p.setXYZ(i, x, y, z);
      }
      p.needsUpdate = true; m.geometry.computeVertexNormals();
    }
    // closed over the crown, the face opening arching up to the brow
    cowl([[1.52, 0, 0, -0.45], [1.42, 0.5, 0, -0.25], [1.22, 0.92, 0, -0.08], [1.02, 1.1, 0.3, -0.02], [0.8, 1.16, 0.62, 0], [0.4, 1.21, 0.86, 0],
      [-0.2, 1.21, 0.98, 0], [-0.8, 1.17, 1.0, 0], [-1.3, 1.12, 0.95, -0.04], [-1.75, 0.98, 0.95, -0.1]], -0.22, hc, shade(hc, 0.45));
    // (below the jaw it goes into the capelet over the shoulders, which hangs from the body, not the head)
  } else if (hat === "coif") {
    // a close linen coif over the crown and the ears, the hair escaping below
    tuck([0, 0.3, -0.18], [0.95, 0.92, 0.94], -0.55, 0.3);
    cowl([[1.3, 0, 0.3, -0.22], [1.22, 0.58, 0.34, -0.1], [1.02, 0.92, 0.5, 0], [0.7, 1.03, 0.74, 0], [0.3, 1.04, 0.96, 0],
      [-0.15, 0.99, 1.12, 0], [-0.55, 0.92, 1.28, 0.04]], -0.18, hatCol, shade(hatCol, 0.8));
  } else if (hat === "veil") {
    // a dark veil falling from the crown behind, under a thin band of the metal
    tuck(CROWN[0], [0.98, 0.66, 1.02], 0.5, 0.3);
    cowl([[1.32, 0, 1.25, -0.2], [1.25, 0.58, 1.25, -0.1], [1.02, 0.98, 1.32, 0], [0.6, 1.12, 1.4, 0], [-0.2, 1.17, 1.46, 0],
      [-1.0, 1.27, 1.5, -0.05], [-1.8, 1.48, 1.55, -0.12]], -0.2, hatCol, shade(hatCol, 0.6));
    const ring = add(hair, new THREE.TorusGeometry(1, 0.035, 4, 18).rotateX(Math.PI / 2).scale(0.99, 1, 1.03), trim, 0, 0.88, -0.2);
    ring.rotation.x = 0.12;
  } else if (hat === "circlet") {
    // a fillet of the metal round the brow, over the hair, a stone at the front
    tuck([0, 0.76, -0.16], [0.86, 1, 0.92], 0.76, 0, 0.4, 0.16);
    const ring = add(hair, new THREE.TorusGeometry(1, 0.04, 4, 18).rotateX(Math.PI / 2).scale(0.89, 1, 0.95), trim, 0, 0.76, -0.16);
    ring.rotation.x = 0.16;
    add(hair, new THREE.OctahedronGeometry(0.09, 0), M.gem, 0, 0.63, 0.8).scale.set(1, 1.3, 0.6);
  } else if (hat === "bow") {
    const hm = mat(hatCol);
    const at = style === "tail" ? [0.42, -1.2] : style === "braid" ? [0.62, -1.16] : [0.72, -1.14];
    for (const sx of [-1, 1]) {
      const wing = add(hair, new THREE.OctahedronGeometry(0.3, 0), hm, sx * 0.3, at[0] + 0.03, at[1] - 0.05);
      wing.scale.set(1, 0.62, 0.3); wing.rotation.z = sx * 0.35;
      const end = add(hair, new THREE.BoxGeometry(0.14, 0.5, 0.04), hm, sx * 0.14, at[0] - 0.3, at[1] - 0.06);
      end.rotation.z = sx * 0.3;
    }
    add(hair, new THREE.BoxGeometry(0.16, 0.18, 0.14), hm, 0, at[0], at[1] - 0.06);
  }

  // ---------------------------------------------------------------
  // Neck
  // ---------------------------------------------------------------
  add(neck, new THREE.CylinderGeometry(0.027, 0.034, 0.24, 8), new THREE.MeshStandardMaterial({ color: tint(skinBase, 0.973, 0.935, 0.955), roughness: 0.8 }), 0, 0.06, -0.008);

  // ---------------------------------------------------------------
  // Torso: kimono, collars, over-robe, mantle, clasps
  // ---------------------------------------------------------------
  const torsoGeo = new THREE.CylinderGeometry(0.155, 0.13, 0.5, 10, 2);
  torsoGeo.scale(1, 1, 0.68);
  add(spine, torsoGeo, M.kimono, 0, 0.22, 0);
  const DRAPE = 0.6;          // how far the front of the robe and skirts follows the legs (see GW.build.skinRig)
  const shoulders = add(spine, new THREE.SphereGeometry(0.16, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), M.kimono, 0, 0.42, 0);
  shoulders.scale.set(1.0, 0.4, 0.55);
  shoulders.material = L.front === "tabard" ? M.robe : M.robeEdge;
  // kimono sloping up from the shoulders to the neck (no flat shelf)
  const slopeGeo = new THREE.CylinderGeometry(0.044, 0.155, 0.08, 10, 1, true);
  slopeGeo.scale(1, 1, 0.68);
  add(spine, slopeGeo, M.kimono, 0, 0.49, 0);
  // white under-collar ring round the base of the neck
  add(spine, new THREE.CylinderGeometry(0.034, 0.046, 0.07, 9, 1, true, 0.5, Math.PI * 2 - 1.0), mat(C.underCollar, { side: THREE.DoubleSide }), 0, 0.52, 0.0);
  // Sash at the waist
  const sashGeo = new THREE.CylinderGeometry(0.138, 0.135, 0.075, 10);
  sashGeo.scale(1, 1, 0.72);
  add(spine, sashGeo, mat(L.sash), 0, 0.02, 0);
  if (L.lower === "skirt") {
    // long pleated hakama, nearly to the ankle
    const hk = new THREE.CylinderGeometry(0.14, 0.27, 0.78, 12, 1, true);
    hk.scale(1, 1, 0.78);
    add(pelvis, hk, mat(C.trousers, { side: THREE.DoubleSide }), 0, -0.36, 0).userData.drape = DRAPE;
    if (L.skirtBand != null) {
      // a band of colour above the hem
      const hb = new THREE.CylinderGeometry(0.248, 0.262, 0.07, 12, 1, true);
      hb.scale(1, 1, 0.78);
      add(pelvis, hb, mat(L.skirtBand), 0, -0.665, 0).userData.drape = DRAPE;
    }
  } else {
    // kimono skirt down to the knee (under the robe), or shorter under a short coat
    const sk = L.tunicLen || 1;
    const skirtGeo = new THREE.CylinderGeometry(0.135, 0.135 + 0.055 * sk, 0.42 * sk, 10, 1, true);
    skirtGeo.scale(1, 1, 0.75);
    add(pelvis, skirtGeo, mat(C.kimono, { side: THREE.DoubleSide }), 0, 0.08 - 0.21 * sk, 0).userData.drape = DRAPE;
  }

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

  // Over-robe: an open-front flared coat with a slate-blue lining; or (L.front) closed down the
  // front, a gown, or cut short a tunic; or only a tabard, a panel before and behind
  const robeK = L.robeLen || 1, robeLen = 1.08 * robeK, front = L.front || "open";
  const robeR = 0.175 + 0.135 * Math.min(1, robeK);           // a shorter coat flares less
  const cinch = front === "tabard" ? 0.24 : front === "closed" && L.belt != null ? 0.15 : 0;   // drawn in by a belt
  const TAU = Math.PI * 2;
  // a point on the cloth: `a` round the body (0 in front), t from the collar (0) to the hem (1), `off` proud of it
  const robePt = (a, t, off) => {
    const y = 0.45 - t * robeLen;
    let r = 0.175 + (robeR - 0.175) * t + (off || 0);
    if (cinch) r *= 1 - cinch * Math.exp(-Math.pow((y - 0.03) / 0.11, 2));
    let x = Math.sin(a) * r;
    // an open robe's front edges fall open more towards the hem
    if (front === "open" && Math.cos(a) > 0 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.9) x += Math.sign(x) * 0.05 * t;
    return new THREE.Vector3(x, y, Math.cos(a) * r * (0.72 + 0.12 * t));
  };
  // a sheet of it, between two angles and two heights (zig: a little hem zig-zag for a faceted cloth feel)
  const robeShell = (a0, a1, t0, t1, na, nt, off, zig) => {
    const pos = [], idx = [];
    for (let j = 0; j <= nt; j++) for (let i = 0; i <= na; i++) {
      const p = robePt(a0 + (a1 - a0) * i / na, t0 + (t1 - t0) * j / nt, off);
      pos.push(p.x, p.y + (zig && j === nt ? (i % 2 ? 0.02 : -0.01) : 0), p.z);
    }
    for (let j = 0; j < nt; j++) for (let i = 0; i < na; i++) {
      const a = j * (na + 1) + i, c = a + na + 1;
      idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const cloth = (g, material) => { const m = add(spine, g, material); m.userData.drape = DRAPE; return m; };
  // the panels the garment is cut from: [from, to, facets]
  const panels = front === "tabard" ? [[-0.95, 0.95, 4], [Math.PI - 0.95, Math.PI + 0.95, 4]]
    : front === "closed" ? [[0, TAU, 14]] : [[0.42, TAU - 0.42, 14]];
  for (const [a0, a1, na] of panels) {
    const g = robeShell(a0, a1, 0, 1, na, 8, 0, true);
    cloth(g, M.robe);
    if (front === "closed") cloth(robeShell(a0, a1, 0.5, 1, na, 4, 0, true), M.lining);     // only the skirts' inside is ever seen
    else cloth(g, M.lining);
    if (L.hemBand != null) cloth(robeShell(a0, a1, 0.87, 1, na, 1, 0.006, true), mat(L.hemBand));
  }
  if (front === "open") {
    // Robe front edges (dark facing with a thin gold piping), or broad facings in a colour
    const fw = L.facing != null ? 0.078 : 0.05, fm = L.facing != null ? mat(L.facing) : M.robeEdge;
    for (const s of [-1, 1]) {
      const top = robePt(s * 0.47, 0.01, 0.004), bot = robePt(s * 0.47, 0.975, 0.006);
      if (L.facing != null) { top.x -= s * 0.012; bot.x -= s * 0.012; }
      strip(spine, top, bot, fw, 0.02, fm, 0, 8).userData.drape = DRAPE;
      top.x += s * (fw / 2 - 0.002); bot.x += s * (fw / 2); top.z += 0.006; bot.z += 0.004;
      strip(spine, top, bot, 0.005, 0.024, M.goldDark, 0, 8).userData.drape = DRAPE;
    }
  } else if (front === "closed") {
    // the placket down the front
    cloth(robeShell(-0.1, 0.1, 0.03, 1, 1, 8, 0.006), L.facing != null ? mat(L.facing) : M.robeEdge);
  }
  // a mark on the back (and on a tabard's front): a stripe, a chevron or a lozenge
  if (L.mark) {
    const mm = mat(L.markCol != null ? L.markCol : C.lining);
    const tOf = (y) => (0.45 - y) / robeLen;
    for (const at of front === "tabard" ? [Math.PI, 0] : [Math.PI]) {
      if (L.mark === "stripe") cloth(robeShell(at - 0.14, at + 0.14, tOf(0.2), 1, 1, 6, 0.008), mm);
      else if (L.mark === "chevron") {
        for (const s of [-1, 1]) for (const y of [0.17, 0.09]) strip(spine, robePt(at + s * 0.42, tOf(y), 0.012), robePt(at, tOf(y - 0.1), 0.012), 0.034, 0.008, mm);
      } else {
        const c = robePt(at, tOf(0.12), 0.011);
        const dm = add(spine, new THREE.BoxGeometry(0.095, 0.095, 0.008), mm, c.x, c.y, c.z);
        dm.rotation.z = Math.PI / 4; dm.scale.y = 1.25;
      }
    }
  }
  // a belt round a closed robe or a tabard, buckled in front
  const beltT = (0.45 - 0.03) / robeLen;
  if (L.belt != null && front !== "open") {
    // (cut facet for facet like the cloth under it, and across a tabard's open sides)
    const bm = mat(L.belt, { roughness: 0.7 });
    for (const [a0, a1, na] of front === "tabard" ? panels.concat([[0.95, Math.PI - 0.95, 2], [Math.PI + 0.95, TAU - 0.95, 2]]) : panels) {
      add(spine, robeShell(a0, a1, beltT - 0.024 / robeLen, beltT + 0.024 / robeLen, na, 1, 0.008), bm);
    }
    const b = robePt(0, beltT, 0.012);
    add(spine, new THREE.BoxGeometry(0.044, 0.052, 0.012), M.gold, b.x, b.y, b.z);
  }
  // Stand collar
  const highCollar = L.collar === "high";      // or a tall one, flaring up round the jaw
  const collarGeo = highCollar ? new THREE.CylinderGeometry(0.1, 0.085, 0.2, 10, 1, true, 0.8, Math.PI * 2 - 1.6)
    : new THREE.CylinderGeometry(0.062, 0.085, 0.12, 10, 1, true, 0.75, Math.PI * 2 - 1.5);
  collarGeo.scale(1, 1, 0.9);
  add(spine, collarGeo, mat(highCollar && L.collarCol != null ? L.collarCol : C.robe, { side: THREE.DoubleSide }), 0, highCollar ? 0.54 : 0.5, -0.008);
  // Little gold pins on the collar points
  for (const s of [-1, 1]) {
    const pin = add(spine, new THREE.BoxGeometry(0.014, 0.014, 0.006), M.gold, s * 0.056, 0.53, 0.04);
    pin.rotation.z = Math.PI / 4;
    pin.rotation.y = s * 0.8;
    const pin2 = add(spine, new THREE.BoxGeometry(0.014, 0.014, 0.006), M.gold, s * 0.068, 0.49, 0.054);
    pin2.rotation.z = Math.PI / 4;
    pin2.rotation.y = s * 0.7;
  }
  // Mantle / folded hood over the shoulders (slate blue): a rounded capelet, rising steeply
  // from the neck and full over the shoulders, so the round tops of the sleeves stay under it
  // (a half-cape is the same over one shoulder only, from the breast round to just past the spine)
  const halfCape = L.mantle === "half", capeSide = L.mantleSide < 0 ? -1 : 1;
  const mantleCol = L.mantleCol != null ? L.mantleCol : C.lining;
  const mantleDark = L.mantleCol != null ? new THREE.Color(L.mantleCol).multiplyScalar(0.72).getHex() : C.liningDark;
  const mantleShape = half => {
  const mantleGeo = half ? new THREE.CylinderGeometry(0.115, 0.24, 0.24, 8, 6, true, capeSide > 0 ? 0.3 : Math.PI - 0.5, Math.PI + 0.2)
    : new THREE.CylinderGeometry(0.115, 0.24, 0.24, 14, 6, true, 0.8, Math.PI * 2 - 1.6);
  {
    const p = mantleGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const t = (0.12 - y) / 0.24;                                   // 0 at the neck, 1 at the hem
      const k = (0.14 + 0.142 * (1 - Math.pow(1 - t, 2.6))) / 1.12 / (0.115 + 0.125 * t);
      let low = t > 0.5 ? (z < 0 ? -0.05 * (-z / 0.25) : 0.03 * (z / 0.25)) * (t - 0.5) * 2 : 0; // longer at the back
      if (L.mantleTail && z < 0 && t > 0.5) low -= L.mantleTail * 0.2 * Math.pow(Math.max(0, 1 - Math.abs(x) / 0.13), 1.5) * (t - 0.5) * 2;   // and down to a point
      p.setXYZ(i, x * k * 1.12, y + low, z * Math.sqrt(k) * 0.82);           // fuller at the sides than front and back
    }
    mantleGeo.computeVertexNormals();
  }
  return mantleGeo;
  };
  if (L.mantle !== "none") add(spine, mantleShape(halfCape), mat(mantleCol, { side: THREE.DoubleSide }), 0, 0.41, -0.01);
  // a hood worn up comes down over the shoulders as a capelet of its own cloth (over a half-cape, or none)
  if (L.hat === "hood" && (L.mantle === "none" || halfCape)) add(spine, mantleShape(false), mat(hoodCol, { side: THREE.DoubleSide }), 0, 0.412, -0.01).scale.setScalar(1.02);
  if (L.mantle === "cape" || L.mantle === "cloak" || halfCape) {
    // a cape: the mantle, and a drape from under it down the back, narrow enough to hang between the arms
    // (a cloak is the same, down to the calf; a half-cape's falls aslant, longest behind its own shoulder)
    const len = L.mantle === "cloak" ? 0.97 : 0.62, wide = L.mantle === "cloak" ? 0.68 : 0.62;
    const cg = new THREE.CylinderGeometry(0.215, 0.215 + 0.075 * len / 0.62, len, 8, L.mantle === "cloak" ? 5 : 3, true, Math.PI - wide, wide * 2);
    {
      const p = cg.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const t = (len / 2 - p.getY(i)) / len;
        p.setZ(i, p.getZ(i) * 0.8);
        if (halfCape) p.setY(i, len / 2 - t * (0.24 + 0.5 * Math.min(1, Math.max(0, 0.5 + capeSide * p.getX(i) / 0.3))));
        else if (t > 0.99) p.setY(i, p.getY(i) + (i % 2 ? 0.015 : -0.01));
      }
      cg.computeVertexNormals();
    }
    add(spine, cg, mat(mantleCol, { side: THREE.DoubleSide }), 0, 0.36 - len / 2, -0.012);
  }
  if (halfCape) {
    // pinned at the breast
    const pin = add(spine, new THREE.CylinderGeometry(0.03, 0.03, 0.012, 6), M.gold, capeSide * 0.062, 0.375, 0.132);
    pin.rotation.x = Math.PI / 2 - 0.5;
  }
  if (L.collar === "fur") {
    // a fur collar, in place of the hood
    const fur = add(spine, new THREE.TorusGeometry(0.1, 0.045, 5, 9), mat(L.collarCol != null ? L.collarCol : 0x8a8072, { roughness: 1 }), 0, 0.465, -0.012);
    fur.rotation.x = Math.PI / 2 - 0.3; fur.scale.set(1.3, 0.95, 1);
  } else if (L.mantle !== "none" && !halfCape && !highCollar && L.hat !== "hood") {
    // Folded hood lump at the back of the neck (pushed back a little by a scarf)
    const hood = add(spine, new THREE.SphereGeometry(0.1, 7, 5), mat(mantleDark), 0, 0.49, L.scarf ? -0.14 : -0.11);
    hood.scale.set(1.2, 0.6, 0.6);
  }
  // A waistcoat over the kimono, buttoned
  if (L.vest) {
    const vg = new THREE.CylinderGeometry(0.15, 0.14, 0.3, 10, 1, true, -0.95, 1.9);
    vg.scale(1, 1, 0.74);
    add(spine, vg, mat(L.vest, { side: THREE.DoubleSide }), 0, 0.2, 0.006);
    for (const y of [0.3, 0.22, 0.14, 0.07]) add(spine, new THREE.SphereGeometry(0.009, 4, 3), M.gold, 0, y, 0.118);
  }
  // A scarf: wound once round the neck, the ends down the front
  if (L.scarf) {
    const sm = mat(L.scarf, { side: THREE.DoubleSide });
    // round the outside of the stand collar, the ends over the kimono's crossed collar
    const ring = add(spine, new THREE.TorusGeometry(0.098, 0.024, 5, 14), sm, 0, 0.505, 0.0);
    ring.rotation.x = Math.PI / 2 - 0.15; ring.scale.set(1.08, 0.9, 1);
    const fz = front === "open" ? 0 : 0.028;        // (further out over a closed front)
    strip(spine, v3(-0.06, 0.465, 0.12), v3(-0.085, 0.22, 0.152 + fz), 0.052, 0.014, sm, 0.1);
    strip(spine, v3(-0.036, 0.465, 0.126), v3(-0.048, 0.29, 0.146 + fz), 0.045, 0.014, sm, -0.1);
  }

  // Gold hexagonal clasps on each side of the chest, joined by a jagged chain
  const claspY = 0.24;
  const claspPos = [];
  if (L.clasp === "brooch") {
    // one brooch at the throat instead of the clasps and chain
    const g = new THREE.Group(); g.position.set(L.scarf ? 0.03 : 0, 0.36, front === "open" ? 0.13 : robePt(0, 0.09 / robeLen, 0.01).z); spine.add(g);
    const pl = add(g, new THREE.CylinderGeometry(0.036, 0.036, 0.012, 6), M.gold); pl.rotation.x = Math.PI / 2;
    const gm = add(g, new THREE.CylinderGeometry(0.024, 0.024, 0.014, 6), M.gem, 0, 0, 0.002); gm.rotation.x = Math.PI / 2;
  }
  if (L.clasp === "buttons" && front === "closed") {
    // a row of buttons down the placket
    for (const y of [0.36, 0.28, 0.2, 0.12]) { const b = robePt(0, (0.45 - y) / robeLen, 0.014); add(spine, new THREE.SphereGeometry(0.011, 4, 3), M.gold, 0, y, b.z); }
  }
  if (L.clasp === "cord" && front === "open") {
    // a plain cord tied across the chest
    // a plain cord tied across the chest, over the robe's facings
    const cp = [v3(-0.15, 0.26, 0.115), v3(-0.128, 0.26, 0.162), v3(0, 0.262, 0.17), v3(0.128, 0.26, 0.162), v3(0.15, 0.26, 0.115)];
    for (let i = 1; i < cp.length; i++) strip(spine, cp[i - 1], cp[i], 0.014, 0.012, M.cord);
    strip(spine, v3(0.01, 0.255, 0.172), v3(-0.02, 0.15, 0.168), 0.012, 0.01, M.cord);
    strip(spine, v3(0.01, 0.255, 0.172), v3(0.04, 0.16, 0.168), 0.012, 0.01, M.cord);
  }
  if ((L.clasp === "chain" || !L.clasp) && front === "open") for (const s of [-1, 1]) {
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
  if (claspPos.length === 2) {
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

  // A book strap worn under the robe, across the kimono, to a leather pouch hung from the sash
  // (in front, where the wide sleeves never reach it)
  if (L.satchel) {
    const lm = mat(L.satchel, { roughness: 0.7 });
    const pg = new THREE.Group(); spine.add(pg);
    if (front === "open") {
      strip(spine, v3(0.072, 0.44, 0.122), v3(0.02, 0.3, 0.128), 0.026, 0.008, lm);
      strip(spine, v3(0.02, 0.3, 0.128), v3(-0.075, 0.03, 0.126), 0.026, 0.008, lm);
      pg.position.set(-0.07, -0.05, 0.138); pg.rotation.x = -0.12;
    } else {
      // over a closed front it hangs from the belt
      pg.position.copy(robePt(-0.5, beltT + 0.07 / robeLen, 0.02)); pg.rotation.set(-0.1, -0.45, 0);
    }
    add(pg, new THREE.BoxGeometry(0.09, 0.1, 0.034), lm);
    add(pg, new THREE.BoxGeometry(0.094, 0.045, 0.038), mat(new THREE.Color(L.satchel).multiplyScalar(0.7).getHex()), 0, 0.03, 0.002);
    add(pg, new THREE.SphereGeometry(0.007, 4, 3), M.gold, 0, 0.012, 0.022);
  }
  // A scroll case slung across the back
  if (L.pack) {
    const lm = mat(L.pack, { roughness: 0.7 });
    const sc = add(spine, new THREE.CylinderGeometry(0.034, 0.034, 0.44, 6), lm, 0, 0.21, -0.232);
    sc.rotation.set(-0.08, 0, 0.62);
    for (const e of [-1, 1]) {
      const cap = add(spine, new THREE.CylinderGeometry(0.038, 0.038, 0.04, 6), M.goldDark, -e * 0.128, 0.21 + e * 0.18, -0.232 - e * 0.016);
      cap.rotation.set(-0.08, 0, 0.62);
    }
    if (front === "open" && !L.satchel) strip(spine, v3(-0.072, 0.44, 0.122), v3(0.085, 0.05, 0.127), 0.024, 0.008, lm);
  }

  // ---------------------------------------------------------------
  // Arms: wide sleeves with gold cuff trim, low-poly hands
  // ---------------------------------------------------------------
  const glove = mat(0x241c18, { roughness: 0.55 });
  const sleeveMat = L.sleeveCol != null ? mat(L.sleeveCol) : M.robe;
  const pauldronSide = halfCape ? -capeSide : capeSide;
  const arm = (s) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.18, 0.4, -0.005);
    shoulder.rotation.z = s * 0.14;
    spine.add(shoulder);
    // upper sleeve
    const up = add(shoulder, new THREE.CylinderGeometry(0.058, 0.075, 0.3, 8), sleeveMat, 0, -0.14, 0);
    up.scale.z = 0.9;
    add(shoulder, new THREE.SphereGeometry(0.06, 8, 5), sleeveMat, 0, 0, 0).scale.set(1.05, 0.9, 1);
    // a band of colour round the upper arm
    if (L.armband != null) add(shoulder, new THREE.CylinderGeometry(0.0705, 0.0745, 0.05, 8, 1, true), mat(L.armband), 0, -0.19, 0).scale.z = 0.92;
    // a shoulder guard, on one side
    if (L.pauldron != null && s === pauldronSide) {
      const pm = mat(L.pauldron, { roughness: 0.6 });
      const cap = add(shoulder, new THREE.SphereGeometry(0.088, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), pm, s * 0.008, -0.005, 0);
      cap.scale.set(1.1, 0.95, 1.2);
      add(shoulder, new THREE.CylinderGeometry(0.086, 0.094, 0.06, 7, 1, true), mat(L.pauldron, { roughness: 0.6, side: THREE.DoubleSide }), s * 0.01, -0.05, 0).scale.z = 1.1;
      add(shoulder, new THREE.SphereGeometry(0.014, 4, 3), M.gold, s * 0.1, -0.03, 0);
    }
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    elbow.rotation.x = -0.18;
    shoulder.add(elbow);
    if (L.sleeve === "rolled") {
      // rolled to the elbow: a bare forearm
      add(elbow, new THREE.CylinderGeometry(0.071, 0.067, 0.07, 8), mat(C.kimono), 0, -0.02, 0);
      add(elbow, new THREE.CylinderGeometry(0.038, 0.028, 0.27, 6), M.skinFlat, 0, -0.17, 0);
    } else if (L.sleeve === "fitted") {
      // close to the wrist, a band at the cuff, perhaps a leather bracer over it
      add(elbow, new THREE.CylinderGeometry(0.066, 0.04, 0.3, 8), sleeveMat, 0, -0.14, 0);
      add(elbow, new THREE.CylinderGeometry(0.046, 0.043, 0.045, 7), L.cuff != null ? mat(L.cuff) : M.goldDark, 0, -0.262, 0);
      if (L.bracer != null) add(elbow, new THREE.CylinderGeometry(0.06, 0.048, 0.14, 7), mat(L.bracer, { roughness: 0.6 }), 0, -0.17, 0);
    } else {
    // bell-shaped lower sleeve with blue lining and gold trim
    const narrow = L.sleeve === "narrow", cuffR = narrow ? 0.074 : 0.115;
    const lowGeo = new THREE.CylinderGeometry(0.068, cuffR, 0.3, 9, 1, true);
    const low = add(elbow, lowGeo, sleeveMat, 0, -0.14, 0);
    add(elbow, lowGeo, M.lining, 0, -0.14, 0);
    low.rotation.x = 0.06;
    const lw = narrow ? 0.074 / 0.115 : 1;
    if (L.cuff != null) {
      // a broad band of colour at the cuff
      const cr = (y) => 0.068 + (cuffR - 0.068) * (y + 0.01) / -0.3 + 0.004;       // the sleeve's radius, a hair proud
      const band = add(elbow, new THREE.CylinderGeometry(cr(-0.215), cr(-0.285), 0.07, 9, 1, true), mat(L.cuff, { side: THREE.DoubleSide }), 0, -0.251, 0.012);
      band.rotation.x = 0.06;
    } else {
    const trim = add(elbow, new THREE.CylinderGeometry(cuffR - 0.007, cuffR + 0.002, 0.03, 9, 1, true), mat(C.goldDark, { metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide }), 0, -0.26, 0.012);
    trim.rotation.x = 0.06;
    // a gold leaf motif on the outside of the sleeve
    strip(elbow, v3(s * 0.082 * Math.max(lw, 0.85), -0.05, 0), v3(s * 0.112 * lw, -0.235, 0), 0.006, 0.016, M.gold);
    const leaf = add(elbow, new THREE.OctahedronGeometry(0.018, 0), M.gold, s * 0.103 * lw, -0.15, 0);
    leaf.scale.set(0.5, 1.4, 1.2);
    }
    // inner kimono sleeve peeking out
    add(elbow, new THREE.CylinderGeometry(0.045, 0.05, 0.08, 7), M.kimono, 0, -0.27, 0);
    }
    // hand
    const hand = new THREE.Group();
    hand.position.set(0, -0.32, 0.005);
    elbow.add(hand);
    const handMat = L.gloves ? glove : M.skinFlat;
    const palm = add(hand, new THREE.BoxGeometry(0.05, 0.075, 0.026), handMat, 0, -0.03, 0);
    palm.rotation.x = 0.1;
    const fingers = add(hand, new THREE.BoxGeometry(0.046, 0.05, 0.022), handMat, 0, -0.085, 0.006);
    fingers.rotation.x = 0.35;
    const thumb = add(hand, new THREE.BoxGeometry(0.016, 0.045, 0.018), handMat, -s * 0.025, -0.035, 0.018);
    thumb.rotation.z = s * 0.4;
    return { shoulder, elbow };
  };
  const L_ = arm(1), R_ = arm(-1);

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
    if (L.tallBoots) {
      // boots to the knee, the tops turned down
      add(knee, new THREE.CylinderGeometry(0.057, 0.051, 0.25, 7), M.boots, 0, -0.1, 0);
      add(knee, new THREE.CylinderGeometry(0.063, 0.06, 0.05, 7), M.boots, 0, -0.02, 0);
    } else add(knee, new THREE.CylinderGeometry(0.05, 0.044, 0.25, 7), L.hose != null ? mat(L.hose) : M.trousers, 0, -0.1, 0);
    // boot shaft and foot
    add(knee, new THREE.CylinderGeometry(0.053, 0.05, 0.2, 7), M.boots, 0, -0.29, 0);
    const foot = add(knee, new THREE.BoxGeometry(0.085, 0.06, 0.19), M.boots, 0, -0.4, 0.04);
    const toe = add(knee, new THREE.CylinderGeometry(0.042, 0.042, 0.06, 6, 1, false, 0, Math.PI), M.boots, 0, -0.4, 0.135);
    toe.rotation.z = Math.PI / 2; toe.rotation.y = Math.PI / 2;
    foot.rotation.x = 0;
    if (!L.tallBoots) add(knee, new THREE.CylinderGeometry(0.058, 0.056, 0.03, 7), M.robeEdge, 0, -0.19, 0);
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

  // Build: broader or narrower through the body, taller or shorter overall
  if (L.width !== 1) {
    const joints = new Set([neck, L_.shoulder, R_.shoulder]);
    for (const c of spine.children.concat(pelvis.children)) {
      if (joints.has(c) || c === spine || c === LL.hip || c === RL.hip) continue;
      c.position.x *= L.width; c.scale.x *= L.width;
    }
    L_.shoulder.position.x *= L.width; R_.shoulder.position.x *= L.width;
  }
  root.scale.setScalar(L.height);

  root.userData = {
    faceMat, hairMat, look: L,
    pelvis, spine, neck, head, hair,
    shoulderL: L_.shoulder, shoulderR: R_.shoulder, elbowL: L_.elbow, elbowR: R_.elbow,
    hipL: LL.hip, hipR: RL.hip, kneeL: LL.knee, kneeR: RL.knee,
  };
  return root;
}

// ------------------------------------------------------------------
// The head mesh: cross-sections from crown to chin. Each row is a half
// profile [x, z] from the front centre round to the back centre (x >= 0),
// mirrored for the other side. Head units: eyes at y = 0, chin at -1.1.
// The face stays wide down to the cheeks (y = -0.5), then tapers in a
// straight line to a blunt chin. UVs are a straight front projection at one
// scale both ways, so the face texture is painted flat and undistorted.
// ------------------------------------------------------------------
const PROTAGONIST_HEAD_ROWS = [
  [1.04, [[0, 0.22], [0.13, 0.2], [0.23, 0.1], [0.28, -0.02], [0.28, -0.14], [0.23, -0.32], [0.13, -0.42], [0, -0.46]]],
  [0.8, [[0, 0.5], [0.26, 0.45], [0.47, 0.3], [0.6, 0.08], [0.62, -0.15], [0.54, -0.46], [0.3, -0.68], [0, -0.75]]],
  [0.45, [[0, 0.67], [0.3, 0.64], [0.55, 0.5], [0.7, 0.2], [0.73, -0.15], [0.64, -0.52], [0.36, -0.8], [0, -0.88]]],
  [0.2, [[0, 0.71], [0.3, 0.69], [0.56, 0.58], [0.71, 0.25], [0.74, -0.12], [0.65, -0.5], [0.37, -0.8], [0, -0.88]]],   // brow
  [0.0, [[0, 0.7], [0.22, 0.66], [0.54, 0.6], [0.7, 0.3], [0.73, -0.05], [0.65, -0.45], [0.36, -0.75], [0, -0.82]]],    // eyes
  [-0.25, [[0, 0.71], [0.24, 0.68], [0.52, 0.6], [0.68, 0.32], [0.7, -0.02], [0.61, -0.4], [0.34, -0.65], [0, -0.7]]],  // cheekbones
  [-0.45, [[0, 0.73], [0.23, 0.7], [0.48, 0.6], [0.63, 0.34], [0.65, 0.02], [0.56, -0.34], [0.31, -0.55], [0, -0.6]]],   // nose level
  [-0.68, [[0, 0.72], [0.19, 0.69], [0.37, 0.59], [0.48, 0.36], [0.5, 0.08], [0.43, -0.18], [0.24, -0.32], [0, -0.36]]], // mouth
  [-0.88, [[0, 0.68], [0.13, 0.65], [0.26, 0.56], [0.33, 0.36], [0.34, 0.12], [0.29, -0.04], [0.16, -0.13], [0, -0.16]]],
  [-1.04, [[0, 0.62], [0.08, 0.6], [0.15, 0.52], [0.18, 0.36], [0.18, 0.18], [0.15, 0.08], [0.08, 0.03], [0, 0.01]]],    // chin
];
const PROTAGONIST_FACE_UV = { span: 2.5, yMin: -1.35 }; // head units across the texture, and its bottom edge

// The head's proportions: sy(y) moves a row up or down, kx(y) widens it
function protagonistHeadShape(jaw, shape) {
  jaw = jaw || 1;
  const F = Object.assign({ cheek: 1, chin: 1, chinLen: 1, browW: 1 }, shape || {});
  // a longer or shorter chin (below the mouth), and broader or finer cheekbones, chin and brow
  const sy = (y) => y < -0.75 ? -0.75 + (y + 0.75) * F.chinLen : y;
  const kx = (y) => {
    let k = y < -0.3 ? 1 + (jaw - 1) * Math.min(1, (-0.3 - y) / 0.6) : 1;   // broader or finer below the cheeks
    k *= 1 + (F.cheek - 1) * Math.max(0, 1 - Math.abs(y + 0.3) / 0.4);
    if (y < -0.8) k *= 1 + (F.chin - 1) * Math.min(1, (-0.8 - y) / 0.24);
    if (y > 0.15) k *= 1 + (F.browW - 1) * Math.min(1, (y - 0.15) / 0.5);
    return k;
  };
  return { sy, kx };
}

// A painted face (faces.js): the painting, its brow strokes in this character's brow colour, its
// grey irises in their eye colour, and the shadow of the fringe over the brow
function makePaintedFaceTexture(L, F, size) {
  const S = Math.max(256, Math.min(size || 512, 1024));
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d");
  g.drawImage(F.base, 0, 0, S, S);
  const layer = (mask, colour, op, alpha) => {
    const c = document.createElement("canvas"); c.width = c.height = S;
    const x = c.getContext("2d");
    x.drawImage(mask, 0, 0, S, S);
    x.globalCompositeOperation = "source-in"; x.fillStyle = colour; x.fillRect(0, 0, S, S);
    g.save(); g.globalCompositeOperation = op; g.globalAlpha = alpha; g.drawImage(c, 0, 0); g.restore();
  };
  const brow = new THREE.Color(L.brow || "#2c1f19");
  layer(F.brow, "#" + brow.getHexString(), "source-over", 0.92);
  layer(F.brow, "#" + brow.clone().multiplyScalar(0.55).getHexString(), "multiply", 0.35);     // depth in the strokes
  const eye = new THREE.Color((L.eye && L.eye[1]) || "#59646a");
  layer(F.iris, "#" + eye.getHexString(), "color", 1);
  layer(F.iris, "#" + eye.clone().lerp(new THREE.Color(1, 1, 1), 0.35).getHexString(), "multiply", 0.85);
  if (L.fringeShade > 0) {
    const { span, yMin } = PROTAGONIST_FACE_UV;
    const y = (v) => (1 - (v - yMin) / span) * S;
    const top = g.createLinearGradient(0, y(0.95), 0, y(0.42));
    top.addColorStop(0, `rgba(70,50,46,${0.55 * L.fringeShade})`); top.addColorStop(1, "rgba(70,50,46,0)");
    g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = top; g.fillRect(0, 0, S, y(0.42)); g.restore();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 8;
  tex.userData = { painted: true };
  return tex;
}

// The front of the face as a height field: z(x, y) on the head mesh (head
// units), for things laid on it (masks, patches)
function makeFaceSurface(jaw, shape) {
  const { sy, kx } = protagonistHeadShape(jaw, shape);
  // each row's front half, out to its widest point, as [x, z] (x rising)
  const rows = PROTAGONIST_HEAD_ROWS.map(([y, half]) => {
    const k = kx(y), front = [];
    for (const [x, z] of half) { if (front.length && x * k <= front[front.length - 1][0]) break; front.push([x * k, z]); }
    return [sy(y), front];
  });
  const rowZ = (front, x) => {
    x = Math.abs(x);
    for (let i = 0; i < front.length - 1; i++) {
      const a = front[i], b = front[i + 1];
      if (x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
    return front[front.length - 1][1];
  };
  return (x, y) => {
    if (y >= rows[0][0]) return rowZ(rows[0][1], x);
    for (let r = 0; r < rows.length - 1; r++) {
      const [ya, fa] = rows[r], [yb, fb] = rows[r + 1];
      if (y >= yb) { const t = (ya - y) / (ya - yb); return rowZ(fa, x) * (1 - t) + rowZ(fb, x) * t; }
    }
    return rowZ(rows[rows.length - 1][1], x);
  };
}

function makeProtagonistHeadGeometry(jaw, shape) {
  const { sy, kx } = protagonistHeadShape(jaw, shape);
  const rings = PROTAGONIST_HEAD_ROWS.map(([y, half]) => {
    const k = kx(y);
    half = half.map(([x, z]) => [x * k, z]);
    y = sy(y);
    const ring = half.map(([x, z]) => [x, y, z]);
    for (let i = half.length - 2; i >= 1; i--) ring.push([-half[i][0], y, half[i][1]]);
    return ring; // front centre, round the +X side to the back, back round the -X side
  });
  const top = [0, 1.12, -0.1], bottom = [0, sy(-1.12), 0.42];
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
  const { span, yMin } = PROTAGONIST_FACE_UV;
  for (let t = 0; t < tris.length; t += 3) {
    a.fromArray(tris[t]); b.fromArray(tris[t + 1]); c.fromArray(tris[t + 2]);
    nrm.subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    const mid = a.clone().add(b).add(c).divideScalar(3).sub(new THREE.Vector3(0, -0.1, -0.1));
    const order = nrm.dot(mid) < 0 ? [a, c, b] : [a, b, c];
    for (const v of order) {
      pos.push(v.x, v.y, v.z);
      uv.push(0.5 + v.x / span, (v.y - yMin) / span);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  protagonistAutoSmooth(g, 60);
  // Tilt the chin's normals forward so it catches the light instead of
  // shading dark like stubble
  const pp = g.attributes.position, nn = g.attributes.normal;
  for (let i = 0; i < pp.count; i++) {
    const y = pp.getY(i), z = pp.getZ(i);
    if (y < -0.85 && z > 0.1) {
      const k = Math.min(1, (-0.85 - y) / 0.22) * 0.75;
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
// Streaked hair texture: lighter and darker strands running along each
// plate (v runs root to tip), like brushed or carved wood.
// ------------------------------------------------------------------
// Grey, so one texture serves every hair colour (the material tints it).
let CHARACTER_HAIR_TEX = null;
function characterHairTexture() {
  if (CHARACTER_HAIR_TEX) return CHARACTER_HAIR_TEX;
  const W = 256, H = 256;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  g.fillStyle = "#d0d0d0";
  g.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, w = 2 + rnd() * 9;
    g.fillStyle = rnd() < 0.55 ? `rgba(70,70,70,${0.25 + rnd() * 0.45})` : `rgba(255,255,255,${0.2 + rnd() * 0.4})`;
    g.fillRect(x, 0, w, H);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  CHARACTER_HAIR_TEX = tex;
  return tex;
}

// ------------------------------------------------------------------
// Hand-painted face texture, front-projected at one scale both ways
// (PROTAGONIST_FACE_UV). All coordinates below are head units: x right,
// y up, eyes at y = 0. The defaults paint the protagonist: wide-set,
// half-shut eyes under thick liner and heavy dusky shadow, low scowling
// brows that nearly touch them, only a hint of nose, a small downturned
// mouth. Shading is laid on by multiplying, so it darkens any skin tone in
// proportion; lips and nose are tinted from the skin.
// ------------------------------------------------------------------
const GW_clamp01 = (v) => Math.max(0, Math.min(1, v));
function makeCharacterFaceTexture(look, size) {
  const L = Object.assign({}, CHARACTER_LOOK, look || {});
  const S = size || L.faceSize;
  const F = L.face && typeof GW !== "undefined" && GW.faces ? GW.faces.get(L.face, L) : null;
  if (F) return makePaintedFaceTexture(L, F, S);
  const cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const g = cv.getContext("2d");
  const { span, yMin } = PROTAGONIST_FACE_UV;
  const K = S / span; // pixels per head unit
  const P0 = (x, y) => [(0.5 + x / span) * S, (1 - (y - yMin) / span) * S];
  let P = P0;            // (each eye is painted through its own mapping: bigger, wider set, tilted)
  const sk = new THREE.Color(L.skin);
  const skinRGB = (r, gg, b, a) => `rgba(${Math.round(Math.min(255, sk.r * 255 * r))},${Math.round(Math.min(255, sk.g * 255 * gg))},${Math.round(Math.min(255, sk.b * 255 * b))},${a})`;
  let seed = (L.seed * 9301 + 49297) % 233280 || 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // smooth curve: starts and ends on the first/last point, rounds the rest
  const curve = (pts, close) => {
    const q = pts.map(p => P(p[0], p[1]));
    g.beginPath();
    if (close) {
      g.moveTo((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2);
      for (let i = 1; i <= q.length; i++) {
        const a = q[i % q.length], b = q[(i + 1) % q.length];
        g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      }
      g.closePath();
    } else {
      g.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < q.length - 1; i++) {
        const a = q[i], b = q[i + 1];
        const end = i === q.length - 2;
        g.quadraticCurveTo(a[0], a[1], end ? b[0] : (a[0] + b[0]) / 2, end ? b[1] : (a[1] + b[1]) / 2);
      }
    }
  };
  const blob = (x, y, rx, ry, rgb, alpha) => {
    if (alpha <= 0.005) return;
    const [cx, cy] = P(x, y);
    g.save();
    g.translate(cx, cy); g.scale(1, ry / rx);
    const R = rx * K;
    const grd = g.createRadialGradient(0, 0, 0, 0, 0, R);
    grd.addColorStop(0, `rgba(${rgb},${alpha})`);
    grd.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grd;
    g.fillRect(-R, -R, R * 2, R * 2);
    g.restore();
  };
  const disc = (x, y, r, fill) => { const [cx, cy] = P(x, y); g.fillStyle = fill; g.beginPath(); g.arc(cx, cy, r * K, 0, Math.PI * 2); g.fill(); };
  const shade = (on) => { g.globalCompositeOperation = on ? "multiply" : "source-over"; };

  // --- skin (or a painted face under it all: then only the eyes are drawn here, over it, so their
  // colour and their place stay the character's own)
  const painted = L.facePaint && (L.facePaint.width || L.facePaint.naturalWidth) ? L.facePaint : null;
  g.fillStyle = "#" + sk.getHexString();
  g.fillRect(0, 0, S, S);
  if (painted) {
    g.drawImage(painted, 0, 0, S, S);
    const m = L.faceBrows && (L.faceBrows.width || L.faceBrows.naturalWidth) ? L.faceBrows : null;
    if (m) {
      const bc = document.createElement("canvas"); bc.width = bc.height = S;
      const b = bc.getContext("2d");
      b.drawImage(m, 0, 0, S, S);
      b.globalCompositeOperation = "source-in";
      b.fillStyle = L.brow || "#2c1f19"; b.fillRect(0, 0, S, S);
      g.drawImage(bc, 0, 0);
    }
  }
  shade(true);
  // shadow cast by the fringe
  if (L.fringeShade > 0) {
    const top = g.createLinearGradient(0, P(0, 0.95)[1], 0, P(0, 0.42)[1]);
    top.addColorStop(0, `rgba(70,50,46,${0.55 * L.fringeShade})`);
    top.addColorStop(1, "rgba(70,50,46,0)");
    g.fillStyle = top; g.fillRect(0, 0, S, P(0, 0.42)[1]);
  }
  // soft modelling: under the cheekbones, round the mouth and chin
  if (!painted) {
  blob(-0.5, -0.5, 0.2, 0.26, "150,124,124", 0.2);
  blob(0.5, -0.5, 0.2, 0.26, "150,124,124", 0.2);
  blob(0, -0.84, 0.16, 0.07, "150,118,116", 0.3);
  blob(0, -0.5, 0.07, 0.07, "170,128,122", 0.22);
  if (L.flush) { blob(-0.48, -0.36, 0.2, 0.13, "225,120,120", 0.3 * L.flush); blob(0.48, -0.36, 0.2, 0.13, "225,120,120", 0.3 * L.flush); }
  shade(false);
  // the nose tip's peach flush (the nose mesh is painted from this spot)
  blob(0, -0.395, 0.095, 0.085, skinRGB(0.9, 0.68, 0.6, 1).slice(5, -3), 0.95);
  }
  if (L.freckles) {
    shade(true);
    const n = Math.round(70 * L.freckles);
    for (let i = 0; i < n; i++) {
      const x = (rnd() - 0.5) * 1.15, y = -0.12 - rnd() * 0.42 - Math.abs(x) * 0.15;
      if (Math.abs(x) < 0.07 && y < -0.3) continue;
      disc(x, y, 0.006 + rnd() * 0.009, `rgba(160,104,80,${0.22 + rnd() * 0.3})`);
    }
    shade(false);
  }

  const lo = 0.035 * L.open;              // how much higher the upper lid sits
  const eS = L.eyeSize || 1, eSet = L.eyeSet || 0, eTilt = L.eyeTilt || 0;
  for (const s of [-1, 1]) {
    const ey = -0.03;
    {
      const ecx = s * 0.42;
      P = (x, y) => { const dx = x - ecx, dy = y - ey; return P0(ecx + s * eSet + dx * eS, ey + dy * eS + eTilt * (s * dx) / 0.25); };
    }
    shade(true);
    if (!painted) {
    // --- dusky shadow all round the eye
    blob(s * 0.42, ey + 0.08, 0.38, 0.22, "98,66,64", 0.62 * L.smoke);
    blob(s * 0.42, ey - 0.14, 0.32, 0.13, "92,62,68", 0.62 * L.tired);
    blob(s * 0.15, ey - 0.02, 0.11, 0.18, "105,72,70", 0.5 * L.smoke);
    blob(s * 0.66, ey - 0.02, 0.11, 0.13, "88,58,58", 0.5 * L.smoke);
    }

    // --- the eye: wide, upper lid dropping to the inner corner
    const inner = [s * 0.17, ey - 0.05 + lo * 0.2], outer = [s * 0.66, ey + 0.02 + lo * 0.4];
    const upper = [inner, [s * 0.27, ey + 0.012 + lo], [s * 0.42, ey + 0.046 + lo], [s * 0.57, ey + 0.046 + lo], outer];
    const lower = [outer, [s * 0.58, ey - 0.066], [s * 0.42, ey - 0.086], [s * 0.27, ey - 0.08], inner];
    const eyeShape = () => {
      const q = upper.concat(lower.slice(1)).map(p => P(p[0], p[1]));
      g.beginPath();
      g.moveTo(q[0][0], q[0][1]);
      g.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], (q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2);
      g.quadraticCurveTo(q[3][0], q[3][1], q[4][0], q[4][1]);
      g.quadraticCurveTo(q[5][0], q[5][1], (q[5][0] + q[6][0]) / 2, (q[5][1] + q[6][1]) / 2);
      g.bezierCurveTo(q[6][0], q[6][1], q[7][0], q[7][1], q[8][0], q[8][1]);
      g.closePath();
    };
    // Soft-edged shading. Canvas blur filters are missing on older iPhones,
    // so each shape is drawn off to the side and only its blurred shadow
    // lands on the picture; that works everywhere.
    if (!painted) {
    const FAR = 20000;
    g.save();
    g.shadowBlur = Math.max(1, Math.round(0.018 * K)) * 2; g.shadowOffsetX = FAR;
    g.translate(-FAR, 0);
    g.fillStyle = "#000";
    // dusky upper lid: everything between the lash line and the brow
    g.shadowColor = `rgba(78,52,50,${0.6 * L.smoke})`;
    curve([inner, upper[1], upper[2], upper[3], outer, [s * 0.72, ey + 0.08 + lo],
      [s * 0.6, ey + 0.16 + lo], [s * 0.42, ey + 0.16 + lo], [s * 0.26, ey + 0.09 + lo], [s * 0.15, ey + 0.0]], true);
    g.fill();
    // dark crescent under the eye
    g.shadowColor = `rgba(84,56,60,${0.5 * L.tired})`;
    curve([[s * 0.2, ey - 0.075], [s * 0.3, ey - 0.095], [s * 0.45, ey - 0.105], [s * 0.6, ey - 0.085], [s * 0.67, ey - 0.03],
      [s * 0.62, ey - 0.14], [s * 0.45, ey - 0.17], [s * 0.28, ey - 0.15]], true);
    g.fill();
    g.restore();
    }
    shade(false);
    const white = new THREE.Color(0xb9b0ab).lerp(sk, 0.18);
    g.fillStyle = "#" + white.getHexString();
    eyeShape(); g.fill();
    g.save();
    eyeShape(); g.clip();
    // iris fills most of the opening; the lid cuts its top off
    const ix = s * 0.4, iy = ey - 0.004 + lo * 0.4, ir = 0.092 * eS;
    const [cx, cy] = P(ix, iy);
    const ig = g.createRadialGradient(cx, cy + ir * K * 0.25, ir * K * 0.15, cx, cy, ir * K);
    ig.addColorStop(0, L.eye[0]); ig.addColorStop(0.6, L.eye[1]); ig.addColorStop(0.92, L.eye[2]); ig.addColorStop(1, L.eye[3]);
    g.fillStyle = ig;
    g.beginPath(); g.arc(cx, cy, ir * K, 0, Math.PI * 2); g.fill();
    disc(ix, iy, 0.046 * eS, "#15171a");
    disc(ix + 0.035, iy + 0.012, 0.012 * eS, "rgba(255,255,255,0.7)");
    // the lid's shadow over the top of the eyeball
    const ty = P(ix, ey + 0.052 + lo)[1];
    const lg = g.createLinearGradient(0, ty, 0, ty + 0.11 * K);
    lg.addColorStop(0, "rgba(38,24,24,0.95)"); lg.addColorStop(0.5, `rgba(38,24,24,${0.3 + 0.25 * (1 - L.open)})`); lg.addColorStop(1, "rgba(38,24,24,0)");
    g.fillStyle = lg; g.fillRect(cx - 0.4 * K, ty, 0.8 * K, 0.11 * K * eS);
    shade(true);
    blob(inner[0], inner[1], 0.07, 0.07, "70,45,45", 0.5);
    blob(outer[0], outer[1], 0.08, 0.07, "60,40,40", 0.55);
    shade(false);
    g.restore();

    // --- upper liner: thin at the inner corner, heavier outside, a wing
    g.fillStyle = "#1e1412";
    {
      const w = L.wing;
      const lash = [
        inner, [s * 0.27, ey + 0.022 + lo], [s * 0.42, ey + 0.058 + lo], [s * 0.57, ey + 0.058 + lo], [s * 0.67, ey + 0.03 + lo * 0.5],
        [s * (0.67 + 0.055 * w), ey + 0.03 + 0.012 * w + lo * 0.5],
        [s * 0.68, ey - 0.005 + lo * 0.4], [s * 0.6, ey + 0.014 + lo], [s * 0.57, ey + 0.02 + lo], [s * 0.42, ey + 0.018 + lo], [s * 0.28, ey - 0.012 + lo * 0.6],
      ];
      curve(lash, true); g.fill();
    }
    g.lineCap = "round"; g.lineJoin = "round";
    // lower lash line, heavier toward the outer corner
    g.strokeStyle = "rgba(60,38,38,0.7)"; g.lineWidth = 0.012 * K;
    curve([[s * 0.66, ey + 0.015], [s * 0.6, ey - 0.062], [s * 0.45, ey - 0.09], [s * 0.3, ey - 0.085]]); g.stroke();
    g.strokeStyle = "rgba(90,58,58,0.45)"; g.lineWidth = 0.008 * K;
    curve([[s * 0.3, ey - 0.085], [s * 0.22, ey - 0.075], [s * 0.17, ey - 0.05]]); g.stroke();

    // --- brows: inner ends low over the eyes unless lifted, arched outside (more or less)
    P = (x, y) => P0(x + s * eSet * 0.7, y + (eS - 1) * 0.07);
    if (!painted) {
    const arch = (x) => ((L.arch || 1) - 1) * 0.09 * Math.sin(Math.PI * GW_clamp01((x - 0.07) / 0.67));
    const bl = (x, y) => [s * x, y + arch(x) + L.browLift + L.browInner * Math.max(0, 1 - x / 0.62)];
    const topLine = [[0.07, 0.07], [0.2, 0.135], [0.42, 0.205], [0.6, 0.215], [0.74, 0.16]];
    const botLine = [[0.71, 0.135], [0.58, 0.14], [0.42, 0.125], [0.26, 0.055], [0.11, -0.015]];
    const tAt = (x) => { // top line's height at x, for thinning the brow toward it
      for (let i = 0; i < topLine.length - 1; i++) {
        const [x0, y0] = topLine[i], [x1, y1] = topLine[i + 1];
        if (x >= x0 && x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
      }
      return x < 0.07 ? 0.07 : 0.16;
    };
    g.fillStyle = L.brow || "#2c1f19";
    curve(topLine.map(([x, y]) => bl(x, y)).concat(botLine.map(([x, y]) => bl(x, tAt(x) + (y - tAt(x)) * L.browThick))), true);
    g.fill();
    }
    P = P0;
  }
  if (!painted) {
  // frown shadow between the brows (less of it when the brows are lifted)
  shade(true);
  blob(0, 0.1, 0.09, 0.12, "120,84,82", 0.3 * Math.max(0, 1 - L.browInner * 8));
  shade(false);
  }

  // --- marks
  if (L.mole) disc(L.mole[0], L.mole[1], 0.018, skinRGB(0.35, 0.25, 0.22, 0.85));
  if (L.scar) {
    // an old healed cut: a raised seam, pinker than the skin and tapering at both ends, with a
    // shadow along one side; through a brow it leaves a bald notch where no hair grew back
    const brow = L.scar === "brow";
    const pts = brow ? [[0.5 + eSet, 0.31], [0.475 + eSet, 0.2], [0.455 + eSet, 0.1]] : [[0.4, -0.3], [0.5, -0.42], [0.56, -0.56]];
    if (brow) {
      g.save(); g.lineCap = "butt";
      g.strokeStyle = "#" + sk.getHexString(); g.lineWidth = 0.032 * K;
      curve([[pts[0][0], 0.27], pts[1], [pts[2][0] + 0.005, 0.15]]); g.stroke();
      g.restore();
    }
    g.lineCap = "round";
    const seam = (w, style, dx, dy) => {
      const n = 6;
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n, taper = Math.sin(Math.PI * (t0 + t1) / 2);
        const at = (t) => { const u = 1 - t; return [u * u * pts[0][0] + 2 * u * t * pts[1][0] + t * t * pts[2][0] + dx, u * u * pts[0][1] + 2 * u * t * pts[1][1] + t * t * pts[2][1] + dy]; };
        g.strokeStyle = style; g.lineWidth = Math.max(1, w * taper * K);
        curve([at(t0), at((t0 + t1) / 2), at(t1)]); g.stroke();
      }
    };
    seam(0.026, skinRGB(0.62, 0.46, 0.46, 0.35), 0.008, -0.006);         // its shadow
    seam(0.02, skinRGB(1.08, 0.86, 0.86, 0.9), 0, 0);                     // the seam, pink
    seam(0.007, skinRGB(1.18, 1.05, 1.02, 0.75), -0.003, 0.002);         // its sheen
  }
  if (!painted) {

  // --- mouth: small and closed; corners down (protagonist) or lifted
  const my = -0.66, [cl, cr] = L.mouth, f = L.full;
  const mW = L.mouthW || 1;
  const c = (x, y) => [x * mW, y + (x < 0 ? cl : cr) * Math.min(1, Math.abs(x) / 0.14)];
  g.fillStyle = skinRGB(0.664, 0.486, 0.48, 0.8);   // upper lip
  curve([c(-0.15, my - 0.02), c(-0.07, my + 0.028), c(-0.02, my + 0.02), [0, my + 0.012], c(0.02, my + 0.02), c(0.07, my + 0.028), c(0.15, my - 0.02),
    c(0.07, my - 0.004), [0, my - 0.008], c(-0.07, my - 0.004)], true);
  g.fill();
  g.fillStyle = skinRGB(0.823, 0.654, 0.64, 0.75);  // lower lip
  curve([c(-0.135, my - 0.018), c(-0.07, my - 0.006), [0, my - 0.01], c(0.07, my - 0.006), c(0.135, my - 0.018),
    c(0.075, my - 0.006 - 0.052 * f), [0, my - 0.01 - 0.056 * f], c(-0.075, my - 0.006 - 0.052 * f)], true);
  g.fill();
  g.strokeStyle = skinRGB(0.47, 0.28, 0.29, 1); g.lineWidth = 0.011 * K;
  curve([c(-0.155, my - 0.026), c(-0.08, my - 0.004), [0, my - 0.009], c(0.08, my - 0.004), c(0.155, my - 0.026)]);
  g.stroke();
  shade(true);
  blob(0, my - 0.1, 0.1, 0.035, "150,112,110", 0.3);
  shade(false);

  }
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 8;
  return tex;
}
if (typeof module !== "undefined") module.exports = { makeCharacter, makeProtagonist, makeCharacterFaceTexture, CHARACTER_LOOK, ProtagonistColors };
