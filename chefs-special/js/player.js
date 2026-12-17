// Player: walks around. Shows the model named in tuning (player.model), or a greybox capsule if there isn't one.
// Walks, dashes (while there's stamina) and can be tucked into a hiding spot. Taking arrives in Phase 2.
const Player = (() => {
  let mesh, T, visual, walkCycle = 0;
  let hipsSpot = null;
  let mixer = null, breath = 0, doing = null, debugDoing = null;
  const clips = {}, weights = {};   // animation name -> action, and how much of it is showing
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
        const add = (name, clip) => { const act = mixer.clipAction(clip); act.play(); act.setEffectiveWeight(0); clips[name] = act; weights[name] = 0; };
        add('walk', inPlace(gltf.animations[0]));
        for (const name in p.animations) {
          const info = p.animations[name];
          if (info && info.file) parseGlb(info.file, file => { if (file.animations.length) add(name, name === 'idle' ? squareUp(inPlace(file.animations[0])) : inPlace(file.animations[0])); });
        }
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
    const made = [t.root, t.middle].map((at, i) => {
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

    // How far is each point from the tail tip, walking along the surface? That says what is tail
    // (close to the tip) and what is body, with a smooth hand-over in between, so nothing tears.
    const key = i => Math.round(pos.getX(i) * 2000) + ',' + Math.round(pos.getY(i) * 2000) + ',' + Math.round(pos.getZ(i) * 2000);
    const ids = new Map(), weld = new Int32Array(pos.count), P = [];
    for (let i = 0; i < pos.count; i++) { const k = key(i); if (!ids.has(k)) { ids.set(k, P.length); P.push([pos.getX(i), pos.getY(i), pos.getZ(i)]); } weld[i] = ids.get(k); }
    const near = P.map(() => []), ix = g.index;
    for (let f = 0; f < ix.count; f += 3) {
      const tri = [weld[ix.getX(f)], weld[ix.getX(f + 1)], weld[ix.getX(f + 2)]];
      for (let e = 0; e < 3; e++) { const u = tri[e], v = tri[(e + 1) % 3]; if (u !== v) { const d = Math.hypot(P[u][0] - P[v][0], P[u][1] - P[v][1], P[u][2] - P[v][2]); near[u].push([v, d]); near[v].push([u, d]); } }
    }
    let tip = -1;
    for (let i = 0; i < P.length; i++) if (P[i][1] < t.tipMaxY && P[i][2] < t.tipMaxZ && (tip < 0 || P[i][0] > P[tip][0])) tip = i;
    if (tip < 0) return null;
    const dist = new Float32Array(P.length).fill(Infinity), done = new Uint8Array(P.length), open = [tip];
    dist[tip] = 0;
    while (open.length) {
      let b = 0; for (let k = 1; k < open.length; k++) if (dist[open[k]] < dist[open[b]]) b = k;
      const u = open.splice(b, 1)[0];
      if (done[u]) continue; done[u] = 1;
      if (dist[u] > t.bodyFrom) continue;                       // far enough: the rest is body
      for (const [v, d] of near[u]) if (dist[u] + d < dist[v]) { dist[v] = dist[u] + d; open.push(v); }
    }

    // Three zones by distance from the tip: the tail itself goes to the tail bones; the patch of
    // body round its root goes to the hips (the auto-rig had it following the left leg, which tore
    // the root apart on every step); further out that fades back to how the body was rigged.
    const iHips = bones.indexOf(hips);
    let count = 0;
    for (let i = 0; i < pos.count; i++) {
      const d = dist[weld[i]];
      if (!(d < t.bodyFrom)) continue;
      const tail = 1 - smooth(t.fullyTailWithin, t.tailEndsAt, d);
      const body = smooth(t.hipsUntil, t.bodyFrom, d) * (1 - tail);     // share left with the original rig
      const toTip = 1 - smooth(t.tipBoneWithin, t.rootBoneFrom, d);
      const share = new Map();
      const give = (bone, w) => { if (w > 0) share.set(bone, (share.get(bone) || 0) + w); };
      const idx = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)], w = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)];
      for (let k = 0; k < 4; k++) give(idx[k], w[k] * body);
      give(iHips, 1 - tail - body);
      give(i1, tail * (1 - toTip));
      give(i2, tail * toTip);
      const top = [...share.entries()].sort((p, q) => q[1] - p[1]).slice(0, 4), sum = top.reduce((n, e) => n + e[1], 0) || 1;
      while (top.length < 4) top.push([0, 0]);
      si.setXYZW(i, top[0][0], top[1][0], top[2][0], top[3][0]);
      sw.setXYZW(i, top[0][1] / sum, top[1][1] / sum, top[2][1] / sum, top[3][1] / sum);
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
      // every clip stands on the same spot as the first one loaded (the walk), so blending between them never slides
      if (!hipsSpot) hipsSpot = [track.values[0], track.values[2]];
      for (let i = 0; i < track.values.length; i += 3) { track.values[i] = hipsSpot[0]; track.values[i + 2] = hipsSpot[1]; }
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
      // which animation should be showing? A held action (grab, pick up, scrub) beats everything;
      // then carrying; then run / sneak / walk by speed; otherwise stand.
      const A = p.animations, now = debugDoing || doing, act = now && clips[now.clip] ? now : null;
      let want = 'idle';
      if (act) want = act.clip;
      else if (carrying && clips.carry) want = 'carry';
      else if (moving) want = dashing && clips.run ? 'run' : amount < p.sneakBelowSpeedFraction && clips.sneak ? 'sneak' : 'walk';
      if (!clips[want]) want = 'walk';
      for (const name in clips) {
        weights[name] += ((name === want ? 1 : 0) - weights[name]) * k;
        clips[name].setEffectiveWeight(weights[name]);
      }
      clips.walk.timeScale = p.walkAnimationSpeed * (clips.idle ? Math.max(0.5, amount) : amount);
      if (clips.run) clips.run.timeScale = p.runAnimationSpeed;
      if (clips.sneak) clips.sneak.timeScale = A.sneak.speed * Math.max(0.5, amount / p.sneakBelowSpeedFraction);
      if (clips.carry) clips.carry.timeScale = moving ? A.carry.speed * Math.max(0.5, amount) : 0;   // standing still: hold the pose
      for (const name of ['grab', 'pickup', 'scrub']) if (clips[name]) clips[name].timeScale = 0;
      if (act) {
        // a held action plays through its chosen part of the clip as the hold fills up
        const info = A[act.clip], span = info.to - info.from;
        const along = info.swing ? 0.5 - 0.5 * Math.cos(act.seconds * Math.PI * 2 / info.swing) : act.done;
        clips[act.clip].time = act.fixed !== undefined ? act.fixed : info.from + span * Math.max(0, Math.min(1, along));
      }
      mixer.update(dt);
      // the tail: swings out behind turns (on a spring, so it overshoots and settles), wags with the walk
      if (tailBones && dt > 0) {
        const t = T.tail, deg = Math.PI / 180;
        let turned = facing - lastFacing; lastFacing = facing;
        while (turned > Math.PI) turned -= Math.PI * 2;
        while (turned < -Math.PI) turned += Math.PI * 2;
        const want = Math.max(t.minDeg * deg, Math.min(t.maxDeg * deg, -turned / dt * t.swingPerTurnRate));
        tailVel += ((want - tailAngle) * t.spring - tailVel * t.damping) * dt;
        tailAngle += tailVel * dt;
        tailTime += dt * (moving ? t.wagPerSecond : t.idleWagPerSecond) * Math.PI * 2;
        const wag = Math.sin(tailTime) * (moving ? t.wagDeg * amount : t.idleWagDeg) * deg;
        tailLift += ((dashing ? t.dashLiftDeg * deg : 0) - tailLift) * k;
        // the tail curls round to one side, so it can swing back further than it can swing in
        const swing = Math.max(t.minDeg * deg, Math.min(t.maxDeg * deg, tailAngle + wag + tailTest));
        tailBones[0].quaternion.copy(tailBones[0].userData.rest).multiply(tailQ.setFromEuler(tailE.set(0, swing * 0.6, tailLift)));
        tailBones[1].quaternion.copy(tailBones[1].userData.rest).multiply(tailQ.setFromEuler(tailE.set(0, swing * 0.7, tailLift * 0.6)));
      }
      // breathing while standing: a slow, slight squash and stretch
      breath += dt * p.idleBreathsPerSecond * Math.PI * 2;
      const puff = Math.sin(breath) * p.idleBreatheAmount * (weights.idle || 0);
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
    // what the otter is busy doing, for the animation: { clip, done 0-1, seconds } or null
    set doing(v) { doing = v; }, get clipNames() { return Object.keys(clips); }, debugClip(name, time) { debugDoing = name ? { clip: name, done: 0, seconds: 0, fixed: time } : null; },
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
