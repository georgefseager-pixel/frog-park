// ============================================================
// anim.js — moving a character's joints: walking, running, idling, looking
// ============================================================
// Everyone (the player and every student) is posed by the same code:
//   const a = GW.anim.create(model);          once
//   const bob = GW.anim.update(a, dt, speed, { pose, lookYaw, lookPitch, gesture });
// speed is metres per second along the ground; the gait follows it. When
// standing still the character settles into an idle pose:
//   stand   weight on one leg, breathing
//   behind  hands clasped behind the back
//   cross   arms folded
//   spar    practising cuts at a training dummy
// lookYaw / lookPitch turn the head and neck (radians, relative to the body).
// gesture (0..1) lifts a hand while talking. update() returns how far to
// raise the body this frame (the bob of each step).

GW.anim = (function () {
  const JOINTS = ["pelvis", "spine", "neck", "head", "shoulderL", "shoulderR", "elbowL", "elbowR", "hipL", "hipR", "kneeL", "kneeR"];
  const WALK = 1.75, RUN = 4.5;
  // idle poses: extra rotation [x, y, z] on top of the rest pose, per joint
  const POSES = {
    stand: {},
    behind: { shoulderL: [0.55, -1.35, 0.02], shoulderR: [0.55, 1.35, -0.02], elbowL: [-1.25, 0, 0], elbowR: [-1.25, 0, 0], spine: [-0.03, 0, 0] },
    cross: { shoulderL: [-0.32, -0.75, -0.08], shoulderR: [-0.32, 0.75, 0.08], elbowL: [-1.75, 0, 0], elbowR: [-1.75, 0, 0], spine: [-0.03, 0, 0], head: [0.04, 0, 0] },
    // horror: hands flung up towards the face, leaning back from it
    shock: { shoulderL: [-1.05, -0.35, -0.25], shoulderR: [-1.05, 0.35, 0.25], elbowL: [-1.7, 0, 0], elbowR: [-1.7, 0, 0], spine: [-0.12, 0, 0], neck: [-0.08, 0, 0] },
    spar: { shoulderR: [-0.3, 0, 0], elbowR: [-0.6, 0, 0], hipL: [-0.25, 0, 0], hipR: [0.2, 0, 0], kneeL: [0.25, 0, 0], spine: [0.08, 0, 0] },
    // seated: thighs forward, shins down, hands in the lap
    sit: { hipL: [-1.52, 0, 0.06], hipR: [-1.52, 0, -0.06], kneeL: [1.5, 0, 0], kneeR: [1.5, 0, 0], spine: [0.04, 0, 0],
      shoulderL: [-0.3, 0, 0.05], shoulderR: [-0.3, 0, -0.05], elbowL: [-0.75, 0, 0], elbowR: [-0.75, 0, 0] },
    // seated at a desk or table, forearms on it
    write: { hipL: [-1.52, 0, 0.06], hipR: [-1.52, 0, -0.06], kneeL: [1.5, 0, 0], kneeR: [1.5, 0, 0], spine: [0.18, 0, 0], head: [0.12, 0, 0],
      shoulderL: [-0.55, -0.15, -0.12], shoulderR: [-0.55, 0.15, 0.12], elbowL: [-1.25, 0, 0], elbowR: [-1.25, 0, 0] },
    // a courtly bow, a hand to the heart
    bow: { spine: [0.5, 0, 0], neck: [0.1, 0, 0], head: [0.15, 0, 0], shoulderR: [-0.5, 0.2, 0.3], elbowR: [-1.6, 0, 0], shoulderL: [0.25, 0, -0.1] },
  };
  const SEATED = ["sit", "write"];

  function create(model) {
    const J = model.userData;
    const a = { J, base: {}, phase: 0, move: 0, run: 0, t: Math.random() * 20, w: {}, lookY: 0, lookX: 0, gest: 0, cut: 0 };
    // the rest pose is the one the model was built in, not whatever it was last left doing:
    // models are kept and used again, and one last seen sitting would otherwise "rest" with its legs folded
    const rest = J.restPose || (J.restPose = {});
    for (const k of JOINTS) {
      if (rest[k]) J[k].rotation.copy(rest[k]); else rest[k] = J[k].rotation.clone();
      a.base[k] = rest[k].clone();
    }
    // how high the hips are when standing (to lower them onto a seat)
    const pos = model.position.clone(), rot = model.rotation.y;
    model.position.set(0, 0, 0); model.rotation.y = 0; model.updateMatrixWorld(true);
    a.hipY = J.hipL.getWorldPosition(new THREE.Vector3()).y;
    model.position.copy(pos); model.rotation.y = rot; model.updateMatrixWorld(true);
    for (const p in POSES) a.w[p] = p === "stand" ? 1 : 0;
    return a;
  }

  function update(a, dt, speed, o) {
    o = o || {};
    const J = a.J, base = a.base, ease = GW.ease, lerp = GW.lerp;
    const moving = speed > 0.15;
    a.move = lerp(a.move, moving ? 1 : 0, ease(9, dt));
    a.run = lerp(a.run, GW.clamp((speed - WALK) / (RUN - WALK), 0, 1), ease(7, dt));
    a.t += dt;
    const G = o.gait;                       // everyone walks a little differently
    if (moving) a.phase += speed * lerp(4.4, 2.5, a.run) * dt * (G ? G.cadence : 1);
    else a.phase = lerp(a.phase, Math.round(a.phase / Math.PI) * Math.PI, ease(8, dt));   // settle with feet together

    const want = o.pose && POSES[o.pose] ? o.pose : "stand";
    for (const p in a.w) a.w[p] = lerp(a.w[p], p === want ? 1 : 0, ease(4, dt));
    a.lookY = lerp(a.lookY, GW.clamp(o.lookYaw || 0, -1.15, 1.15), ease(4.5, dt));
    a.lookX = lerp(a.lookX, GW.clamp(o.lookPitch || 0, -0.4, 0.4), ease(4.5, dt));
    a.gest = lerp(a.gest, o.gesture || 0, ease(3, dt));

    const A = lerp(0.4, 0.72, a.run) * a.move;
    const s = Math.sin(a.phase), c = Math.cos(a.phase);
    const still = 1 - a.move;
    const off = {};
    for (const k of JOINTS) off[k] = [0, 0, 0];
    const addTo = (k, x, y, z) => { off[k][0] += x || 0; off[k][1] += y || 0; off[k][2] += z || 0; };

    // the gait
    addTo("hipL", -s * A); addTo("hipR", s * A);
    addTo("kneeL", Math.max(0, c) * A * 1.5 + 0.06 * a.move); addTo("kneeR", Math.max(0, -c) * A * 1.5 + 0.06 * a.move);
    // hands clasped behind, or arms folded: no swing while they walk (they let go to run)
    const held = G && G.hands ? a.move * (1 - a.run) : 0;
    const armA = A * lerp(0.75, 1.0, a.run) * (G ? lerp(G.swing, 1, a.run) : 1) * (1 - held * 0.9);
    addTo("shoulderL", s * armA); addTo("shoulderR", -s * armA);
    if (held > 0.01) { const P = POSES[G.hands]; for (const k in P) addTo(k, P[k][0] * held, P[k][1] * held, P[k][2] * held); }
    if (G) {
      const w = a.move * (1 - a.run);
      addTo("spine", G.slouch * w); addTo("head", G.head * w);
      addTo("pelvis", 0, -s * 0.05 * (G.sway - 1) * a.move, c * 0.02 * (G.sway - 1) * a.move);
    }
    const bend = 0.12 * a.move + 0.75 * a.run;
    addTo("elbowL", -bend - Math.max(0, -s) * armA * 0.5); addTo("elbowR", -bend - Math.max(0, s) * armA * 0.5);
    const breath = Math.sin(a.t * 1.5);
    addTo("spine", 0.03 * a.move + 0.13 * a.run + breath * 0.012, s * 0.07 * a.move);
    addTo("pelvis", 0, -s * 0.05 * a.move, c * 0.02 * a.move);
    addTo("neck", -0.05 * a.run - breath * 0.008);
    addTo("head", -0.05 * a.run, -s * 0.03 * a.move);

    // idle poses, faded in only while standing
    for (const p in POSES) {
      const w = a.w[p] * still;
      if (w < 0.001) continue;
      for (const k in POSES[p]) { const v = POSES[p][k]; addTo(k, v[0] * w, v[1] * w, v[2] * w); }
    }
    // sparring: a slow cut, recover, cut
    const sw = a.w.spar * still;
    if (sw > 0.01) {
      a.cut += dt;
      const cyc = (a.cut % 2.6) / 2.6;
      const k = cyc < 0.35 ? GW.smooth(cyc / 0.35) : cyc < 0.5 ? 1 - GW.smooth((cyc - 0.35) / 0.15) : 0;   // wind up, strike
      addTo("shoulderR", (-1.9 * k + 0.9 * (cyc >= 0.35 && cyc < 0.5 ? 1 - k : 0)) * sw, 0, -0.5 * k * sw);
      addTo("elbowR", -0.5 * k * sw);
      addTo("spine", 0, 0.25 * k * sw);
    }
    // idle drift of the head, and looking at things
    addTo("neck", a.lookX * 0.4, Math.sin(a.t * 0.43) * 0.07 * still * (1 - Math.min(1, Math.abs(a.lookY) * 3)) + a.lookY * 0.4);
    addTo("head", a.lookX * 0.6, Math.sin(a.t * 0.31 + 1) * 0.05 * still + a.lookY * 0.6);
    // a talking hand
    if (a.gest > 0.01) {
      const g = a.gest * still;
      addTo("shoulderR", -0.35 * g, 0, 0.05 * g);
      addTo("elbowR", (-0.95 + Math.sin(a.t * 2.3) * 0.18) * g);
      addTo("head", Math.sin(a.t * 3.1) * 0.03 * g);
    }

    for (const k of JOINTS) J[k].rotation.set(base[k].x + off[k][0], base[k].y + off[k][1], base[k].z + off[k][2]);
    // sitting: lower the body until the hips rest on the seat
    let seated = 0;
    for (const p of SEATED) seated += a.w[p];
    const drop = seated * still * Math.max(0, a.hipY - ((o.seatY || 0.47) + 0.07));
    return Math.abs(c) * (0.018 + 0.03 * a.run) * a.move - 0.012 * a.move - drop;
  }

  // Build a character ready to animate and draw: welded into skinned meshes
  function build(look) {
    const model = makeCharacter(look);
    const J = model.userData;
    GW.build.skinRig(model, JOINTS.map(k => J[k]));
    return model;
  }

  return { JOINTS, WALK, RUN, create, update, build };
})();
