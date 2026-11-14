// ============================================================
// friggle.js — Friggle Fraggle, the park's mascot
// ============================================================
// A soft, plush-looking frog about 2 m tall: a big wide head with eye bumps
// on the top corners and little black bead eyes, two nostril dots, a long
// thin smile, a pear-shaped body, long floppy arms and big round feet with
// three toe bumps each.
//
// makeFriggle(pose) builds one and returns a THREE.Group whose feet sit at
// y = 0 and who faces +Z. Joints you can turn: group.userData.neck,
// .shoulderL, .shoulderR, .hipL, .hipR (handy for the prowling version later).
//
// Poses: "stand", "wave", "cheer", "hug", "point", "sit", "slump", "peek"

const FRIGGLE_POSES = ["stand", "wave", "cheer", "hug", "point", "sit", "slump", "peek"];

const FriggleMats = {
  plush: null, dark: null, eye: null,
  get() {
    if (!this.plush) {
      this.plush = new THREE.MeshPhongMaterial({ color: 0x8cc85c, flatShading: true, shininess: 2 });
      this.dark = new THREE.MeshPhongMaterial({ color: 0x3f6a2c, flatShading: true, shininess: 2 });
      this.eye = new THREE.MeshPhongMaterial({ color: 0x080808, shininess: 90, specular: 0x666666 });
    }
    return this;
  },
};

function makeFriggle(pose, opts) {
  const monster = !!(opts && opts.monster);
  const M = FriggleMats.get();
  const root = new THREE.Group();
  const mesh = (geo, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // Sitting lowers everything and points the legs forward (like a plush toy on a shelf)
  const sitting = pose === "sit";
  const drop = sitting ? -0.4 : 0;

  // ---- body: a soft pear ----
  const body = mesh(new THREE.IcosahedronGeometry(0.42, 1), M.plush, 0, 0.8 + drop, 0, root);
  body.scale.set(1.06, 1.3, 0.88);

  // ---- head (turns at the neck) ----
  const neck = new THREE.Group();
  neck.position.set(0, 1.22 + drop, 0);
  root.add(neck);
  const head = new THREE.Group();
  head.position.y = 0.3;
  neck.add(head);
  const HA = 0.567, HB = 0.357, HC = 0.441; // head ellipsoid half-sizes (x, y, z)
  const headScale = new THREE.Vector3(HA / 0.42, HB / 0.42, HC / 0.42);
  // A point on the front of the head's surface, nudged out a little
  const onFace = (x, y, out) => {
    const k = 1 - (x / HA) ** 2 - (y / HB) ** 2;
    return new THREE.Vector3(x, y, HC * Math.sqrt(Math.max(k, 0)) + (out || 0.012));
  };

  // The ordinary figures have a solid head. The monster's head is split along
  // the smile: the top half (with the eyes) is hinged at the back, so it can
  // swing open to show the mouth full of teeth inside.
  let skull, top = head, hinge = new THREE.Vector3();
  const teeth = []; // (hidden while the mouth is shut, or they'd poke through the chin)
  const splitY = -0.07;
  if (!monster) {
    skull = mesh(new THREE.IcosahedronGeometry(0.42, 2), M.plush, 0, 0, 0, head);
    skull.scale.copy(headScale);
  } else {
    const theta = Math.acos(splitY / HB); // where the smile line cuts the (unit) head
    const capY = 0.42 * Math.cos(theta), capR = 0.42 * Math.sin(theta);
    const mouthMat = new THREE.MeshPhongMaterial({ color: 0x2a0406, flatShading: true, shininess: 60 });
    const toothMat = new THREE.MeshPhongMaterial({ color: 0xd8d0b0, flatShading: true, shininess: 50 });

    // Lower jaw (stays on the head)
    const lower = new THREE.Group();
    lower.scale.copy(headScale);
    head.add(lower);
    skull = mesh(new THREE.SphereGeometry(0.42, 12, 3, 0, Math.PI * 2, theta, Math.PI - theta), M.plush, 0, 0, 0, lower);
    const lowCap = mesh(new THREE.CircleGeometry(capR, 12), mouthMat, 0, capY, 0, lower);
    lowCap.rotation.x = -Math.PI / 2;
    const tongue = mesh(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshPhongMaterial({ color: 0x6a1a24, flatShading: true, shininess: 70 }), 0, capY, 0.08, lower);
    tongue.scale.set(1.3, 0.25, 1.2);

    // Top of the head, hinged at the back of the smile line
    hinge.set(0, splitY, -HC * 0.85);
    top = new THREE.Group();
    top.position.copy(hinge);
    head.add(top);
    const upper = new THREE.Group();
    upper.position.copy(hinge).negate();
    upper.scale.copy(headScale);
    top.add(upper);
    mesh(new THREE.SphereGeometry(0.42, 12, 6, 0, Math.PI * 2, 0, theta), M.plush, 0, 0, 0, upper);
    const upCap = mesh(new THREE.CircleGeometry(capR, 12), mouthMat, 0, capY - 0.002, 0, upper);
    upCap.rotation.x = Math.PI / 2;

    // Two rows of teeth round the front of the mouth, long fangs at the corners
    for (let i = 0; i <= 12; i++) {
      const a = 0.1 * Math.PI + (i / 12) * 0.8 * Math.PI;
      const fang = i === 2 || i === 10;
      const len = fang ? 0.24 : 0.11 + Math.random() * 0.04;
      const geo = new THREE.ConeGeometry(fang ? 0.045 : 0.034, len, 4);
      const x = Math.cos(a) * HA * 0.86, z = Math.sin(a) * HC * 0.86;
      teeth.push(mesh(geo, toothMat, x, splitY + len / 2, z, head));         // bottom row, pointing up
      const t = mesh(geo, toothMat, x - hinge.x, splitY - len / 2 - hinge.y, z - hinge.z, top); // top row, pointing down
      teeth.push(t);
      t.rotation.x = Math.PI;
    }
  }
  // Things on the top half of the head go on `top` (the hinged part, for the monster)
  const topMesh = (geo, mat, x, y, z) => mesh(geo, mat, x - hinge.x, y - hinge.y, z - hinge.z, top);
  const eyes = [];
  for (const s of [-1, 1]) {
    // Eye bump and bead eye
    topMesh(new THREE.IcosahedronGeometry(0.17, 1), M.plush, s * 0.36, 0.26, 0.08);
    eyes.push(topMesh(new THREE.IcosahedronGeometry(0.042, 1), M.eye, s * 0.37, 0.3, 0.235));
    // Nostril
    const p = onFace(s * 0.07, 0.1, 0.004);
    const n = topMesh(new THREE.IcosahedronGeometry(0.022, 0), M.dark, p.x, p.y, p.z);
    n.scale.set(0.8, 1.4, 0.4);
  }
  // The smile: a thin stitched line that follows the curve of the face
  const smilePts = [];
  for (let i = 0; i <= 12; i++) {
    const x = -0.36 + (i / 12) * 0.72;
    smilePts.push(onFace(x, -0.07 + 0.22 * x * x));
  }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(smilePts), 16, 0.011, 4, false), M.dark, 0, 0, 0, head);

  // ---- arms: long and floppy, hanging from the shoulders ----
  const armGeo = new THREE.CylinderGeometry(0.1, 0.135, 0.62, 6);
  armGeo.translate(0, -0.31, 0);
  const handGeo = new THREE.IcosahedronGeometry(0.15, 1);
  const shoulders = [], hands = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(s * 0.34, 1.1 + drop, 0);
    root.add(sh);
    mesh(new THREE.IcosahedronGeometry(0.13, 1), M.plush, 0, 0, 0, sh);
    mesh(armGeo, M.plush, 0, 0, 0, sh);
    const hand = mesh(handGeo, M.plush, 0, -0.68, 0.02, sh);
    hand.scale.set(0.95, 0.8, 0.7);
    sh.rotation.z = s * 0.28; // arms hang a little away from the body
    shoulders.push(sh);
    hands.push(hand);
  }

  // ---- legs and big round feet ----
  const legGeo = new THREE.IcosahedronGeometry(0.17, 1);
  const hips = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group();
    // Sitting: legs stick straight out in front, soles facing forward
    hip.position.set(s * 0.18, sitting ? 0.2 : 0.42, sitting ? 0.12 : 0);
    root.add(hip);
    const leg = mesh(legGeo, M.plush, 0, sitting ? -0.28 : -0.17, 0, hip);
    leg.scale.set(1, sitting ? 1.9 : 1.3, 1);
    const foot = new THREE.Group();
    foot.position.set(0, sitting ? -0.56 : -0.34, 0.1);
    hip.add(foot);
    const sole = mesh(new THREE.IcosahedronGeometry(0.2, 1), M.plush, 0, 0, 0, foot);
    sole.scale.set(1.15, 0.45, 1.4);
    for (const t of [-1, 0, 1]) {
      const toe = mesh(new THREE.IcosahedronGeometry(0.085, 1), M.plush, t * 0.12, 0.0, 0.25 - Math.abs(t) * 0.04, foot);
      toe.scale.set(1, 0.75, 1);
    }
    foot.rotation.y = s * 0.15; // toes turned out a little
    hips.push(hip);
  }

  const [shL, shR] = shoulders, [hipL, hipR] = hips;
  root.userData = { neck, head, top, eyes, hands, teeth, shoulderL: shL, shoulderR: shR, hipL, hipR, pose, body, skull, dirt: 0, sitting };
  setFriggleJaw(root, 0);
  if (monster && !opts.clean) addBloodstains(root);
  applyFrigglePose(root, pose);
  return root;
}

// Put a figure into one of the poses (resets its joints first, so it can be
// re-posed any time). "sit" only works on a figure that was built sitting.
function applyFrigglePose(fig, pose) {
  const { neck, shoulderL: shL, shoulderR: shR, hipL, hipR, sitting } = fig.userData;
  fig.userData.pose = pose;
  neck.rotation.set(0, 0, 0);
  shL.rotation.set(0, 0, -0.28);
  shR.rotation.set(0, 0, 0.28);
  hipL.rotation.set(sitting ? -Math.PI / 2 : 0, 0, 0);
  hipR.rotation.set(sitting ? -Math.PI / 2 : 0, 0, 0);
  fig.rotation.z = 0;

  // Shoulders: rotation.x < 0 swings an arm forward; rotation.z raises it out
  // to the side (negative for the left arm, positive for the right).
  switch (pose) {
    case "wave":
      shR.rotation.set(-0.2, 0, 2.5);
      neck.rotation.z = -0.15;
      break;
    case "cheer":
      shL.rotation.set(-0.3, 0, -2.6);
      shR.rotation.set(-0.3, 0, 2.6);
      neck.rotation.x = -0.15;
      break;
    case "hug":
      shL.rotation.set(-1.35, 0, 0.25);
      shR.rotation.set(-1.35, 0, -0.25);
      neck.rotation.x = 0.1;
      break;
    case "point":
      shR.rotation.set(-1.55, 0.0, 0.1);
      neck.rotation.set(0.05, -0.25, 0.1);
      break;
    case "sit":
      hipL.rotation.x = hipR.rotation.x = -Math.PI / 2;
      shL.rotation.z = -0.45; shR.rotation.z = 0.45;
      shL.rotation.x = shR.rotation.x = -0.25;
      neck.rotation.z = 0.08;
      break;
    case "slump":
      // Powered down: head lolling forward, arms dangling, leaning
      neck.rotation.set(0.55, 0, 0.25);
      shL.rotation.z = -0.08; shR.rotation.z = 0.08;
      shL.rotation.x = shR.rotation.x = 0.1;
      fig.rotation.z = 0.06;
      break;
    case "peek":
      neck.rotation.set(0.1, 0.25, 0.5);
      shL.rotation.set(-0.5, 0, -0.2);
      break;
    default: // "stand"
      shL.rotation.z = -0.4; shR.rotation.z = 0.4;
  }
}

// The monster's subtle bloodstains: dark red smears round the mouth, on the
// hands and a few spots and streaks down the tummy. Easy to miss in the dark.
function addBloodstains(fig) {
  const ud = fig.userData;
  // Dried-blood colours: dark enough that you have to look twice
  const mats = [0x3a1408, 0x33120a, 0x45160c].map((c) => new THREE.MeshPhongMaterial({ color: c, flatShading: true, shininess: 40 }));
  const geo = new THREE.IcosahedronGeometry(0.1, 0);
  const z = new THREE.Vector3(0, 0, 1);
  const stain = (parent, nrm, r, sx, sy, i) => {
    nrm.normalize();
    const s = new THREE.Mesh(geo, mats[i % 3]);
    s.position.copy(nrm).multiplyScalar(r);
    s.quaternion.setFromUnitVectors(z, nrm);
    s.scale.set(sx, sy, 0.22);
    parent.add(s);
  };
  // Round the mouth / chin (on the lower jaw, just under the smile)
  const jaw = ud.skull.parent;
  stain(jaw, new THREE.Vector3(0.45, -0.35, 1), 0.41, 0.55, 0.3, 0);   // corner of the mouth
  stain(jaw, new THREE.Vector3(-0.2, -0.5, 1), 0.41, 0.35, 0.45, 1);   // chin dribble
  // Tummy: one smear and a couple of drips
  stain(ud.body, new THREE.Vector3(0.15, 0.5, 1), 0.405, 0.45, 0.7, 0);
  stain(ud.body, new THREE.Vector3(0.22, 0.1, 1), 0.405, 0.18, 0.5, 2);
  stain(ud.body, new THREE.Vector3(-0.3, 0.25, 1), 0.405, 0.22, 0.22, 1);
  // Hands (mittens), on the palms
  for (const h of ud.hands) stain(h, new THREE.Vector3(0, -0.4, 1), 0.14, 0.6, 0.5, 1);
}

// ------------------------------------------------------------
// Dirty figures (Night 2 onwards)
// ------------------------------------------------------------
// setFriggleDirt(fig, amount): 1 = filthy, 0 = spotless. A dirty figure gets
// its own grimy-coloured plush, mud splats on its body and head, and a few
// flies buzzing round its head. As you clean it, the colour comes back and the
// splats shrink away; at 0 they're gone.

const FRIGGLE_CLEAN = new THREE.Color(0x8cc85c);
const FRIGGLE_DIRTY = new THREE.Color(0x4d4f2c);

function setFriggleDirt(fig, amount) {
  const ud = fig.userData;
  amount = Math.max(0, Math.min(1, amount));
  ud.dirt = amount;

  // First time: give this figure its own copy of the plush material, and add the mud and flies
  if (amount > 0 && !ud.dirtMat) {
    const M = FriggleMats.get();
    ud.dirtMat = M.plush.clone();
    fig.traverse((o) => { if (o.isMesh && o.material === M.plush) o.material = ud.dirtMat; });

    const mudMats = [0x3b2a17, 0x2e2412, 0x4a3a1e].map((c) => new THREE.MeshPhongMaterial({ color: c, flatShading: true, shininess: 40 }));
    ud.splats = [];
    const splatGeo = new THREE.IcosahedronGeometry(0.1, 0);
    const z = new THREE.Vector3(0, 0, 1);
    const addSplats = (parent, n, frontBias) => {
      for (let i = 0; i < n; i++) {
        // A random point on the front-ish half of the (unit) surface
        const nrm = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 1.6 - 0.8, Math.random() + frontBias).normalize();
        const s = new THREE.Mesh(splatGeo, mudMats[i % 3]);
        s.position.copy(nrm).multiplyScalar(0.41);
        s.quaternion.setFromUnitVectors(z, nrm);
        const k = 0.6 + Math.random() * 0.8;
        s.userData.size = new THREE.Vector3(k * (1 + Math.random() * 0.6), k, 0.25);
        s.scale.copy(s.userData.size);
        parent.add(s);
        ud.splats.push(s);
      }
    };
    addSplats(ud.body, 9, 0.2);
    addSplats(ud.skull, 6, 0.4);

    // Flies circling the head
    const flies = new THREE.Group();
    flies.position.set(0, ud.neck.position.y + 0.45, 0);
    const flyGeo = new THREE.IcosahedronGeometry(0.018, 0);
    const flyMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
    for (let i = 0; i < 5; i++) {
      const f = new THREE.Mesh(flyGeo, flyMat);
      f.userData = { r: 0.45 + Math.random() * 0.35, speed: 2 + Math.random() * 3, phase: Math.random() * 6.28, h: Math.random() * 0.5 };
      flies.add(f);
    }
    fig.add(flies);
    ud.flies = flies;
  }
  if (!ud.dirtMat) return;

  ud.dirtMat.color.copy(FRIGGLE_CLEAN).lerp(FRIGGLE_DIRTY, amount);
  for (const s of ud.splats) {
    s.visible = amount > 0.02;
    s.scale.copy(s.userData.size).multiplyScalar(0.25 + 0.75 * amount);
  }
  ud.flies.visible = amount > 0.3;
}

// Buzz the flies round (call every frame for dirty figures)
function updateFriggleFlies(fig, time) {
  const flies = fig.userData.flies;
  if (!flies || !flies.visible) return;
  for (const f of flies.children) {
    const u = f.userData, a = time * u.speed + u.phase;
    f.position.set(Math.cos(a) * u.r, u.h + Math.sin(a * 2.7) * 0.15, Math.sin(a * 1.3) * u.r);
  }
}

// Open the monster's mouth (0 = shut, 1.3 = wide open). The teeth only show
// while it's open.
function setFriggleJaw(fig, amount) {
  const ud = fig.userData;
  ud.top.rotation.x = -amount;
  const show = amount > 0.04;
  for (const t of ud.teeth) t.visible = show;
}
