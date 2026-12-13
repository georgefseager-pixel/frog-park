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
    for (const id of ["clock-task", "clock-warn", "marker", "seen", "seen-fill"]) el[id] = document.getElementById(id);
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
    setTimeout(() => {
      // whatever's happening, you're on your feet for it
      try { if (GW.seat.current) GW.seat.stand(); work(); if (GW.remember) GW.remember(); }      // so a save never pairs one place with another's position
      finally {
        GW.ui.fade(false);
        GW.input.clear();
        if (after) after(); else setMode("play");
      }
    }, 650);
  }
  api.behindFade = behindFade;
  api.goThrough = function (it) {
    if (!S().isOpen(it.to, GW.state.minutes)) {
      setMode("card");
      GW.ui.openCard(it.title || "Locked", it.lines, { onEnd: () => setMode("play") });
      return;
    }
    const from = GW.world.current.id;
    GW.fx.play("door");
    behindFade(() => api.arrive(it.to, from, it.door));
  };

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
    if (it.action === "plant") return plant();
    if (it.action === "search") return search();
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
    if (st.cakeAt === k) return card("Honey cakes", ["The kitchen boy is watching you now. One a meal, his look says."]);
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
    const was = GW.blood.wash();
    if (!was) return card("", [BL().washClean]);
    behindFade(() => { api.skipTo((GW.state.minutes + 15) % 1440); }, () => card("", [BL().washed].concat(api.takeSkipped())));
  }
  function brew() {
    const no = GW.blood.brew();
    if (no) return card("Poisons & Remedies", BL().herbals.concat([no]));
    let bell = null;
    behindFade(() => { bell = api.skipTo((GW.state.minutes + 60) % 1440); }, () => {
      card("Poisons & Remedies", [BL().brewed, withBell("An hour gone.", bell)]);
    });
  }
  function plant() {
    if (!GW.blood.canPlant()) { setMode("play"); return; }
    const P = GW.world.current, here = GW.player.pos;
    // the doors you're standing among
    const near = GW.cast.students.filter(st => !st.dead && P.roomDoor && P.roomDoor(st.id)).map(st => ({ st, d: P.roomDoor(st.id) }))
      .sort((p, q) => Math.abs(p.d.z - here.z) - Math.abs(q.d.z - here.z)).slice(0, 5);
    const T = GW.talk;
    T.scene({});
    T.say(null, BL().plantAsk, () => T.offer(near.map(n => ({ label: n.st.full + "'s door", fn: () => {
      GW.blood.plant(n.st.id);
      T.say(null, BL().planted.replace("{s}", n.st.first), () => T.closeScene());
    } })).concat([{ label: "Not yet", small: true, fn: () => T.closeScene() }])));
  }

  // whose rooms are empty now (and not searched today)
  function emptyRooms() {
    const P = GW.world.current, here = GW.player.pos, st = GW.state, blk = GW.clock.blockIndex(st.minutes);
    if (P.id !== "dorm" || blk === S().B.curfew || blk === S().B.dawn) return [];
    const done = (GW.state.hearts.searched = GW.state.hearts.searched || {});
    return GW.cast.students.filter(s => !s.dead && P.roomDoor && P.roomDoor(s.id) && done[s.id] !== st.day && ["dorm", "room"].indexOf(S().where(s, st.day, blk).place) < 0)
      .map(s => ({ st: s, d: P.roomDoor(s.id) })).sort((p, q) => Math.abs(p.d.z - here.z) - Math.abs(q.d.z - here.z)).slice(0, 5);
  }
  api.canSearch = () => emptyRooms().length > 0;
  function search() {
    const near = emptyRooms();
    if (!near.length) { setMode("play"); return; }
    const T = GW.talk;
    T.scene({});
    T.say(null, GW.lines.hearts.searchAsk, () => T.offer(near.map(n => ({ label: n.st.full + "'s room", fn: () => {
      T.closeScene();
      GW.state.hearts.searched[n.st.id] = GW.state.day;
      let bell = null, lines = null;
      behindFade(() => { lines = GW.hearts.search(n.st.id); bell = api.skipTo((GW.state.minutes + 20) % 1440); }, () => card("", lines.concat(bell ? [withBell("Twenty minutes gone.", bell)] : [])));
    } })).concat([{ label: "Not now", small: true, fn: () => T.closeScene() }])));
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
    if (block === B.dawn) notes.push("The Standing is redrawn: you are " + ordinal(S().myRank()) + " of " + (GW.state.board.order || []).length + ".");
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
      GW.ui.openCard("", ["A proctor at the door, lantern raised. “Out. All of you. Curfew.”"], { onEnd: () => behindFade(() => api.arrive("quad", here, null)) });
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
    guile: ["Mistress Sallow sets three cups on her desk and a red seal beside them. “A cipher is only a lie that's been organised. Watch my hands. Everyone else will be.”"],
    grace: ["The Dancing Master claps once. “A court is a battlefield with better manners. The forms, if you please. In order. Without thinking.”"],
    nerve: ["The Warden lights a single candle for each of you. “Stand your vigil. The night will try you. Do not let it see.”"],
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
      GW.ui.openCard("", ["Not yet. The bed can wait; the day isn't done with you."], { onEnd: () => setMode("play") });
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
        GW.rng(GW.state.day * 17)() < 0.5 ? "You sleep badly. Someone walks the corridor at three, slowly, stopping at each door." : "You sleep like the dead, which here is not a figure of speech.",
        "The dawn bell. The Standing has been redrawn on the notice board: you are " + ordinal(rank) + " of " + (GW.state.board.order || []).length + ".",
      ].concat(api.takeSkipped()).concat(GW.bonds.news(8).filter(n => n.day === GW.state.day).slice(0, 2).map((n, i) => (i ? "And: " : "At breakfast, everyone is saying the same thing. ") + n.text)), { onEnd: () => { setMode("play"); GW.save(); } });
    });
  }
  function study() {
    const st = GW.state;
    if (GW.clock.hours() >= 21) return card("The library", ["Proctor Vane is snuffing the candles. “We close at the curfew bell, " + GW.year.houseName() + ". Not long now.”"]);
    if (st.studied !== st.day) { st.studied = st.day; st.studyHours = 0; }
    const gain = st.studyHours < 2 ? 2 : 1;      // the third hour of a day sinks in less
    st.studyHours++;
    let bell = null;
    behindFade(() => {
      bell = api.skipTo((st.minutes + 60) % 1440);
      st.skills.lore = Math.min(100, st.skills.lore + gain);
      api.arrive(GW.world.current.id);
    }, () => { setMode("play"); GW.ui.toast("An hour with the histories", withBell("+" + gain + " Lore (now " + st.skills.lore + ")" + (gain < 2 ? ", your eyes are tiring" : ""), bell)); GW.save(); });
  }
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
      lines.push("“Out of bounds, " + GW.year.houseName() + ".” Before you can answer, " + v.st.full + " is there, sleepy and cross: you were with them, they lost track of the time, it won't happen again.",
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
    GW.ui.openCard("Caught", lines, { onEnd: () => behindFade(() => { api.arrive("room"); GW.player.place(-0.5, 1.6, Math.PI); GW.cam.snap(); }) });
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
