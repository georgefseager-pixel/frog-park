// Each frog's body is nine points: head, two shoulders, two hips, two hands, two feet.
// When a frog is walking about, the points are steered towards a pose and wobble a
// little on springs. When it is carried or thrown, the springs let go and the points
// become a ragdoll held together by rods, falling under gravity and hitting the ground.
//
// Positions use meadow coordinates: x across, y down the screen (towards the camera),
// z up from the grass. No drawing happens here.

export const HEAD = 0, SHL = 1, SHR = 2, HIPL = 3, HIPR = 4, HANDL = 5, HANDR = 6, FOOTL = 7, FOOTR = 8;
export const N = 9;
// The pose numbers below are in "frog units"; this turns them into meadow units.
export const UNIT = 1.1;
export const TORSO_Z = 19;
export const GRAVITY = 1900;
export const ARM = 10.5, LEG = 13; // how long the limbs are when straight

const RADIUS = [15, 8, 8, 9, 9, 5, 5, 5, 5];
export const INV_MASS = [0.35, 0.5, 0.5, 0.4, 0.4, 1.6, 1.6, 1.1, 1.1];
const BOUNCE = [0.5, 0.42, 0.42, 0.42, 0.42, 0.3, 0.3, 0.3, 0.3];
// Spring stiffness and damping for each point when it is following a pose.
// The damping is kept low so the head and hands wobble like jelly after every move.
const SPRING = [[360, 15], [600, 30], [600, 30], [620, 36], [620, 36], [190, 9], [190, 9], [520, 32], [520, 32]];

// Standing still: [across, forward, up] for each point.
const STAND = [
  [0, 0, 43], [-9, 0, 27], [9, 0, 27], [-7, 0, 11], [7, 0, 11],
  [-16.5, 1, 19.5], [16.5, 1, 19.5], [-8.5, 4, 4], [8.5, 4, 4],
];

// Rods that hold the ragdoll together: [point, point, length or null for "as standing", stiffness].
// Low stiffness makes a rod stretchy: the neck and limbs give like rubber when the frog is
// swung or lands, and the torso gives a little, so the whole body reads as jelly.
const RODS = [
  [SHL, SHR, null, 0.5], [HIPL, HIPR, null, 0.5], [SHL, HIPL, null, 0.22], [SHR, HIPR, null, 0.22],
  [SHL, HIPR, null, 0.22], [SHR, HIPL, null, 0.22],
  [HEAD, SHL, null, 0.07], [HEAD, SHR, null, 0.07], [HEAD, HIPL, null, 0.05], [HEAD, HIPR, null, 0.05],
  [SHL, HANDL, ARM, 0.09], [SHR, HANDR, ARM, 0.09], [HIPL, FOOTL, LEG, 0.1], [HIPR, FOOTR, LEG, 0.1],
];
// Pairs that may not get closer than this, so limbs do not fold through the body.
const GAPS = [
  [HANDL, HIPL, 9], [HANDR, HIPR, 9], [HANDL, HIPR, 13], [HANDR, HIPL, 13],
  [HANDL, HEAD, 18], [HANDR, HEAD, 18], [HANDL, HANDR, 12],
  [FOOTL, FOOTR, 10], [FOOTL, SHL, 18], [FOOTR, SHR, 18], [FOOTL, HEAD, 26], [FOOTR, HEAD, 26],
  [FOOTL, HIPR, 11], [FOOTR, HIPL, 11],
];

// How far a stretchy rod may be pulled or squashed, as a share of its length.
const STRETCH = 1.4, SQUASH = 0.62;

const local = new Float64Array(N * 3);
const easeInOut = (x) => x * x * (3 - 2 * x);
const easeIn = (x) => x * x;

// Fills `local` with the pose for the frog's current state and returns how far
// the whole body is raised or sunk, in frog units.
function localPose(f) {
  for (let i = 0; i < N; i++) {
    local[i * 3] = STAND[i][0]; local[i * 3 + 1] = STAND[i][1]; local[i * 3 + 2] = STAND[i][2];
  }
  const set = (i, x, y, z) => { local[i * 3] = x; local[i * 3 + 1] = y; local[i * 3 + 2] = z; };
  const t = f.age;
  const breath = Math.sin(t * 2.3);
  const st = f.state;
  let lift = 0;

  if (f.dead) {
    // Flat on its back with its legs in the air, arms flopped out to the sides.
    const tw = Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 0.7 + f.id) > 0.93 ? 2.5 : 0); // the odd twitch
    set(HEAD, 0, -20, 15);
    set(SHL, -9, -8, 9); set(SHR, 9, -8, 9);
    set(HIPL, -7, 5, 9); set(HIPR, 7, 5, 9);
    set(HANDL, -19, -7, 8); set(HANDR, 19, -7, 8);
    set(FOOTL, -8, 9, 27 + tw); set(FOOTR, 8, 9, 27 - tw);
    return 0;
  }

  if (st === 'swim') {
    // Only the head and paddling hands break the surface.
    const dunk = f.dunk > 0 ? Math.sin(Math.PI * Math.min(1, f.dunk / 0.5)) * 26 : 0;
    lift = -37 - dunk + Math.sin(t * 2.6) * 1.2;
    const pd = Math.sin(t * 5);
    set(HANDL, -18.5 - pd * 2, 5 + pd * 3, 32);
    set(HANDR, 18.5 + pd * 2, 5 - pd * 3, 32);
    set(FOOTL, -8, -7 + pd * 3, 1);
    set(FOOTR, 8, -7 - pd * 3, 1);
  } else if ((st === 'pad' && !f.padNap) || (st === 'idle' && f.sit)) {
    // Sitting like a soft toy: legs out in front, soles showing.
    set(HEAD, 0, 0, 35 + breath * 0.5);
    set(SHL, -9, 0, 20); set(SHR, 9, 0, 20);
    set(HIPL, -7, -3, 8.5); set(HIPR, 7, -3, 8.5);
    set(FOOTL, -11.5, 13, 6); set(FOOTR, 11.5, 13, 6);
    set(HANDL, -15, 6.5, 13.5); set(HANDR, 15, 6.5, 13.5);
    if (f.wave > 0) set(HANDR, 17 + Math.sin(t * 13) * 3, 3, 29);
  } else if ((st === 'act' && f.act && f.act.type === 'sleep') || (st === 'pad' && f.padNap)) {
    // Curled up asleep: sitting, with the head nodding forward.
    set(HEAD, 0, 4, 31 + breath * 1.2);
    set(SHL, -9, 1, 19); set(SHR, 9, 1, 19);
    set(HIPL, -7, -3, 8.5); set(HIPR, 7, -3, 8.5);
    set(FOOTL, -11.5, 13, 6); set(FOOTR, 11.5, 13, 6);
    set(HANDL, -13, 8, 11); set(HANDR, 13, 8, 11);
  } else if (st === 'act' && f.act) {
    const kind = f.act.type;
    if (kind === 'eat') {
      // Both hands to the mouth, munching.
      const m = Math.sin(t * 14);
      set(HANDL, -6, 11, 34 + m * 1.5); set(HANDR, 6, 11, 34 - m * 1.5);
      local[HEAD * 3 + 2] += m * 1.2;
    } else if (kind === 'forage') {
      // Bent right over, rummaging in the grass with both hands.
      const m = t * 9;
      set(HEAD, 0, 9, 31 + Math.sin(m * 0.5));
      set(SHL, -9, 5, 19); set(SHR, 9, 5, 19);
      set(HANDL, -7 + Math.sin(m) * 3, 17, 4 + Math.max(0, Math.sin(m)) * 5); set(HANDR, 7 + Math.sin(m + 2) * 3, 17, 4 + Math.max(0, Math.sin(m + 2)) * 5);
    } else if (kind === 'social') {
      lift += socialPose(f, t, set);
    } else if (kind === 'mourn') {
      // Head bowed, hands clasped.
      set(HANDL, -6, 10, 18); set(HANDR, 6, 10, 18);
      local[HEAD * 3 + 1] += 4; local[HEAD * 3 + 2] -= 3.5;
    } else if (kind === 'lay') {
      // Squatting low over the water's edge.
      set(HEAD, 0, 2, 36 + breath * 0.5);
      set(SHL, -9, 1, 21); set(SHR, 9, 1, 21);
      set(HIPL, -8, -2, 9); set(HIPR, 8, -2, 9);
      set(FOOTL, -12, 6, 4); set(FOOTR, 12, 6, 4);
      set(HANDL, -12, 9, 10); set(HANDR, 12, 9, 10);
    } else if (f.act.tool === 'net') {
      // Sweeping a bug net to and fro over the plants, with a hop to catch one now and then.
      const c = t * 3.4, sw = Math.sin(c);
      set(HANDR, 11 + sw * 5, 8, 29 + Math.cos(c * 2) * 2);
      set(HANDL, -15, 5, 18);
      local[HEAD * 3] += sw * 2.2;
      local[SHL * 3 + 1] -= sw * 1.5; local[SHR * 3 + 1] += sw * 1.5;
      const hp = (t + f.id * 0.7) % 2.8;
      if (hp < 0.42) {
        const u = hp / 0.42;
        lift += Math.sin(u * Math.PI) * 8;
        local[HANDR * 3 + 2] += Math.sin(u * Math.PI) * 4;
      }
    } else if (f.act.tool === 'sickle') {
      // Bent over the reeds: the sickle comes up slowly and swishes down low.
      const ph = (t * 1.35 + f.id * 0.3) % 1;
      const u = ph < 0.7 ? easeInOut(ph / 0.7) : 1 - easeIn((ph - 0.7) / 0.3);
      set(HANDR, 11 + u * 2, 9 - u * 3, 18 + u * 16);
      set(HANDL, -10, 9, 19);
      local[HEAD * 3 + 1] += 5 - u * 2;
      local[HEAD * 3 + 2] -= 3 - u * 2;
      local[SHL * 3 + 1] += 2; local[SHR * 3 + 1] += 2;
    } else {
      // Hammering: lift, then a quick knock, with a nod on every blow.
      const ph = (t * 2 + f.id * 0.4) % 1;
      const u = ph < 0.62 ? easeInOut(ph / 0.62) : 1 - easeIn((ph - 0.62) / 0.38);
      set(HANDR, 9 + u * 3, 10 - u * 5, 19 + u * 15);
      set(HANDL, -7, 9, 19);
      local[HEAD * 3 + 1] += 3;
      local[HEAD * 3 + 2] -= (1 - u) * 1.5;
    }
  } else {
    const up = st === 'hop' && f.z > 1 ? Math.min(1, f.z / 14) : st === 'drop' ? 1 : 0;
    local[HEAD * 3 + 2] += breath * 0.6;
    set(HANDL, -16.5 - up * 2, 1, 19.5 + up * 12);
    set(HANDR, 16.5 + up * 2, 1, 19.5 + up * 12);
    local[FOOTL * 3 + 2] -= up * 1.5;
    local[FOOTR * 3 + 2] -= up * 1.5;
    if (f.carrying !== null && f.carrying !== undefined) {
      // Holding the departed up over its head.
      set(HANDL, -12, 2, 44); set(HANDR, 12, 2, 44);
    } else if (st === 'idle' && f.joy > 0) {
      const w = Math.sin(t * 16) * 2.5;
      set(HANDL, -17.5, 2, 35 + w); set(HANDR, 17.5, 2, 35 - w);
    } else if (st === 'idle' && f.wave > 0) {
      set(HANDR, 18.5 + Math.sin(t * 13) * 3, 2, 35);
    }
    if (st === 'dizzy') {
      const sw = Math.sin(t * 6) * 4;
      local[HEAD * 3] += sw;
      local[SHL * 3] += sw * 0.5; local[SHR * 3] += sw * 0.5;
    }
  }
  // Squash and stretch.
  const wide = 1 + f.sq * 0.5, tall = 1 - f.sq;
  for (let i = 0; i < N; i++) { local[i * 3] *= wide; local[i * 3 + 1] *= wide; local[i * 3 + 2] *= tall; }
  return lift;
}

// Spending time with another frog. Returns how far to raise or sink the body.
function socialPose(f, t, set) {
  const a = f.act, k = a.kind;
  const head = (dx, dy, dz) => { local[HEAD * 3] += dx; local[HEAD * 3 + 1] += dy; local[HEAD * 3 + 2] += dz; };
  if (k === 'chat') {
    if (a.talking) {
      // Waving its hands about as it talks, head bobbing.
      const g = Math.sin(t * 7.5);
      set(HANDR, 15, 7, 24 + g * 4);
      set(HANDL, -14, 5, 21 - g * 3);
      head(0, 1, Math.abs(Math.sin(t * 9)) * 1.3);
    } else {
      // Listening: hands together, head tilted.
      set(HANDL, -8, 9, 19); set(HANDR, 8, 9, 19);
      head(2.5, 0, -0.5);
    }
  } else if (k === 'hug') {
    set(HANDL, -8, 14, 26); set(HANDR, 8, 14, 26);
    head(0, 3, -1);
    local[SHL * 3 + 1] += 2; local[SHR * 3 + 1] += 2;
  } else if (k === 'highfive') {
    if (a.up) set(HANDR, 11, 10, 36); else set(HANDR, 15, 5, 25);
    set(HANDL, -15, 3, 20);
  } else if (k === 'dance') {
    const g = Math.sin(t * 6.2);
    set(HANDL, -16, 3, 31 + g * 5); set(HANDR, 16, 3, 31 - g * 5);
    head(g * 2.5, 0, 0);
    local[SHL * 3] += g * 1.2; local[SHR * 3] += g * 1.2;
  } else if (k === 'leapfrog') {
    if (a.crouch) {
      // Bent over with hands on knees, for the other to vault.
      set(HANDL, -9, 9, 11); set(HANDR, 9, 9, 11);
      head(0, 5, -5);
      local[SHL * 3 + 1] += 3; local[SHR * 3 + 1] += 3;
      local[SHL * 3 + 2] -= 3; local[SHR * 3 + 2] -= 3;
      return -3;
    }
    if (a.flying) {
      // Arms flung up, legs tucked.
      set(HANDL, -17, 2, 33); set(HANDR, 17, 2, 33);
      local[FOOTL * 3 + 2] += 3; local[FOOTR * 3 + 2] += 3;
    }
  } else if (k === 'chase') {
    const g = Math.sin(t * 14);
    set(HANDL, -17, 2, 26 + g * 5); set(HANDR, 17, 2, 26 - g * 5);
    head(0, 2, 0);
  } else if (k === 'duet') {
    // Hands clasped on the tummy, chin up to sing.
    set(HANDL, -7, 10, 19); set(HANDR, 7, 10, 19);
    head(0, -2, 1.5 + (f.croakT > 0 ? 1.5 : 0));
  } else if (k === 'court') {
    if (a.lead) {
      if (a.t < 3.4) {
        // Serenading: hands on heart, chin up.
        set(HANDL, -7, 10, 22); set(HANDR, 7, 10, 22);
        head(0, -2, 1.5 + (f.croakT > 0 ? 1.5 : 0));
      } else {
        // Holding out the gift.
        set(HANDR, 8, 18, 26); set(HANDL, -14, 5, 20);
        head(0, 2, 0);
      }
    } else {
      // Bashful: hands behind its back, swaying.
      set(HANDL, -9, -6, 16); set(HANDR, 9, -6, 16);
      head(Math.sin(t * 3) * 2, 1, 0);
    }
  } else if (k === 'date') {
    if (a.slap && !a.lead) {
      // The swing of a slap, then the hand on the hip.
      set(HANDR, -2, 18, 28); set(HANDL, -14, 4, 15);
    } else if (a.click && a.t > 1.1) {
      set(HANDL, -8, 12, 26); set(HANDR, 8, 12, 26);
      head(0, 2, 1);
    } else {
      // Shy and awkward, eyes down.
      set(HANDL, -6, 9, 16); set(HANDR, 6, 9, 16);
      head(0, 2, -1.5);
    }
  } else if (k === 'squabble') {
    // Fists shaking, leaning in.
    const g = Math.sin(t * 19);
    set(HANDL, -14, 8, 27 + g * 4); set(HANDR, 14, 8, 27 - g * 4);
    head(0, 4, -1);
  }
  return 0;
}

// Works out where each point should be in the meadow for the frog's pose.
function poseTargets(f, out) {
  const lift = localPose(f);
  const s = f.size * UNIT;
  const c = Math.cos(f.dir), sn = Math.sin(f.dir);
  const baseZ = f.z + (f.state === 'pad' ? f.padZ : 0) + lift * s;
  for (let i = 0; i < N; i++) {
    const lx = local[i * 3] * s, ly = local[i * 3 + 1] * s, lz = local[i * 3 + 2] * s;
    out[i * 3] = f.x + lx * c + ly * sn;
    out[i * 3 + 1] = f.y - lx * sn + ly * c;
    out[i * 3 + 2] = baseZ + lz;
  }
}

export function makeRag(f) {
  const s = f.size * UNIT;
  const rag = {
    pos: new Float64Array(N * 3), vel: new Float64Array(N * 3), pred: new Float64Array(N * 3),
    goal: new Float64Array(N * 3), prevGoal: new Float64Array(N * 3),
    radius: RADIUS.map((r) => r * s),
    rods: RODS.map(([a, b, len, k]) => {
      const d = len ?? Math.hypot(STAND[a][0] - STAND[b][0], STAND[a][1] - STAND[b][1], STAND[a][2] - STAND[b][2]);
      return [a, b, d * s, k];
    }),
    gaps: GAPS.map(([a, b, d]) => [a, b, d * s]),
    preVz: new Float64Array(N), touching: new Uint8Array(N),
  };
  poseTargets(f, rag.goal);
  rag.pos.set(rag.goal);
  rag.prevGoal.set(rag.goal);
  return rag;
}

// Walking, sitting, swimming: steer the points towards the pose. `limp` near 1
// means the frog has just flopped and is only starting to pick itself up.
export function ragPose(f, dt) {
  const rag = f.rag;
  const { pos, vel, goal, prevGoal } = rag;
  prevGoal.set(goal);
  poseTargets(f, goal);
  const pull = (1 - f.limp) * (1 - f.limp);
  for (let i = 0; i < N; i++) {
    const [k, c] = SPRING[i];
    for (let a = 0; a < 3; a++) {
      const j = i * 3 + a;
      const goalVel = (goal[j] - prevGoal[j]) / dt;
      vel[j] += ((goal[j] - pos[j]) * k * pull - (vel[j] - goalVel * pull) * c) * dt;
      pos[j] += vel[j] * dt;
    }
  }
}

// Puts the points straight into the pose, at rest.
export function ragSnap(f) {
  const { pos, vel, goal, prevGoal } = f.rag;
  poseTargets(f, goal);
  prevGoal.set(goal);
  pos.set(goal);
  vel.fill(0);
}

function rod(p, a, b, len, k, wa, wb) {
  const ax = a * 3, bx = b * 3;
  const dx = p[bx] - p[ax], dy = p[bx + 1] - p[ax + 1], dz = p[bx + 2] - p[ax + 2];
  const d = Math.hypot(dx, dy, dz);
  if (d < 1e-6 || wa + wb === 0) return;
  const m = ((d - len) / d) * k / (wa + wb);
  p[ax] += dx * m * wa; p[ax + 1] += dy * m * wa; p[ax + 2] += dz * m * wa;
  p[bx] -= dx * m * wb; p[bx + 1] -= dy * m * wb; p[bx + 2] -= dz * m * wb;
}

// Carried or thrown: one step of ragdoll physics.
//   o.pin    { i, x, y, z } keeps one point at the finger
//   o.ground (x, y) => height of the ground there
//   o.bounds the box the frog must stay inside
//   o.drag   how much speed is kept each step
//   o.boxes  [{ x0, y0, x1, y1, h }] buildings the body cannot pass through
// Returns how hard the body hit the ground, whether it hit the edge, how fast its
// fastest point is moving, and whether the head or torso is resting on the ground.
export function ragStep(rag, dt, o) {
  const { pos, vel, pred, radius, preVz, touching } = rag;
  const pin = o.pin ? o.pin.i : -1;
  const drag = o.drag ?? 0.999;
  for (let i = 0; i < N; i++) {
    const j = i * 3;
    vel[j] *= drag; vel[j + 1] *= drag; vel[j + 2] = vel[j + 2] * drag - GRAVITY * dt;
    preVz[i] = vel[j + 2];
    touching[i] = 0;
    pred[j] = pos[j] + vel[j] * dt;
    pred[j + 1] = pos[j + 1] + vel[j + 1] * dt;
    pred[j + 2] = pos[j + 2] + vel[j + 2] * dt;
  }
  if (pin >= 0) {
    // The gripped point hurries to the finger, but not instantly, so a grab is a pluck not a teleport.
    const j = pin * 3;
    let dx = (o.pin.x - pos[j]) * 0.34, dy = (o.pin.y - pos[j + 1]) * 0.34, dz = (o.pin.z - pos[j + 2]) * 0.34;
    const d = Math.hypot(dx, dy, dz), max = 70;
    if (d > max) { dx *= max / d; dy *= max / d; dz *= max / d; }
    pred[j] = pos[j] + dx; pred[j + 1] = pos[j + 1] + dy; pred[j + 2] = pos[j + 2] + dz;
  }
  const w = (i) => (i === pin ? 0 : INV_MASS[i]);
  const b = o.bounds;
  const boxes = o.boxes;
  let wall = false, box = -1, roof = false;

  for (let iter = 0; iter < 6; iter++) {
    for (const [a, c, len, k] of rag.rods) {
      rod(pred, a, c, len, k, w(a), w(c));
      if (k < 1) {
        // Stretchy, but only so far: past these limits a rod holds firm.
        const d = Math.hypot(pred[c * 3] - pred[a * 3], pred[c * 3 + 1] - pred[a * 3 + 1], pred[c * 3 + 2] - pred[a * 3 + 2]);
        if (d > len * STRETCH) rod(pred, a, c, len * STRETCH, 1, w(a), w(c));
        else if (d < len * SQUASH) rod(pred, a, c, len * SQUASH, 1, w(a), w(c));
      }
    }
    for (const [a, c, min] of rag.gaps) {
      const ax = a * 3, cx = c * 3;
      if (Math.hypot(pred[cx] - pred[ax], pred[cx + 1] - pred[ax + 1], pred[cx + 2] - pred[ax + 2]) < min) {
        rod(pred, a, c, min, 0.6, w(a), w(c));
      }
    }
    // Keep the head from lolling too far forward or back off the shoulders.
    const t = torsoFrame(pred);
    const hx = pred[0] - t.sx, hy = pred[1] - t.sy, hz = pred[2] - t.sz;
    const off = hx * t.fx + hy * t.fy + hz * t.fz;
    if (pin !== HEAD) { pred[0] -= t.fx * off * 0.35; pred[1] -= t.fy * off * 0.35; pred[2] -= t.fz * off * 0.35; }
    for (let i = SHL; i <= HIPR; i++) {
      if (i === pin) continue;
      pred[i * 3] += t.fx * off * 0.05; pred[i * 3 + 1] += t.fy * off * 0.05; pred[i * 3 + 2] += t.fz * off * 0.05;
    }

    for (let i = 0; i < N; i++) {
      if (i === pin) continue;
      const j = i * 3;
      if (pred[j] < b.minX) { pred[j] = b.minX; wall = true; }
      else if (pred[j] > b.maxX) { pred[j] = b.maxX; wall = true; }
      if (pred[j + 1] < b.minY) { pred[j + 1] = b.minY; wall = true; }
      else if (pred[j + 1] > b.maxY) { pred[j + 1] = b.maxY; wall = true; }
      if (boxes) {
        const r = radius[i];
        for (let q = 0; q < boxes.length; q++) {
          const B = boxes[q];
          const x = pred[j], y = pred[j + 1], z = pred[j + 2];
          if (x <= B.x0 - r || x >= B.x1 + r || y <= B.y0 - r || y >= B.y1 + r || z >= B.h + r) continue;
          // Pushed out through whichever face is nearest: a wall, or the roof.
          const left = x - (B.x0 - r), right = B.x1 + r - x, back = y - (B.y0 - r), front = B.y1 + r - y, top = B.h + r - z;
          const m = Math.min(left, right, back, front, top);
          if (m === top) { pred[j + 2] = B.h + r; touching[i] = 2; if (i <= HIPR) roof = true; }
          else if (m === left) pred[j] = B.x0 - r;
          else if (m === right) pred[j] = B.x1 + r;
          else if (m === back) pred[j + 1] = B.y0 - r;
          else pred[j + 1] = B.y1 + r;
          if (i <= HIPR) box = q;
        }
      }
      const floor = o.ground(pred[j], pred[j + 1]) + radius[i];
      if (pred[j + 2] < floor) { pred[j + 2] = floor; touching[i] = 1; }
    }
  }

  let impact = 0, maxSpeed = 0, grounded = false;
  for (let i = 0; i < N; i++) {
    const j = i * 3;
    vel[j] = (pred[j] - pos[j]) / dt;
    vel[j + 1] = (pred[j + 1] - pos[j + 1]) / dt;
    vel[j + 2] = (pred[j + 2] - pos[j + 2]) / dt;
    if (touching[i]) {
      if (preVz[i] < -90) {
        vel[j + 2] = Math.max(vel[j + 2], -preVz[i] * BOUNCE[i]);
        if (i <= HIPR) impact = Math.max(impact, -preVz[i]);
      }
      if (i <= HIPR && touching[i] === 1) grounded = true;
      vel[j] *= 0.74; vel[j + 1] *= 0.74;
    }
    pos[j] = pred[j]; pos[j + 1] = pred[j + 1]; pos[j + 2] = pred[j + 2];
    maxSpeed = Math.max(maxSpeed, Math.hypot(vel[j], vel[j + 1], vel[j + 2]));
  }
  return { impact, wall, maxSpeed, grounded, box, roof };
}

// The middle of the body and which way it faces, read off the shoulders and hips.
// (cx,cy,cz) centre, (sx,sy,sz) between the shoulders, (ux..) up, (rx..) across, (fx..) forward.
export function torsoFrame(p) {
  const sx = (p[3] + p[6]) / 2, sy = (p[4] + p[7]) / 2, sz = (p[5] + p[8]) / 2;
  const hx = (p[9] + p[12]) / 2, hy = (p[10] + p[13]) / 2, hz = (p[11] + p[14]) / 2;
  let ux = sx - hx, uy = sy - hy, uz = sz - hz;
  let d = Math.hypot(ux, uy, uz) || 1;
  ux /= d; uy /= d; uz /= d;
  let rx = p[6] - p[3], ry = p[7] - p[4], rz = p[8] - p[5];
  d = Math.hypot(rx, ry, rz) || 1;
  rx /= d; ry /= d; rz /= d;
  // Forward is up x across in these coordinates (y runs towards the camera).
  const fx = uy * rz - uz * ry, fy = uz * rx - ux * rz, fz = ux * ry - uy * rx;
  return { cx: (sx + hx) / 2, cy: (sy + hy) / 2, cz: (sz + hz) / 2, sx, sy, sz, ux, uy, uz, rx, ry, rz, fx, fy, fz };
}

// The average velocity of the head and torso.
export function bodyVelocity(rag) {
  let x = 0, y = 0, z = 0;
  for (let i = 0; i <= HIPR; i++) { x += rag.vel[i * 3]; y += rag.vel[i * 3 + 1]; z += rag.vel[i * 3 + 2]; }
  return { x: x / 5, y: y / 5, z: z / 5 };
}

// Sends the whole body off at a velocity, tumbling head over heels in the direction of travel.
export function ragThrow(rag, vx, vy, vz, tumble, keep = 0.3) {
  const { pos, vel } = rag;
  const t = torsoFrame(pos);
  const sp = Math.hypot(vx, vy) || 1;
  const wx = (-vy / sp) * tumble, wy = (vx / sp) * tumble;
  for (let i = 0; i < N; i++) {
    const j = i * 3;
    const rx = pos[j] - t.cx, ry = pos[j + 1] - t.cy, rz = pos[j + 2] - t.cz;
    vel[j] = vel[j] * keep + vx + wy * rz;
    vel[j + 1] = vel[j + 1] * keep + vy - wx * rz;
    vel[j + 2] = vel[j + 2] * keep + vz + wx * ry - wy * rx;
  }
}

// Pushes the whole body upward by the same amount, keeping its spin: the rebound off the ground.
// `keep` is how much of its sideways speed survives the knock.
export function ragLift(rag, dvz, keep = 1) {
  for (let i = 0; i < N; i++) {
    rag.vel[i * 3] *= keep; rag.vel[i * 3 + 1] *= keep;
    rag.vel[i * 3 + 2] += dvz;
  }
}

// Changes the body's vertical speed, as when skipping off water.
export function ragBounceUp(rag, vz, slow) {
  for (let i = 0; i < N; i++) {
    rag.vel[i * 3] *= slow; rag.vel[i * 3 + 1] *= slow;
    rag.vel[i * 3 + 2] = vz;
  }
}

// While a frog dangles from the finger, gently twist it round so its face shows.
// This sets how fast the body turns about the finger, so it cannot wind itself up.
export function ragFace(rag, pin, dt) {
  const { pos, vel } = rag;
  const t = torsoFrame(pos);
  if (Math.hypot(t.fx, t.fy) < 0.3) return;
  const px = pos[pin * 3], py = pos[pin * 3 + 1];
  let spin = 0, inertia = 0;
  for (let i = 0; i < N; i++) {
    const rx = pos[i * 3] - px, ry = pos[i * 3 + 1] - py;
    spin += rx * vel[i * 3 + 1] - ry * vel[i * 3];
    inertia += rx * rx + ry * ry;
  }
  if (inertia < 1) return;
  const want = Math.max(-5, Math.min(5, Math.atan2(t.fx, t.fy) * 5));
  const change = (want - spin / inertia) * Math.min(1, dt * 10);
  for (let i = 0; i < N; i++) {
    if (i === pin) continue;
    const j = i * 3;
    vel[j] -= change * (pos[j + 1] - py);
    vel[j + 1] += change * (pos[j] - px);
  }
}
