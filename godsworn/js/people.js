// ============================================================
// people.js — students in the quad: who is about, where they stand, how they move
// ============================================================
// Each bell, a different handful of the cast is out in the quad. Friends
// come out together and stand in a circle talking; loners lean on the
// cloister piers, read the notices, pray at the statue or hack at the
// training dummies. When the bell rings, some head off through a door and
// others come out of one.
//
// Who is where is dealt from the year's seed, the day and the bell, so the
// same hour of the same day always looks the same.
//
//   GW.people.reset()            place everyone for the current hour, at once
//   GW.people.update(dt, ...)    every frame
//   GW.people.nearest(pos, r)    the closest student you could talk to
//   GW.people.actors             who is out in the quad right now

GW.people = (function () {
  const api = { actors: [], talking: null };
  // how many students are out at each bell (dawn, morning, midday, afternoon, dusk, evening, curfew)
  const COUNT = [4, 6, 12, 9, 12, 11, 3];
  const MAX_MODELS = 18;                       // built characters kept in memory
  const models = new Map();                    // student id -> { model, used }
  const buildQueue = [];
  let scene, block = -1, day = -1, labels, barkCooldown = 4, groupBarkCooldown = 8;
  const tmp = new THREE.Vector3();

  api.init = function (s) {
    scene = s;
    labels = document.getElementById("labels");
  };

  // ---------- Who is out, and where ----------
  function plan(dayN, blockN) {
    const r = GW.rng((GW.cast.seed ^ (dayN * 7919 + blockN * 104729)) >>> 0);
    const groups = GW.cast.groups.slice();
    for (let i = groups.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [groups[i], groups[j]] = [groups[j], groups[i]]; }
    const want = COUNT[blockN];
    const chats = GW.world.spots.filter(s => s.kind === "chat").sort(() => r() - 0.5);
    const singles = GW.world.spots.filter(s => s.kind !== "chat").sort(() => r() - 0.5);
    const used = new Set(), out = new Map();
    let n = 0;
    for (const g of groups) {
      if (n + g.length > want) continue;
      // a group of friends that's split up today: just take some of them
      let members = g;
      if (g.length > 1 && r() < 0.25) members = g.slice(0, Math.max(1, g.length - 1));
      if (members.length > 1) {
        const sp = chats.find(s => !used.has(s));
        if (!sp) continue;
        used.add(sp);
        const turn = r() * Math.PI * 2;
        members.forEach((id, k) => out.set(id, { spot: sp, slot: k, of: members.length, turn }));
      } else {
        const st = GW.cast.byId[members[0]];
        const has = (t) => st.traits.indexOf(t) >= 0;
        const like = has("bookish") ? ["read"] : has("pious") ? ["pray"] : has("reckless") || has("ambitious") || has("cruel") ? ["spar"]
          : has("watchful") ? ["watch", "lean"] : has("brooding") ? ["lean", "tally"] : [];
        let sp = singles.find(s => !used.has(s) && like.indexOf(s.kind) >= 0);
        if (!sp && r() < 0.35) { out.set(members[0], { stroll: true }); n++; continue; }
        if (!sp) sp = singles.find(s => !used.has(s) && (s.kind === "lean" || s.kind === "tally" || s.kind === "watch"));
        if (!sp) continue;
        used.add(sp);
        out.set(members[0], { spot: sp, slot: 0, of: 1 });
      }
      n += members.length;
      if (n >= want) break;
    }
    return out;
  }
  // where in a spot someone stands, and what they face
  function place(a) {
    const p = a.plan;
    if (p.stroll) return strollPoint(a);
    const s = p.spot;
    if (p.of > 1) {
      const ang = p.turn + p.slot / p.of * Math.PI * 2, rad = 0.72 + 0.12 * p.of;
      return { x: s.x + Math.sin(ang) * rad, z: s.z + Math.cos(ang) * rad, fx: s.x, fz: s.z };
    }
    return { x: s.x, z: s.z, fx: s.fx, fz: s.fz };
  }
  function strollPoint(a) {
    for (let k = 0; k < 20; k++) {
      const x = (a.r() - 0.5) * 38, z = (a.r() - 0.5) * 34;
      if (Math.hypot(x, z) < 5 || (x > 7 && x < 18 && z > 7 && z < 16)) continue;
      tmp.set(x, 0, z); GW.world.resolve(tmp, 0.6);
      if (Math.abs(tmp.x - x) + Math.abs(tmp.z - z) < 0.01) return { x, z, fx: x + a.r() - 0.5, fz: z + a.r() - 0.5 };
    }
    return { x: -8, z: 0, fx: -8, fz: 1 };
  }

  // ---------- Building and keeping models ----------
  function modelFor(id) {
    let m = models.get(id);
    if (m) { m.used = performance.now(); return m.model; }
    return null;
  }
  function build(id) {
    const st = GW.cast.byId[id];
    const model = GW.anim.build(st.look);
    const face = model.userData.faceMat;
    models.set(id, { model, used: performance.now(), glow: face.emissiveIntensity });
    // forget the least recently seen when too many are kept
    if (models.size > MAX_MODELS) {
      let oldest = null, t = Infinity;
      for (const [k, v] of models) if (!v.model.parent && v.used < t) { t = v.used; oldest = k; }
      if (oldest !== null) { GW.build.disposeRig(models.get(oldest).model); models.delete(oldest); }
    }
    return model;
  }
  // Build a model now (for portraits) without putting it in the quad
  api.model = function (id) { return modelFor(id) || build(id); };

  function addActor(id, p, at) {
    const st = GW.cast.byId[id];
    const a = {
      id, st, plan: p, pos: new THREE.Vector3(at.x, 0, at.z), yaw: at.yaw || 0, speed: 0, path: [], goal: null,
      model: null, rig: null, state: "idle", leaving: false, wait: 0, lookYaw: 0, lookPitch: 0, turnTo: null,
      near: 0, barkAt: -99, stuck: 0, stuckPos: new THREE.Vector3(at.x, 0, at.z), gesture: 0, visible: true, shadowFar: false,
      r: GW.rng((GW.cast.seed + id * 31 + day * 97 + block) >>> 0),
    };
    api.actors.push(a);
    buildQueue.push(a);
    return a;
  }
  function attach(a) {
    a.model = modelFor(a.id) || build(a.id);
    a.rig = GW.anim.create(a.model);
    a.glowBase = models.get(a.id).glow;
    scene.add(a.model);
    a.model.position.copy(a.pos);
    a.model.rotation.y = a.yaw;
  }
  function removeActor(a) {
    if (a.model) scene.remove(a.model);
    if (a.label) { a.label.remove(); a.label = null; }
    api.actors.splice(api.actors.indexOf(a), 1);
    const q = buildQueue.indexOf(a);
    if (q >= 0) buildQueue.splice(q, 1);
  }

  // ---------- Walking ----------
  const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // A route that goes round the statue rather than through it
  function route(from, to) {
    const out = [];
    const dx = to.x - from.x, dz = to.z - from.z, L2 = dx * dx + dz * dz;
    const t = L2 > 0 ? GW.clamp(-(from.x * dx + from.z * dz) / L2, 0, 1) : 0;
    const cx = from.x + dx * t, cz = from.z + dz * t, d = Math.hypot(cx, cz);
    if (d < 4.1 && t > 0.02 && t < 0.98) {
      let nx = cx, nz = cz;
      if (d < 0.01) { nx = -dz; nz = dx; }
      const k = 4.7 / Math.hypot(nx, nz);
      out.push({ x: nx * k, z: nz * k });
    }
    out.push({ x: to.x, z: to.z });
    return out;
  }
  function walkTo(a, x, z, then) {
    a.path = route(a.pos, { x, z });
    a.state = "walk";
    a.then = then || null;
  }
  function headFor(a, where) {          // where: { x, z, fx, fz }
    a.goal = where;
    walkTo(a, where.x, where.z);
  }
  function leave(a) {
    a.leaving = true;
    let door = GW.world.doors[0], best = 1e9;
    for (const d of GW.world.doors) { const k = near(a.pos, { x: d.inX, z: d.inZ }); if (k < best) { best = k; door = d; } }
    a.path = route(a.pos, { x: door.inX, z: door.inZ });
    a.path.push({ x: door.x, z: door.z });
    a.state = "walk";
  }

  // ---------- The bell changes who is out ----------
  function doorFor(r, blockN) {
    const d = GW.world.doors;
    if (blockN === 2) return r() < 0.7 ? d[0] : r.pick(d);           // out of the hall after eating
    if (blockN === 0 || blockN >= 5) return r() < 0.7 ? d[1] : r.pick(d);   // out of the dormitory
    return r.pick(d);
  }
  function shuffleOut(blockN) {
    const next = plan(day, blockN);
    const r = GW.rng((GW.cast.seed + day * 13 + blockN * 7) >>> 0);
    for (const a of api.actors.slice()) {
      if (a === api.talking) {           // finish the conversation first
        if (next.has(a.id)) { a.plan = next.get(a.id); a.goal = place(a); a.moveSoon = true; } else a.leaveSoon = true;
        a.wait = 2; continue;
      }
      if (!next.has(a.id)) { if (!a.leaving) { a.wait = r() * 4; a.state = "idle"; a.leaveSoon = true; } continue; }
      a.plan = next.get(a.id);
      a.leaving = false; a.leaveSoon = false;
      a.wait = r() * 3;
      a.goal = place(a); a.state = "idle"; a.moveSoon = true;
    }
    for (const [id, p] of next) {
      if (api.actors.some(a => a.id === id)) continue;
      const door = doorFor(r, blockN);
      const a = addActor(id, p, { x: door.x, z: door.z, yaw: Math.atan2(door.inX - door.x, door.inZ - door.z) });
      a.hidden = r() * 6;           // stagger the arrivals
      a.goal = place(a);
      a.path = [{ x: door.inX, z: door.inZ }].concat(route({ x: door.inX, z: door.inZ }, a.goal));
      a.state = "walk";
    }
  }

  // Everyone for this hour, standing where they should be (after loading or a new year)
  api.reset = function () {
    for (const a of api.actors.slice()) removeActor(a);
    api.talking = null;
    day = GW.state.day; block = GW.clock.blockIndex(GW.state.minutes);
    for (const [id, p] of plan(day, block)) {
      const a = addActor(id, p, { x: 0, z: 0 });
      const at = place(a);
      a.goal = at;
      a.pos.set(at.x, GW.world.heightAt(at.x, at.z), at.z);
      a.yaw = Math.atan2(at.fx - at.x, at.fz - at.z);
      a.wait = a.r() * 6;
    }
  };

  // ---------- Each frame ----------
  api.update = function (dt, time, player, camera, frustum) {
    // a new bell: the crowd shuffles
    const b = GW.clock.blockIndex(GW.state.minutes);
    if (b !== block || GW.state.day !== day) { block = b; day = GW.state.day; shuffleOut(b); }
    // build at most one new model a frame, the nearest first
    if (buildQueue.length) {
      buildQueue.sort((p, q) => near(p.pos, player.pos) - near(q.pos, player.pos));
      attach(buildQueue.shift());
    }
    barkCooldown -= dt; groupBarkCooldown -= dt;
    const still = player.speed < 0.3;

    for (const a of api.actors.slice()) {
      if (a.hidden > 0) { a.hidden -= dt; if (a.model) a.model.visible = false; continue; }
      const dp = near(a.pos, player.pos);
      let lookAt = null, pose = a.st.idle, gesture = 0;

      if (a === api.talking) {
        a.speed = GW.lerp(a.speed, 0, GW.ease(10, dt));
        turn(a, Math.atan2(player.pos.x - a.pos.x, player.pos.z - a.pos.z), dt, 6);
        lookAt = player.pos; pose = "stand"; gesture = a.talkGesture || 0;
      } else if (a.state === "walk") {
        const tgt = a.path[0];
        const dx = tgt.x - a.pos.x, dz = tgt.z - a.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.25) {
          a.path.shift();
          if (!a.path.length) {
            if (a.leaving) { removeActor(a); continue; }
            a.state = "idle"; a.wait = a.plan.stroll ? 4 + a.r() * 8 : 0;
          }
        } else {
          const pace = a.st.pace * (a.leaving ? 1.1 : 1);
          a.speed = GW.lerp(a.speed, pace, GW.ease(5, dt));
          turn(a, Math.atan2(dx, dz), dt, 8);
          const step = Math.min(d, a.speed * dt);
          a.pos.x += Math.sin(a.yaw) * step; a.pos.z += Math.cos(a.yaw) * step;
          // stuck on something? step sideways and try again
          a.stuck += dt;
          if (a.stuck > 1.2) {
            if (near(a.pos, a.stuckPos) < 0.35) {
              const side = a.r() < 0.5 ? 1 : -1;
              a.path.unshift({ x: a.pos.x + Math.cos(a.yaw) * 1.6 * side - Math.sin(a.yaw) * 0.6, z: a.pos.z - Math.sin(a.yaw) * 1.6 * side - Math.cos(a.yaw) * 0.6 });
            }
            a.stuck = 0; a.stuckPos.copy(a.pos);
          }
        }
        if (dp < 6) lookAt = player.pos;
      } else {
        // idle: stand at the spot, face the right way, now and then do what the spot is for
        a.speed = GW.lerp(a.speed, 0, GW.ease(10, dt));
        a.wait -= dt;
        if (a.wait <= 0) {
          if (a.leaveSoon) { a.leaveSoon = false; leave(a); }
          else if (a.moveSoon) { a.moveSoon = false; headFor(a, a.goal); }
          else if (a.plan.stroll) headFor(a, place(a));
          else if (a.goal && near(a.pos, a.goal) > 0.6) headFor(a, a.goal);
          else a.wait = 3 + a.r() * 5;
        }
        const g = a.goal;
        const kind = a.plan.spot && a.plan.spot.kind;
        if (kind === "spar") pose = "spar";
        else if (kind === "pray") pose = "behind";
        else if (kind === "read" || kind === "tally") pose = "behind";
        // a student close by who has nothing better to do turns to look at you
        if (dp < 2.4 && still && kind !== "spar") {
          a.near += dt;
          if (a.near > 0.6) turn(a, Math.atan2(player.pos.x - a.pos.x, player.pos.z - a.pos.z), dt, 3);
          lookAt = player.pos;
        } else {
          a.near = 0;
          if (g) turn(a, Math.atan2(g.fx - a.pos.x, g.fz - a.pos.z), dt, 3);
          if (dp < 7) lookAt = player.pos;
          // in a group: take turns talking, and look at whoever is
          if (a.plan.of > 1) {
            const speaker = Math.floor((time + a.plan.turn * 3) / 4.5) % a.plan.of;
            if (speaker === a.plan.slot) gesture = 0.8;
            else if (dp >= 4) {
              const other = api.actors.find(o => o.plan.spot === a.plan.spot && o.plan.slot === speaker);
              if (other) lookAt = other.pos;
            }
          }
        }
        // a remark as you pass
        if (dp < 3.2 && a.model && GW.mode() === "play" && barkCooldown <= 0 && time - a.barkAt > 45 && a.r() < dt * 1.5) bark(a, time);
      }
      if (a.plan.of > 1 && dp < 9 && dp > 3 && GW.mode() === "play" && groupBarkCooldown <= 0 && a.state === "idle" && a.r() < dt * 0.3) {
        say(a, a.r.pick(GW.lines.groupBark), 3.2, true);
        groupBarkCooldown = 14;
      }

      // look (head turn, relative to the body)
      if (lookAt) {
        const want = GW.angleDelta(a.yaw, Math.atan2(lookAt.x - a.pos.x, lookAt.z - a.pos.z));
        a.lookYaw = Math.abs(want) < 1.9 ? want : 0;
        a.lookPitch = lookAt === player.pos ? GW.clamp((a.model ? a.model.scale.y : 1) - 1, -0.2, 0.2) : 0;
      } else { a.lookYaw = 0; a.lookPitch = 0; }
      a.poseNow = pose; a.gestureNow = gesture;
      if (a.model) a.model.visible = true;
    }

    // keep everyone apart (and out of your way), and out of the walls
    const all = api.actors;
    for (let i = 0; i < all.length; i++) {
      const a = all[i];
      if (a.hidden > 0) continue;
      for (let j = i + 1; j < all.length; j++) {
        const b = all[j];
        if (b.hidden > 0) continue;
        const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = 0.62;
        if (d < min && d > 1e-4) {
          const push = (min - d) / 2 / d;
          a.pos.x -= dx * push; a.pos.z -= dz * push; b.pos.x += dx * push; b.pos.z += dz * push;
        }
      }
      const dx = a.pos.x - player.pos.x, dz = a.pos.z - player.pos.z, d = Math.hypot(dx, dz), min = 0.66;
      if (d < min && d > 1e-4 && a !== api.talking) { a.pos.x += dx / d * (min - d); a.pos.z += dz / d * (min - d); }
      if (!a.leaving || a.path.length > 1) GW.world.resolve(a.pos, 0.3);
      a.pos.y = GW.lerp(a.pos.y, GW.world.heightAt(a.pos.x, a.pos.z), GW.ease(14, dt));
    }

    // pose and draw; far away students throw no shadow and move less often
    for (const a of all) {
      if (!a.model || a.hidden > 0) continue;
      const dist = near(a.pos, camera.position);
      tmp.set(a.pos.x, a.pos.y + 1, a.pos.z);
      const seen = frustum.containsPoint(tmp) || dist < 3;
      a.skip = (a.skip || 0) + dt;
      if (seen && (dist < 16 || a.skip > 0.05)) {
        const bob = GW.anim.update(a.rig, a.skip, a.speed, { pose: a.poseNow, lookYaw: a.lookYaw, lookPitch: a.lookPitch, gesture: a.gestureNow });
        a.skip = 0;
        a.model.position.set(a.pos.x, a.pos.y + bob, a.pos.z);
        a.model.rotation.y = a.yaw;
      }
      const far = dist > 20;
      if (far !== a.shadowFar) { a.shadowFar = far; for (const m of a.model.userData.meshes) m.castShadow = !far; }
      if (a.bubble) placeLabel(a, a.bubble, camera, 2.05);
    }
  };
  function turn(a, want, dt, rate) { a.yaw += GW.angleDelta(a.yaw, want) * GW.ease(rate, dt); }

  // ---------- Things said over their heads ----------
  function say(a, text, seconds, faint) {
    if (!a.model) return;
    if (!a.bubble) { a.bubble = document.createElement("div"); a.bubble.className = "bubble"; labels.appendChild(a.bubble); }
    a.bubble.textContent = text;
    a.bubble.classList.toggle("faint", !!faint);
    a.bubble.style.display = "";
    clearTimeout(a.bubbleTimer);
    a.bubbleTimer = setTimeout(() => { if (a.bubble) { a.bubble.remove(); a.bubble = null; } }, seconds * 1000);
  }
  api.say = say;
  function bark(a, time) {
    const met = GW.talk && GW.talk.bond(a.id).met;
    const line = met ? a.r.pick(GW.lines.bark[a.st.traits[0]]) : a.r.pick(GW.lines.barkUnmet);
    say(a, line, 2.6);
    a.barkAt = time; barkCooldown = 7;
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

  // Faces glow a little less in the dark, as the player's does
  api.setGlow = function (k) {
    for (const a of api.actors) if (a.model) a.model.userData.faceMat.emissiveIntensity = a.glowBase * k;
  };
  return api;
})();
