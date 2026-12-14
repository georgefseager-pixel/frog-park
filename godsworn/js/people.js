// ============================================================
// people.js — the students in the place you're in: where they stand, sit, walk
// ============================================================
// schedule.js says where every student is at every bell; this file looks
// after the ones in the same place as you. In free time friends stand in a
// circle talking, or sit together at table; loners lean, read, pray, spar
// or wander. In lessons they take the desks, the drill lines, the vigil
// ring. When the bell rings, those who are due elsewhere head for the door
// that leads there, and others come in.
//
//   GW.people.reset()            everyone for this place and hour, placed at once
//   GW.people.update(dt, ...)    every frame
//   GW.people.nearest(pos, r)    the closest student you could talk to
//   GW.people.actors             who is here right now

GW.people = (function () {
  const api = { actors: [], talking: null };
  const MAX_MODELS = 30;                       // built characters kept in memory
  const models = new Map();                    // student id -> { model, used, glow }
  const buildQueue = [];
  let scene, block = -1, day = -1, here = null, labels, barkCooldown = 4, groupBarkCooldown = 8;
  let approachTimer = 8, approachCooldown = 20;      // students coming up to you of their own accord
  api.cooldown = (s) => { approachCooldown = Math.max(approachCooldown, s); };
  // you've just sat down: if nobody's bothered you lately, someone may come over soon
  let lastJoin = -999, clockT = 0;
  api.satDown = () => { if (clockT - lastJoin > 90) { approachCooldown = Math.min(approachCooldown, 6); approachTimer = Math.min(approachTimer, 3); } };
  const tmp = new THREE.Vector3();
  const FIRES = [[3.3, 3.3], [-3.3, 3.3], [3.3, -3.3], [-3.3, -3.3], [5.6, -18.7], [-5.6, -18.7], [3.5, 20.2], [-3.5, 20.2]];     // the braziers in the quad
  const POSE = { spar: "spar", drill: "spar", pray: "pray", read: "read", tally: "read", vigil: "behind", browse: "read", watch: "watch", well: "watch", lean: "lean", desk: "write", seat: "sit", grace: "stand" };

  api.init = function (s) {
    scene = s;
    labels = document.getElementById("labels");
  };

  // ---------- Who is here, and where they go ----------
  function plan(dayN, blockN) {
    const P = GW.world.current;
    const r = GW.rng((GW.cast.seed ^ (dayN * 7919 + blockN * 104729 + P.id.length * 31)) >>> 0);
    // (anyone you've sent packing keeps away from here for a while)
    const shoo = GW.state.shooed || {}, nowAbs = GW.state.day * 1440 + GW.state.minutes;
    const present = GW.school.present(P.id, dayN, blockN).filter(p => !(p.act === "free" && shoo[p.id] && shoo[p.id].place === P.id && shoo[p.id].until > nowAbs));
    const out = new Map();
    const byAct = {};
    for (const p of present) (byAct[p.act] = byAct[p.act] || []).push(p);
    const shuffled = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    const night = blockN === GW.school.B.curfew;
    for (const act in byAct) {
      const people = byAct[act];
      // out after curfew: nobody lounges on a bench in the open. They slip from one dark corner to the next
      if (night && act === "free" && P.id !== "dorm" && P.id !== "room") {
        // (when the Academy is afraid, only the bold are out at all)
        const bold = (id) => { const s = GW.cast.byId[id]; return s.traits.indexOf("reckless") >= 0 || s.traits.indexOf("cunning") >= 0 || s.traits.indexOf("cruel") >= 0; };
        for (const p of people) if (GW.schemes.level() < 2 || bold(p.id)) out.set(p.id, { prowl: true });
        continue;
      }
      const spots = P.spots[act] || P.spots.free || [];
      if (act === "free" || act === "meal") {
        // keep friends together: a circle if there's one free, or a run of seats
        const chats = shuffled(spots.filter(s => s.kind === "chat"));
        const seats = spots.filter(s => s.seat);
        const singles = shuffled(spots.filter(s => !s.seat && s.kind !== "chat"));
        const taken = new Set();
        if (GW.seat && GW.seat.current) taken.add(GW.seat.current);      // you're sitting there
        const sameBench = (p, q) => p.bench != null ? p.bench === q.bench : Math.abs(p.x - q.x) <= 0.01;
        const groups = new Map();
        for (const p of people) { const g = GW.cast.groupOf[p.id]; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(p.id); }
        const seatRun = (n) => {
          for (let tries = 0; tries < 30; tries++) {
            const start = Math.floor(r() * Math.max(1, seats.length - n));
            let ok = true;
            for (let k = 0; k < n; k++) if (!seats[start + k] || taken.has(seats[start + k]) || !sameBench(seats[start + k], seats[start])) ok = false;
            if (ok) return seats.slice(start, start + n);
          }
          return null;
        };
        for (const members of shuffled([...groups.values()])) {
          if (act === "meal" || (seats.length && (!chats.length || r() < 0.5))) {
            const run = seatRun(members.length);
            if (run) { members.forEach((id, k) => { taken.add(run[k]); out.set(id, { spot: run[k], slot: 0, of: 1 }); }); continue; }
          }
          if (members.length > 1) {
            const sp = chats.find(s => !taken.has(s));
            if (sp) {
              taken.add(sp);
              const turn = r() * Math.PI * 2;
              members.forEach((id, k) => out.set(id, { spot: sp, slot: k, of: members.length, turn }));
              continue;
            }
          }
          for (const id of members) {
            const st = GW.cast.byId[id];
            const has = (t) => st.traits.indexOf(t) >= 0;
            const like = has("bookish") ? ["read", "browse"] : has("pious") ? ["pray"] : has("reckless") || has("ambitious") || has("cruel") ? ["spar"]
              : has("watchful") ? ["watch", "lean", "well"] : has("brooding") ? ["well", "lean", "tally"] : has("cheerful") || has("timid") ? ["well"] : [];
            let sp = singles.find(s => !taken.has(s) && like.indexOf(s.kind) >= 0);
            if (!sp && P.id === "quad" && r() < 0.18) { out.set(id, { stroll: true }); continue; }
            if (!sp && seats.length && r() < 0.4) { const run = seatRun(1); if (run) sp = run[0]; }
            if (!sp) sp = singles.find(s => !taken.has(s));
            if (!sp) { const run = seatRun(1); if (run) sp = run[0]; }
            if (!sp) continue;
            taken.add(sp);
            out.set(id, { spot: sp, slot: 0, of: 1 });
          }
        }
      } else {
        // a lesson: one place each, in order
        const list = spots.slice();
        shuffled(people).forEach((p, k) => { if (list[k]) out.set(p.id, { spot: list[k], slot: 0, of: 1, lesson: p.lesson }); });
      }
    }
    return out;
  }
  // where in a spot someone stands, and what they face
  function spotPoint(a) {
    const p = a.plan;
    if (p.stroll) return strollPoint(a);
    if (p.prowl) return prowlPoint(a);
    const s = p.spot;
    if (p.of > 1) {
      const ang = p.turn + p.slot / p.of * Math.PI * 2, rad = 0.72 + 0.12 * p.of;
      return { x: s.x + Math.sin(ang) * rad, z: s.z + Math.cos(ang) * rad, fx: s.x, fz: s.z };
    }
    return { x: s.x, z: s.z, fx: s.fx, fz: s.fz, seat: s.seat, sitY: s.sitY };
  }
  // after curfew: one of the corners nobody looks into, not the one they're in (or, with none, somewhere along a wall)
  function prowlPoint(a) {
    const hides = GW.blood.hides(GW.world.current.id).filter(h => near(a.pos, h) > 3);
    if (!hides.length) return strollPoint(a);
    const h = hides[Math.floor(a.r() * hides.length)], ang = a.r() * Math.PI * 2;
    return { x: h.x + Math.sin(ang) * 0.8, z: h.z + Math.cos(ang) * 0.8, fx: h.x + Math.sin(ang) * 3, fz: h.z + Math.cos(ang) * 3 };
  }
  // somewhere to wander to: not far, in the open, and with nothing in the way on the walk there
  function strollPoint(a) {
    const from = a.pos;
    for (let k = 0; k < 24; k++) {
      const ang = a.r() * Math.PI * 2, dist = 4 + a.r() * 8;
      const x = from.x + Math.sin(ang) * dist, z = from.z + Math.cos(ang) * dist;
      if (Math.abs(x) > 19 || Math.abs(z) > 17 || Math.hypot(x, z) < 5 || (x > 7 && x < 18 && z > 4 && z < 16)) continue;
      tmp.set(x, 0, z); GW.world.resolve(tmp, 0.6);
      if (Math.abs(tmp.x - x) + Math.abs(tmp.z - z) < 0.01 && clearLine(from, { x, z }, 0.4)) return { x, z, fx: x + Math.sin(ang), fz: z + Math.cos(ang) };
    }
    return { x: from.x, z: from.z, fx: from.x + Math.sin(a.yaw), fz: from.z + Math.cos(a.yaw) };
  }
  // can someone walk straight from p to q without bumping into anything?
  const probe = new THREE.Vector3();
  function clearLine(p, q, r) {
    const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.max(1, Math.ceil(d / 0.35));
    for (let i = 1; i < n; i++) {
      const t = i / n, x = p.x + (q.x - p.x) * t, z = p.z + (q.z - p.z) * t;
      probe.set(x, 0, z); GW.world.resolve(probe, r);
      if (Math.abs(probe.x - x) + Math.abs(probe.z - z) > 0.03) return false;
    }
    return true;
  }
  // the door someone takes to get to a place (from here)
  function doorTo(placeId, a) {
    const P = GW.world.current, doors = P.doors;
    if (P.id === "dorm" && placeId === "room" && P.roomDoor) { const d = P.roomDoor(a.id); if (d) return d; }
    return doors.find(d => d.to === placeId) || doors.find(d => d.to === "quad") || doors.find(d => d.to === "dorm") || doors[0];
  }

  // ---------- Building and keeping models ----------
  function modelFor(id) {
    const m = models.get(id);
    if (m) { m.used = performance.now(); return m.model; }
    return null;
  }
  function build(id) {
    const st = GW.cast.byId[id];
    // their own model if they have one (models.js), else one built in code
    const own = GW.models && st.roster && GW.models.has(st.roster);
    const model = own ? GW.models.make(st.roster) : GW.anim.build(st.look);
    if (own) model.scale.setScalar(st.look.height || 1);
    const face = model.userData.faceMat;
    models.set(id, { model, used: performance.now(), glow: face.emissiveIntensity });
    // forget the least recently seen when too many are kept
    while (models.size > MAX_MODELS) {
      let oldest = null, t = Infinity;
      for (const [k, v] of models) if (k !== id && !v.model.parent && v.used < t) { t = v.used; oldest = k; }
      if (oldest === null) break;
      if (!models.get(oldest).model.userData.fixed) GW.build.disposeRig(models.get(oldest).model);
      models.delete(oldest);
    }
    return model;
  }
  // Build a model now (for portraits) without putting it anywhere
  api.model = function (id) { return modelFor(id) || build(id); };
  api.forget = function () {
    for (const a of api.actors.slice()) removeActor(a);
    for (const [, v] of models) GW.build.disposeRig(v.model);
    models.clear();
  };

  function addActor(id, p, at) {
    const st = GW.cast.byId[id];
    const a = {
      id, st, plan: p, pos: new THREE.Vector3(at.x, 0, at.z), yaw: at.yaw || 0, speed: 0, path: [], goal: null,
      model: null, rig: null, state: "idle", leaving: false, wait: 0, lookYaw: 0, lookPitch: 0,
      near: 0, barkAt: -99, stuck: 0, stuckPos: new THREE.Vector3(at.x, 0, at.z), seated: false, shadowFar: false,
      r: GW.rng((GW.cast.seed + id * 31 + day * 97 + block) >>> 0),
    };
    // their own way of walking: brisk or ambling, arms swinging or held, head up or down
    const g = GW.rng((GW.cast.seed + id * 977 + 13) >>> 0), has = (t) => st.traits.indexOf(t) >= 0;
    a.gait = {
      cadence: g.range(0.88, 1.12), swing: g.range(0.5, 1.25), sway: g.range(0.5, 1.8),
      slouch: has("timid") || has("brooding") ? g.range(0.06, 0.14) : has("proud") ? -0.05 : g.range(-0.03, 0.05),
      head: has("timid") ? 0.14 : has("brooding") ? 0.08 : has("proud") || has("ambitious") ? -0.06 : 0,
      hands: (has("proud") || has("watchful") || has("pious")) && g() < 0.55 ? "behind" : has("bookish") && g() < 0.5 ? "cross" : g() < 0.08 ? "behind" : null,
    };
    api.actors.push(a);
    buildQueue.push(a);
    return a;
  }
  function attach(a) {
    a.model = modelFor(a.id) || build(a.id);
    a.rig = GW.anim.create(a.model);
    GW.anim.temper(a.rig, a.st.traits, a.id);
    if (a.seated) { for (const p in a.rig.w) a.rig.w[p] = 0; a.rig.w[a.plan.spot.kind === "desk" ? "write" : "sit"] = 1; }
    a.glowBase = models.get(a.id).glow;
    scene.add(a.model);
    a.model.position.copy(a.pos);
    a.model.rotation.y = a.yaw;
  }
  // a student's own model has just arrived (models.js): whoever is wearing the code-built one changes into it
  api.useModel = function (key) {
    const st = Object.values(GW.cast.byId).find(s => s.roster === key); if (!st) return;
    const old = models.get(st.id);
    if (old) { if (old.model.parent) old.model.parent.remove(old.model); GW.build.disposeRig(old.model); models.delete(st.id); }
    const act = api.actors.find(x => x.id === st.id && x.model);
    if (act) attach(act);
  };
  function removeActor(a) {
    if (a.model) scene.remove(a.model);
    if (a.bubble) { a.bubble.remove(); a.bubble = null; }
    const i = api.actors.indexOf(a);
    if (i >= 0) api.actors.splice(i, 1);
    const q = buildQueue.indexOf(a);
    if (q >= 0) buildQueue.splice(q, 1);
  }
  api.pending = () => buildQueue.length;
  // ---------- Set dressing for an event: someone put exactly here, doing exactly this ----------
  api.stage = function (id, x, z, yaw, o) {
    let a = api.actors.find(q => q.id === id);
    if (!a) a = addActor(id, { spot: null, slot: 0, of: 1, staged: true }, { x, z, yaw });
    a.pos.set(x, GW.world.heightAt(x, z), z); a.yaw = yaw;
    a.staged = Object.assign({ yaw, pose: "stand", gesture: 0 }, o || {});
    a.state = "idle"; a.hidden = 0; a.seated = false; a.path = []; a.join = null; a.returnAt = 0; a.approach = null;
    a.leaving = false; a.leaveSoon = null; a.moveSoon = false; a.speed = 0;
    if (a.bubble) { a.bubble.remove(); a.bubble = null; }
    const q = buildQueue.indexOf(a);
    if (q >= 0) { buildQueue.splice(q, 1); attach(a); }
    return a;
  };
  api.actor = (id) => api.actors.find(q => q.id === id) || null;
  // told to clear off: they get up and go, and keep away from here for a couple of hours
  api.shoo = function (a, minutes) {
    const S = GW.state.shooed || (GW.state.shooed = {});
    S[a.id] = { place: here, until: GW.state.day * 1440 + GW.state.minutes + (minutes || 120) };
    a.staged = null; a.seated = false; a.join = null; a.approach = null; a.path = []; a.state = "idle"; a.moveSoon = false; a.wait = 0.8;
    const dest = GW.school.where(a.st, day, block).place;
    a.leaveSoon = dest !== here ? dest : here === "quad" ? "dorm" : "quad";
  };
  // is the actor still meant to be here at all? (for the planner's own checks)
  api.shooed = (id) => { const s = (GW.state.shooed || {})[id]; return !!s && s.place === here && s.until > GW.state.day * 1440 + GW.state.minutes; };
  // ---------- Someone walking with you ----------
  // (they follow you about, and through doors, until `minutes` of the day have gone by, the next
  // bell rings, or you send them back)
  api.following = null;       // { id, until }
  api.follow = function (a, minutes) {
    const now = GW.state.day * 1440 + GW.state.minutes, b = GW.clock.blockIndex(GW.state.minutes);
    let next = GW.BELLS[b + 1];
    if (next && next.name === "Curfew") next = null;       // (the curfew bell doesn't send them back: being out after it is the point)
    const until = Math.min(now + minutes, next ? GW.state.day * 1440 + next.at + 2 : now + minutes);
    const bell = !!next && GW.state.day * 1440 + next.at + 2 <= now + minutes;      // (does the bell end it, or the time they had?)
    api.following = { id: a.id, until, bell };
    a.staged = null; a.follow = true; a.followUntil = until; a.followBell = bell; a.seated = false; a.path = []; a.state = "idle"; a.join = null; a.approach = null; a.leaving = false; a.leaveSoon = null; a.moveSoon = false; a.apBest = undefined;
  };
  api.release = function (a) {
    api.following = null;
    if (!a) return;
    a.follow = false; a.staged = { yaw: a.yaw, pose: "stand" };
    api.unstage(a.id);
  };
  // you've come through a door: so have they
  api.bring = function () {
    const F = api.following;
    if (!F) return;
    const st = GW.cast.byId[F.id];
    if (!st || st.dead || GW.state.day * 1440 + GW.state.minutes > F.until || GW.world.current.id === "room" && GW.hearts.tie(F.id) !== "lover") { api.following = null; return; }
    const p = GW.player.pos, y = GW.player.yaw;
    const a = api.stage(F.id, p.x - Math.sin(y) * 1.1 + Math.cos(y) * 0.5, p.z - Math.cos(y) * 1.1 - Math.sin(y) * 0.5, y);
    GW.world.resolve(a.pos, 0.3);
    a.staged = null; a.follow = true; a.followUntil = F.until; a.followBell = !!F.bell; a.lured = { day: GW.state.day, seen: F.seen || [] };
  };
  // and back to their evening: their own place here, or out of the door
  api.unstage = function (id) {
    const a = api.actor(id);
    if (!a || !a.staged) return;
    a.staged = null; a.state = "idle"; a.wait = 1.2 + a.r() * 2.5;
    if (a.plan.spot || a.plan.stroll) { a.goal = spotPoint(a); a.moveSoon = true; return; }
    const dest = GW.school.where(a.st, day, block).place;
    a.leaveSoon = dest !== here ? dest : here === "quad" ? "dorm" : "quad";
  };
  // build everyone waiting, now (behind a fade)
  api.buildAll = function (budgetMs) {
    const t0 = performance.now();
    while (buildQueue.length && performance.now() - t0 < (budgetMs || 1e9)) attach(buildQueue.shift());
  };

  // ---------- Walking ----------
  const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // Nobody walks exactly the line the last person did: bend the turns a little, and keep
  // to your own side of a friend you're walking with (the last point, where you're going, stays put)
  function wobble(a, path, from) {
    for (let i = 0; i < path.length - 1; i++) {
      const p = path[i], prev = i ? path[i - 1] : from, q = path[i + 1];
      const dx = q.x - prev.x, dz = q.z - prev.z, d = Math.hypot(dx, dz) || 1;
      const side = (a.lane || 0) + (a.r() - 0.5) * 0.8;
      const w = new THREE.Vector3(p.x - dz / d * side, 0, p.z + dx / d * side);
      GW.world.resolve(w, 0.36);         // not into a table or a wall
      // only if the way there and on from there is still clear (never round the wrong side of a doorway)
      if (clearLine(prev, w, 0.3) && clearLine(w, q, 0.3)) path[i] = { x: w.x, z: w.z };
    }
    return path;
  }
  function headFor(a, where) {          // where: { x, z, fx, fz, seat }
    a.goal = where;
    a.seated = false;
    a.path = wobble(a, GW.world.route(a.pos, where), a.pos);
    a.state = "walk";
  }
  // just in front of a door, on this side of it: where you stand to open it (not inside the wall)
  function threshold(door) {
    const dx = door.inX - door.x, dz = door.inZ - door.z, d = Math.hypot(dx, dz) || 1, k = Math.min(0.5, d * 0.5) / d;
    return { x: door.x + dx * k, z: door.z + dz * k };
  }
  function leave(a, toPlace) {
    a.leaving = true; a.seated = false;
    const door = doorTo(toPlace, a);
    // a wide door takes people abreast: each aims at their own part of it, not one spot everybody queues for
    const wide = !(GW.world.current.id === "dorm" && toPlace === "room");
    const ix = door.inX - door.x, iz = door.inZ - door.z, il = Math.hypot(ix, iz) || 1;
    const off = wide ? (((a.id * 37) % 7) - 3) / 3 * 0.65 : 0, px = iz / il * off, pz = -ix / il * off;
    const inner = { x: door.inX + px, z: door.inZ + pz };
    GW.world.resolve(inner, 0.3);
    a.path = wobble(a, GW.world.route(a.pos, inner), a.pos);
    const th = threshold(door);
    a.path.push({ x: th.x + px * 0.6, z: th.z + pz * 0.6 });
    a.exitDoor = door;
    a.state = "walk";
  }

  // ---------- The bell changes who is here ----------
  function shuffle(blockN) {
    const next = plan(day, blockN);
    const r = GW.rng((GW.cast.seed + day * 13 + blockN * 7) >>> 0);
    const P = GW.world.current;
    for (const a of api.actors.slice()) {
      const dest = GW.school.where(a.st, day, blockN).place;
      if (a.staged || a.follow) continue;  // in the middle of something (or walking with you); they'll find their way after
      a.join = null; a.returnAt = 0; a.lane = 0; a.walkPace = 0;
      if (a === api.talking) {           // finish the conversation first
        if (next.has(a.id)) { a.plan = next.get(a.id); a.goal = spotPoint(a); a.moveSoon = true; } else { a.leaveSoon = dest; }
        a.wait = 2; continue;
      }
      // not everyone gets up the moment the bell goes: some linger a good while
      if (!next.has(a.id)) { if (!a.leaving) { a.wait = r() * r() * 14; a.state = "idle"; a.leaveSoon = dest; } continue; }
      a.plan = next.get(a.id);
      a.leaving = false; a.leaveSoon = null;
      a.wait = r() * r() * 10;
      a.goal = spotPoint(a); a.state = "idle"; a.moveSoon = true;
    }
    for (const [id, p] of next) {
      if (api.actors.some(a => a.id === id)) continue;
      const st = GW.cast.byId[id];
      const from = GW.school.where(st, blockN === 0 ? day - 1 : day, (blockN + 6) % 7).place;
      const door = doorTo(from, { id });
      const t = threshold(door);
      const a = addActor(id, p, { x: t.x, z: t.z, yaw: Math.atan2(door.inX - door.x, door.inZ - door.z) });
      a.hidden = r() * 10;               // stagger the arrivals
      a.fromDoor = door;
      a.goal = spotPoint(a);
      a.state = "walk";
    }
    // friends go together: they set off within a moment of each other, side by side, at the slower one's pace
    const groups = new Map();
    for (const a of api.actors) {
      if (a.staged || a === api.talking || (api.party && api.party.indexOf(a) >= 0)) continue;
      const key = a.leaveSoon ? "out:" + a.leaveSoon : a.fromDoor ? "in:" + a.fromDoor.id : a.moveSoon && a.plan.spot ? "to:" + a.plan.spot.x + "," + a.plan.spot.z : null;
      if (!key) continue;
      const k = GW.cast.groupOf[a.id] + "|" + key;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(a);
    }
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      const lead = g[0], pace = Math.min(...g.map(a => a.st.pace)) * 0.98;
      g.forEach((a, k) => {
        a.lane = (k - (g.length - 1) / 2) * 0.62;
        a.walkPace = pace;
        if (a.fromDoor) a.hidden = lead.hidden + k * 0.45;
        else a.wait = lead.wait + k * 0.3 + r() * 0.2;
      });
    }
    for (const a of api.actors) {
      if (!a.fromDoor) continue;
      const door = a.fromDoor; a.fromDoor = null;
      a.path = [{ x: door.inX, z: door.inZ }].concat(wobble(a, GW.world.route({ x: door.inX, z: door.inZ }, a.goal), { x: door.inX, z: door.inZ }));
    }
    if (P.id) here = P.id;
  }

  // Everyone for this place and hour, already where they should be
  api.reset = function () {
    for (const a of api.actors.slice()) removeActor(a);
    api.talking = null;
    here = GW.world.current.id;
    day = GW.state.day; block = GW.clock.blockIndex(GW.state.minutes);
    for (const [id, p] of plan(day, block)) {
      const a = addActor(id, p, { x: 0, z: 0 });
      const at = spotPoint(a);
      a.goal = at;
      a.pos.set(at.x, GW.world.heightAt(at.x, at.z), at.z);
      a.yaw = Math.atan2(at.fx - at.x, at.fz - at.z);
      a.seated = !!at.seat; a.sitY = at.sitY;
      a.wait = a.r() * 6;
    }
  };

  // ---------- Each frame ----------
  api.update = function (dt, time, player, camera, frustum) {
    clockT = time;
    // the weather and the hour, for how they stand about (see anim.js)
    const sky = GW.sky.indoor ? "" : GW.weather.word(), hr = GW.state.minutes / 60, chill = sky === "Snow" || sky === "Storm" ? 1 : sky === "Rain" ? 0.6 : 0;
    GW.anim.ambient.cold = chill; GW.anim.ambient.tired = hr < 7.5 || hr >= 21 ? 1 : 0;
    const late = GW.state.minutes - GW.BELLS[GW.clock.blockIndex(GW.state.minutes)].at > GW.school.LATE;
    const mealNow = here === "hall" && GW.day.mealtime();
    let crowdN = 0;
    for (const a of api.actors) if (a.staged) crowdN++;
    // a new bell: the crowd shuffles
    const b = GW.clock.blockIndex(GW.state.minutes);
    if (b !== block || GW.state.day !== day) { block = b; day = GW.state.day; shuffle(b); }
    // build at most one new model a frame, the nearest first
    if (buildQueue.length) {
      buildQueue.sort((p, q) => near(p.pos, player.pos) - near(q.pos, player.pos));
      attach(buildQueue.shift());
    }
    barkCooldown -= dt; groupBarkCooldown -= dt;
    const still = player.speed < 0.3, playing = GW.mode() === "play";
    // now and then, someone with strong feelings about you comes over
    approachTimer -= dt; if (playing) approachCooldown -= dt;
    if (approachTimer <= 0) {
      approachTimer = 5;
      // you're sitting down: someone may come and take the seat beside you, and talk
      const seatBy = playing && GW.seat.current && approachCooldown <= 0 && !api.actors.some(a => a.approach || a.join) ? GW.seat.beside() : null;
      let joined = false;
      // whoever is already sitting next to you may turn and start talking
      if (playing && GW.seat.current && approachCooldown <= 0 && !GW.seat.work && !api.actors.some(a => a.approach || a.join)) {
        const by = api.actors.filter(a => a.model && a.seated && !(a.hidden > 0) && !a.leaving && !a.staged && !api.busy(a) && !a.follow
          && near(a.pos, player.pos) < 1.7 && GW.talk.wants(a) !== "ambush" && GW.talk.bond(a.id).turned !== GW.state.day && (GW.talk.wants(a) || GW.talk.mightJoin(a)));
        if (by.length && Math.random() < 0.55) {
          const a = by[Math.floor(Math.random() * by.length)];
          const k = GW.talk.wants(a) || (GW.talk.bond(a.id).met ? "chat" : "introduce");
          GW.talk.bond(a.id).turned = GW.state.day; GW.talk.bond(a.id).approached = GW.state.day;
          approachCooldown = 60; joined = true; lastJoin = time;
          if (api.onApproach) api.onApproach(a, k);
        }
      }
      if (!joined && seatBy && Math.random() < 0.7) {
        const can = api.actors.filter(a => a.model && !(a.hidden > 0) && !a.leaving && !a.staged && !api.busy(a) && a.state !== "walk" && !a.returnAt
          && near(a.pos, player.pos) < 16 && near(a.pos, player.pos) > 1.2 && GW.talk.wants(a) !== "ambush" && (GW.talk.wants(a) || GW.talk.mightJoin(a)));
        if (can.length) {
          can.sort((p, q) => near(p.pos, player.pos) - near(q.pos, player.pos));
          const a = can[Math.floor(Math.random() * Math.min(3, can.length))];
          a.join = { kind: GW.talk.wants(a), t: 1.4, since: time };
          GW.talk.bond(a.id).approached = GW.state.day;
          headFor(a, seatBy);
          approachCooldown = 60; joined = true; lastJoin = time;
        }
      }
      if (!joined && playing && approachCooldown <= 0 && !api.actors.some(a => a.approach || a.join)) {
        const curfew = b === GW.school.B.curfew;
        const can = api.actors.filter(a => a.model && !(a.hidden > 0) && !a.leaving && !a.staged && !api.busy(a) && !a.follow && !a.leaveSoon && !a.hurryNow
          && near(a.pos, player.pos) < (GW.world.current.id === "quad" ? 24 : 18) && near(a.pos, player.pos) > 2.5 && GW.talk.wants(a) && (!curfew || GW.talk.wants(a) === "ambush"));
        const hunter = can.find(a => GW.talk.wants(a) === "ambush");
        if (hunter && Math.random() < 0.6) {
          hunter.approach = "ambush"; hunter.approachT = 0; hunter.seated = false; hunter.path = [];
          approachCooldown = 70;
        } else if (can.length && !curfew && Math.random() < (GW.state.day <= 5 ? 0.7 : 0.6)) {
          // the ones with something to say come first; strangers introducing themselves fill the gaps
          const keen = can.filter(a => GW.talk.wants(a) !== "introduce");
          const from = keen.length && Math.random() < 0.6 ? keen : can;
          const a = from[Math.floor(Math.random() * from.length)];
          a.approach = GW.talk.wants(a); a.approachT = 0; a.seated = false; a.path = [];
          GW.talk.bond(a.id).approached = GW.state.day;          // (once a day, whether or not you stop for them)
          approachCooldown = GW.state.day <= 5 ? 30 : 34;
          // not always alone: a friend (or one of their house, standing with them) comes over at their shoulder
          if (a.approach === "taunt" || a.approach === "invite" || a.approach === "introduce" || a.approach === "chat") {
            const pal = api.actors.find(x => x !== a && x.model && !(x.hidden > 0) && !x.leaving && !x.staged && !x.panic && !api.busy(x) && !x.seated && x.state !== "walk" && !x.approach && !x.join
              && near(x.pos, a.pos) < 7 && (a.st.relations.some(q => q.id === x.id && q.kind === "friend") || (x.st.house === a.st.house && near(x.pos, a.pos) < 3.5)));
            if (pal && Math.random() < 0.75) { pal.approach = "with"; pal.with = a; pal.approachT = 0; pal.path = []; }
          }
        }
      }
    }

    for (const a of api.actors.slice()) {
      if (a.hidden > 0) { a.hidden -= dt; if (a.model) a.model.visible = false; continue; }
      const dp = near(a.pos, player.pos);
      let lookAt = null, pose = a.st.idle, gesture = 0, listen = 0, fear = 0;
      const kind = a.plan.spot && a.plan.spot.kind;

      if (a.staged) {
        // held in place for an event
        a.speed = GW.lerp(a.speed, 0, GW.ease(10, dt));
        turn(a, a.staged.yaw, dt, 10);
        pose = a.staged.pose; gesture = a.staged.gesture || a.talkGesture || 0;
        lookAt = a.staged.look || player.pos;
        // one of a crowd stood round for something: at a funeral they mourn, at a trial they look on
        if (pose === "stand" && crowdN > 3 && !gesture) {
          const L = GW.state.director && GW.state.director.last, d = GW.state.day;
          if (L && L.funeral === d && (L.trial !== d || hr >= 17)) { pose = "mourn"; lookAt = null; }
          else if (L && L.trial === d) pose = a.id % 3 ? "watch" : "cheer";
        }
        listen = 1;
      } else if (a.panic && a.panic.phase !== "run") {
        // they saw it: a moment of horror, staring at it, then (most of them) they run
        const P = a.panic;
        P.t += dt; a.seated = false; a.approach = null; a.join = null;
        a.speed = GW.lerp(a.speed, 0, GW.ease(10, dt));
        turn(a, Math.atan2(P.at.x - a.pos.x, P.at.z - a.pos.z), dt, P.t < 0.4 ? 14 : 5);
        lookAt = P.at;
        // a start; then the bold fold their arms and look, and the rest clap their hands to their mouths
        // or throw them up, shaking, and edge back from it
        const since = P.t - P.delay;
        pose = since < 0 ? "stand" : P.kind === "stare" ? (since < 1.2 ? "shock" : a.id % 2 && Math.hypot(P.at.x - a.pos.x, P.at.z - a.pos.z) < 3.5 ? "kneel" : "cross") : P.kind === "freeze" || a.id % 2 ? (since < 0.5 ? "shock" : "aghast") : "shock";
        if (since > 0 && !P.started && a.rig) { P.started = true; GW.anim.play(a.rig, "flinch"); }
        if (since > 0.4 && P.kind !== "stare") {
          fear = 1;
          const d = Math.hypot(P.at.x - a.pos.x, P.at.z - a.pos.z) || 1, back = (P.kind === "freeze" ? 0.3 : 0.55) * dt;
          a.pos.x -= (P.at.x - a.pos.x) / d * back; a.pos.z -= (P.at.z - a.pos.z) / d * back;
        }
        if (P.t > P.delay && !P.said) { P.said = true; if (P.line) say(a, P.line, 3.2); }
        if (P.t > P.hold) {
          if (P.kind === "stare") { a.panic = null; a.state = "idle"; a.wait = 6 + a.r() * 6; }
          else { P.phase = "run"; a.walkPace = 3.6 + a.r() * 0.8; leave(a, GW.world.current.id === "quad" ? (a.r() < 0.5 ? "dorm" : "hall") : "quad"); }
        }
      } else if (a === api.talking || (api.party && api.party.indexOf(a) >= 0)) {
        // (and whoever is standing with them: part of the conversation)
        a.speed = GW.lerp(a.speed, 0, GW.ease(10, dt));
        if (!a.seated) turn(a, Math.atan2(player.pos.x - a.pos.x, player.pos.z - a.pos.z), dt, 6);
        lookAt = player.pos; pose = a.seated ? "sit" : "stand"; gesture = a.seated ? 0 : a.talkGesture || 0;
        listen = 1;
      } else if (a.follow) {
        // walking with you: a pace behind, wherever you go, until the bell (or you say otherwise)
        const dx = player.pos.x - a.pos.x, dz = player.pos.z - a.pos.z, d = Math.hypot(dx, dz);
        a.seated = false;
        if (playing && GW.state.day * 1440 + GW.state.minutes > a.followUntil) {
          say(a, a.r.pick(a.followBell ? GW.lines.say.walk.leaveBell : GW.lines.say.walk.leave, a.st), 3); api.release(a);
        } else if (d > 1.9 && playing) {
          a.speed = GW.lerp(a.speed, Math.min(4.6, Math.max(a.st.pace * 1.15, player.speed * 1.05 + (d > 4 ? 1.2 : 0))), GW.ease(5, dt));
          if (!(a.apBest < d + 0.05)) { a.apBest = d; a.apStall = 0; } else a.apStall = (a.apStall || 0) + dt;
          if (a.apStall > 0.8 && !(a.apDetour > 0)) { a.apDetour = 1.2; a.apSide = a.r() < 0.5 ? 1 : -1; a.apStall = 0; a.apBest = undefined; }
          a.apDetour = (a.apDetour || 0) - dt;
          turn(a, Math.atan2(dx, dz) + (a.apDetour > 0 ? a.apSide * 1.1 : 0), dt, 8);
          const step = Math.min(d - 1.5, a.speed * dt);
          if (step > 0) { a.pos.x += Math.sin(a.yaw) * step; a.pos.z += Math.cos(a.yaw) * step; GW.world.resolve(a.pos, 0.3); }
        } else { a.speed = GW.lerp(a.speed, 0, GW.ease(8, dt)); a.apBest = undefined; if (d < 3) turn(a, Math.atan2(dx, dz), dt, 4); }
        lookAt = player.pos;
      } else if (a.approach === "with") {
        // coming over at a friend's shoulder: a pace behind them and to one side
        const L = a.with;
        if (!L || !L.approach || !L.model || (a.approachT += dt) > 30) { a.approach = null; a.with = null; a.wait = 1.5; a.state = "idle"; }
        else {
          const ux = player.pos.x - L.pos.x, uz = player.pos.z - L.pos.z, ul = Math.hypot(ux, uz) || 1;
          const tx = L.pos.x + uz / ul * 1.0 - ux / ul * 0.5, tz = L.pos.z - ux / ul * 1.0 - uz / ul * 0.5;
          const dx = tx - a.pos.x, dz = tz - a.pos.z, d = Math.hypot(dx, dz);
          a.speed = GW.lerp(a.speed, d > 0.3 ? a.st.pace * 1.1 : 0, GW.ease(5, dt));
          if (d > 0.3) { turn(a, Math.atan2(dx, dz), dt, 8); const step = Math.min(d, a.speed * dt); a.pos.x += Math.sin(a.yaw) * step; a.pos.z += Math.cos(a.yaw) * step; }
          else turn(a, Math.atan2(player.pos.x - a.pos.x, player.pos.z - a.pos.z), dt, 6);
        }
        lookAt = player.pos;
      } else if (a.approach) {
        // coming over to you
        const dx = player.pos.x - a.pos.x, dz = player.pos.z - a.pos.z, d = Math.hypot(dx, dz);
        a.approachT += dt;
        if (d < 1.5 && playing) {
          const k = a.approach; a.approach = null; a.wait = 2; a.state = "idle"; a.apBest = undefined;
          // an ambush with someone come by since is no ambush: not here, not now
          if (api.onApproach && !(k === "ambush" && !GW.blood.hunting(a))) api.onApproach(a, k);
        } else if (a.approachT > 38) { a.approach = null; a.wait = 0.5; a.state = "idle"; a.apBest = undefined; }
        else if (playing) {
          a.speed = GW.lerp(a.speed, a.st.pace * 1.05, GW.ease(5, dt));
          // something in the way (the statue, a bench): if they stop getting closer, go round
          if (!(a.apBest < d + 0.05)) { a.apBest = d; a.apStall = 0; } else a.apStall = (a.apStall || 0) + dt;
          if (a.apStall > 0.8 && !(a.apDetour > 0)) { a.apDetour = 1.4; a.apSide = a.r() < 0.5 ? 1 : -1; a.apStall = 0; }
          a.apDetour = (a.apDetour || 0) - dt;
          turn(a, Math.atan2(dx, dz) + (a.apDetour > 0 ? a.apSide * 1.1 : 0), dt, 8);
          const step = Math.min(d - 1.2, a.speed * dt);
          if (step > 0) { a.pos.x += Math.sin(a.yaw) * step; a.pos.z += Math.cos(a.yaw) * step; }
        } else a.speed = GW.lerp(a.speed, 0, GW.ease(8, dt));
        lookAt = player.pos;
      } else if (a.state === "exit") {
        // walk right into the doorway and go through it, rather than vanishing a stride short
        const D = a.exitDoor, dd = D ? near(a.pos, D) : 0;
        if (D && dd > 0.3) {
          a.speed = GW.lerp(a.speed, a.st.pace, GW.ease(8, dt));
          turn(a, Math.atan2(D.x - a.pos.x, D.z - a.pos.z), dt, 12);
          const step = Math.min(dd, a.speed * dt);
          a.pos.x += Math.sin(a.yaw) * step; a.pos.z += Math.cos(a.yaw) * step;
        } else a.speed = GW.lerp(a.speed, 0, GW.ease(10, dt));
        a.exitT -= dt;
        if (a.exitT <= 0 || (D && dd <= 0.3)) { removeActor(a); continue; }
      } else if (a.state === "walk") {
        if (a.join && time - a.join.since > 25) { a.join = null; a.goal = spotPoint(a); headFor(a, a.goal); }
        const tgt = a.path[0];
        const dx = tgt.x - a.pos.x, dz = tgt.z - a.pos.z, d = Math.hypot(dx, dz);
        // leaving, and at the door (near enough, in a crowd): through it, rather than waiting to stand on one spot
        if (a.leaving && a.exitDoor && a.path.length <= 2 && near(a.pos, a.exitDoor) < 1.9) {
          a.path.length = 0; a.state = "exit"; a.exitT = 1.6;
          if (near(a.pos, player.pos) < 9) GW.fx.play("door");
          continue;
        }
        if (d < 0.25) {
          a.path.shift();
          if (!a.path.length) {
            if (a.leaving) {
              // at the door: turn to it, open it, and go through
              a.state = "exit"; a.exitT = 1.6;
              if (a.exitDoor && near(a.pos, player.pos) < 9) GW.fx.play("door");
              continue;
            }
            a.state = "idle"; a.wait = a.plan.stroll ? 8 + a.r() * 14 : a.plan.prowl ? 10 + a.r() * 20 : 0; a.walkPace = 0; a.lane = 0; a.stuckN = 0;
            if (a.goal && a.goal.seat && near(a.pos, a.goal) < 0.5) { a.seated = true; a.sitY = a.goal.sitY; a.yaw = Math.atan2(a.goal.fx - a.pos.x, a.goal.fz - a.pos.z); }
            if (a.join && a.seated) say(a, a.r.pick(GW.lines.sitBy), 2.6);
          }
        } else {
          // their own pace (or the group's), never quite steady
          const pace = (a.walkPace || a.st.pace) * (a.leaving ? 1.1 : 1) * (1 + 0.06 * Math.sin(time * 0.55 + a.id * 1.7));
          a.speed = GW.lerp(a.speed, pace, GW.ease(5, dt));
          turn(a, Math.atan2(dx, dz), dt, 8);
          const step = Math.min(d, a.speed * dt);
          a.pos.x += Math.sin(a.yaw) * step; a.pos.z += Math.cos(a.yaw) * step;
          // stuck on something? step sideways and try again
          a.stuck += dt;
          if (a.stuck > 1.2) {
            if (near(a.pos, a.stuckPos) < 0.35 && !(a.goal && a.goal.seat && near(a.pos, a.goal) < 1.8)) {
              a.stuckN = (a.stuckN || 0) + 1;
              if (a.stuckN > 2) {
                // tried and failed: don't keep walking into it. Give up on this leg (or stop here)
                a.stuckN = 0; a.path.shift();
                if (!a.path.length) { if (a.leaving) { a.state = "exit"; a.exitT = 1.6; continue; } a.state = "idle"; a.wait = 2 + a.r() * 4; a.goal = { x: a.pos.x, z: a.pos.z, fx: a.pos.x + Math.sin(a.yaw), fz: a.pos.z + Math.cos(a.yaw) }; }
              } else {
                // step to whichever side is open, then try again
                const tgt = a.path[0];
                for (const side of a.r() < 0.5 ? [1, -1] : [-1, 1]) {
                  const sx = a.pos.x + Math.cos(a.yaw) * 1.2 * side - Math.sin(a.yaw) * 0.4, sz = a.pos.z - Math.sin(a.yaw) * 1.2 * side - Math.cos(a.yaw) * 0.4;
                  probe.set(sx, 0, sz); GW.world.resolve(probe, 0.36);
                  if (clearLine(a.pos, probe, 0.3) && clearLine(probe, tgt, 0.3)) { a.path.unshift({ x: probe.x, z: probe.z }); break; }
                }
              }
            } else a.stuckN = 0;
            a.stuck = 0; a.stuckPos.copy(a.pos);
          }
        }
        if (dp < 6) lookAt = player.pos;
      } else {
        // idle: at the spot, facing the right way; now and then something changes
        a.speed = GW.lerp(a.speed, 0, GW.ease(10, dt));
        a.wait -= dt;
        if (a.join) {
          // sat down by you: a moment, then they speak (if you're still there)
          a.join.t -= dt;
          if (!a.seated || time - a.join.since > 30) { a.join = null; a.returnAt = time + 1; }
          else if (a.join.t <= 0) {
            const k = a.join.kind; a.join = null; a.returnAt = time + 40 + a.r() * 40;
            if (playing && GW.seat.current && dp < 2.2 && api.onApproach) api.onApproach(a, k);
          }
        } else if (a.returnAt) {
          // back to where they were meant to be, after a while (or once you've gone)
          if (!GW.seat.current && dp > 3) a.returnAt = Math.min(a.returnAt, time + 4);
          if (time > a.returnAt) { a.returnAt = 0; a.goal = spotPoint(a); headFor(a, a.goal); }
        } else if (a.wait <= 0) {
          if (a.leaveSoon) { const to = a.leaveSoon; a.leaveSoon = null; leave(a, to); }
          else if (a.moveSoon) { a.moveSoon = false; headFor(a, a.goal); }
          else if (a.plan.stroll || a.plan.prowl) headFor(a, spotPoint(a));
          else if (a.goal && near(a.pos, a.goal) > 1.1) headFor(a, a.goal);       // jostled well off their spot
          else a.wait = 3 + a.r() * 5;
        }
        const g = a.goal;
        if (a.plan.prowl) pose = (a.id + Math.floor(time / 5)) % 3 ? "lean" : "watch";      // pressed to the wall, looking about
        else if (a.seated) pose = kind === "desk" ? "write" : mealNow && kind === "seat" ? "eat" : "sit";
        else if (POSE[kind] && !(kind === "seat" || kind === "desk")) pose = POSE[kind];   // (a seat or a desk you're not at: you stand)
        else if (kind !== "grace" && (chill || hr >= 18) && here === "quad") {
          // out in the cold or the dark: by a brazier they hold their hands to it; in the snow some hug themselves
          let fire = null;
          for (const f of FIRES) if (Math.abs(f[0] - a.pos.x) < 2.1 && Math.abs(f[1] - a.pos.z) < 2.1) fire = f;
          if (fire) { pose = "warm"; turn(a, Math.atan2(fire[0] - a.pos.x, fire[1] - a.pos.z), dt, 4); }
          else if (chill >= 1 && a.id % 3 === 0) pose = "cold";
        }
        if (kind === "grace") pose = Math.floor(time / 3.2 + a.plan.spot.x) % 3 === 0 ? "bow" : "stand";
        const busy = kind === "spar" || kind === "drill" || kind === "desk" || kind === "vigil" || kind === "grace";
        // a student close by with nothing better to do turns to look at you
        if (dp < 2.4 && still && !busy && !a.seated) {
          a.near += dt;
          if (a.near > 0.6) {
            turn(a, Math.atan2(player.pos.x - a.pos.x, player.pos.z - a.pos.z), dt, 3);
            // and greets you, each in their own way (not every time you pass)
            if (a.rig && !(time - a.greetAt < 45)) { a.greetAt = time; GW.anim.play(a.rig, "greet"); }
          }
          lookAt = player.pos;
        } else {
          a.near = 0;
          if (g && pose !== "warm") turn(a, Math.atan2(g.fx - a.pos.x, g.fz - a.pos.z), dt, a.seated ? 8 : 3);
          if (dp < 7 && !busy) lookAt = player.pos;
          // in a group: take turns talking, and look at whoever is
          if (a.plan.of > 1) {
            const speaker = Math.floor((time + a.plan.turn * 3) / 4.5) % a.plan.of;
            if (speaker === a.plan.slot) gesture = 0.8; else listen = 1;
            if (speaker !== a.plan.slot && dp >= 4) {
              const other = api.actors.find(o => o.plan.spot === a.plan.spot && o.plan.slot === speaker);
              if (other) lookAt = other.pos;
            }
          } else if (a.seated && kind !== "desk") {
            // at table: talk to the people either side
            const side = Math.floor(time / 5 + a.id) % 3;
            if (side < 2) lookAt = { x: a.pos.x, z: a.pos.z + (side ? 1 : -1) };
            if (side === 0 && (a.id + Math.floor(time / 5)) % 2) gesture = 0.5; else if (side < 2) listen = 1;
          }
        }
        // a duel in the ring: those standing about turn to watch it, and some cheer
        if (GW.games.active === "duel" && !busy && !a.seated && dp < 16) {
          turn(a, Math.atan2(player.pos.x - a.pos.x, player.pos.z - a.pos.z), dt, 4);
          lookAt = player.pos; pose = a.id % 3 ? "cheer" : "watch"; gesture = 0;
        }
        // a remark as you pass
        if (dp < 3.2 && a.model && playing && !busy && barkCooldown <= 0 && time - a.barkAt > 45 && a.r() < dt * 1.5) bark(a, time);
      }
      if (a.plan.of > 1 && dp < 9 && dp > 3 && playing && groupBarkCooldown <= 0 && a.state === "idle" && a.r() < dt * 0.3) {
        say(a, a.r.pick(GW.lines.groupBark), 3.2, true);
        groupBarkCooldown = 14;
      }

      if (a.lookUntil > time) lookAt = player.pos;          // just walked into
      // look (head turn, relative to the body)
      if (lookAt) {
        const want = GW.angleDelta(a.yaw, Math.atan2(lookAt.x - a.pos.x, lookAt.z - a.pos.z));
        a.lookYaw = Math.abs(want) < 1.9 ? want : 0;
        a.lookPitch = lookAt === player.pos ? GW.clamp((a.model ? a.model.scale.y : 1) - 1 + (a.seated ? -0.25 : 0), -0.3, 0.2) : 0;
      } else { a.lookYaw = 0; a.lookPitch = kind === "desk" ? 0.3 : 0; }
      a.poseNow = pose; a.gestureNow = gesture; a.listenNow = listen;
      a.fearNow = fear || (a.panic && a.panic.phase === "run" ? 1 : 0);
      a.hurryNow = a.state === "walk" && ((late && a.plan.lesson) || a.plan.prowl) && !a.seated ? 1 : 0;      // (or quick and quiet, out after curfew)
      if (a.model) a.model.visible = true;
    }

    // keep everyone apart (and out of your way), and out of the walls
    const all = api.actors;
    for (let i = 0; i < all.length; i++) {
      const a = all[i];
      if (a.hidden > 0 || a.seated || a.staged || a.state === "exit") continue;      // (someone going through a door is no obstacle)
      const aOut = a.leaving && a.exitDoor && (a.path.length <= 2 || near(a.pos, a.exitDoor) < 4.5);
      for (let j = i + 1; j < all.length; j++) {
        const b = all[j];
        if (b.hidden > 0 || b.seated || b.staged || b.state === "exit") continue;
        if (aOut && b.leaving && b.exitDoor === a.exitDoor && (b.path.length <= 2 || near(b.pos, b.exitDoor) < 4.5)) continue;     // filing through a door together
        const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = 0.62;
        if (d < min && d > 1e-4) {
          // two people standing still drift apart at a shuffle, not a slide
          const still = a.speed < 0.3 && b.speed < 0.3;
          const push = (still ? Math.min((min - d) / 2, 0.35 * dt) : (min - d) / 2) / d;
          a.pos.x -= dx * push; a.pos.z -= dz * push; b.pos.x += dx * push; b.pos.z += dz * push;
        }
      }
      // you can't shove people about: you stop against them. Someone walking steps round you.
      const dx = a.pos.x - player.pos.x, dz = a.pos.z - player.pos.z, d = Math.hypot(dx, dz), min = 0.66;
      if (d < min && d > 1e-4 && a !== api.talking) {
        const over = min - d, nx = dx / d, nz = dz / d, give = a.speed > 0.3 ? 0.75 : 0.06;
        a.pos.x += nx * over * give; a.pos.z += nz * over * give;
        player.pos.x -= nx * over * (1 - give); player.pos.z -= nz * over * (1 - give);
        GW.world.resolve(player.pos, player.radius);
        if (player.speed > 1.1) bumped(a, time);
      }
      const slipping = a.goal && a.goal.seat && near(a.pos, a.goal) < 1.8;    // edging along a bench to a seat
      if ((!a.leaving || a.path.length > 1) && !slipping) GW.world.resolve(a.pos, 0.3);
    }
    for (const a of all) a.pos.y = GW.lerp(a.pos.y, GW.world.heightAt(a.pos.x, a.pos.z), GW.ease(14, dt));

    // pose and draw; far away students throw no shadow and move less often
    for (const a of all) {
      if (!a.model || a.hidden > 0) continue;
      const dist = near(a.pos, camera.position);
      tmp.set(a.pos.x, a.pos.y + 1, a.pos.z);
      const seen = frustum.containsPoint(tmp) || dist < 3;
      a.skip = (a.skip || 0) + dt;
      if (seen && (dist < 16 || a.skip > 0.05)) {
        const bob = GW.anim.update(a.rig, a.skip, a.speed, { pose: a.poseNow, lookYaw: a.lookYaw, lookPitch: a.lookPitch, gesture: a.gestureNow, listen: a.listenNow, fear: a.fearNow, hurry: a.hurryNow, heading: a.yaw, seatY: a.seated && a.sitY != null ? a.sitY : a.goal && a.goal.sitY, gait: a.gait });
        a.skip = 0;
        a.model.position.set(a.pos.x, a.pos.y + bob, a.pos.z);
        a.model.rotation.y = a.yaw;
      }
      const far = dist > 20 || GW.sky.indoor;
      if (far !== a.shadowFar) { a.shadowFar = far; for (const m of a.model.userData.meshes) m.castShadow = !far; }
      if (a.bubble) placeLabel(a, a.bubble, camera, a.seated ? 1.6 : 2.05);
    }
    nameplate(GW.mode() === "play" ? api.focus : null, camera);
  };
  // over whoever you'd talk to: their name and how they feel, or only their house if you haven't met
  let plate = null, plateFor = null, plateText = "";
  // what matters most about them to you, then how they feel: "Your lover · fond of you", "Saw what you did · wary"
  function plateNote(id, b) {
    const out = [];
    const tie = GW.hearts && GW.hearts.tieLines(id)[0];
    if (tie) out.push(tie.split(" · ")[0]);
    const bl = GW.state.blood;
    if (bl) for (const c of bl.cases) {
      if (c.by !== "me" || c.closed) continue;
      const w = c.witnesses.find(w => w.id === id);
      if (w) { out.push(w.reported && !w.recanted ? "Told the proctors" : "Saw what you did"); break; }
    }
    if (bl && bl.intent && bl.warned && bl.intent.id === id) out.push("Means you harm");
    out.push(GW.lines.affinityWord(b.aff));
    return out.slice(0, 2).join(" · ");
  }
  function nameplate(a, camera) {
    if (!plate) { plate = document.createElement("div"); plate.className = "nameplate"; labels.appendChild(plate); }
    if (!a || !a.model || a.bubble) { if (plateFor) { plate.style.visibility = "hidden"; plateFor = null; } return; }
    const b = GW.state.bonds[a.id], H = GW.cast.house(a.st), met = b && b.met;
    const text = met ? a.st.full + "|" + plateNote(a.id, b) : "House " + H.name + "|not yet met";
    if (a !== plateFor || text !== plateText) {
      const [top, sub] = text.split("|");
      plate.innerHTML = "";
      const t = document.createElement("div"); t.className = "np-name"; t.textContent = top; t.style.color = H.css;
      const s = document.createElement("div"); s.className = "np-sub"; s.textContent = sub;
      plate.appendChild(t); plate.appendChild(s);
      plateFor = a; plateText = text;
    }
    placeLabel(a, plate, camera, a.seated ? 1.55 : 2.0);
    // someone else's words over the top of it: let theirs be read
    let hide = false;
    if (plate.style.visibility !== "hidden") for (const o of api.actors) {
      if (o === a || !o.bubble) continue;
      const p = plate.getBoundingClientRect(), q = o.bubble.getBoundingClientRect();
      if (p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) { hide = true; break; }
    }
    plate.style.opacity = hide ? "0" : "";
  }
  function turn(a, want, dt, rate) { a.yaw += GW.angleDelta(a.yaw, want) * GW.ease(rate, dt); }

  // ---------- Things said over their heads ----------
  function say(a, text, seconds, faint) {
    if (!a.model) return;
    if (!a.bubble) { a.bubble = document.createElement("div"); a.bubble.className = "bubble"; labels.appendChild(a.bubble); }
    a.bubble.textContent = GW.say.unbrace(text, a.st);
    a.bubble.classList.toggle("faint", !!faint);
    clearTimeout(a.bubbleTimer);
    a.bubbleTimer = setTimeout(() => { if (a.bubble) { a.bubble.remove(); a.bubble = null; } }, seconds * 1000);
  }
  api.say = say;
  function bark(a, time) {
    const b = GW.state.bonds[a.id], L = GW.lines, met = b && b.met;
    const set = !met ? (a.st.house === GW.cast.PLAYER_HOUSE ? L.barkUnmetKin : L.barkUnmet) : b.fear >= 5 ? L.barkFeel.afraid : b.aff <= -4 ? L.barkFeel.hostile
      : b.attr >= 5 ? L.barkFeel.drawn : b.aff >= 6 ? L.barkFeel.fond : L.bark[a.st.traits[0]];
    const line = (met && GW.schemes.bark(a)) || GW.talk.voice(a.r.pick(set, a.st), a.st);
    say(a, line, 2.6);
    a.barkAt = time; barkCooldown = 7;
  }
  // walked into: a look, a word, and they remember it a little
  function bumped(a, time) {
    if (a.bumpAt && time - a.bumpAt < 6) return;
    a.bumpAt = time;
    a.lookUntil = time + 2.5;
    GW.fx.play("bump"); GW.fx.shake(0.06);
    const b = GW.state.bonds[a.id];
    const set = b && b.aff >= 5 ? GW.lines.bumpFond : b && b.aff <= -3 ? GW.lines.bumpHostile : GW.lines.bump;
    say(a, GW.talk.voice(a.r.pick(set, a.st), a.st), 2.2);
    GW.player.speed *= 0.3;
    if (a.rig) GW.anim.play(a.rig, "stumble");
  }
  const proj = new THREE.Vector3();
  function placeLabel(a, el, camera, h) {
    proj.set(a.pos.x, a.pos.y + h * (a.model.scale.y || 1), a.pos.z).project(camera);
    if (proj.z > 1 || Math.abs(proj.x) > 1.2 || Math.abs(proj.y) > 1.2) { el.style.visibility = "hidden"; return; }
    el.style.visibility = "visible";
    el.style.transform = "translate(" + Math.round((proj.x + 1) / 2 * innerWidth) + "px," + Math.round((1 - proj.y) / 2 * innerHeight) + "px) translate(-50%,-100%)";
  }
  api.placeLabel = placeLabel;
  api.clearBubbles = function () { for (const a of api.actors) if (a.bubble) { a.bubble.remove(); a.bubble = null; } };

  // The closest student you could talk to: in front of you, near, not walking off
  api.nearest = function (pos, yaw, range) {
    let best = null, score = 1e9;
    for (const a of api.actors) {
      if (!a.model || a.hidden > 0 || a.leaving) continue;
      const d = near(a.pos, pos);
      if (d > range) continue;
      const ahead = Math.abs(GW.angleDelta(yaw, Math.atan2(a.pos.x - pos.x, a.pos.z - pos.z)));
      const s = d + ahead * 0.6;
      if (s < score) { score = s; best = a; }
    }
    return best;
  };
  // is this student busy at a lesson right now?
  api.busy = (a) => !!(a.plan && a.plan.lesson);
  // gone from the scene at once (dead, or taken away)
  // a killing (or a death) in front of people: everyone near enough sees or hears it, and shows it.
  // The timid and the kind scream and run; the bold and the cruel stand and stare; the rest freeze, then go
  api.react = function (at, near) {
    const L = GW.lines.blood.react;
    for (const a of api.actors) {
      if (!a.model || a.hidden > 0 || a.staged || a.panic) continue;
      const d = Math.hypot(a.pos.x - at.x, a.pos.z - at.z);
      if (d > 24 && (near || []).indexOf(a.id) < 0) continue;
      const t = a.st.traits, has = (k) => t.indexOf(k) >= 0;
      const kind = has("cruel") || has("reckless") || (has("watchful") && a.r() < 0.6) ? "stare" : has("timid") || has("kind") || a.r() < 0.55 ? "flee" : "freeze";
      a.state = "idle"; a.path = []; a.leaving = false; a.leaveSoon = null; a.moveSoon = false; a.returnAt = 0;
      a.panic = { t: 0, at: { x: at.x, z: at.z }, kind, delay: 0.15 + d * 0.03 + a.r() * 0.4,
        hold: kind === "flee" ? 1.2 + a.r() * 1.2 : kind === "freeze" ? 2.6 + a.r() * 2 : 4 + a.r() * 3,
        line: a.r() < (kind === "stare" ? 0.5 : 0.85) ? GW.say.gender(a.r.pick(L[kind]).replace("{h}", GW.year.houseName()), GW.cast.students.find(s => s.dead === at), "v") : null };
    }
  };
  api.remove = function (id) { const a = api.actors.find(x => x.id === id); if (a) removeActor(a); };

  // Faces glow a little less in the dark, as the player's does
  api.setGlow = function (k) {
    for (const a of api.actors) if (a.model) a.model.userData.faceMat.emissiveIntensity = a.glowBase * k;
  };
  return api;
})();
