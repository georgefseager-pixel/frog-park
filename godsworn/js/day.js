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
  let el = {}, taskT = 0, lastTask = "", oobHinted = false;
  const setMode = (m) => GW.setMode(m);
  const S = () => GW.school;

  api.init = function () {
    for (const id of ["clock-task", "marker", "seen", "seen-fill"]) el[id] = document.getElementById(id);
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
      work();
      GW.ui.fade(false);
      GW.input.clear();
      if (after) after(); else setMode("play");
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
    behindFade(() => api.arrive(it.to, from, it.door));
  };

  // ---------- What's in reach ----------
  // a lesson you could take your place in, here and now
  api.joinable = function (pos) {
    const st = GW.state, block = GW.clock.blockIndex(st.minutes);
    const lesson = S().myLesson(st.day, block);
    if (!lesson || S().attended(st.day, block)) return null;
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
    setMode("card");
    GW.ui.openCard(it.title, it.lines, { onEnd: () => {
      GW.state.seen[it.id] = true; setMode("play"); GW.input.clear(); GW.save();
      if (it.action === "standing") api.openStanding();
    } });
  };
  api.openStanding = function () { setMode("journal"); GW.journal.show("standing"); };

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
    st.minutes = target;
    return rang;
  };
  const withBell = (note, bell) => note + (bell ? " · " + bell.toll + ": " + bell.note : "");

  // ---------- Bells ----------
  api.onBell = function (bell, quiet) {
    const st = GW.state, block = GW.clock.blockIndex(st.minutes), B = S().B;
    const notes = [];
    // the lesson that just ended: were you there?
    const prev = (block + 6) % 7;
    const missed = S().checkMissed(st.day, prev);
    if (missed) notes.push("Absent from " + missed.name + ". −5 merit.");
    if (block === B.dawn) {
      S().tally();
      notes.push("The Standing is redrawn: you are " + ordinal(S().myRank()) + " of " + (GW.cast.students.length + 1) + ".");
    }
    const lesson = S().myLesson(st.day, block);
    if (lesson) { const sub = S().SUBJECT[lesson]; notes.push(sub.name + ", in " + S().PLACE_NAMES[sub.place] + "."); }
    if (block === B.curfew && ["hall", "library", "school"].indexOf(GW.world.current.id) >= 0 && !quiet) {
      // the rooms are cleared at curfew
      const from = GW.world.current.id;
      setTimeout(() => {
        setMode("card");
        GW.ui.openCard("", ["A proctor at the door, lantern raised. “Out. All of you. Curfew.”"], { onEnd: () => behindFade(() => api.arrive("quad", from, null)) });
      }, 300);
    }
    if (!quiet) { GW.ui.toast(bell.toll, notes.length ? notes.join(" ") : bell.note); GW.ui.buzz([40, 90, 40]); }
    else if (missed) GW.ui.toast("Absent", "From " + missed.name + ". −5 merit.");
    GW.save();
  };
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
      GW.ui.openCard(sub.name, ["The master doesn't look up. “Too late, Halloran. Absent is noted.”"], { onEnd: () => setMode("play") });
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
    if (late) lines.unshift("You slip in late. Every mask in the room turns to look at you, then the master's does. “Halloran. How good of you.”");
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
            GW.ui.toast(next.toll, next.note);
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
      GW.ui.openCard("Day " + GW.state.day, [
        GW.rng(GW.state.day * 17)() < 0.5 ? "You sleep badly. Someone walks the corridor at three, slowly, stopping at each door." : "You sleep like the dead, which here is not a figure of speech.",
        "The dawn bell. The Standing has been redrawn on the notice board: you are " + ordinal(rank) + " of " + (GW.cast.students.length + 1) + ".",
      ], { onEnd: () => { setMode("play"); GW.save(); } });
    });
  }
  function study() {
    let bell = null;
    behindFade(() => {
      bell = api.skipTo((GW.state.minutes + 60) % 1440);
      GW.state.skills.lore = Math.min(100, GW.state.skills.lore + 2);
      api.arrive(GW.world.current.id);
    }, () => { setMode("play"); GW.ui.toast("An hour with the histories", withBell("+2 Lore (now " + GW.state.skills.lore + ")", bell)); GW.save(); });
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
    GW.state.merit -= 8;
    GW.ui.openCard("Caught", [
      "A lantern swings up into your face.",
      "“Out of bounds, Halloran.” The mask doesn't move when it speaks. “Noted.” −8 merit.",
      "You are walked back to your room and the door is shut on you.",
    ], { onEnd: () => behindFade(() => { api.arrive("room"); GW.player.place(-0.5, 1.6, Math.PI); GW.cam.snap(); }) });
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
      const on = proj.z < 1 && Math.abs(proj.x) < 1.1 && Math.abs(proj.y) < 1.1;
      m.style.visibility = on ? "visible" : "hidden";
      if (on) m.style.transform = "translate(" + Math.round((proj.x + 1) / 2 * innerWidth) + "px," + Math.round((1 - proj.y) / 2 * innerHeight) + "px) translate(-50%,-50%)";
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
