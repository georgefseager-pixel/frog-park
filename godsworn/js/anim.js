// ============================================================
// anim.js — moving a character's joints: walking, running, idling, looking
// ============================================================
// Everyone (the player and every student) is posed by the same code:
//   const a = GW.anim.create(model);          once
//   GW.anim.temper(a, traits, seed);          once, optional: how this one fidgets, talks and greets
//   const bob = GW.anim.update(a, dt, speed, { pose, lookYaw, lookPitch, gesture, ... });
//   GW.anim.play(a, "nod");                   a one-off: see SHOTS below
// speed is metres per second along the ground; the gait follows it. When
// standing still the character settles into a pose (POSES below): stand, behind,
// cross, spar, sit, write, eat, read, pray, lean, watch, cheer, warm, cold, kneel, mourn...
// Some poses move by themselves (a page turned, a bite taken, a stroke cut).
// Options to update(), all optional:
//   lookYaw / lookPitch   turn the head and neck (radians, relative to the body)
//   gesture (0..1)        talking: the hands move, in a manner of their own
//   listen (0..1)         listening: a nod now and then, a laugh, a shake of the head
//   heading               which way the body faces (radians): the head leads into a turn
//   hurry (0..1)          late for something: leaning into it
//   fear (0..1)           running from something (or shaking, if standing)
//   seatY                 the height of the seat, for the seated poses
//   gait                  how this one walks (see people.js)
// update() returns how far to raise the body this frame (the bob of each step,
// the drop onto a seat or a knee). Rotations are set outright each frame, as
// the rest pose plus offsets, so nothing ever builds up.

GW.anim = (function () {
  const JOINTS = ["pelvis", "spine", "neck", "head", "shoulderL", "shoulderR", "elbowL", "elbowR", "hipL", "hipR", "kneeL", "kneeR"];
  const PEL = 0, SPI = 3, NEC = 6, HEA = 9, SHL = 12, SHR = 15, ELL = 18, ELR = 21, HIL = 24, HIR = 27, KNL = 30, KNR = 33;
  const WALK = 1.75, RUN = 4.5;
  // idle poses: extra rotation [x, y, z] on top of the rest pose, per joint
  const POSES = {
    stand: {},
    behind: { shoulderL: [0.55, -1.35, 0.02], shoulderR: [0.55, 1.35, -0.02], elbowL: [-1.25, 0, 0], elbowR: [-1.25, 0, 0], spine: [-0.03, 0, 0] },
    cross: { shoulderL: [-0.32, -0.75, -0.08], shoulderR: [-0.32, 0.75, 0.08], elbowL: [-1.75, 0, 0], elbowR: [-1.75, 0, 0], spine: [-0.03, 0, 0], head: [0.04, 0, 0] },
    // horror: hands flung up towards the face, leaning back from it
    shock: { shoulderL: [-1.05, -0.35, -0.25], shoulderR: [-1.05, 0.35, 0.25], elbowL: [-1.7, 0, 0], elbowR: [-1.7, 0, 0], spine: [-0.12, 0, 0], neck: [-0.08, 0, 0] },
    // both hands to the mouth
    aghast: { shoulderL: [-0.95, -0.8, 0], shoulderR: [-0.95, 0.8, 0], elbowL: [-2.3, 0, 0], elbowR: [-2.3, 0, 0], spine: [-0.07, 0, 0], head: [-0.05, 0, 0], hipR: [0.22, 0, 0], kneeR: [0.15, 0, 0], hipL: [-0.08, 0, 0] },
    spar: { shoulderR: [-0.3, 0, 0], elbowR: [-0.6, 0, 0], hipL: [-0.25, 0, 0], hipR: [0.2, 0, 0], kneeL: [0.25, 0, 0], spine: [0.08, 0, 0] },
    // seated: thighs forward, shins down, hands in the lap
    sit: { hipL: [-1.52, 0, 0.06], hipR: [-1.52, 0, -0.06], kneeL: [1.5, 0, 0], kneeR: [1.5, 0, 0], spine: [0.04, 0, 0],
      shoulderL: [-0.3, 0, 0.05], shoulderR: [-0.3, 0, -0.05], elbowL: [-0.75, 0, 0], elbowR: [-0.75, 0, 0] },
    // seated at a desk or table, forearms on it
    write: { hipL: [-1.52, 0, 0.06], hipR: [-1.52, 0, -0.06], kneeL: [1.5, 0, 0], kneeR: [1.5, 0, 0], spine: [0.18, 0, 0], head: [0.12, 0, 0],
      shoulderL: [-0.55, -0.15, -0.12], shoulderR: [-0.55, 0.15, 0.12], elbowL: [-1.25, 0, 0], elbowR: [-1.25, 0, 0] },
    // at table with a plate in front of them
    eat: { hipL: [-1.52, 0, 0.06], hipR: [-1.52, 0, -0.06], kneeL: [1.5, 0, 0], kneeR: [1.5, 0, 0], spine: [0.12, 0, 0], head: [0.08, 0, 0],
      shoulderL: [-0.5, -0.15, -0.12], shoulderR: [-0.5, 0.15, 0.12], elbowL: [-1.25, 0, 0], elbowR: [-1.25, 0, 0] },
    // a courtly bow, a hand to the heart
    bow: { spine: [0.5, 0, 0], neck: [0.1, 0, 0], head: [0.15, 0, 0], shoulderR: [-0.5, 0.2, 0.3], elbowR: [-1.6, 0, 0], shoulderL: [0.25, 0, -0.1] },
    // a book held open in front of them
    read: { shoulderL: [-0.5, -0.45, 0], shoulderR: [-0.5, 0.45, 0], elbowL: [-1.5, 0, 0], elbowR: [-1.5, 0, 0], spine: [0.05, 0, 0], neck: [0.12, 0, 0], head: [0.26, 0, 0] },
    // hands together, head bowed
    pray: { shoulderL: [-0.6, -0.8, 0], shoulderR: [-0.6, 0.8, 0], elbowL: [-2.0, 0, 0], elbowR: [-2.0, 0, 0], spine: [0.07, 0, 0], neck: [0.14, 0, 0], head: [0.26, 0, 0] },
    // back to a wall, arms folded, one foot up against it
    lean: { pelvis: [-0.1, 0, 0], spine: [0.03, 0, 0], neck: [0.06, 0, 0], head: [0.06, 0, 0], hipL: [-0.06, 0, 0], hipR: [-0.3, 0, 0], kneeR: [1.05, 0, 0],
      shoulderL: [-0.32, -0.75, -0.08], shoulderR: [-0.32, 0.75, 0.08], elbowL: [-1.75, 0, 0], elbowR: [-1.75, 0, 0] },
    // looking on at a bout, arms folded
    watch: { shoulderL: [-0.32, -0.75, -0.08], shoulderR: [-0.32, 0.75, 0.08], elbowL: [-1.75, 0, 0], elbowR: [-1.75, 0, 0], spine: [0.02, 0, 0] },
    // looking on and liking it (the clapping and the raised fist are added as they go)
    cheer: { spine: [-0.02, 0, 0] },
    // hands held out to a fire
    warm: { shoulderL: [-0.95, -0.15, 0], shoulderR: [-0.95, 0.15, 0], elbowL: [-0.45, 0, 0], elbowR: [-0.45, 0, 0], spine: [0.1, 0, 0], head: [0.08, 0, 0] },
    // hugging themselves against the weather
    cold: { shoulderL: [-0.28, -0.85, -0.12], shoulderR: [-0.28, 0.85, 0.12], elbowL: [-1.9, 0, 0], elbowR: [-1.9, 0, 0], spine: [0.12, 0, 0], neck: [0.05, 0, 0], head: [0.06, 0, 0] },
    // hands on hips
    hips: { shoulderL: [1.0, -1.0, 0.6], shoulderR: [1.0, 1.0, -0.6], elbowL: [-1.4, 0, 0], elbowR: [-1.4, 0, 0], spine: [-0.04, 0, 0] },
    // down on one knee (by a body), a hand out to it
    kneel: { hipL: [-1.5, 0, 0], kneeL: [1.5, 0, 0], kneeR: [1.5, 0, 0], spine: [0.22, 0, 0], neck: [0.12, 0, 0], head: [0.25, 0, 0],
      shoulderR: [-0.75, 0, 0], elbowR: [-0.45, 0, 0], shoulderL: [-0.7, -0.3, 0], elbowL: [-1.0, 0, 0] },
    // at a graveside: head down, hands clasped low in front
    mourn: { shoulderL: [-0.16, -0.75, 0], shoulderR: [-0.16, 0.75, 0], elbowL: [-0.75, 0, 0], elbowR: [-0.75, 0, 0], spine: [0.08, 0, 0], neck: [0.2, 0, 0], head: [0.3, 0, 0] },
  };
  const SEATED = ["sit", "write", "eat"];
  // one-offs, played over whatever else they are doing: GW.anim.play(rig, name).
  // [length in seconds, arms it takes over (1 right, 2 left, 3 both), needs free legs]
  const SHOTS = {
    nod: [0.9, 0], shake: [1.2, 0], laugh: [1.7, 0], flinch: [1.2, 3], wave: [1.9, 1], dismiss: [1.1, 1], bow: [1.7, 1], greetnod: [1.0, 0],
    stumble: [0.9, 3], shrug: [1.3, 3], gasp: [2.2, 3], clap: [1.8, 3], fist: [1.6, 1], scratch: [2.6, 1], look: [3.2, 0], sleeve: [2.8, 3],
    rock: [3.0, 0, 1], yawn: [3.2, 1], stretch: [3.4, 3, 1], hips: [5.5, 3], fold: [6.0, 3], shiver: [2.4, 3], rub: [2.6, 3], scuff: [1.9, 0, 1],
    chin: [4.2, 3], roll: [2.6, 0], hair: [2.1, 1], clasp: [5.0, 3], holdarm: [5.0, 1], wipe: [2.2, 1],
  };
  const SHOT_ID = {}, SHOT_LEN = [0], SHOT_ARMS = [0], SHOT_LEGS = [0];
  for (const k in SHOTS) { SHOT_ID[k] = SHOT_LEN.length; SHOT_LEN.push(SHOTS[k][0]); SHOT_ARMS.push(SHOTS[k][1]); SHOT_LEGS.push(SHOTS[k][2] || 0); }
  const S_ = SHOT_ID;
  // ways of talking with the hands
  const TALK = { open: 0, both: 1, point: 2, shrug: 3, count: 4, chest: 5, whisper: 6, dismiss: 7 }, NTALK = 8;
  // what each temperament does with itself: [idle fidgets, talking hands, greeting]
  const TEMPER = {
    proud: [["hips", "fold", "look", "roll"], ["point", "dismiss", "chest"], "greetnod"],
    timid: [["sleeve", "holdarm", "scratch", "look", "holdarm"], ["chest", "open"], "greetnod"],
    cheerful: [["rock", "stretch", "look", "hair"], ["both", "shrug", "open"], "wave"],
    brooding: [["fold", "scuff", "scratch", "roll"], ["dismiss", "open"], "greetnod"],
    reckless: [["stretch", "rock", "hips", "roll", "scuff"], ["point", "both"], "wave"],
    bookish: [["chin", "sleeve", "scratch"], ["count", "point"], "greetnod"],
    pious: [["clasp", "look", "clasp"], ["chest", "both"], "bow"],
    cruel: [["fold", "hips", "roll"], ["point", "dismiss"], "greetnod"],
    kind: [["sleeve", "look", "clasp"], ["chest", "both"], "wave"],
    watchful: [["look", "look", "fold", "chin"], ["whisper", "open"], "greetnod"],
    charming: [["hair", "hips", "sleeve"], ["both", "chest", "shrug"], "bow"],
    cunning: [["chin", "look", "sleeve"], ["whisper", "count"], "greetnod"],
    ambitious: [["hips", "rock", "chin"], ["point", "count"], "greetnod"],
    honest: [["scratch", "stretch", "rock"], ["both", "open", "chest"], "wave"],
  };
  const PLAIN = { fidgets: ["look", "scratch", "rock", "sleeve", "roll"].map(k => S_[k]), talk: [0, 0, 1, 3, 5], greet: S_.greetnod, wait: 5.5 };
  // fidgets that are no rudeness while someone is speaking to you, and those that can be done sitting down
  const POLITE = [S_.sleeve, S_.scratch, S_.chin, S_.clasp, S_.holdarm, S_.hair], SITTING = POLITE.concat([S_.look, S_.roll, S_.yawn, S_.fold]);
  // the sky, and the hour: set by whoever knows (cold: 0..1 out in snow or rain; tired: 0..1 early or late)
  const ambient = { cold: 0, tired: 0 };

  // poses flattened to [joint, x, y, z, joint, x, y, z...] (made the first time each is wanted)
  const FLAT = {};
  function flat(p) {
    let f = FLAT[p];
    if (!f || f.src !== POSES[p]) {
      f = FLAT[p] = []; f.src = POSES[p];
      for (const k in POSES[p]) { const v = POSES[p][k]; f.push(JOINTS.indexOf(k) * 3, v[0], v[1], v[2]); }
    }
    return f;
  }
  // this frame's offsets, and those of the one-off being played (shared scratch: nothing is made per frame)
  const O = new Float32Array(36), S = new Float32Array(36);
  // an arm, in the right arm's terms (shoulder x forward-, y turned in+, z out-; elbow bend-), mirrored for the left
  function armR(o, w, sx, sy, sz, ex) { o[SHR] += sx * w; o[SHR + 1] += sy * w; o[SHR + 2] += sz * w; o[ELR] += ex * w; }
  function armL(o, w, sx, sy, sz, ex) { o[SHL] += sx * w; o[SHL + 1] -= sy * w; o[SHL + 2] -= sz * w; o[ELL] += ex * w; }
  // 0 at either end, 1 across the middle
  function win(x, k) { if (x <= 0 || x >= 1) return 0; const s = Math.sin(Math.PI * x) * (k || 1.8); return s >= 1 ? 1 : s * s * (3 - 2 * s); }
  function rnd(a) { a.seed = (Math.imul(a.seed, 1664525) + 1013904223) >>> 0; return a.seed / 4294967296; }
  // a number 0..1 that stays the same for the n-th time round, for this one character
  function hash(a, n) { const v = Math.sin(n * 12.9898 + a.ph * 78.233) * 43758.5453; return v - Math.floor(v); }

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
    a.joints = JOINTS.map(k => J[k]);
    a.rest = JOINTS.map(k => a.base[k]);
    // how high the hips and knees are when standing (to lower them onto a seat, or a knee)
    const pos = model.position.clone(), rot = model.rotation.y, v = new THREE.Vector3();
    model.position.set(0, 0, 0); model.rotation.y = 0; model.updateMatrixWorld(true);
    a.hipY = J.hipL.getWorldPosition(v).y;
    a.kneeY = J.kneeL.getWorldPosition(v).y;
    model.position.copy(pos); model.rotation.y = rot; model.updateMatrixWorld(true);
    for (const p in POSES) a.w[p] = p === "stand" ? 1 : 0;
    // a life of their own: each one's timing is theirs
    a.seed = (Math.random() * 4294967296) >>> 0; a.ph = Math.random();
    a.M = PLAIN;
    a.spd = 0; a.acc = 0; a.turn = 0; a.hur = 0; a.fear = 0; a.lis = 0; a.lift = 0;
    a.side = 0; a.sideTo = a.ph < 0.5 ? 1 : -1; a.sideT = 2 + a.ph * 6;
    a.fidT = 2 + Math.random() * 8; a.lisT = 1 + Math.random() * 3;
    a.shot = 0; a.shotT = 0; a.shotS = 1; a.shotOwn = false; a.sl = new Float32Array(36); a.slLive = false; a.freeR = 0; a.freeL = 0;
    a.gs = new Float32Array(NTALK); a.gsNow = 0; a.gsT = 0;
    a.cut = a.ph * 0.5;
    return a;
  }

  // how this one carries themselves, from their traits
  const tempers = {};
  function temper(a, traits, seed) {
    const key = (traits || []).join(",");
    let M = tempers[key];
    if (!M) {
      M = { fidgets: [], talk: [0], greet: 0, wait: 5.5 };
      for (const t of traits || []) {
        const T = TEMPER[t];
        if (!T) continue;
        for (const f of T[0]) M.fidgets.push(S_[f]);
        for (const g of T[1]) M.talk.push(TALK[g]);
        if (!M.greet) M.greet = S_[T[2]];
      }
      if (!M.fidgets.length) M.fidgets = PLAIN.fidgets;
      M.fidgets = M.fidgets.concat([S_.look]);
      if (M.talk.length < 2) M.talk = PLAIN.talk;
      if (!M.greet) M.greet = S_.greetnod;
      const has = (t) => (traits || []).indexOf(t) >= 0;
      M.wait = has("reckless") || has("cheerful") ? 4 : has("proud") || has("watchful") || has("pious") ? 7.5 : 5.5;
      tempers[key] = M;
    }
    a.M = M;
    if (seed != null) { a.seed = (Math.imul((seed + 7) | 0, 2654435761) ^ a.seed) >>> 0; }
    return a;
  }

  // a one-off: "greet" is whatever greeting is theirs. Returns false if there is no such thing
  function play(a, name) {
    const id = name === "greet" ? a.M.greet : S_[name];
    if (!id) return false;
    a.shot = id; a.shotT = 0; a.shotS = rnd(a) < 0.5 ? 1 : -1; a.shotOwn = false;
    return true;
  }
  function fidget(a, id) { a.shot = id; a.shotT = 0; a.shotS = rnd(a) < 0.5 ? 1 : -1; a.shotOwn = true; }

  // the one-off being played, written into S; returns how far it lifts (or drops) the body
  function shot(a, id, t, d) {
    const u = t / d, sg = a.shotS;
    let e = Math.min(1, t / 0.3) * Math.min(1, (d - t) / 0.4);
    e = e <= 0 ? 0 : e * e * (3 - 2 * e);
    switch (id) {
      case S_.nod: S[HEA] += 0.15 * (1 - Math.cos(u * 4 * Math.PI)) * e; S[NEC] += 0.05 * (1 - Math.cos(u * 4 * Math.PI)) * e; break;
      case S_.greetnod: S[HEA] += 0.24 * win(u, 1.3); S[NEC] += 0.1 * win(u, 1.3); S[SPI] += 0.07 * win(u, 1.3); break;
      case S_.shake: S[HEA + 1] += 0.3 * Math.sin(u * 6 * Math.PI) * e; S[HEA] += 0.05 * e; break;
      case S_.laugh: {
        const j = Math.sin(t * 19) * e;
        S[SPI] += -0.14 * e + j * 0.07; S[HEA] += -0.24 * e + j * 0.05; S[NEC] += -0.08 * e;
        S[SHL] += j * 0.1 - 0.1 * e; S[SHR] += j * 0.1 - 0.1 * e; S[ELL] -= 0.45 * e; S[ELR] -= 0.45 * e; S[HEA + 2] += 0.08 * sg * e;
        break;
      }
      case S_.flinch: {
        const f = Math.min(1, t / 0.1) * Math.min(1, (d - t) / 0.6), q = f * f * (3 - 2 * f);
        S[SPI] -= 0.2 * q; S[NEC] -= 0.1 * q; S[SPI + 1] += 0.18 * sg * q; S[HEA + 1] -= 0.12 * sg * q;
        armR(S, q, -0.95, 0.25, 0.1, -1.7); armL(S, q, -0.95, 0.25, 0.1, -1.7);
        S[HIR] += 0.3 * q; S[KNR] += 0.2 * q; S[HIL] -= 0.1 * q; S[KNL] += 0.15 * q;
        return -0.02 * q;
      }
      case S_.wave: armR(S, e, -2.3, 0, -0.35 + Math.sin(t * 9) * 0.22, -0.75 + Math.cos(t * 9) * 0.2); S[HEA + 2] -= 0.08 * e; S[SPI + 2] -= 0.03 * e; break;
      case S_.dismiss: {
        const f = win(u, 2.5);
        armR(S, e, -0.55, -0.5 * f, -0.3 * f, -1.5 + 0.9 * f); S[HEA + 1] += 0.3 * e; S[HEA] -= 0.06 * e;
        break;
      }
      case S_.bow: {
        const f = win(u, 1.5);
        S[SPI] += 0.42 * f; S[NEC] += 0.1 * f; S[HEA] += 0.14 * f; armR(S, e, -0.3, 1.0, 0, -2.05); S[SHL] += 0.2 * f;
        break;
      }
      case S_.stumble: {
        const f = Math.min(1, t / 0.08) * Math.min(1, (d - t) / 0.7), q = f * f * (3 - 2 * f);
        S[SPI] += 0.3 * q; S[SPI + 2] += 0.16 * sg * q; S[PEL + 2] += 0.06 * sg * q; S[NEC] -= 0.12 * q;
        armR(S, q, -0.5, 0, -0.85, -0.5); armL(S, q, -0.2, 0, -0.6, -0.7);
        S[KNL] += 0.4 * q; S[KNR] += 0.3 * q; S[HIL] -= 0.3 * q; S[HIR] -= 0.1 * q;
        return -0.045 * q;
      }
      case S_.shrug: {
        const f = win(u, 1.6);
        armR(S, f, -0.2, -0.5, -0.1, -1.35); armL(S, f, -0.2, -0.5, -0.1, -1.35);
        S[HEA + 2] += 0.13 * sg * f; S[SPI] -= 0.04 * f; S[HEA] -= 0.04 * f;
        break;
      }
      case S_.gasp: armR(S, e, -0.95, 0.8, 0, -2.3); armL(S, e, -0.95, 0.8, 0, -2.3); S[SPI] -= 0.08 * e; S[HEA] -= 0.07 * e; break;
      case S_.clap: {
        const c = Math.abs(Math.sin(t * 9));
        armR(S, e, -0.8, 0.35 + 0.3 * c, 0, -1.45); armL(S, e, -0.8, 0.35 + 0.3 * c, 0, -1.45); S[HEA] += 0.03 * c * e;
        break;
      }
      case S_.fist: {
        const c = Math.abs(Math.sin(t * 7));
        armR(S, e, -2.5, 0, -0.25, -1.3 + 0.9 * c); S[SPI] -= 0.06 * e; S[HEA] -= 0.08 * e;
        return 0.035 * c * e;
      }
      case S_.scratch: armR(S, e, -2.9, 0.3, 0.1, -2.5 + Math.sin(t * 11) * 0.09); S[HEA] += 0.14 * e; S[HEA + 2] += 0.1 * e; S[HEA + 1] -= 0.1 * e; break;
      case S_.look: {
        const y = sg * (u < 0.45 ? 0.78 * win(u / 0.45) : -0.6 * win((u - 0.45) / 0.55));
        S[HEA + 1] += y * 0.62; S[NEC + 1] += y * 0.38; S[SPI + 1] += y * 0.2; S[HEA] -= 0.04 * e;
        break;
      }
      case S_.sleeve:
        armL(S, e, -0.55, 0.55, 0, -1.55); armR(S, e, -0.6, 0.95, 0, -1.5 + Math.sin(t * 6) * 0.1);
        S[HEA] += 0.22 * e; S[NEC] += 0.06 * e; S[HEA + 1] += 0.14 * e;
        break;
      case S_.rock: {
        const r = Math.sin(t * 2.3) * e;
        S[PEL] += 0.035 * r; S[HIL] -= 0.035 * r; S[HIR] -= 0.035 * r; S[SPI] -= 0.02 * r; S[HEA] -= 0.03 * e;
        return 0.022 * Math.max(0, r);
      }
      case S_.yawn: {
        const f = win(u, 1.5);
        armR(S, e, -0.95, 0.8, 0, -2.3); S[HEA] -= 0.22 * f; S[NEC] -= 0.06 * f; S[SPI] -= 0.07 * f; S[SHL] += 0.12 * f; S[SHL + 2] += 0.1 * f;
        break;
      }
      case S_.stretch: {
        const f = win(u, 1.5);
        armR(S, e, -2.85, 0, -0.3, -0.35 - 0.4 * (1 - f)); armL(S, e, -2.85, 0, -0.3, -0.35 - 0.4 * (1 - f));
        S[SPI] -= 0.13 * f; S[HEA] -= 0.16 * f;
        return 0.025 * f;
      }
      case S_.hips: armR(S, e, 1.0, 1.0, -0.6, -1.4); armL(S, e, 1.0, 1.0, -0.6, -1.4); S[SPI] -= 0.04 * e; S[HEA] -= 0.04 * e; break;
      case S_.fold: armR(S, e, -0.32, 0.75, 0.08, -1.75); armL(S, e, -0.32, 0.75, 0.08, -1.75); S[SPI] -= 0.03 * e; break;
      case S_.shiver: {
        const j = Math.sin(t * 31) * e;
        armR(S, e, -0.28, 0.85, 0.12, -1.9); armL(S, e, -0.28, 0.85, 0.12, -1.9);
        S[SPI] += 0.13 * e; S[SPI + 1] += j * 0.05; S[HEA] += 0.08 * e; S[SHL] += j * 0.05; S[SHR] -= j * 0.05; S[KNL] += 0.08 * e; S[KNR] += 0.08 * e;
        break;
      }
      case S_.rub: {
        const r = Math.sin(t * 8) * 0.14;
        armR(S, e, -0.78, 0.55, 0, -1.6 + r); armL(S, e, -0.78, 0.55, 0, -1.6 - r);
        S[SPI] += 0.08 * e; S[HEA] += 0.2 * win(u, 1.4);
        break;
      }
      case S_.scuff: {
        const k = sg > 0 ? HIR : HIL, f = Math.sin(t * 5.5) * e;
        S[k] -= 0.16 * e + 0.14 * f; S[k + 6] += 0.42 * e - 0.2 * f; S[HEA] += 0.22 * e; S[NEC] += 0.08 * e;
        break;
      }
      case S_.chin: armR(S, e, -0.6, 0.72, 0, -2.4); armL(S, e, -0.32, 0.75, 0.08, -1.75); S[HEA + 2] -= 0.09 * e; S[HEA] += 0.05 * e; S[HEA + 1] += 0.1 * sg * e; break;
      case S_.roll: { const p = u * 2 * Math.PI; S[HEA + 2] += 0.24 * Math.sin(p) * e; S[HEA] += 0.16 * Math.cos(p) * e; S[NEC + 2] += 0.08 * Math.sin(p) * e; break; }
      case S_.hair: armR(S, e, -2.7, -0.5, -0.3, -2.55 + 0.35 * u); S[HEA + 2] += 0.1 * e; S[HEA] += 0.06 * e; break;
      case S_.clasp: armR(S, e, -0.16, 0.75, 0, -0.75); armL(S, e, -0.16, 0.75, 0, -0.75); S[HEA] += 0.05 * e; break;
      case S_.holdarm: armR(S, e, -0.2, 1.05, 0.1, -1.55); S[SPI] += 0.05 * e; S[HEA] += 0.1 * e; S[HEA + 1] += 0.12 * sg * e; break;
      case S_.wipe: armR(S, e, -1.2, 0.7, 0, -2.45 + Math.sin(t * 5) * 0.06); S[HEA] += 0.12 * e; S[HEA + 1] -= 0.1 * e; break;
    }
    return 0;
  }

  const NONE = {};
  function update(a, dt, speed, o) {
    o = o || NONE;
    const base = a.rest, ease = GW.ease, lerp = GW.lerp, M = a.M, w = a.w;
    const moving = speed > 0.15;
    a.move = lerp(a.move, moving ? 1 : 0, ease(9, dt));
    a.run = lerp(a.run, GW.clamp((speed - WALK) / (RUN - WALK), 0, 1), ease(7, dt));
    a.t += dt;
    const G = o.gait;                       // everyone walks a little differently
    if (moving) a.phase += speed * lerp(4.4, 2.5, a.run) * dt * (G ? G.cadence : 1);
    else a.phase = lerp(a.phase, Math.round(a.phase / Math.PI) * Math.PI, ease(8, dt));   // settle with feet together

    const want = o.pose && POSES[o.pose] ? o.pose : "stand";
    if (w[want] === undefined) w[want] = 0;
    for (const p in w) w[p] = lerp(w[p], p === want ? 1 : 0, ease(4, dt));
    a.lookY = lerp(a.lookY, GW.clamp(o.lookYaw || 0, -1.15, 1.15), ease(4.5, dt));
    a.lookX = lerp(a.lookX, GW.clamp(o.lookPitch || 0, -0.4, 0.4), ease(4.5, dt));
    a.gest = lerp(a.gest, o.gesture || 0, ease(3, dt));
    a.lis = lerp(a.lis, o.listen || 0, ease(3, dt));
    a.hur = lerp(a.hur, o.hurry || 0, ease(3, dt));
    a.fear = lerp(a.fear, o.fear || 0, ease(4, dt));
    // setting off and pulling up: how fast the speed is changing
    if (dt > 0) a.acc = lerp(a.acc, GW.clamp((speed - a.spd) / dt, -5, 5), ease(5, dt));
    a.spd = speed;
    // turning: the head goes first
    if (o.heading != null) {
      if (a.head0 != null && dt > 0) a.turn = lerp(a.turn, GW.clamp(GW.angleDelta(a.head0, o.heading) / dt, -3, 3), ease(5, dt));
      a.head0 = o.heading;
    }

    const A = lerp(0.4, 0.72, a.run) * a.move;
    const s = Math.sin(a.phase), c = Math.cos(a.phase);
    const still = 1 - a.move, t = a.t;
    O.fill(0);

    // the gait
    O[HIL] -= s * A; O[HIR] += s * A;
    O[KNL] += Math.max(0, c) * A * 1.5 + 0.06 * a.move; O[KNR] += Math.max(0, -c) * A * 1.5 + 0.06 * a.move;
    // hands clasped behind, or arms folded: no swing while they walk (they let go to run, or to hurry)
    const held = G && G.hands ? a.move * (1 - a.run) * (1 - a.hur) * (1 - a.fear) : 0;
    const armA = A * lerp(0.75, 1.0, a.run) * (G ? lerp(G.swing, 1, a.run) : 1) * (1 - held * 0.9) * (1 + 0.3 * a.hur);
    O[SHL] += s * armA; O[SHR] -= s * armA;
    if (held > 0.01) { const P = flat(G.hands); for (let i = 0; i < P.length; i += 4) { const k = P[i]; O[k] += P[i + 1] * held; O[k + 1] += P[i + 2] * held; O[k + 2] += P[i + 3] * held; } }
    if (G) {
      const k = a.move * (1 - a.run);
      O[SPI] += G.slouch * k; O[HEA] += G.head * k;
      O[PEL + 1] -= s * 0.05 * (G.sway - 1) * a.move; O[PEL + 2] += c * 0.02 * (G.sway - 1) * a.move;
    }
    const bend = 0.12 * a.move + 0.75 * a.run + 0.45 * a.hur * a.move * (1 - a.run);
    O[ELL] -= bend + Math.max(0, -s) * armA * 0.5; O[ELR] -= bend + Math.max(0, s) * armA * 0.5;
    const breath = Math.sin(t * 1.5);
    O[SPI] += 0.03 * a.move + 0.13 * a.run + breath * 0.012; O[SPI + 1] += s * 0.07 * a.move;
    O[PEL + 1] -= s * 0.05 * a.move; O[PEL + 2] += c * 0.02 * a.move;
    O[NEC] -= 0.05 * a.run + breath * 0.008;
    O[HEA] -= 0.05 * a.run; O[HEA + 1] -= s * 0.03 * a.move;
    // leaning into a start, back from a stop, into a hurry, round a corner
    const lean = a.acc * 0.028 + 0.1 * a.hur * a.move;
    O[SPI] += lean; O[NEC] -= lean * 0.5;
    const tn = GW.clamp(a.turn, -2.2, 2.2) * a.move;
    O[HEA + 1] += tn * 0.14; O[NEC + 1] += tn * 0.08; O[SPI + 2] += tn * 0.035 * a.run;
    // frightened: arms up and out, looking back over a shoulder as they run; standing, they shake
    if (a.fear > 0.01) {
      const f = a.fear, fm = f * a.move, q = t / 1.9 + a.ph, n = Math.floor(q), back = win((q - n) * 2.4) * (hash(a, n) < 0.5 ? 1 : -1) * fm;
      O[SPI] += 0.1 * fm + 0.06 * f * still; O[SHL + 2] += 0.3 * fm; O[SHR + 2] -= 0.3 * fm; O[ELL] -= 0.55 * fm; O[ELR] -= 0.55 * fm; O[SHL] -= 0.25 * fm; O[SHR] -= 0.25 * fm;
      O[HEA + 1] += back * 0.75; O[NEC + 1] += back * 0.4; O[SPI + 1] += back * 0.22;
      const j = Math.sin(t * 27) * f * still;
      O[SPI + 1] += j * 0.014; O[SHL] += j * 0.02; O[SHR] -= j * 0.02; O[KNL] += 0.07 * f * still; O[KNR] += 0.07 * f * still;
    }

    // idle poses, faded in only while standing
    let seated = 0;
    for (const p of SEATED) seated += w[p];
    for (const p in w) {
      const k = w[p] * still;
      if (k < 0.001) continue;
      const P = flat(p);
      for (let i = 0; i < P.length; i += 4) { const j = P[i]; O[j] += P[i + 1] * k; O[j + 1] += P[i + 2] * k; O[j + 2] += P[i + 3] * k; }
    }
    // on their feet with nothing to do: the weight goes from one leg to the other
    const easy = (w.stand + w.behind + w.cross + w.watch + w.cheer + w.mourn + w.read + w.cold + w.warm + w.hips) * still;
    if (easy > 0.01) {
      a.sideT -= dt;
      if (a.sideT <= 0) { a.sideT = 4 + rnd(a) * 9; const r = rnd(a); a.sideTo = r < 0.42 ? 1 : r < 0.84 ? -1 : 0; }
      a.side = lerp(a.side, a.sideTo, ease(1.6, dt));
      const sd = a.side * easy, loose = Math.max(0, sd), loose2 = Math.max(0, -sd);
      O[PEL + 2] += 0.05 * sd; O[HIL + 2] -= 0.05 * sd; O[HIR + 2] -= 0.05 * sd; O[SPI + 2] -= 0.04 * sd; O[HEA + 2] += 0.015 * sd;
      O[HIR] -= 0.1 * loose; O[KNR] += 0.2 * loose; O[HIL] -= 0.1 * loose2; O[KNL] += 0.2 * loose2;
    }
    let lift = 0;
    // sparring: wind up, strike, recover; a cut from above, a sweep across, a thrust
    const sw = w.spar * still;
    if (sw > 0.01) {
      a.cut += dt;
      const q = a.cut / 2.5, n = Math.floor(q), f = q - n, kind = n % 3;
      const wu = f < 0.35 ? GW.smooth(f / 0.35) : 1, st = f < 0.35 ? 0 : f < 0.47 ? GW.smooth((f - 0.35) / 0.12) : 1;
      const rel = f < 0.47 ? 1 : f < 0.85 ? 1 - GW.smooth((f - 0.47) / 0.38) : 0;
      const W = wu * (1 - st) * sw, K = st * rel * sw;
      if (kind === 0) {
        armR(O, W, -1.9, 0, -0.4, -0.5); armR(O, K, -0.55, 0, 0.3, 0.35);
        O[SPI + 1] += -0.15 * W + 0.25 * K; O[SPI] += -0.06 * W + 0.14 * K;
      } else if (kind === 1) {
        armR(O, W, -1.05, 0, -0.95, -0.4); armR(O, K, -1.1, 0, 0.75, 0.3);
        O[SPI + 1] += -0.4 * W + 0.4 * K; O[PEL + 1] += -0.1 * W + 0.12 * K;
      } else {
        armR(O, W, 0.5, 0, -0.1, -1.1); armR(O, K, -1.15, 0, 0.1, 0.5);
        O[SPI] += 0.2 * K - 0.04 * W; O[HIL] -= 0.35 * K; O[KNL] += 0.45 * K; O[HIR] += 0.2 * K; O[SPI + 1] += 0.2 * W - 0.12 * K;
        lift -= 0.05 * K;
      }
      armL(O, sw, 0.15 + 0.1 * K, 0, -0.1 - 0.15 * W, -0.6);
      O[KNL] += 0.15 * K; O[KNR] += 0.1 * (W + K);
    }
    // poses with something going on in them
    let k = w.write * still;
    if (k > 0.01) {
      // the pen across the page, line after line; a pause now and then to think
      const q = t / 9 + a.ph, n = Math.floor(q), f = q - n, think = hash(a, n) < 0.6 ? win((f - 0.7) / 0.3) : 0, go = k * (1 - think);
      const line = (t * 0.28 + a.ph) % 1;
      O[SHR + 1] += (0.1 - 0.2 * line + Math.sin(t * 8.3) * 0.035) * go; O[ELR] += Math.sin(t * 11.1 + 1) * 0.05 * go; O[SHR] += Math.sin(t * 6.1) * 0.02 * go;
      O[HEA + 1] += (0.06 - 0.12 * line) * go; O[HEA] -= 0.3 * think * k; O[SPI] -= 0.08 * think * k; O[HEA + 1] += 0.2 * think * k * (hash(a, n + 7) - 0.5);
    }
    k = w.eat * still;
    if (k > 0.01) {
      // busy with the plate; a bite; now and then a drink with the other hand
      const q = t / (3.6 + a.ph * 2.2) + a.ph * 5, n = Math.floor(q), f = q - n, h = hash(a, n);
      const bite = h < 0.72 ? win(f / 0.3, 1.5) : 0, sip = h > 0.86 ? win(f / 0.42, 1.5) : 0, plate = k * (1 - bite);
      armR(O, bite * k, -0.5, 0.45, -0.12, -1.0); O[HEA] += 0.1 * bite * k; O[SPI] += 0.05 * bite * k;
      armL(O, sip * k, -0.62, 0.5, -0.12, -0.95); O[HEA] -= 0.2 * sip * k * win(f / 0.42, 3);
      O[ELR] += Math.sin(t * 6.3 + a.ph * 9) * 0.07 * plate * (f > 0.5 ? 1 : 0.3); O[SHR + 1] += Math.sin(t * 3.1 + a.ph * 5) * 0.06 * plate;
      O[SPI + 2] += Math.sin(t * 0.5 + a.ph * 6) * 0.02 * k;
    }
    k = w.read * still;
    if (k > 0.01) {
      // eyes down the page; a page turned; a glance up
      const q = t / (6 + a.ph * 4) + a.ph * 3, n = Math.floor(q), f = q - n, turn = win(f / 0.14, 1.4), up = hash(a, n) < 0.35 ? win((f - 0.4) / 0.3) : 0;
      O[SHR + 1] += 0.4 * turn * k; O[ELR] -= 0.3 * turn * k; O[SHR] -= 0.1 * turn * k;
      O[HEA + 1] += (Math.sin(t * 0.9 + a.ph * 4) * 0.05 + 0.3 * up * (hash(a, n + 3) - 0.5)) * k; O[HEA] -= 0.32 * up * k; O[NEC] -= 0.08 * up * k;
    }
    k = w.pray * still;
    if (k > 0.01) {
      // a slow sway, and from time to time a deeper bow
      const q = t / 8 + a.ph * 2, n = Math.floor(q), deep = hash(a, n) < 0.6 ? win((q - n) / 0.35, 1.3) : 0;
      O[SPI] += (Math.sin(t * 0.7 + a.ph * 6) * 0.025 + 0.16 * deep) * k; O[HEA] += 0.1 * deep * k; O[ELL] += Math.sin(t * 0.7) * 0.02 * k; O[ELR] += Math.sin(t * 0.7) * 0.02 * k;
    }
    k = (w.watch + w.cheer) * still;
    if (k > 0.01) {
      // craning to see; a wince when a blow lands
      const q = t / 3.4 + a.ph * 4, n = Math.floor(q), f = q - n, h = hash(a, n), wince = h < 0.4 ? win(f / 0.22, 3) : 0;
      O[SPI + 2] += Math.sin(t * 0.45 + a.ph * 6) * 0.05 * k; O[HEA + 2] -= Math.sin(t * 0.45 + a.ph * 6) * 0.03 * k; O[SPI] += 0.04 * Math.sin(t * 0.3 + a.ph * 9) * k;
      O[SPI] -= 0.1 * wince * k; O[HEA] -= 0.07 * wince * k; O[HEA + 1] += 0.2 * wince * k * (h < 0.2 ? 1 : -1); O[SHL] -= 0.08 * wince * k; O[SHR] -= 0.08 * wince * k;
      // those cheering clap, or throw up a fist
      const ck = w.cheer * still;
      if (ck > 0.5 && !a.shot && h > 0.45 && f < 0.1) { a.shot = h > 0.8 ? S_.fist : S_.clap; a.shotT = 0; a.shotOwn = false; }
    }
    k = w.warm * still;
    if (k > 0.01) {
      // turning the hands over in the heat; rubbing them
      const q = t / 6.5 + a.ph * 3, n = Math.floor(q), rub = hash(a, n) < 0.55 ? win((q - n) / 0.3, 1.4) : 0, r = Math.sin(t * 8) * 0.12 * rub;
      armR(O, rub * k, 0.2, 0.45, 0, -1.1 + r); armL(O, rub * k, 0.2, 0.45, 0, -1.1 - r);
      O[SHR + 1] += Math.sin(t * 1.1 + a.ph * 6) * 0.12 * k * (1 - rub); O[SHL + 1] += Math.sin(t * 1.1 + a.ph * 6 + 1) * 0.12 * k * (1 - rub);
      O[SPI] += Math.sin(t * 0.6 + a.ph * 3) * 0.02 * k;
    }
    k = w.cold * still;
    if (k > 0.01) {
      // shivering, and stamping the feet
      const q = t / 7 + a.ph * 2, n = Math.floor(q), f = q - n, stamp = hash(a, n) < 0.6 ? win(f / 0.3, 1.4) : 0, st = Math.sin(t * 7.5);
      const j = Math.sin(t * 29) * k;
      O[SPI + 1] += j * 0.02; O[SHL] += j * 0.02; O[SHR] -= j * 0.02; O[ELL] += Math.sin(t * 5) * 0.05 * k; O[ELR] -= Math.sin(t * 5) * 0.05 * k;
      O[HIL] -= 0.22 * Math.max(0, st) * stamp * k; O[KNL] += 0.4 * Math.max(0, st) * stamp * k; O[HIR] -= 0.22 * Math.max(0, -st) * stamp * k; O[KNR] += 0.4 * Math.max(0, -st) * stamp * k;
      lift += 0.012 * Math.abs(st) * stamp * k;
    }
    k = (w.aghast + w.shock) * still;
    if (k > 0.01) { const j = Math.sin(t * 25 + a.ph * 6) * k; O[SPI + 1] += j * 0.012; O[ELL] += j * 0.025; O[ELR] -= j * 0.025; O[HEA + 1] += j * 0.008; }
    k = w.mourn * still;
    if (k > 0.01) {
      // very still; a deeper drop of the head, a hand to the eyes
      const q = t / 9 + a.ph * 4, n = Math.floor(q), f = q - n, h = hash(a, n);
      O[HEA] += 0.08 * (h < 0.5 ? win(f / 0.4, 1.3) : 0) * k; O[SPI + 2] += Math.sin(t * 0.35 + a.ph * 6) * 0.015 * k;
      if (k > 0.8 && !a.shot && h > 0.8 && f < 0.05) fidget(a, S_.wipe);
    }
    k = w.kneel * still;
    if (k > 0.01) { O[HEA + 1] += Math.sin(t * 0.5 + a.ph * 6) * 0.08 * k; O[SHR] += Math.sin(t * 0.8) * 0.05 * k; O[SPI] += Math.sin(t * 0.6) * 0.02 * k; }
    k = w.lean * still;
    if (k > 0.01) { O[HEA + 1] += Math.sin(t * 0.23 + a.ph * 6) * 0.12 * k; O[KNR] += Math.sin(t * 0.4 + a.ph * 3) * 0.04 * k; }
    k = w.sit * still;
    if (k > 0.01) { O[SPI + 2] += Math.sin(t * 0.33 + a.ph * 6) * 0.025 * k; O[SPI] += Math.sin(t * 0.21 + a.ph * 4) * 0.03 * k; O[KNL] += Math.sin(t * 0.5 + a.ph * 9) * 0.05 * k; O[KNR] += Math.sin(t * 0.37 + a.ph * 2) * 0.05 * k; }

    // idle drift of the head, and looking at things
    O[NEC] += a.lookX * 0.4; O[NEC + 1] += Math.sin(t * 0.43) * 0.07 * still * (1 - Math.min(1, Math.abs(a.lookY) * 3)) + a.lookY * 0.4;
    O[HEA] += a.lookX * 0.6; O[HEA + 1] += Math.sin(t * 0.31 + 1) * 0.05 * still + a.lookY * 0.6;

    // ---- things done on top of all that: listening, fidgeting, one-offs ----
    const idle = still > 0.9 && a.gest < 0.08;
    if (a.lis > 0.5 && idle) {
      a.lisT -= dt;
      if (a.lisT <= 0) {
        a.lisT = 2.2 + rnd(a) * 4.5;
        if (!a.shot) {
          const r = rnd(a), merry = M.greet === S_.wave;
          fidget(a, r < (merry ? 0.25 : 0.08) ? S_.laugh : r < 0.95 ? S_.nod : S_.shake);
        }
      }
    }
    const loaf = (w.stand + w.behind + w.cross + w.lean + w.hips) * still, sat = w.sit * still;
    if (a.move > 0.5) a.fidT = Math.max(a.fidT, M.wait * 0.8);
    else if (idle && (loaf > 0.8 || sat > 0.8)) {
      a.fidT -= dt * (a.lis > 0.5 ? 0.5 : 1);
      if (a.fidT <= 0 && !a.shot) {
        a.fidT = M.wait * (0.5 + rnd(a) * 1.7);
        let id = M.fidgets[(rnd(a) * M.fidgets.length) | 0];
        const r = rnd(a);
        if (sat <= 0.8 && r < 0.55 * ambient.cold) id = rnd(a) < 0.55 ? S_.shiver : S_.rub;
        else if (r > 1 - 0.3 * ambient.tired) id = rnd(a) < 0.65 || sat > 0.8 ? S_.yawn : S_.stretch;
        if (a.lis > 0.5 && POLITE.indexOf(id) < 0) id = 0;
        else if (sat > 0.8 && SITTING.indexOf(id) < 0) id = S_.look;
        else if (SHOT_LEGS[id] && w.lean > 0.5) id = S_.look;
        else if ((id === S_.fold && w.cross + w.lean > 0.5) || (id === S_.clasp && w.behind > 0.5)) id = S_.look;
        if (id) fidget(a, id);
      }
    }
    let fr = 0, fl = 0;
    if (a.shot) {
      const d = SHOT_LEN[a.shot];
      a.shotT += dt;
      // their own fidget is dropped when they walk off, or start to speak
      if (a.shotOwn && (a.move > 0.3 || a.gest > 0.3) && a.shotT < d - 0.4) a.shotT = d - 0.4;
      if (a.shotT >= d) a.shot = 0;
      else {
        S.fill(0);
        lift += shot(a, a.shot, a.shotT, d);
        const e = GW.smooth(Math.min(1, a.shotT / 0.25) * Math.min(1, (d - a.shotT) / 0.35)), arms = SHOT_ARMS[a.shot];
        if (arms & 1) fr = e;
        if (arms & 2) fl = e;
        a.slLive = true;
      }
    }
    // talking with the hands: one manner for a few seconds, then another
    const g = a.gest * still, gs = a.gs;
    if (a.gest > 0.01) {
      a.gsT -= dt;
      if (a.gsT <= 0) { a.gsT = 1.8 + rnd(a) * 2.4; a.gsNow = M.talk[(rnd(a) * M.talk.length) | 0]; }
      const kk = ease(5, dt);
      let two = 0;
      for (let i = 0; i < NTALK; i++) gs[i] = lerp(gs[i], i === a.gsNow ? 1 : 0, kk);
      two = gs[1] + gs[3] + gs[4];
      fr = Math.max(fr, g); fl = Math.max(fl, g * Math.min(1, two));
    }
    // an arm that is busy lets go of whatever the pose had it doing
    a.freeR = lerp(a.freeR, fr, ease(12, dt)); a.freeL = lerp(a.freeL, fl, ease(12, dt));
    if (a.freeR > 0.002) { const m = 1 - a.freeR; O[SHR] *= m; O[SHR + 1] *= m; O[SHR + 2] *= m; O[ELR] *= m; }
    if (a.freeL > 0.002) { const m = 1 - a.freeL; O[SHL] *= m; O[SHL + 1] *= m; O[SHL + 2] *= m; O[ELL] *= m; }
    if (g > 0.01) {
      const beat = Math.sin(t * 2.3 + a.ph * 6), beat2 = Math.sin(t * 2.9 + a.ph * 4 + 1.3), jab = Math.max(0, Math.sin(t * 3.4 + a.ph * 6));
      let v = gs[0] * g;     // an open hand
      armR(O, v, -0.38, -0.3, -0.05, -1.05 + beat * 0.2);
      v = gs[1] * g;         // both hands
      armR(O, v, -0.35, -0.4, -0.08, -1.1 + beat * 0.2); armL(O, v, -0.3, -0.4, -0.08, -1.0 + beat2 * 0.2);
      v = gs[2] * g;         // pointing it out
      armR(O, v, -1.15 - jab * 0.1, 0.1, 0.12, -0.45 + jab * 0.3); O[SPI + 1] += 0.1 * v; O[SPI] += 0.05 * jab * v;
      v = gs[3] * g;         // who can say
      armR(O, v, -0.2, -0.5, -0.1, -1.35); armL(O, v, -0.2, -0.5, -0.1, -1.35); O[HEA + 2] += 0.12 * v; O[SPI] -= 0.04 * v;
      v = gs[4] * g;         // counting it off on the fingers
      armL(O, v, -0.6, 0.5, 0, -1.7); armR(O, v, -0.65, 0.75, 0, -1.5 + Math.max(0, Math.sin(t * 4.5)) * 0.22); O[HEA] += 0.1 * v;
      v = gs[5] * g;         // a hand to the chest
      armR(O, v, -0.28, 1.0, 0, -2.05 + beat * 0.05); O[SPI] += 0.05 * v; O[HEA] += 0.05 * v;
      v = gs[6] * g;         // leaning in, a hand by the mouth
      armR(O, v, -0.9, 0.55, -0.1, -2.25); O[SPI] += 0.2 * v; O[NEC] -= 0.12 * v; O[HEA + 1] -= 0.12 * v; O[HEA + 2] += 0.06 * v;
      v = gs[7] * g;         // waving it away
      armR(O, v, -0.55, -0.35 - 0.25 * beat, -0.2 - 0.15 * beat, -1.25 + beat * 0.45); O[HEA + 1] += 0.16 * v; O[HEA] -= 0.04 * v;
      O[HEA] += Math.sin(t * 3.1) * 0.03 * g; O[HEA + 2] += beat2 * 0.025 * g;
    }
    // the one-off, eased in and out so that nothing ever jumps
    if (a.slLive) {
      const sl = a.sl, kk = ease(13, dt);
      let live = !!a.shot;
      if (!a.shot) S.fill(0);
      for (let i = 0; i < 36; i++) {
        const v = sl[i] + (S[i] - sl[i]) * kk;
        sl[i] = v; O[i] += v;
        if (v > 0.002 || v < -0.002) live = true;
      }
      a.slLive = live;
    }
    a.lift = lerp(a.lift, lift, ease(13, dt));

    const jt = a.joints;
    for (let i = 0; i < 12; i++) { const b = base[i], j = i * 3; jt[i].rotation.set(b.x + O[j], b.y + O[j + 1], b.z + O[j + 2]); }
    if (a.J.pose) a.J.pose();          // a model made outside the game: carry the joints over to its own skeleton (models.js)
    // sitting: lower the body until the hips rest on the seat; kneeling: until the knee is on the ground
    const drop = seated * still * Math.max(0, a.hipY - ((o.seatY || 0.47) + 0.07)) + w.kneel * still * Math.max(0, a.kneeY - 0.06);
    return Math.abs(c) * (0.018 + 0.03 * a.run) * a.move - 0.012 * a.move - drop + a.lift;
  }

  // Build a character ready to animate and draw: welded into skinned meshes
  function build(look) {
    const model = makeCharacter(look);
    const J = model.userData;
    GW.build.skinRig(model, JOINTS.map(k => J[k]));
    return model;
  }

  return { JOINTS, POSES, SHOTS, WALK, RUN, ambient, create, temper, play, update, build };
})();
