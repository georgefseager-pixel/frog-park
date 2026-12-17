// Player: walks around. Shows the model named in tuning (player.model), or a greybox capsule if there isn't one.
// Dash, hiding and taking arrive in later phases.
const Player = (() => {
  let mesh, T, visual, walkCycle = 0;
  let mixer = null, walkAction = null, idleAction = null, walkWeight = 0, breath = 0;
  const vel = { x: 0, z: 0 };
  let facing = 0;   // radians, 0 = facing down the screen (+z)

  function create(scene, tuning) {
    T = tuning;
    const p = T.player, pal = T.palette;
    mesh = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({ color: pal.warmBrown, roughness: 0.9 });
    const bodyHeight = p.height - p.radius * 2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(p.radius, p.radius, bodyHeight, 20), mat);
    body.position.y = p.height / 2;
    const top = new THREE.Mesh(new THREE.SphereGeometry(p.radius, 20, 12), mat);
    top.position.y = p.height - p.radius;
    const bottom = top.clone();
    bottom.position.y = p.radius;
    // a cream nose so you can see which way the capsule faces
    const nose = new THREE.Mesh(new THREE.SphereGeometry(p.radius * 0.35, 12, 8), new THREE.MeshStandardMaterial({ color: pal.cream, roughness: 0.9 }));
    nose.position.set(0, p.height * 0.75, p.radius * 0.95);
    visual = new THREE.Group();   // the part that waddles; the capsule or the model goes inside
    mesh.add(visual);
    for (const m of [body, top, bottom, nose]) { m.castShadow = true; visual.add(m); }
    loadModel(p);

    scene.add(mesh);
    reset();
    return mesh;
  }

  function parseGlb(name, onLoad) {
    const data = name && window.GAME_MODELS && GAME_MODELS[name];
    if (!data || !THREE.GLTFLoader) return;
    const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
    new THREE.GLTFLoader().parse(bytes.buffer, '', onLoad, err => console.error('Could not load model ' + name, err));
  }

  // Swap the capsule for the real model, scaled to modelHeight with its feet on the ground.
  // The model file carries the walk animation; the idle animation comes from a second, bones-only file.
  function loadModel(p) {
    parseGlb(p.model, gltf => {
      const model = gltf.scene;
      model.updateMatrixWorld(true);
      const box = measure(model);
      const scale = p.modelHeight / (box.max.y - box.min.y);
      model.scale.multiplyScalar(scale);
      model.position.set(-(box.min.x + box.max.x) / 2 * scale, -box.min.y * scale, -(box.min.z + box.max.z) / 2 * scale);
      model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material.metalness = 0; } });
      const holder = new THREE.Group();
      holder.rotation.y = p.modelTurnDeg * Math.PI / 180;
      holder.add(model);
      visual.clear();
      visual.add(holder);

      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(model);
        walkAction = mixer.clipAction(inPlace(gltf.animations[0]));
        walkAction.play();
        walkAction.setEffectiveWeight(0);
        parseGlb(p.idleAnimation, idle => {
          if (!idle.animations.length) return;
          idleAction = mixer.clipAction(squareUp(inPlace(idle.animations[0])));
          idleAction.play();
        });
      }
    });
  }

  // The model's real size. A rigged mesh is drawn where its skeleton puts it, so its own
  // position and scale don't count: its raw shape is already the true size.
  function measure(model) {
    const box = new THREE.Box3();
    model.traverse(o => {
      if (!o.isMesh) return;
      o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox.clone();
      if (!o.isSkinnedMesh) b.applyMatrix4(o.matrixWorld);
      box.union(b);
    });
    return box;
  }

  // Keep an animation on the spot: the game moves the player, not the animation.
  function inPlace(clip) {
    for (const track of clip.tracks) {
      if (!/hips\.position$/i.test(track.name)) continue;
      for (let i = 0; i < track.values.length; i += 3) { track.values[i] = track.values[0]; track.values[i + 2] = track.values[2]; }
    }
    return clip;
  }

  // Turn a fidgety standing animation into one calm standing pose: hold its first frame, and take
  // the turn and tilt out of the body and head so the character looks the way the player faces.
  // (The gentle breathing is added in update.)
  function squareUp(clip) {
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const track of clip.tracks) {
      const size = track.getValueSize();
      if (/^(hips|spine\d*|neck|head)\.quaternion$/i.test(track.name)) {
        e.setFromQuaternion(q.fromArray(track.values, 0), 'YXZ');
        e.y = 0; e.z = 0;
        if (!/^hips/i.test(track.name)) e.x = 0;   // head up, not looking at its feet
        q.setFromEuler(e).toArray(track.values, 0);
      }
      for (let i = size; i < track.values.length; i++) track.values[i] = track.values[i % size];
    }
    return clip;
  }

  function reset() {
    mesh.position.set(0, 0, 0);
    vel.x = vel.z = 0;
    facing = 0;
    mesh.rotation.y = 0;
  }

  function update(dt) {
    const p = T.player;
    const input = Input.move();
    // The camera never turns, so "up the screen" is always -z.
    const targetX = input.x * p.walkSpeed;
    const targetZ = -input.y * p.walkSpeed;

    // move the velocity toward the target at a fixed acceleration: snappy, but not instant
    const dx = targetX - vel.x, dz = targetZ - vel.z;
    const diff = Math.hypot(dx, dz);
    const step = p.acceleration * dt;
    if (diff <= step) { vel.x = targetX; vel.z = targetZ; }
    else { vel.x += dx / diff * step; vel.z += dz / diff * step; }

    mesh.position.x += vel.x * dt;
    mesh.position.z += vel.z * dt;

    // stay on the test plane
    const limit = T.testPlane.size / 2 - p.radius;
    mesh.position.x = Math.max(-limit, Math.min(limit, mesh.position.x));
    mesh.position.z = Math.max(-limit, Math.min(limit, mesh.position.z));

    // turn to face the way we're pushing
    if (Math.hypot(input.x, input.y) > 0.1) {
      const want = Math.atan2(targetX, targetZ);
      let delta = want - facing;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const maxTurn = p.turnSpeedDegPerSec * Math.PI / 180 * dt;
      facing += Math.max(-maxTurn, Math.min(maxTurn, delta));
      mesh.rotation.y = facing;
    }

    const amount = Math.min(1, Math.hypot(vel.x, vel.z) / p.walkSpeed);

    // rigged model: blend between the idle and walk animations by how fast we're going
    if (mixer) {
      const k = Math.min(1, dt / p.animationBlendSeconds);
      walkWeight += ((amount > 0.05 ? 1 : 0) - walkWeight) * k;
      walkAction.setEffectiveWeight(idleAction ? walkWeight : 1);
      walkAction.timeScale = p.walkAnimationSpeed * (idleAction ? Math.max(0.5, amount) : amount);
      if (idleAction) idleAction.setEffectiveWeight(1 - walkWeight);
      mixer.update(dt);
      // breathing while standing: a slow, slight squash and stretch
      breath += dt * p.idleBreathsPerSecond * Math.PI * 2;
      const puff = Math.sin(breath) * p.idleBreatheAmount * (1 - walkWeight);
      visual.scale.set(1 - puff * 0.5, 1 + puff, 1 - puff * 0.5);
      return;
    }

    // greybox capsule: a little hop and side-to-side lean, stronger the faster we go
    walkCycle += dt * p.waddleStepsPerSecond * Math.PI * amount;
    if (amount < 0.05) walkCycle = 0;
    visual.position.y = Math.abs(Math.sin(walkCycle)) * p.waddleBobHeight * amount;
    visual.rotation.z = Math.sin(walkCycle) * p.waddleTiltDeg * Math.PI / 180 * amount;
  }

  return {
    create, reset, update,
    get position() { return mesh.position; },
    get speed() { return Math.hypot(vel.x, vel.z); },
    get facingDeg() { return ((facing * 180 / Math.PI) % 360 + 360) % 360; }
  };
})();
