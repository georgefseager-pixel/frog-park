// Player: walks around. Shows the model named in tuning (player.model), or a greybox capsule if there isn't one.
// Walks, dashes (while there's stamina) and can be tucked into a hiding spot. Taking arrives in Phase 2.
const Player = (() => {
  let mesh, T, visual, walkCycle = 0;
  let mixer = null, walkAction = null, idleAction = null, runAction = null, walkWeight = 0, runWeight = 0, breath = 0;
  let stamina = 0, sinceDash = 0, tired = false, dashing = false, hiddenIn = null, start = { x: 0, z: 0 };
  const tailQ = new THREE.Quaternion(), tailE = new THREE.Euler(); let tailTest = 0;
  let tailBones = null, tailAngle = 0, tailVel = 0, tailTime = 0, lastFacing = 0, tailLift = 0;
  let busy = false, carrying = false, hopLeft = 0, bob = 0, hideSeen = false;
  const vel = { x: 0, z: 0 };
  let facing = 0;   // radians, 0 = facing down the screen (+z)

  function create(scene, tuning, startAt) {
    T = tuning;
    start = startAt;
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
      model.traverse(o => { if (o.isSkinnedMesh && !tailBones) tailBones = freeTail(o, T.tail); });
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
        parseGlb(p.runAnimation, run => {
          if (!run.animations.length) return;
          runAction = mixer.clipAction(inPlace(run.animations[0]));
          runAction.play();
          runAction.setEffectiveWeight(0);
        });
      }
    });
  }

  // The auto-rig has no tail bones, so the tail was glued to the left leg. Give it two bones of its
  // own, hanging off the hips, and hand the tail's surface over to them (blending in at the root so
  // there is no tear). Returns the two bones, which update() swings about.
  function freeTail(sm, t) {
    const hips = sm.skeleton.bones.find(b => /hips/i.test(b.name));
    const g = sm.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    if (!hips || !si || !sw) return null;
    const bones = sm.skeleton.bones.slice(), inverses = sm.skeleton.boneInverses.slice();
    // rest = bone * inverse: where the resting skeleton puts model-space points
    const rest = new THREE.Matrix4().multiplyMatrices(hips.matrixWorld, inverses[bones.indexOf(hips)]);
    const root = sm.parent;
    let parent = hips;
    const made = [t.base, t.middle].map((at, i) => {
      const bone = new THREE.Bone();
      bone.name = 'Tail' + (i + 1);
      // place it in the world, upright, then hang it on its parent without moving it
      root.updateMatrixWorld(true);
      bone.position.fromArray(at).applyMatrix4(rest).applyMatrix4(new THREE.Matrix4().copy(root.matrixWorld).invert());
      bone.quaternion.copy(root.getWorldQuaternion(new THREE.Quaternion()).invert());
      root.add(bone); bone.updateMatrixWorld(true);
      parent.attach(bone); parent = bone;
      bone.updateMatrixWorld(true);
      bone.userData.rest = bone.quaternion.clone();
      bones.push(bone);
      inverses.push(new THREE.Matrix4().copy(bone.matrixWorld).invert().multiply(rest));
      return bone;
    });
    const i1 = bones.length - 2, i2 = bones.length - 1;
    const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    let count = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (y > t.maxY || z > t.maxZ || x < t.minX) continue;
      const e = (x / t.bodyRadiusX) ** 2 + ((z - t.bodyCentreZ) / t.bodyRadiusZ) ** 2;   // > 1: outside the body's outline
      const a = smooth(t.blendFrom, t.blendTo, e);
      if (a <= 0) continue;
      const along = smooth(0.3, 0.8, (x - t.base[0]) / (t.tipX - t.base[0]));
      // keep the strongest old bone for the blend at the root; the rest goes to the tail bones
      let best = 0; const idx = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)], w = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)];
      for (let k = 1; k < 4; k++) if (w[k] > w[best]) best = k;
      si.setXYZW(i, idx[best], i1, i2, 0);
      sw.setXYZW(i, 1 - a, a * (1 - along), a * along, 0);
      count++;
    }
    si.needsUpdate = sw.needsUpdate = true;
    sm.bind(new THREE.Skeleton(bones, inverses), sm.bindMatrix);
    return count ? made : null;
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
    mesh.position.set(start.x, 0, start.z);
    vel.x = vel.z = 0;
    facing = Math.PI;   // facing up the screen, into the block
    mesh.rotation.y = facing;
    stamina = T.player.dashStaminaSeconds;
    sinceDash = 0; tired = false; dashing = false;
    hiddenIn = null;
    visual.visible = true;
    busy = false; carrying = false; hopLeft = 0; hideSeen = false;
  }

  // a happy little hop and wiggle (after a take)
  function hop() { hopLeft = T.takeEffect.hopSeconds; }

  function faceToward(x, z) {
    facing = Math.atan2(x - mesh.position.x, z - mesh.position.z);
    mesh.rotation.y = facing;
  }

  // Tuck into a hiding spot. Bins and bushes swallow the player; in a doorway you can still see them.
  function hide(spot) {
    hiddenIn = spot;
    vel.x = vel.z = 0;
    dashing = false;
    mesh.position.set(spot.x, 0, spot.z);
    visual.visible = spot.type === 'doorway';
    if (spot.type === 'doorway') { facing = (spot.facingDeg || 0) * Math.PI / 180; mesh.rotation.y = facing; }
  }
  function unhide(at) {
    hiddenIn = null; hideSeen = false;
    visual.visible = true;
    mesh.position.set(at.x, 0, at.z);
    World.resolve(mesh.position, T.player.radius);
  }

  function update(dt) {
    const p = T.player;
    const input = hiddenIn || busy ? { x: 0, y: 0 } : Input.move();
    const pushing = Math.hypot(input.x, input.y) > 0.1;

    // dash: hold to go faster while there's stamina. Run dry and you must wait for some to come back.
    // (You also have to let go of Dash first, or it would stutter on and off.)
    if (stamina >= p.dashMinToStartSeconds && !Input.dashHeld()) tired = false;
    dashing = !hiddenIn && !carrying && pushing && Input.dashHeld() && stamina > 0 && !tired;
    if (dashing) {
      stamina = Math.max(0, stamina - dt);
      sinceDash = 0;
      if (stamina === 0) tired = true;
    } else {
      sinceDash += dt;
      if (sinceDash >= p.dashRefillDelaySeconds) stamina = Math.min(p.dashStaminaSeconds, stamina + dt * p.dashStaminaSeconds / p.dashRefillSeconds);
    }
    const topSpeed = dashing ? p.dashSpeed : p.walkSpeed * (carrying ? p.carrySpeedMultiplier : 1);

    // Pushing up means "away from the camera", so work out which way that is on the ground.
    const yaw = GameCamera.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const targetX = (-fz * input.x + fx * input.y) * topSpeed;
    const targetZ = (fx * input.x + fz * input.y) * topSpeed;

    // move the velocity toward the target at a fixed acceleration: snappy, but not instant
    const dx = targetX - vel.x, dz = targetZ - vel.z;
    const diff = Math.hypot(dx, dz);
    const step = p.acceleration * dt;
    if (diff <= step) { vel.x = targetX; vel.z = targetZ; }
    else { vel.x += dx / diff * step; vel.z += dz / diff * step; }

    if (!hiddenIn) {
      const beforeX = mesh.position.x, beforeZ = mesh.position.z;
      mesh.position.x += vel.x * dt;
      mesh.position.z += vel.z * dt;
      World.resolve(mesh.position, p.radius);
      // walking into a wall shouldn't leave us "running" on the spot at full speed
      if (dt > 0) { vel.x = (mesh.position.x - beforeX) / dt; vel.z = (mesh.position.z - beforeZ) / dt; }
    }

    // turn to face the way we're pushing
    if (pushing) {
      const want = Math.atan2(targetX, targetZ);
      let delta = want - facing;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const maxTurn = p.turnSpeedDegPerSec * Math.PI / 180 * dt;
      facing += Math.max(-maxTurn, Math.min(maxTurn, delta));
      mesh.rotation.y = facing;
    }

    // the hop: up and down once, with a wiggle
    const h = T.takeEffect;
    hopLeft = Math.max(0, hopLeft - dt);
    const hopPhase = hopLeft > 0 ? 1 - hopLeft / h.hopSeconds : 0;
    bob = hopLeft > 0 ? Math.sin(hopPhase * Math.PI) * h.hopHeight : 0;
    mesh.position.y = bob;
    mesh.rotation.z = hopLeft > 0 ? Math.sin(hopPhase * Math.PI * 4) * 0.2 : 0;

    const speedNow = Math.hypot(vel.x, vel.z);
    const amount = Math.min(1, speedNow / p.walkSpeed);

    // rigged model: blend between the idle, walk and run animations by how fast we're going
    if (mixer) {
      const k = Math.min(1, dt / p.animationBlendSeconds);
      const moving = amount > 0.05;
      const wantRun = moving && dashing && runAction ? 1 : 0;
      runWeight += (wantRun - runWeight) * k;
      walkWeight += ((moving ? 1 : 0) - walkWeight) * k;
      const walkOnly = walkWeight * (1 - runWeight);
      walkAction.setEffectiveWeight(idleAction ? walkOnly : 1);
      walkAction.timeScale = p.walkAnimationSpeed * (idleAction ? Math.max(0.5, amount) : amount);
      if (runAction) { runAction.setEffectiveWeight(walkWeight * runWeight); runAction.timeScale = p.runAnimationSpeed; }
      if (idleAction) idleAction.setEffectiveWeight(1 - walkWeight);
      mixer.update(dt);
      // the tail: swings out behind turns (on a spring, so it overshoots and settles), wags with the walk
      if (tailBones && dt > 0) {
        const t = T.tail, deg = Math.PI / 180;
        let turned = facing - lastFacing; lastFacing = facing;
        while (turned > Math.PI) turned -= Math.PI * 2;
        while (turned < -Math.PI) turned += Math.PI * 2;
        const maxSwing = t.maxSwingDeg * deg;
        const want = Math.max(-maxSwing, Math.min(maxSwing, -turned / dt * t.swingPerTurnRate));
        tailVel += ((want - tailAngle) * t.spring - tailVel * t.damping) * dt;
        tailAngle += tailVel * dt;
        tailTime += dt * (moving ? t.wagPerSecond : t.idleWagPerSecond) * Math.PI * 2;
        const wag = Math.sin(tailTime) * (moving ? t.wagDeg * amount : t.idleWagDeg) * deg;
        tailLift += ((dashing ? t.dashLiftDeg * deg : 0) - tailLift) * k;
        // the model's tail curls round to one side: rest it trailing further back, and don't let it swing into the body
        const swing = Math.max(t.minDeg * deg, Math.min(t.maxDeg * deg, t.restDeg * deg + tailAngle + wag + tailTest));
        tailBones[0].quaternion.copy(tailBones[0].userData.rest).multiply(tailQ.setFromEuler(tailE.set(0, swing * 0.6, tailLift)));
        tailBones[1].quaternion.copy(tailBones[1].userData.rest).multiply(tailQ.setFromEuler(tailE.set(0, swing * 0.7, tailLift * 0.6)));
      }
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
    create, reset, update, hide, unhide, hop, faceToward,
    set tailTest(v) { tailTest = v; },
    get hideSeen() { return hideSeen; }, set hideSeen(v) { hideSeen = v; },
    get busy() { return busy; }, set busy(v) { busy = v; },
    get carrying() { return carrying; }, set carrying(v) { carrying = v; },
    get facing() { return facing; },
    get bob() { return bob; },
    get hidden() { return !!hiddenIn; },
    get dashing() { return dashing; },
    get tired() { return tired; },
    get staminaFraction() { return stamina / T.player.dashStaminaSeconds; },
    get position() { return mesh.position; },
    get speed() { return Math.hypot(vel.x, vel.z); },
    get facingDeg() { return ((facing * 180 / Math.PI) % 360 + 360) % 360; }
  };
})();
