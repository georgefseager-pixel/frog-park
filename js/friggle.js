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

function makeFriggle(pose) {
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
  const skull = mesh(new THREE.IcosahedronGeometry(0.42, 2), M.plush, 0, 0, 0, head);
  skull.scale.set(HA / 0.42, HB / 0.42, HC / 0.42);
  // A point on the front of the head's surface, nudged out a little
  const onFace = (x, y, out) => {
    const k = 1 - (x / HA) ** 2 - (y / HB) ** 2;
    return new THREE.Vector3(x, y, HC * Math.sqrt(Math.max(k, 0)) + (out || 0.012));
  };
  for (const s of [-1, 1]) {
    // Eye bump and bead eye
    mesh(new THREE.IcosahedronGeometry(0.17, 1), M.plush, s * 0.36, 0.26, 0.08, head);
    mesh(new THREE.IcosahedronGeometry(0.042, 1), M.eye, s * 0.37, 0.3, 0.235, head);
    // Nostril
    const n = mesh(new THREE.IcosahedronGeometry(0.022, 0), M.dark, 0, 0, 0, head);
    n.position.copy(onFace(s * 0.07, 0.1, 0.004));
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
  const shoulders = [];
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
  root.userData = { neck, shoulderL: shL, shoulderR: shR, hipL, hipR, pose };

  // ---- poses ----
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
      root.rotation.z = 0.06;
      break;
    case "peek":
      neck.rotation.set(0.1, 0.25, 0.5);
      shL.rotation.set(-0.5, 0, -0.2);
      break;
    default: // "stand"
      shL.rotation.z = -0.4; shR.rotation.z = 0.4;
  }
  return root;
}
