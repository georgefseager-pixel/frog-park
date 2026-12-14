// ============================================================
// day.js — living the school day: doors, lessons, sleep, curfew
// ============================================================
// What the act button does beyond talking: going through doors (if they're
// open at this hour), taking your place in a lesson, studying in the
// library, practising at the dummies, reading the Standing, and sleeping.
// Also the bells' consequences (absence noted, the board redrawn at dawn,
// rooms cleared at curfew), being caught out of bounds, and the line under
// the clock that says where you ought to be, with a mark over the way there.

GW.day = (function () {
  const api = {};
  let el = {}, taskT = 0, lastTask = "", lastWarn = "", oobHinted = false;
  const setMode = (m) => GW.setMode(m);
  const S = () => GW.school;

  api.init = function () {
    for (const id of ["clock-task", "clock-warn", "marker", "seen", "seen-fill", "btn-knife"]) el[id] = document.getElementById(id);
    el["btn-knife"].addEventListener("click", () => {
      const b = GW.state.blood;
      if (b && b.knife === "carried") GW.ui.toast(b.knifeBloody ? "Your father's knife is up your sleeve, and it isn't clean." : "Your father's knife is up your sleeve.",
        b.knifeBloody ? "Wash it at a basin or the cistern, or be rid of it. A proctor who catches you with it like this won't forget." : "If a proctor catches you out of bounds, they'll find it, and it'll cost you merit.");
    });
  };

  // ---------- Places ----------
  // put the player in a place (no fade). fromPlace / fromDoor: how they came in
  api.arrive = function (placeId, fromPlace, fromDoor) {
    GW.world.enter(placeId);
    GW.state.place = placeId;
    const P = GW.world.current;
    if (fromPlace) {
      const d = P.doors.find(d => d.to === fromPlace && (!d.toDoor || d.toDoor === fromDoor)) || P.doors.find(d => d.to === fromPlace);
      if (d) GW.player.place(d.inX, d.inZ, d.face !== undefined ? d.face : Math.atan2(d.inX - d.x, d.inZ - d.z));
    }
    GW.people.reset(); GW.people.buildAll(); GW.staff.reset();
    GW.people.bring();
    if (GW.state.blood) GW.blood.enter();
    GW.cam.snap();
    if (S().outOfBounds(placeId, GW.state.minutes) && !oobHinted) {
      oobHinted = true;
      setTimeout(() => GW.ui.hint("Out of bounds after curfew.\nKeep out of the proctors' sight: watch the eye at the top.", 8), 900);
    }
  };
  // fade out, do something, fade back in
  function behindFade(work, after) {
    setMode("busy");
    GW.ui.setAct(null);
    GW.ui.fade(true);
    // the fade is fully black by 450ms: only then move anything
    setTimeout(() => {
      // whatever's happening, you're on your feet for it
      try { if (GW.seat.current) GW.seat.stand(); work(); if (GW.remember) GW.remember(); }      // so a save never pairs one place with another's position
      catch (e) { console.error(e); }
      // hold the black until the new place has drawn and the people near you are built, so nothing pops in
      const t0 = performance.now();
      let frames = 0;
      const reveal = () => {
        frames++;
        const waiting = GW.people && GW.people.pending && GW.people.pending() > 0;
        if (frames < 3 || (waiting && performance.now() - t0 < 1200)) return requestAnimationFrame(reveal);
        GW.ui.fade(false);
        GW.input.clear();
        if (after) after(); else setMode("play");
      };
      requestAnimationFrame(reveal);
    }, 470);
  }
  api.behindFade = behindFade;
  api.goThrough = function (it) {
    if (!S().isOpen(it.to, GW.state.minutes)) {
      if (GW.state.picks && GW.clock.blockIndex(GW.state.minutes) === S().B.curfew && it.to !== "dorm") return breakIn(it);
      setMode("card");
      GW.ui.openCard(it.title || "Locked", it.lines, { onEnd: () => setMode("play") });
      return;
    }
    const from = GW.world.current.id;
    GW.fx.play("door");
    behindFade(() => api.arrive(it.to, from, it.door));
  };

  // a closed building, after the last bell, and a set of picks: nobody is inside at night
  function breakIn(it) {
    const T = GW.talk, D = GW.lines.say.door, st = GW.state;
    const w = GW.blood.watchers([], 12);
    const chance = GW.clamp(0.5 + (st.skills.guile - 20) / 30, 0.1, 0.9);
    const word = chance >= 0.75 ? "an easy lock" : chance >= 0.5 ? "even odds" : chance >= 0.3 ? "a hard lock" : "beyond you";
    setMode("talk"); GW.ui.show("hud", false);
    T.scene({});
    T.say(null, D.night, () => T.offer([
      { label: "Pick the lock (10 min, " + word + ")" + (w.staff ? ": a proctor is close" : ""), fn: () => {
        api.skipTo((st.minutes + 10) % 1440);
        if (w.staff) return T.say(null, D.nightSeen, () => { T.closeScene(); api.caught(); });
        if (Math.random() < chance) {
          st.brokeIn = { place: it.to, day: st.day };
          GW.fx.play("door");
          return T.say(null, D.nightOk, () => { T.closeScene(); const from = GW.world.current.id; behindFade(() => api.arrive(it.to, from, it.door)); });
        }
        const snap = Math.random() < 0.55;
        if (snap) st.picks = false;
        T.say(null, snap ? D.pickSnap.replace("{first}", "") : D.nightFail, () => T.closeScene());
      } },
      { label: "Leave it", small: true, fn: () => T.closeScene() },
    ]));
  }

  // ---------- What's in reach ----------
  // a lesson you could take your place in, here and now
  api.joinable = function (pos) {
    const st = GW.state, block = GW.clock.blockIndex(st.minutes);
    const lesson = S().myLesson(st.day, block);
    if (!lesson || S().attended(st.day, block)) return null;
    if (st.minutes - GW.BELLS[block].at > S().SHUT) return null;      // the door's shut on it
    const sub = S().SUBJECT[lesson], P = GW.world.current;
    if (P.id !== sub.place || !P.join) return null;
    const J = P.join[sub.act === "desk" ? "lesson" : sub.act];
    if (!J || Math.hypot(pos.x - J.x, pos.z - J.z) > J.r) return null;
    return { lesson, label: sub.join };
  };
  api.label = (it) => typeof it.label === "function" ? it.label() : it.label;
  api.use = function (it) {
    if (it.door) return api.goThrough(it);
    if (it.action === "sleep") return sleep();
    if (it.action === "study") return study();
    if (it.action === "practise" && GW.state.seen.yard) return practise();
    if (it.action === "standing" && GW.state.seen.notices) return GW.day.openStanding();
    if (it.action === "cake" && api.mealtime()) return takeCake();
    if (it.action === "book") return borrowBook();
    if (it.action === "trunk") return trunk(it);
    if (it.action === "wash") return wash();
    if (it.action === "brew") return brew();
    if (it.action === "room") return room(it.room);
    if (it.action === "desk") return GW.idle.desk();
    if (it.body !== undefined && GW.blood.hideSpot(it.body)) return GW.blood.hide(it.body);
    setMode("card");
    GW.ui.openCard(it.title, it.lines, { onEnd: () => {
      GW.state.seen[it.id] = true; setMode("play"); GW.input.clear(); GW.save();
      if (it.action === "standing") api.openStanding();
    } });
  };
  api.openStanding = function () { setMode("journal"); GW.journal.show("standing"); };

  // ---------- Things to give ----------
  api.mealtime = () => { const b = GW.clock.blockIndex(GW.state.minutes); return b === S().B.dawn || b === S().B.midday || b === S().B.dusk; };
  function card(title, lines) { setMode("card"); GW.ui.openCard(title, lines, { onEnd: () => { setMode("play"); GW.input.clear(); GW.save(); } }); }
  function takeCake() {
    const st = GW.state, k = st.day + ":" + GW.clock.blockIndex(st.minutes);
    if (st.cakeAt === k) return card("Honey cakes", ["The kitchen boy is watching you now. It's one a meal."]);
    if (st.items.cake >= 3) return card("Honey cakes", ["Your pockets are already sticky with three. Give some away first."]);
    st.cakeAt = k; st.items.cake++;
    GW.ui.toast("A honey cake", "To give to someone (" + st.items.cake + " now)");
    GW.save();
  }
  function borrowBook() {
    const st = GW.state;
    if (st.borrowed === st.day) return card("The library", ["Proctor Vane looks at you, then at the ledger, then at you again. One book a day."]);
    if (st.items.book >= 2) return card("The library", ["“Return what you have first, " + GW.year.houseName() + ".” Or give them away; the ledger doesn't say to whom."]);
    st.borrowed = st.day; st.items.book++;
    card("The library", ["You sign the ledger under a long column of names. Proctor Vane stamps a slim book of verse and slides it across without a word.", "Something to give to someone who'd like it."]);
  }

  // ---------- Blood ----------
  const BL = () => GW.lines.blood;
  function trunk(it) {
    if (!GW.state.seen.trunk) {     // the first time, the whole story
      setMode("card");
      return GW.ui.openCard(it.title, it.lines, { onEnd: () => { GW.state.seen.trunk = true; setMode("play"); GW.input.clear(); GW.save(); } });
    }
    card("Your trunk", [GW.blood.trunk()]);
  }
  function wash() {
    // out in the open (the fountain), whoever is about sees what's in the water
    const seen = GW.world.current.id === "quad" ? GW.accidents.washSeen() : null;
    const was = GW.blood.wash();
    if (!was) return card("", [BL().washClean]);
    if (seen) return behindFade(() => { api.skipTo((GW.state.minutes + 15) % 1440); }, () => card("", [seen].concat(api.takeSkipped())));
    behindFade(() => { api.skipTo((GW.state.minutes + 15) % 1440); }, () => card("", [BL().washed].concat(api.takeSkipped())));
  }
  function brew() {
    const no = GW.blood.brew();
    if (no) return card("Poisons & Remedies", BL().herbals.concat([no]));
    let bell = null;
    behindFade(() => { bell = api.skipTo((GW.state.minutes + 60) % 1440); }, () => {
      const seen = GW.idle.brewSeen();
      card("Poisons & Remedies", [BL().brewed].concat(seen ? [seen] : [], [withBell("An hour gone.", bell)]));
    });
  }
  // ---------- The doors along the dormitory corridor ----------
  // Each has a name on it. While its owner is out you can go through their things; while they're
  // in you can knock; after the bell you can listen. A bloody knife will go under any of them.
  // in their room behind that door: their timetable has them there, and they aren't the one
  // standing in the corridor in front of you (or walking at your side)
  const inNow = (s) => {
    const blk = GW.clock.blockIndex(GW.state.minutes);
    if (s.dead || S().where(s, GW.state.day, blk).place !== "room") return false;
    return !GW.people.actors.some(a => a.id === s.id && a.model && !(a.hidden > 0));
  };
  const abroad = (s) => GW.blood.hunting && GW.people.actors.some(a => a.id === s.id && a.model && GW.blood.hunting(a));
  function roomState(id) {
    const s = GW.cast.byId[id], st = GW.state, blk = GW.clock.blockIndex(st.minutes), B = S().B;
    if (!s) return null;
    const night = blk === B.curfew || blk === B.dawn;
    // (dead in their bed, and nobody knows yet: the door is only a quiet door)
    // (dead in their bed, and nobody knows yet: the door is only a quiet door; dead somewhere
    // else, and nobody knows yet: it's an empty room like any other)
    if (s.dead && s.dead.found) return "dead";
    if (s.dead && s.dead.inRoom) return night ? "listen" : "locked";
    if (night) return "listen";
    if (inNow(s)) return "knock";
    if ((st.hearts.searched = st.hearts.searched || {})[id] === st.day) return "done";
    return api.hasKey(id) ? "search" : "locked";
  }
  // Doors are locked when their owner is out. You get in with their key (lifted from them, and
  // good until they change the lock; or given, if they're yours) or with picks and enough Guile.
  api._night = (id) => night(id);       // (for tests)
  api.hasKey = (id) => GW.hearts.lover() === id || ((GW.state.keys = GW.state.keys || {})[id] || 0) >= GW.state.day;
  api.giveKey = (id, days) => { (GW.state.keys = GW.state.keys || {})[id] = GW.state.day + (days || 2); };
  api.roomLabel = function (id) {
    const s = GW.cast.byId[id], k = roomState(id);
    if (!s || !k) return null;
    if (GW.blood.canPlant() && !s.dead) return "Slip the knife under " + s.first + "'s door";
    return k === "dead" ? s.first + "'s room" : k === "listen" ? "Listen at " + s.first + "'s door" + (api.hasKey(id) ? " (you have the key)" : "") : k === "knock" ? "Knock on " + s.first + "'s door" : k === "done" ? null : k === "locked" ? s.first + "'s door (locked)" : "Let yourself into " + s.first + "'s room (20 min)";
  };
  api.canSearch = () => GW.world.current.id === "dorm" && GW.cast.students.some(s => roomState(s.id) === "search");
  function room(id) {
    const s = GW.cast.byId[id], k = roomState(id), D = GW.lines.say.door, T = GW.talk, b = T.bond(id);
    const sub = (t) => GW.say.sub(t, s);
    const pick = (list) => GW.say.pick(list, s);
    if (!s || !k) { setMode("play"); return; }
    if (GW.blood.canPlant() && !s.dead) {
      T.scene({});
      return T.say(null, sub(D.plantAsk), () => T.offer([
        { label: "Slide it under", fn: () => { GW.blood.plant(id); GW.fx.play("door"); T.say(null, BL().planted.replace("{s}", s.first), () => T.closeScene()); } },
        { label: "Not this door", small: true, fn: () => T.closeScene() },
      ]));
    }
    if (k === "dead") return card(s.full, [sub(D.dead[GW.state.day > (s.dead.foundDay || s.dead.day) ? 0 : 1])]);
    if (k === "locked") return locked(id);
    if (k === "search") return search(id);
    if (k === "listen") return night(id);
    // knock: they answer through the door, and how depends on what they think of you
    GW.fx.play("door");
    const who = { title: s.full, sub: "House " + GW.cast.house(s).name, css: GW.cast.house(s).css, id };
    const tone = !b.met ? "stranger" : b.aff <= -3 ? "cold" : b.aff >= 4 ? "warm" : "plain";
    T.scene({ cast: [id] });
    T.say(null, D.knock, () => T.say(who, sub(pick(D.answer[tone])), () => {
      if (tone === "warm" && b.knockDay !== GW.state.day) { b.knockDay = GW.state.day; b.trust = GW.clamp((b.trust || 0) + 1, -10, 10); GW.ui.toast(s.first + " was glad you came by", "Trusts you more"); }
      T.closeScene();
    }));
  }

  function search(id, first, quiet) {
    const s = GW.cast.byId[id];
    (GW.state.hearts.searched = GW.state.hearts.searched || {})[id] = GW.state.day;
    let bell = null, lines = null;
    GW.fx.play("door");
    behindFade(() => { lines = GW.hearts.search(id); bell = api.skipTo((GW.state.minutes + 20) % 1440); }, () => card(s.first + "'s room", (first ? [first] : []).concat(lines, bell ? [withBell("Twenty minutes gone.", bell)] : [])));
  }
  // ---------- At a door after the bell ----------
  // Listen first. Then, with their key or a set of picks, you can go in: they're asleep, or
  // they're not there. Whatever you go in for (their things, or them), it's dark, it's quiet,
  // and there's a proctor at the end of the corridor.
  function night(id) {
    const s = GW.cast.byId[id], D = GW.lines.say.door, N = D.inside, T = GW.talk, st = GW.state;
    const sub = (t) => GW.say.sub(t, s);
    const pick = (l) => GW.say.pick(l, s);
    if (s.dead) return card("", [sub(N.silent)]);
    const out = abroad(s) || !inNow(s);
    if (out && GW.clock.blockIndex(st.minutes) === S().B.curfew) GW.bonds.note(id, "Not in bed after curfew on day " + st.day + ".");
    // early in the night some are still up (reading, praying, pacing); after one o'clock everyone sleeps
    const hr = GW.clock.hours(), late = hr >= 1 && hr < 12, t0 = s.traits[0];
    const up = !out && !late && D.asleep[t0] && t0 !== "reckless";
    const key = api.hasKey(id), guile = st.skills.guile;
    const pickOdds = GW.clamp(0.5 + (guile - 16 - (s.traits.indexOf("watchful") >= 0 ? 4 : 0)) / 30, 0.08, 0.92);
    const w = GW.blood.watchers([], 9);
    const watched = w.staff ? ": the proctor would see" : "";
    T.scene({});
    const opts = [];
    const enter = (how) => {
      if (w.staff) return T.say(null, D.nightSeen, () => { T.closeScene(); api.caught(); });
      GW.fx.play("door");
      if (out) return T.say(null, sub(N.emptyIn), () => { T.closeScene(); setMode("card"); search(id, null, true); });
      inside(id, how, up);
    };
    if (key) opts.push({ label: "Let yourself in with the key" + watched, fn: () => enter("key") });
    else if (st.picks) opts.push({ label: "Pick the lock (10 min" + (out ? "" : ", quietly") + ")" + watched, fn: () => {
      skipQuiet(10);
      if (w.staff) return T.say(null, D.nightSeen, () => { T.closeScene(); api.caught(); });
      if (Math.random() < pickOdds) return enter("picks");
      // fumbling at a lock at night wakes a light sleeper
      if (!out && Math.random() < 0.3) { T.bond(id).noticed = st.day; GW.bonds.note(id, "Someone tried {his} lock in the night on day " + st.day + "."); return T.say(null, sub(N.pickWoke), () => T.closeScene()); }
      // a failed pick often costs the pick
      if (Math.random() < 0.5) { st.picks = false; return T.say(null, sub(D.pickSnap), () => T.closeScene()); }
      T.say(null, D.nightFail, () => T.closeScene());
    } });
    if (!out) opts.push({ label: sub("Knock softly and ask {him} to come out"), fn: () => knock(id, up, w) });
    opts.push({ label: "Leave it", small: true, fn: () => T.closeScene() });
    T.say(null, sub(pick(out ? D.empty : up ? D.asleep[t0] : t0 === "reckless" ? D.asleep.reckless : D.asleepAny)) + (up ? " " + sub(N.stillUp) : ""), () => opts.length > 1 ? T.offer(opts) : T.closeScene());
  }
  // knock at their door in the night and try to bring them out with you
  function knock(id, up, w) {
    const s = GW.cast.byId[id], N = GW.lines.say.door.inside, T = GW.talk, b = T.bond(id);
    const sub = (t) => GW.say.sub(t, s), pick = (l) => GW.say.pick(l, s);
    const who = { title: s.full, sub: "House " + GW.cast.house(s).name, css: GW.cast.house(s).css, id };
    if (w.staff) return T.say(null, N.knockSeen, () => { T.closeScene(); api.caught(); });
    const tie = GW.hearts.tie(id);
    // a sleeper might not hear it; a friend listens for you
    if (!up && Math.random() > (tie === "lover" ? 0.9 : b.aff >= 3 ? 0.65 : 0.4)) return T.say(null, sub(pick(N.knockNone)), () => T.closeScene());
    GW.fx.play("door");
    const band = b.aff >= 3 || tie === "lover" ? "warm" : b.aff <= -2 ? "cold" : "plain";
    T.scene({ cast: [id] });
    T.say(null, sub(N.knockOpen), () => T.say(who, sub(pick(N.knockSay[band])), () => T.offer([
      { label: sub("Ask {him} to come out with you"), fn: () => T.say(null, sub(N.comeAsk), () => {
        const yes = T.willWalk({ id, st: s }, true);
        if (!yes) {
          const hard = b.aff <= 0;
          if (hard) { b.aff = GW.clamp(b.aff - 1, -10, 10); GW.bonds.note(id, "You knocked at {his} door after curfew on day " + GW.state.day + "."); }
          return T.say(who, sub(pick(hard ? N.comeHard : N.comeNo)), () => T.closeScene());
        }
        T.say(who, sub(pick(N.comeYes)), () => {
          T.closeScene();
          const p = GW.player.pos, y = GW.player.yaw;
          const a = GW.people.stage(id, p.x + Math.sin(y) * 1.1, p.z + Math.cos(y) * 1.1, y + Math.PI);
          GW.world.resolve(a.pos, 0.3);
          GW.people.follow(a, 90);
          GW.bonds.remember(id, "Came out with you after curfew on day " + GW.state.day + ".");
          GW.ui.toast(s.first + " is with you.");
        });
      }) },
      { label: "Never mind. Goodnight", small: true, fn: () => T.closeScene() },
    ])));
  }
  // ten minutes on your knees at a lock, without a fade
  function skipQuiet(mins) { api.skipTo((GW.state.minutes + mins) % 1440); }
  // in the dark, in their room, and they're asleep (for now)
  function inside(id, how, up) {
    const s = GW.cast.byId[id], N = GW.lines.say.door.inside, T = GW.talk, st = GW.state, b = T.bond(id);
    const sub = (t) => GW.say.sub(t, s);
    const pick = (l) => GW.say.pick(l, s);
    const has = (t) => s.traits.indexOf(t) >= 0;
    const lover = GW.hearts.lover() === id;
    // how likely they are to stay asleep while you move about (and lower each time you push it)
    let sleep = GW.clamp(0.6 + (st.skills.guile - s.skills.nerve) / 45 - (has("watchful") ? 0.18 : 0) - (has("timid") ? 0.08 : 0) - (b.noticed === st.day ? 0.25 : 0), 0.15, 0.92);
    const who = { title: s.full, sub: "House " + GW.cast.house(s).name, css: GW.cast.house(s).css, id };
    const stir = () => { const woke = Math.random() > sleep; sleep *= 0.8; return woke; };
    const menuIn = (first) => {
      const opts = [];
      if ((st.hearts.searched || {})[id] !== st.day) opts.push({ label: sub("Go through {his} things by touch (20 min)"), fn: () => {
        if (stir()) return woke();
        T.closeScene(); setMode("card"); search(id, sub(N.searchDark), true);
      } });
      if (st.blood.knife === "carried") opts.push({ label: "Draw your knife", fn: () => {
        // your nerve, at the bedside
        const steady = Math.random() < GW.clamp(0.55 + (st.skills.nerve - 20) / 40, 0.25, 0.95);
        T.say(null, sub(pick(N.bedside)), () => { T.closeScene(); GW.blood.bedKill(id, { how, awake: !steady }); });
      } });
      if (lover) opts.push({ label: sub("Wake {him} gently"), fn: () => T.say(null, sub(N.loverWake), () => T.say(who, sub(pick(N.loverSay)), () => {
        b.aff = GW.clamp(b.aff + 1, -10, 10); b.trust = GW.clamp((b.trust || 0) + 1, -10, 10);
        GW.bonds.remember(id, "You came to {his} room in the night.");
        T.closeScene();
      })) });
      opts.push({ label: "Leave as quietly as you came", small: true, fn: () => { if (stir()) return woke(); T.say(null, N.left, () => T.closeScene()); } });
      T.say(null, first, () => T.offer(opts));
    };
    // they wake and see you standing there
    const woke = (already) => {
      if (lover) return T.say(null, sub(N.loverWake), () => T.say(who, sub(pick(N.loverSay)), () => { b.aff = GW.clamp(b.aff + 1, -10, 10); GW.bonds.remember(id, "You came to {his} room in the night."); T.closeScene(); }));
      T.scene({ cast: [id] });
      const ask = () => T.say(who, sub(pick(b.aff >= 4 ? N.wakeFriend : N.wakeSay)), () => T.offer([
        { label: "Talk your way out", fn: () => {
          const ok = st.skills.grace + Math.random() * 25 > s.skills.guile + 10 - Math.max(0, b.aff) * 2;
          T.say(null, N.excuse, () => T.say(who, sub(pick(ok ? N.excuseOk : N.excuseBad)), () => {
            if (ok) { b.trust = GW.clamp((b.trust || 0) - 1, -10, 10); GW.bonds.note(id, "Found you in {his} room one night. Believed your excuse."); }
            else caughtIn();
            T.closeScene();
          }));
        } },
        ...(st.blood.knife === "carried" ? [{ label: "Draw your knife", fn: () => { T.closeScene(); GW.blood.bedKill(id, { how, awake: true }); } }] : []),
        { label: "Run", small: true, fn: () => { caughtIn(); T.say(null, sub(N.ran), () => T.closeScene()); } },
      ]));
      if (already) ask(); else T.say(null, sub(N.wakes), ask);
    };
    const caughtIn = () => {
      b.aff = GW.clamp(b.aff - 5, -10, 10); b.trust = GW.clamp((b.trust || 0) - 6, -10, 10); b.fear = GW.clamp((b.fear || 0) + 2, 0, 10);
      GW.bonds.remember(id, "Woke to find you in {his} room at night.");
      GW.bonds.note(id, "Found you in {his} room in the night, on day " + st.day + ".");
      GW.bonds.record("thief", id);
      if (s.traits.indexOf("honest") >= 0 || s.traits.indexOf("proud") >= 0 || b.aff <= -6) { st.merit -= 6; GW.ui.toast("−6 merit", s.first + " went to the proctors"); }
    };
    T.scene({});
    if (up) return T.say(null, sub(N.inAwake), () => woke(true));
    menuIn(sub(lover ? N.inLover : pick(N.inAsleep)));
  }

  // a locked door, and what you can do about it
  function locked(id) {
    const s = GW.cast.byId[id], D = GW.lines.say.door, T = GW.talk, st = GW.state, guile = st.skills.guile;
    const sub = (t) => GW.say.sub(t, s);
    const w = GW.blood.watchers([], 8), seen = w.staff > 0 || w.students.length > 0;
    const diff = 16 + (s.traits.indexOf("watchful") >= 0 ? 4 : 0) + (s.traits.indexOf("cunning") >= 0 ? 3 : 0);
    const chance = GW.clamp(0.5 + (guile - diff) / 30, 0.08, 0.92);
    const word = chance >= 0.75 ? "an easy lock" : chance >= 0.5 ? "even odds" : chance >= 0.3 ? "a hard lock" : "beyond you";
    const opts = [];
    T.scene({});
    if (st.picks) opts.push({ label: "Pick the lock (10 min, " + word + ")" + (w.staff ? ": a proctor is watching" : seen ? ": " + GW.cast.byId[w.students[0]].first + " is watching" : ""), fn: () => {
      const ok = Math.random() < chance;
      const bell = api.skipTo((st.minutes + 10) % 1440);
      // whoever is in the corridor sees what you're at
      if (w.staff) {
        st.merit -= 6; st.picksKnown = true;
        GW.fx.play("dread");
        return T.say(null, D.pickStaff, () => T.closeScene());
      }
      let told = null;
      if (w.students.length) {
        const wid = w.students[0], ws = GW.cast.byId[wid], b = T.bond(id);
        b.aff = GW.clamp(b.aff - 3, -10, 10); b.trust = GW.clamp((b.trust || 0) - 4, -10, 10);
        GW.bonds.remember(id, ws.first + " saw you at {his} lock.");
        GW.bonds.record("thief", id);
        GW.bonds.note(id, "Knows you tried {his} door on day " + st.day + ". " + ws.first + " told {him}.");
        told = D.pickSeen.replace("{w}", ws.first);
        st.picksKnown = true;
      }
      if (ok) {
        return T.say(null, sub(D.pickOk) + (told ? " " + told : ""), () => { T.closeScene(); setMode("card"); search(id, null, true); });
      }
      const snap = Math.random() < 0.6;          // picks are thin wire: a lock that beats you usually breaks one
      if (snap) st.picks = false;
      T.say(null, sub(snap ? D.pickSnap : D.pickFail) + (told ? " " + told : "") + (bell ? " " + bell.toll + ": " + bell.note : ""), () => T.closeScene());
    } });
    else if (guile >= 25) opts.push({ label: "Bend a pick from your cloak pin (30 min)", fn: () => {
      api.skipTo((st.minutes + 30) % 1440); st.picks = true;
      T.say(null, D.makePick, () => T.closeScene());
    } });
    opts.push({ label: "Leave it", small: true, fn: () => T.closeScene() });
    T.say(null, sub(st.picks ? D.locked : guile >= 25 ? D.lockedMake : D.lockedNoPicks), () => T.offer(opts));
  }

  // ---------- Time ----------
  // run the clock forward to a time (minutes since midnight), ringing every bell on the way
  api.skipTo = function (target) {
    const st = GW.state;
    let guard = 0, rang = null;
    while (guard++ < 400) {
      const left = (target - st.minutes + 1440) % 1440;
      if (left < 0.01 || left > 1439) break;
      const step = Math.min(5, left);
      const bell = GW.clock.advance(step / GW.GAME_MINUTES_PER_SECOND);
      if (bell) { api.onBell(bell, true); rang = bell; }
    }
    // rounding can leave us a hair short of a bell: ring it
    const before = GW.clock.blockIndex(st.minutes);
    st.minutes = target;
    const after = GW.clock.blockIndex(target);
    if (after !== before) { rang = GW.BELLS[after]; api.onBell(rang, true); }
    return rang;
  };
  const withBell = (note, bell) => [note + (bell ? " · " + bell.toll + ": " + bell.note : "")].concat(api.takeSkipped()).join(" ");

  // ---------- Bells ----------
  api.onBell = function (bell, quiet) {
    const st = GW.state, block = GW.clock.blockIndex(st.minutes), B = S().B;
    const notes = [];
    // the lesson that just ended: were you there?
    const prev = (block + 6) % 7;
    const missed = S().checkMissed(st.day, prev);
    const coverNote = (m) => m.cover && m.cover.kept ? m.cover.st.first + " answered your name at " + m.name + "." :
      (m.cover ? m.cover.st.first + " didn't cover for you. " : "") + "Absent from " + m.name + ". −5 merit.";
    if (missed) notes.push(coverNote(missed));
    // and how everyone else did in it: the board is chalked up again
    if (prev === B.morning || prev === B.afternoon) {
      const was = S().myRank();
      S().afterLesson(st.day, prev);
      const now = S().myRank(), n = (GW.state.board.order || []).length;
      if (S().myLesson(st.day, prev) && now && st.day > 1) notes.push("The board is chalked up: you are " + ordinal(now) + " of " + n + (was && now < was ? ", up " + (was - now) : was && now > was ? ", down " + (now - was) : "") + ".");
    }
    // the year talks: what you've done goes round a little further at every bell
    GW.bonds.spread();
    // witnesses make up their minds, bodies are found, the poisoned die in the night
    GW.blood.onBell(block);
    // and whatever else the year has in store
    GW.director.onBell(block);
    // and what the others are up to
    GW.schemes.onBell(block, notes);
    // a friend keeping watch tonight, or not
    if (block === B.curfew) {
      const f = GW.bonds.favour("watch");
      if (f && f.fail) { const c = GW.bonds.call("watch"); notes.push(c.st.first + " promised to keep watch, and isn't there. You're on your own tonight."); }
      else if (f) notes.push(GW.cast.byId[f.id].first + " is out in the quad, keeping watch for you.");
    }
    if (block === B.dawn) {
      const f = GW.bonds.favour("watch");
      if (f && !f.fail && st.wentOut === f.day) GW.bonds.call("watch");     // they kept watch, and you needed it
      else if (f) GW.bonds.drop("watch");
    }
    if (block === B.dawn) S().tally();
    // the terms: a trial on the last afternoon, the cull (or graduation) at the dawn after
    GW.year.onBell(block);
    if (block === B.dawn && st.day >= 3) notes.push("The Standing is redrawn: you are " + ordinal(S().myRank()) + " of " + (GW.state.board.order || []).length + ".");
    const sky = GW.weather.forecast(block === B.dawn ? "dawn" : block === B.curfew ? "curfew" : "");
    if (sky) notes.push(sky);
    const lesson = S().myLesson(st.day, block);
    if (lesson) { const sub = S().SUBJECT[lesson]; notes.push(sub.name + ", in " + S().PLACE_NAMES[sub.place] + "."); }
    if (block === B.curfew) api.clearRooms(quiet ? 900 : 300);
    if (!quiet) {
      const say = () => GW.ui.toast(bell.toll, notes.length ? notes.join(" ") : bell.note);
      if (block === B.dawn && GW.state.day <= GW.year.DAYS) setTimeout(say, 3300); else say();      // the day's banner first
      GW.ui.buzz([40, 90, 40]);
      GW.fx.play("bell", { n: block === B.curfew ? 3 : block === B.dawn ? 2 : 1, f: block === B.curfew ? 164 : 196 });
      if (block === B.dawn) GW.fx.dayBanner();
      GW.fx.shake(0.12);
    }
    else {
      // time skipped past this bell: keep what mattered for whoever skipped it to tell you
      if (missed) skipped.push(coverNote(missed));
      for (const n of notes) if (/keep watch|keeping watch/.test(n)) skipped.push(n);
    }
    GW.save();
  };
  // the rooms are cleared at curfew: once you're done with whatever you're doing
  const SHUT_AT_NIGHT = ["hall", "library", "school"];
  let clearing = false;
  api.clearRooms = function (delay) {
    if (clearing) return;
    clearing = true;
    const go = () => {
      const here = GW.world.current.id;
      if (SHUT_AT_NIGHT.indexOf(here) < 0 || GW.clock.blockIndex(GW.state.minutes) !== S().B.curfew) { clearing = false; return; }
      if (GW.mode() !== "play" || GW.ui.cardOpen()) return setTimeout(go, 500);     // the proctor waits until you've finished
      clearing = false;
      setMode("card");
      GW.ui.openCard("", ["A proctor at the door, lantern raised. “Out. All of you. Curfew.”"], { plate: "caught", onEnd: () => behindFade(() => api.arrive("quad", here, null)) });
    };
    setTimeout(go, delay || 0);
  };
  // notes from bells that rang while time was skipped
  let skipped = [];
  api.takeSkipped = function () { const s = skipped; skipped = []; return s; };
  const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  api.ordinal = ordinal;

  // ---------- Lessons ----------
  const INTRO = {
    blade: ["The Master-at-Arms walks the line, mask catching the light. “Guards up. I'll come at each of you. Those who can't keep a blade off their face will learn to.”"],
    lore: ["Master Orrin opens a book the size of a gravestone. “Today: the houses, and what they did to one another. Attend. I will ask.”"],
    guile: ["Mistress Sallow sets three cups on her desk and a red seal beside them. “We'll begin with a simple cipher. Watch my hands.”"],
    grace: ["The Dancing Master claps once. “The forms, if you please, in order. Don't stop to think.”"],
    nerve: ["The Warden lights a single candle for each of you. “Stand your vigil. You will be frightened. Don't show it.”"],
  };
  api.startLesson = function (lesson) {
    const st = GW.state, block = GW.clock.blockIndex(st.minutes);
    const sub = S().SUBJECT[lesson], since = st.minutes - GW.BELLS[block].at;
    if (since > S().SHUT) {
      setMode("card");
      GW.ui.openCard(sub.name, ["The master doesn't look up. “Too late, " + GW.year.houseName() + ". Absent is noted.”"], { onEnd: () => setMode("play") });
      return;
    }
    const late = since > S().LATE;
    // take your place among the others
    const P = GW.world.current;
    const spot = sub.act === "desk" ? P.playerDesk : (P.spots[sub.act] || [])[(P.spots[sub.act] || []).length - 1];
    const pose = sub.act === "desk" ? "write" : sub.act === "drill" ? "spar" : sub.act === "grace" ? "stand" : "behind";
    if (spot) GW.player.hold(pose, spot);
    GW.cam.snap();
    const lines = INTRO[lesson].slice();
    if (late) lines.unshift("You slip in late. Every mask in the room turns to look at you, then the master's does. “" + GW.year.houseName() + ". How good of you.”");
    setMode("card");
    GW.ui.openCard(sub.name, lines, { onEnd: () => {
      setMode("lesson");
      GW.ui.show("hud", false);
      GW.games.start(lesson, {
        skill: st.skills[lesson], title: sub.name, sub: sub.master[0].toUpperCase() + sub.master.slice(1) + (late ? " · late" : ""),
        onDone: (score) => {
          const res = S().finishLesson(lesson, score, late);
          const next = GW.BELLS[block + 1];
          setMode("card");
          GW.ui.show("hud", true);
          GW.ui.openCard(sub.name, [
            "+" + res.gain + " " + S().SKILL_NAMES[lesson] + " (now " + st.skills[lesson] + ")\n" + (res.merit >= 0 ? "+" : "−") + Math.abs(res.merit) + " merit" + (late ? " (late)" : ""),
            "The lesson grinds on until the " + next.name.toLowerCase() + " bell.",
          ], { onEnd: () => behindFade(() => {
            GW.player.hold(null);
            api.skipTo(next.at);
            GW.ui.toast(next.toll, [next.note].concat(api.takeSkipped()).join(" "));
            api.arrive(GW.world.current.id);
            GW.player.place(GW.player.pos.x, GW.player.pos.z, GW.player.yaw);
          }) });
          GW.save();
        },
      });
    } });
  };

  // ---------- Your own time ----------
  function sleep() {
    const h = GW.clock.hours();
    if (h >= 5 && h < 20) {
      setMode("card");
      GW.ui.openCard("", ["Not yet. It's too early to sleep."], { onEnd: () => setMode("play") });
      return;
    }
    behindFade(() => {
      api.skipTo(5 * 60);
      GW.player.place(0.2, -1.2, Math.PI);
    }, () => {
      setMode("card");
      const rank = S().myRank();
      GW.fx.dayBanner(); GW.fx.play("bell", { n: 2 });
      GW.ui.openCard("Day " + GW.state.day, [
        GW.rng(GW.state.day * 17)() < 0.5 ? "You sleep badly. Someone walks the corridor at three, slowly, stopping at each door." : "You sleep heavily, and don't hear the bell until its second toll.",
        GW.state.day >= 3 ? "The dawn bell. The Standing has been redrawn on the notice board: you are " + ordinal(rank) + " of " + (GW.state.board.order || []).length + "."
          : "The dawn bell. The notice board has the year's names on it in a column, and nothing else yet. The first lessons are today.",
      ].concat(api.takeSkipped()).concat(GW.bonds.news(8).filter(n => n.day === GW.state.day).slice(0, 2).map((n, i) => (i ? "And: " : "At breakfast, everyone is saying the same thing. ") + n.text)), { plate: "dawn", onEnd: () => { setMode("play"); GW.save(); } });
    });
  }
  // An hour with the histories: you take a desk and read, and the hour goes by in front of you.
  // Get up and it's over (most of an hour still counts); a bell ends it; and the library is not
  // always quiet
  function study() {
    const st = GW.state;
    if (GW.clock.hours() >= 21) return card("The library", ["Proctor Vane is snuffing the candles. “We close at the curfew bell, " + GW.year.houseName() + ". Not long now.”"]);
    if (GW.seat.work) { setMode("play"); return; }
    if (st.studied !== st.day) { st.studied = st.day; st.studyHours = 0; }
    const gain = st.studyHours < 2 ? 2 : 1;      // the third hour of a day sinks in less
    const learnt = (frac, bell) => {
      if (frac < 0.6) { GW.ui.toast("You close the book early", withBell("Not long enough for anything to sink in.", bell)); GW.save(); return; }
      st.studyHours++;
      st.skills.lore = Math.min(100, st.skills.lore + gain);
      GW.fx.play("coin");
      GW.ui.toast("An hour with the histories", withBell("+" + gain + " Lore (now " + st.skills.lore + ")" + (gain < 2 ? ", your eyes are tiring" : ""), bell)); GW.save();
    };
    // a desk, if there's one free; otherwise on your feet at the shelf, as before
    if (!GW.seat.current) { const s = GW.seat.find("desk", GW.player.pos) || GW.seat.find(null, GW.player.pos); if (s) GW.seat.sit(s); }
    if (!GW.seat.current) {
      let bell = null;
      return behindFade(() => { bell = api.skipTo((st.minutes + 60) % 1440); api.arrive(GW.world.current.id); }, () => { setMode("play"); learnt(1, bell); });
    }
    setMode("play");
    const ev = Math.random() < 0.6 ? studyEvent() : null;
    GW.seat.begin({ minutes: 60, pose: "read", stop: "Stop reading", done: learnt, event: ev, eventAt: 15 + Math.random() * 30 });
    GW.ui.hint("You open the book. An hour, if nothing interrupts.\nPush the stick to get up.", 3.5);
  }
  // something that happens while you're reading. Returns a function that plays it (a scene: the clock
  // waits, and you go on reading afterwards), or null
  function studyEvent() {
    const E = GW.lines.say.study, T = GW.talk, live = GW.cast.students.filter(s => !s.dead);
    const pick = (l, st) => GW.say.pick(l, st);
    const scene = (lines, after) => () => {
      T.scene({});
      const step = (i) => i < lines.length ? T.say(null, lines[i], () => step(i + 1)) : (after ? after() : T.closeScene());
      step(0);
    };
    const deck = [];
    // two voices behind the stacks: you learn how things stand between them
    // (two who are both in the library with you)
    const pairs = GW.say.overhearPairs();
    if (pairs.length) deck.push(() => {
      const [s, o, kind] = pick(pairs), word = kind === "sweetheart" ? "Secretly in love with " : kind === "friend" ? "Friends with " : "Rivals with ";
      return scene([GW.say.overheard(kind, s, o)], () => {
        GW.bonds.note(s.id, word + o.full + "."); GW.bonds.note(o.id, word + s.full + ".");
        GW.ui.toast("Overheard", s.first + " and " + o.first + ": written in your journal");
        T.closeScene();
      });
    });
    // a proctor reads over your shoulder
    deck.push(() => scene([pick(GW.state.blood.bloody === GW.state.day ? E.proctorBlood : E.proctor)], () => {
      if (GW.state.blood.bloody !== GW.state.day) { GW.state.merit += 1; GW.ui.toast("+1 merit", "Seen at your books"); }
      T.closeScene();
    }));
    // something written in the margin
    deck.push(() => scene([pick(E.margin)], () => {
      const k = Math.random() < 0.5 ? "guile" : "lore";
      GW.state.skills[k] = Math.min(100, GW.state.skills[k] + 1);
      GW.ui.toast("A note in the margin", "+1 " + S().SKILL_NAMES[k]);
      T.closeScene();
    }));
    // a friend leaves a note on your page; an enemy sweeps your books to the floor
    const friend = live.filter(s => T.bond(s.id).met && T.bond(s.id).aff >= 3), foe = live.filter(s => T.bond(s.id).met && T.bond(s.id).aff <= -3 && (T.bond(s.id).fear || 0) < 5);
    if (friend.length) deck.push(() => { const s = pick(friend), b = T.bond(s.id); return scene([GW.say.sub(pick(E.note, s), s)], () => { b.trust = GW.clamp((b.trust || 0) + 1, -10, 10); GW.bonds.remember(s.id, "Left you a note in the library."); T.closeScene(); }); });
    if (foe.length) deck.push(() => {
      const s = pick(foe), b = T.bond(s.id), who = { title: s.full, sub: "House " + GW.cast.house(s).name, css: GW.cast.house(s).css, id: s.id };
      return () => {
        T.scene({ cast: [s.id] });
        T.say(null, GW.say.sub(E.sweep, s), () => T.say(who, GW.say.sub(pick(E.sweepSay), s), () => T.offer([
          { label: "Pick them up and say nothing", fn: () => { GW.bonds.remember(s.id, "Knocked your books down. You let it go."); T.closeScene(); } },
          { label: "Stand up", fn: () => {
            const ok = GW.state.skills.nerve + Math.random() * 20 > s.skills.nerve + 8;
            T.say(null, GW.say.sub(ok ? E.sweepWin : E.sweepLose, s), () => {
              if (ok) { b.fear = GW.clamp((b.fear || 0) + 2, 0, 10); GW.ui.toast(s.first + " backs off", "Afraid of you"); }
              else { GW.state.merit -= 1; GW.ui.toast("−1 merit", "Noise in the library"); }
              GW.bonds.remember(s.id, ok ? "Knocked your books down. You stood up, and {he} left." : "Knocked your books down. The Archivist blamed you.");
              T.closeScene();
            });
          } },
        ])));
      };
    });
    return pick(deck)();
  }
  api.fade = (work, after) => behindFade(work, after);
  function practise() {
    if (GW.clock.blockIndex(GW.state.minutes) === S().B.curfew) {
      setMode("card"); GW.ui.openCard("", ["Not at night. The clash would wake the proctors."], { onEnd: () => setMode("play") });
      return;
    }
    setMode("lesson");
    GW.ui.show("hud", false);
    GW.player.hold("spar");
    GW.games.start("blade", {
      skill: GW.state.skills.blade, practice: true, title: "Practice", sub: "The dummies don't hit back. Pretend they do.",
      onDone: (score) => {
        const gain = S().practise("blade", score);
        GW.player.hold(null);
        GW.ui.show("hud", true);
        let bell = null;
        behindFade(() => { bell = api.skipTo((GW.state.minutes + 30) % 1440); }, () => {
          setMode("play"); GW.ui.toast("Half an hour at the dummies", withBell("+" + gain + " Blade (now " + GW.state.skills.blade + ")", bell)); GW.save();
          GW.idle.practised(score);
        });
      },
    });
  }
  api.caught = function () {
    setMode("card");
    GW.ui.setAct(null);
    GW.ui.buzz([80, 60, 80]);
    GW.fx.play("dread"); GW.fx.shake(0.45); GW.fx.flash("#fff3c4", 0.55); GW.fx.pulse();
    const v = GW.bonds.call("vouch");
    const lines = ["A lantern swings up into your face."];
    if (v && v.kept) {
      lines.push("“Out of bounds, " + GW.year.houseName() + ".” Before you can answer, " + v.st.full + " is there, sleepy and cross: you were with " + GW.say.pro(v.st).him + ", " + GW.say.pro(v.st).he + " lost track of the time, it won't happen again.",
        "The mask looks from one of you to the other for a long moment. “Bed. Both of you.” Nothing is noted.");
    } else {
      GW.state.merit -= 8;
      if (v) lines.push("“Out of bounds, " + GW.year.houseName() + ".” You give " + v.st.first + "'s name. They fetch " + v.st.first + ", who has never seen you after curfew in " + (v.st.gender === "f" ? "her" : v.st.gender === "m" ? "his" : "their") + " life.",
        "“Noted.” −8 merit.");
      else lines.push("“Out of bounds, " + GW.year.houseName() + ".” The mask doesn't move when it speaks. “Noted.” −8 merit.");
    }
    if (GW.state.blood.knife === "carried") {
      GW.state.blood.knife = "trunk";
      if (GW.state.blood.knifeBloody) { GW.state.merit -= 6; lines.push(BL().caughtBloodyKnife); GW.state.blood.seen.push({ id: -1, day: GW.state.day, staff: true }); }
      else { GW.state.merit -= 3; lines.push(BL().caughtKnife); }
    }
    lines.push("You are walked back to your room and the door is shut on you.");
    GW.ui.openCard("Caught", lines, { plate: "caught", onEnd: () => behindFade(() => { api.arrive("room"); GW.player.place(-0.5, 1.6, Math.PI); GW.cam.snap(); }) });
  };

  // ---------- Each frame: the task line, the marker, the eye ----------
  const proj = new THREE.Vector3();
  api.update = function (dt, camera) {
    taskT -= dt;
    const playing = GW.mode() === "play";
    if (taskT <= 0) {
      taskT = 0.3;
      const t = S().task();
      if (t.text !== lastTask) { el["clock-task"].textContent = t.text; lastTask = t.text; }
      el["clock-task"].classList.toggle("urgent", !!t.urgent);
      // what's hanging over you
      // (the worst of it; the rest is a tap on the clock away)
      const ds = GW.now.dangers(), warn = ds.length ? ds[0][0] : "", key = warn + "|" + ds.length;
      if (key !== lastWarn) {
        lastWarn = key;
        const w = el["clock-warn"]; w.textContent = warn;
        if (ds.length > 1) { const m = document.createElement("span"); m.className = "more"; m.textContent = "+" + (ds.length - 1); w.appendChild(m); }
        GW.ui.show("clock-warn", !!warn);
      }
      api.target = null;
      const P = GW.world.current;
      if (t.place && t.place !== P.id) {
        // the door that leads that way
        const d = P.doors.find(d => d.to === t.place) || P.doors.find(d => d.to === "quad") || P.doors.find(d => d.to === "dorm");
        if (d) api.target = { x: d.x, y: 2.6, z: d.z };
        if (P.id === "dorm" && t.place === "room") { const m = P.doors.find(d => d.to === "room"); if (m) api.target = { x: m.x, y: 2.4, z: m.z }; }
      } else if (t.lesson && P.join) {
        const sub = S().SUBJECT[t.lesson], J = P.join[sub.act === "desk" ? "lesson" : sub.act];
        if (J) api.target = { x: J.x, y: 2.3, z: J.z };
      }
    }
    const m = el.marker;
    if (api.target && playing) {
      proj.set(api.target.x, api.target.y, api.target.z).project(camera);
      let x = proj.x, y = proj.y;
      if (proj.z > 1) { x = -x; y = -y; }                     // behind you: the projection comes out mirrored
      const on = proj.z < 1 && Math.abs(x) < 0.94 && Math.abs(y) < 0.94;
      if (!on) {
        // off screen: sit on the edge, pointing the way
        const k = 0.9 / Math.max(Math.abs(x), Math.abs(y), 1e-3);
        x *= k; y *= k;
        y = Math.min(y, 0.55);                                // below the clock and the buttons
        m.style.rotate = Math.round(Math.atan2(-proj.y * (proj.z > 1 ? -1 : 1), proj.x * (proj.z > 1 ? -1 : 1)) * 180 / Math.PI - 90) + "deg";
      } else m.style.rotate = "0deg";
      m.classList.toggle("edge", !on);
      m.style.visibility = "visible";
      m.style.translate = Math.round((x + 1) / 2 * innerWidth) + "px " + Math.round((1 - y) / 2 * innerHeight) + "px";
    } else m.style.visibility = "hidden";
    // your knife, when it's on you
    const kb = GW.state.blood, armed = !!kb && kb.knife === "carried" && playing;
    el["btn-knife"].classList.toggle("hidden", !armed);
    if (armed) el["btn-knife"].classList.toggle("bloody", !!kb.knifeBloody);
    // the proctors' eye
    const oob = S().outOfBounds(GW.world.current.id, GW.state.minutes) && playing;
    el.seen.classList.toggle("hidden", !oob);
    if (oob) {
      el["seen-fill"].style.width = Math.round(GW.staff.suspicion * 100) + "%";
      el.seen.classList.toggle("hot", GW.staff.suspicion > 0.05);
    }
  };
  return api;
})();
