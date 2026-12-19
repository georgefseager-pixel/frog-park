// Rae's movement: walk, charge, fling, tumble, get up.
import * as THREE from 'three';

// Feel knobs. Speeds in m/s, angles in radians.
export const TUNE = {
  walkSpeed: 4.4,
  accel: 30, airAccel: 5,
  turnRate: 12,
  tapTime: 0.14,          // holds shorter than this are a little hop, not a charge
  chargeTime: 0.95,       // seconds to full power
  minFling: 6.5, maxFling: 19,
  elevDefault: 0.52, elevMin: 0.2, elevMax: 1.2,
  tapHop: 5.6,
  spin: 5,                // tumble speed in the air
  radius: 0.21, halfHeight: 0.17,
  density: 300,
};

const UP = new THREE.Vector3(0, 1, 0);
const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export function createPlayer(RAPIER, physics, rae) {
  const centre = TUNE.halfHeight + TUNE.radius;
  rae.setCentreHeight(centre);
  const body = physics.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, centre + 0.02, 0).setCcdEnabled(true).setCanSleep(false));
  const collider = physics.createCollider(RAPIER.ColliderDesc.capsule(TUNE.halfHeight, TUNE.radius)
    .setDensity(TUNE.density).setRestitution(0.35).setFriction(0), body);
  body.setEnabledRotations(false, false, false, true);

  const p = {
    body, mode: 'walk', yaw: 0, charge: 0, elev: TUNE.elevDefault, grounded: true, speed: 0,
    pos: new THREE.Vector3(), vel: new THREE.Vector3(),
    stateTime: 0, calm: 0, spawnAt: [0, 0],
  };
  const q = new THREE.Quaternion(), qTarget = new THREE.Quaternion(), fwd = new THREE.Vector3();
  const prevVel = new THREE.Vector3();
  const ray = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });

  function setMode(m) {
    p.mode = m; p.stateTime = 0;
    const upright = m === 'walk' || m === 'charge' || m === 'getup';
    body.setEnabledRotations(!upright, !upright, !upright, true);
    collider.setFriction(upright ? 0 : 0.9);
    body.setAngularDamping(upright ? 0 : 1.2);
    body.setLinearDamping(m === 'tumble' ? 0.25 : 0);
    if (upright) body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  }

  // Direction and speed she would launch with right now.
  p.launchVelocity = (aimYaw, out = new THREE.Vector3()) => {
    const v = TUNE.minFling + (TUNE.maxFling - TUNE.minFling) * p.charge;
    const ch = Math.cos(p.elev);
    return out.set(Math.sin(aimYaw) * ch * v, Math.sin(p.elev) * v, Math.cos(aimYaw) * ch * v);
  };

  p.respawn = () => {
    body.setTranslation({ x: p.spawnAt[0], y: centre + 0.5, z: p.spawnAt[1] }, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    setMode('walk'); rae.settle(); p.pos.set(p.spawnAt[0], centre + 0.5, p.spawnAt[1]);
  };

  p.update = (dt, input, camYaw) => {
    const t = body.translation(), lv = body.linvel();
    p.pos.set(t.x, t.y, t.z); p.vel.set(lv.x, lv.y, lv.z);
    p.speed = Math.hypot(lv.x, lv.z);
    p.stateTime += dt;
    if (t.y < -12) { p.respawn(); return; }

    // ground check
    ray.origin.x = t.x; ray.origin.y = t.y; ray.origin.z = t.z;
    const hit = physics.castRay(ray, centre + 0.09, true, undefined, undefined, undefined, body);
    p.grounded = !!hit && lv.y < 2.5;

    // sudden stops squash her
    const jolt = prevVel.sub(p.vel).length();
    if (jolt > 3.5 && p.stateTime > 0.08) rae.kick(-Math.min(9, jolt * 0.55));
    prevVel.copy(p.vel);

    // stick, relative to the camera
    const mx = input.move.x, my = input.move.y;
    const sx = Math.sin(camYaw), cz = Math.cos(camYaw);
    const wishX = sx * my - cz * mx, wishZ = cz * my + sx * mx;
    const wish = Math.min(1, Math.hypot(mx, my));

    const steer = (maxSpeed, accel) => {
      const tx = wishX * maxSpeed, tz = wishZ * maxSpeed;
      let dx = tx - lv.x, dz = tz - lv.z;
      const dl = Math.hypot(dx, dz), step = accel * dt;
      if (dl > step) { dx *= step / dl; dz *= step / dl; }
      body.setLinvel({ x: lv.x + dx, y: lv.y, z: lv.z + dz }, true);
    };

    if (p.mode === 'walk') {
      steer(TUNE.walkSpeed, p.grounded ? TUNE.accel : TUNE.airAccel);
      if (wish > 0.1) p.yaw += angDiff(Math.atan2(wishX, wishZ), p.yaw) * Math.min(1, TUNE.turnRate * dt);
      if (input.holding) { setMode('charge'); p.charge = 0; p.elev = TUNE.elevDefault; }
    } else if (p.mode === 'charge') {
      steer(TUNE.walkSpeed * 0.2, TUNE.accel);
      p.yaw += angDiff(camYaw, p.yaw) * Math.min(1, TUNE.turnRate * dt);
      p.elev = Math.min(TUNE.elevMax, Math.max(TUNE.elevMin, p.elev - input.dragY * 0.0045));
      const raw = Math.min(1, Math.max(0, (input.heldTime - TUNE.tapTime) / TUNE.chargeTime));
      p.charge = 1 - (1 - raw) * (1 - raw);
      if (input.released || !input.holding) {
        if (raw <= 0) {
          // quick tap: a little bunny hop
          if (p.grounded && !input.dragged) { body.setLinvel({ x: lv.x, y: TUNE.tapHop, z: lv.z }, true); rae.kick(4); }
          setMode('walk');
        } else {
          const v = p.launchVelocity(camYaw);
          p.yaw = camYaw;
          body.setRotation(q.setFromAxisAngle(UP, p.yaw), true);
          setMode('fling');
          body.setLinvel(v, true);
          // head over heels in the direction of travel, with a wobble
          const s = TUNE.spin * (0.6 + p.charge);
          body.setAngvel({ x: cz * s + (Math.random() - 0.5) * 3, y: (Math.random() - 0.5) * 4, z: -sx * s + (Math.random() - 0.5) * 3 }, true);
          rae.kick(7 + 5 * p.charge);
          prevVel.copy(v);
        }
        p.charge = 0;
      }
    } else if (p.mode === 'fling') {
      steer(p.speed, 0);   // no air control: she is a stuffed toy
      if (p.stateTime > 0.15 && (p.grounded || jolt > 3)) { setMode('tumble'); p.calm = 0; }
    } else if (p.mode === 'tumble') {
      p.calm = p.grounded && p.vel.length() < 1.3 ? p.calm + dt : 0;
      const wantsUp = p.grounded && p.vel.length() < 4 && (wish > 0.3 || input.holding) && p.stateTime > 0.25;
      if (p.calm > 0.3 || wantsUp || p.stateTime > 5) {
        // face the way her body ended up pointing
        const r = body.rotation();
        fwd.set(0, 0, 1).applyQuaternion(q.set(r.x, r.y, r.z, r.w));
        if (Math.hypot(fwd.x, fwd.z) > 0.3) p.yaw = Math.atan2(fwd.x, fwd.z);
        setMode('getup');
        body.setLinvel({ x: lv.x * 0.3, y: 2.6, z: lv.z * 0.3 }, true);
        rae.kick(5);
      }
    } else if (p.mode === 'getup') {
      if (p.stateTime > 0.28) setMode('walk');
    }

    // upright modes: the body is steered to face her heading
    if (p.mode !== 'fling' && p.mode !== 'tumble') {
      qTarget.setFromAxisAngle(UP, p.yaw);
      const r = body.rotation();
      q.set(r.x, r.y, r.z, r.w);
      q.slerp(qTarget, p.mode === 'getup' ? Math.min(1, 14 * dt) : 1);
      body.setRotation(q, true);
    }
  };

  // Copy the physics body onto the model.
  p.sync = () => {
    const t = body.translation(), r = body.rotation();
    rae.group.position.set(t.x, t.y, t.z);
    rae.group.quaternion.set(r.x, r.y, r.z, r.w);
    p.pos.set(t.x, t.y, t.z);
  };
  return p;
}
