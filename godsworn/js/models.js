// ============================================================
// models.js — characters made outside the game (rigged .glb files in art/models)
// ============================================================
// A student listed in FILES is drawn from their own model instead of one built in code.
// The model stands in for a code-built one everywhere: it carries the same twelve named
// joints in userData (GW.anim.JOINTS), so anim.js poses it without knowing the difference.
// Those joints are stand-ins: plain objects that anim.js turns each frame. pose() then
// carries their turns over to the model's real skeleton (userData.pose, called by anim.js).
//
//   GW.models.load()        start fetching every model (once, at boot)
//   GW.models.has(key)      is this student's model ready?
//   GW.models.make(key)     their model (one each: every student is one person)
//
// Every model shares one skeleton (24 bones, named as below), stands in an A-pose and faces +Z.
GW.models = (function () {
  const api = {};
  const FILES = { odile: "art/models/odile.glb" };
  const ready = {};
  // which bone each of the game's joints turns (the spine's turn is shared over three bones)
  const MAP = {
    pelvis: ["Hips"], spine: ["Spine02", "Spine01", "Spine"], neck: ["neck"], head: ["Head"],
    shoulderL: ["LeftArm"], shoulderR: ["RightArm"], elbowL: ["LeftForeArm"], elbowR: ["RightForeArm"],
    hipL: ["LeftUpLeg"], hipR: ["RightUpLeg"], kneeL: ["LeftLeg"], kneeR: ["RightLeg"],
  };
  // limbs hang straight down in the game's own rest pose (arms a touch out from the body): [bone, its child, out]
  const HANG = [["LeftArm", "LeftForeArm", 0.14], ["LeftForeArm", "LeftHand", 0.14], ["RightArm", "RightForeArm", -0.14], ["RightForeArm", "RightHand", -0.14],
    ["LeftUpLeg", "LeftLeg", 0], ["LeftLeg", "LeftFoot", 0], ["RightUpLeg", "RightLeg", 0], ["RightLeg", "RightFoot", 0]];
  const HEIGHT = 1.8;           // to the crown of the head, for a student of height 1 (as the code-built ones stand)

  api.has = (key) => !!ready[key];
  api.load = function () {
    if (!THREE.GLTFLoader) return;
    const L = new THREE.GLTFLoader();
    for (const key in FILES) L.load(FILES[key], (g) => { try { ready[key] = prepare(g.scene); if (api.onReady) api.onReady(key); } catch (e) { console.error(e); } }, undefined, (e) => console.warn("model " + key + " not loaded", e));
  };
  api.make = (key) => ready[key];

  const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qi = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), e = new THREE.Euler();
  const ID = new THREE.Quaternion();

  function prepare(scene) {
    const model = new THREE.Group();
    const inner = new THREE.Group(); inner.add(scene); model.add(inner);
    const bones = {}, meshes = [];
    scene.traverse(o => {
      if (o.isBone || o.type === "Bone") bones[o.name] = o;
      if (o.isMesh) {
        meshes.push(o); o.frustumCulled = false; o.castShadow = true;
        const m = o.material; m.metalness = 0; m.roughness = 0.85; m.side = THREE.FrontSide;
        // lit like the code-built people: a little of their own colour in the dark
        m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0.32;
      }
    });
    // stand on the ground at the game's scale. (Measured from the skeleton: the mesh's own numbers
    // mean nothing until its bones have placed it.) The model's feet are on its own ground already.
    model.updateMatrixWorld(true);
    const top = bones.head_end || bones.Head, hips = bones.Hips;
    const k = HEIGHT / top.getWorldPosition(v1).y;
    inner.scale.setScalar(k);
    inner.position.x = -hips.getWorldPosition(v2).x * k;
    model.updateMatrixWorld(true);

    // the game's rest pose: limbs hanging, set bone by bone from the shoulder and the hip down
    model.getWorldQuaternion(q2);            // (identity: the model isn't turned yet)
    for (const [name, child, out] of HANG) {
      const b = bones[name], c = bones[child]; if (!b || !c) continue;
      b.getWorldPosition(v1); c.getWorldPosition(v2); v2.sub(v1).normalize();
      v1.set(Math.sin(out), -Math.cos(out), 0);
      q.setFromUnitVectors(v2, v1);                       // the turn, in the model's own axes
      b.getWorldQuaternion(q2); qi.copy(q2).invert();
      b.quaternion.multiply(qi).multiply(q).multiply(q2); // local = local * Rw^-1 * turn * Rw
      model.updateMatrixWorld(true);
    }
    // for each bone a joint turns: its local rest, and its rest in the model's axes (and the inverse)
    const links = [];
    const U = model.userData;
    for (const j of GW.anim.JOINTS) {
      const stand = new THREE.Object3D(); stand.name = j;
      U[j] = stand; model.add(stand);
      const list = MAP[j].map(n => bones[n]).filter(Boolean);
      for (const b of list) {
        b.getWorldQuaternion(q2);
        links.push({ stand, bone: b, share: 1 / list.length, rest: b.quaternion.clone(), w: q2.clone(), wi: q2.clone().invert() });
      }
      // where the joint is, for the heights anim.js measures (hips and knees)
      if (list[0]) { list[0].getWorldPosition(v1); stand.position.copy(v1); }
    }
    U.meshes = meshes;
    U.faceMat = new THREE.MeshStandardMaterial();      // the face is part of the one texture: this stands in for the code that swaps faces
    U.hairMat = { map: null };
    U.fixed = true;                                    // not to be thrown away and rebuilt
    U.pose = function () {
      for (const l of links) {
        e.copy(l.stand.rotation); q.setFromEuler(e);
        if (l.share < 1) q.slerp(ID, 1 - l.share);
        // local = rest * Rw^-1 * turn * Rw : the joint's turn, made about the model's own axes
        l.bone.quaternion.copy(l.rest).multiply(l.wi).multiply(q).multiply(l.w);
      }
    };
    U.pose();
    return model;
  }
  return api;
})();
