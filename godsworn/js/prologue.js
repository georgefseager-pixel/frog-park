// ============================================================
// prologue.js — the first day: a reason to walk somewhere, and someone to hate
// ============================================================
// The year arrives on the first afternoon, and there are no lessons until the
// next morning. So that the first minutes aren't spent wandering:
//   0  one of your cousins comes over to meet you, and says where to go
//   1  find your room, where somebody has left a note on your pillow
//   2  the welcome supper at the dusk bell: the Provost's address, a rival
//      who mocks your house in front of the whole hall, and a cup that comes
//      down the table to you
//   3  the evening: meet the year
//   9  done
// A year begun before this existed (or a save past the first day) skips it.

GW.prologue = (function () {
  const api = {};
  const S = () => GW.state.prologue;
  const T = () => GW.talk;
  const K = () => GW.talk.kit;
  const L = () => GW.lines.prologue;
  const by = (id) => GW.cast.byId[id];
  const has = (st, t) => st.traits.indexOf(t) >= 0;
  const SUPPER = 18 * 60, LATE = 18 * 60 + 40;
  const FIRST_NIGHT = 12;            // the bar for the first night's checks: your best skill should clear it
  const skill = (k) => " (" + GW.school.SKILL_NAMES[k] + " " + GW.state.skills[k] + ")";
  let since = 0, tries = 0, nextTry = 0, going = false;

  api.init = function () {
    const s = GW.state;
    if (!s.prologue) s.prologue = { step: s.day > 1 || (s.arrived && s.minutes >= SUPPER) ? 9 : 0 };
    since = 0; tries = 0; nextTry = 0; going = false;
  };
  api.on = () => S() && S().step < 9 && GW.state.day === 1;

  // ---------- Who ----------
  // the cousin who comes to meet you: the warmest of them
  api.greeter = function () {
    const kin = GW.cast.students.filter(st => st.house === GW.cast.PLAYER_HOUSE && !st.dead);
    const warm = (st) => (has(st, "kind") ? 3 : 0) + (has(st, "cheerful") ? 2 : 0) + (has(st, "charming") ? 2 : 0) - (has(st, "cruel") ? 3 : 0) - (has(st, "brooding") ? 1 : 0);
    kin.sort((p, q) => warm(q) - warm(p) || p.id - q.id);
    return kin.length ? kin[0].id : null;
  };
  // whoever mocks you at supper: someone from a house at odds with yours, the cruellest of them
  function rival() {
    const me = GW.cast.PLAYER_HOUSE;
    const mean = (st) => (has(st, "cruel") ? 4 : 0) + (has(st, "proud") ? 3 : 0) + (has(st, "ambitious") ? 2 : 0) + (has(st, "reckless") ? 1 : 0) - (has(st, "kind") ? 4 : 0) - (has(st, "timid") ? 4 : 0);
    const pool = GW.cast.students.filter(st => !st.dead && st.house !== me);
    pool.sort((p, q) => (mean(q) - 3 * GW.cast.feeling(me, q.house)) - (mean(p) - 3 * GW.cast.feeling(me, p.house)) || p.id - q.id);
    return pool[0];
  }
  // and whoever speaks up for you: someone kind, from a friendly house
  function defender(not) {
    const me = GW.cast.PLAYER_HOUSE;
    const nice = (st) => (has(st, "kind") ? 4 : 0) + (has(st, "cheerful") ? 2 : 0) + (has(st, "reckless") ? 1 : 0) - (has(st, "cruel") ? 5 : 0) - (has(st, "timid") ? 2 : 0) + 2 * GW.cast.feeling(me, st.house);
    const pool = GW.cast.students.filter(st => !st.dead && st.house !== me && st.id !== not && st.house !== by(not).house);
    pool.sort((p, q) => nice(q) - nice(p) || p.id - q.id);
    return pool[0];
  }
  api.rival = () => S() && S().rival != null ? S().rival : null;

  // ---------- The line under the clock ----------
  api.task = function () {
    if (!api.on()) return null;
    const s = S(), m = GW.state.minutes, here = GW.world.current.id;
    if (s.step <= 1 && m < SUPPER) return here === "room" ? null : { text: "Find your room · the dormitory, east cloister", place: "room" };
    if (s.step <= 2) return m < SUPPER ? { text: "The welcome supper at the dusk bell · the Great Hall", place: "hall" }
      : { text: "The welcome supper · the Great Hall · now", place: "hall", urgent: true };
    if (s.step === 3 && GW.clock.blockIndex(m) === GW.school.B.evening) {
      const n = metToday();
      if (n < 3) return { text: "Your time is your own · meet the year (" + n + "/3)", place: null };
    }
    return null;
  };
  function metToday() {
    let n = 0;
    for (const id in GW.state.bonds) { const b = GW.state.bonds[id]; if (b.met && b.metDay === 1 && +id !== S().rival && +id !== S().defender) n++; }
    return n;
  }

  // ---------- Each frame ----------
  api.update = function (dt) {
    if (!api.on() || GW.mode() !== "play" || GW.ui.cardOpen() || T().active || T().inScene()) return;
    const s = S(), m = GW.state.minutes, here = GW.world.current.id;
    since += dt;
    // 0: a cousin comes over, once you've had a moment to look about
    if (s.step === 0) {
      if (m >= SUPPER) { s.step = 2; return; }
      if (since < 7) return;
      const id = api.greeter(), a = GW.people.actors.find(x => x.id === id && x.model && !(x.hidden > 0));
      if (a && !a.approach && tries < 3 && since >= nextTry) {
        a.approach = "welcome"; a.approachT = 0; a.seated = false; a.path = []; a.apBest = undefined;
        tries++; nextTry = since + 32;
        GW.people.cooldown(60);
      }
      if ((!a && since > 20) || (tries >= 3 && since >= nextTry)) {
        s.step = 1;
        GW.ui.toast("Find your room", "The dormitory door is in the east cloister.");
      }
      return;
    }
    // 3: the evening: three new faces
    if (s.step === 3 && !s.met3 && metToday() >= 3) {
      s.met3 = true;
      GW.ui.toast("You've begun to know the year", "Your journal keeps everyone you meet");
    }
    // 1: your room, and the note
    if (s.step === 1 && here === "room") { note(); return; }
    // 2: supper
    if (s.step <= 2 && m >= SUPPER && !going) {
      if (here === "hall") { going = true; return go(supper); }
      if (m >= LATE) {
        going = true;
        GW.ui.toast("A proctor finds you", "The Provost does not wait.");
        return go(supper);
      }
    }
  };

  // ---------- 0: the cousin ----------
  api.openers = {
    welcome(a) {
      const st = a.st, b = T().bond(a.id), W = L().welcome;
      b.approached = GW.state.day;
      a.introduced = true;
      if (!b.met) { b.met = true; b.metDay = GW.state.day; }
      S().step = 1;
      const after = (text) => K().speak(a, K().fill(text, st), () => K().speak(a, K().fill(W.where, st), () => {
        K().end();
        GW.ui.toast("Find your room", "Follow the ▼ marker");
        GW.save();
      }));
      K().speak(a, K().fill(W.hello, st), () => K().speak(a, K().fill(W.stakes, st), () => K().choose([
        { label: W.warm.label, fn: () => K().speak(null, W.warm.say, () => { K().shift(a, 2, { trust: 1 }); GW.bonds.remember(a.id, W.warm.mem); after(W.warm.reply); }) },
        { label: W.cool.label, fn: () => K().speak(null, W.cool.say, () => { GW.bonds.remember(a.id, W.cool.mem); after(W.cool.reply); }) },
        { label: W.bold.label, fn: () => K().speak(null, W.bold.say, () => { K().shift(a, -1); GW.bonds.remember(a.id, W.bold.mem); after(W.bold.reply); }) },
      ])));
    },
  };

  // ---------- 1: the note ----------
  function note() {
    const s = S();
    s.step = 2; s.note = true;
    GW.setMode("card");
    GW.fx.play("page");
    GW.ui.openCard("Your room", L().room, { onEnd: () => { GW.setMode("play"); GW.ui.toast("Supper at the dusk bell", "The Great Hall, across the quad"); GW.save(); } });
  }

  // ---------- 2: the welcome supper ----------
  function go(then) {
    const from = GW.world.current.id;
    GW.day.behindFade(() => {
      if (from !== "hall") GW.day.arrive("hall", from, null);
      GW.player.place(1.8, 3.5, Math.PI); GW.cam.snap();
      GW.cam.dist = 6.2; GW.cam.pitch = 0.34;          // down the length of the hall, over the tables
    }, () => { going = false; then(); });
  }
  function supper() {
    const s = S();
    s.step = 3;
    const R = rival(), D = defender(R.id), P = L().supper;
    s.rival = R.id; s.defender = D.id;
    const PROVOST = { title: "The Provost", sub: "the Great Hall, the first night", css: "#c9a35a" };
    const sp = (st) => ({ id: st.id, title: st.full, sub: "House " + GW.cast.house(st).name, css: GW.cast.house(st).css });
    const fill = (t, o) => K().fill(t, R, o);
    const rb = T().bond(R.id), db = T().bond(D.id);
    if (!rb.met) { rb.met = true; rb.metDay = 1; }
    T().scene({});
    // the camera stands back over your shoulder, looking down the hall to the high table
    const p = GW.player.pos;
    GW.camera.position.set(p.x + 1.1, p.y + 3.1, p.z + 4.4);
    GW.camera.lookAt(p.x - 0.6, p.y + 1.2, p.z - 9);
    const lines = P.provost.slice();
    const say = (i, next) => i >= lines.length ? next() : T().say(PROVOST, lines[i], () => say(i + 1, next));
    say(0, () => T().say(null, P.hush, () => T().say(sp(R), fill(P.taunt[GW.cast.PLAYER_HOUSE === "halloran" ? 0 : 1]), () => {
      const won = (skill, text, more) => {
        GW.state.merit += 2;
        rb.aff = GW.clamp(rb.aff - 3, -10, 10); if (more && more.fear) rb.fear = GW.clamp((rb.fear || 0) + more.fear, 0, 10);
        GW.bonds.record("stoodUp", R.id);
        GW.bonds.remember(R.id, P.memWon);
        news(fill(P.newsWon));
        T().say(sp(R), fill(text), () => T().say(null, P.laughWith + "  +2 merit.", () => defend("won")));
      };
      const lost = (text) => {
        GW.state.merit -= 1;
        rb.aff = GW.clamp(rb.aff - 2, -10, 10);
        GW.bonds.record("humbled", R.id);
        GW.bonds.remember(R.id, P.memLost);
        T().say(sp(R), fill(text), () => defend("lost"));
      };
      const tryIt = (skill, win, lose, more) => {
        const c = K().check(skill, FIRST_NIGHT);
        GW.ui.toast(c.ok ? "It lands" : "It falls flat", c.text);
        if (c.ok) won(skill, win, more); else lost(lose);
      };
      T().offer([
        { label: fill(P.smile.label) + skill("grace"), fn: () => T().say(null, fill(P.smile.say), () => tryIt("grace", P.smile.win, P.smile.lose)) },
        { label: fill(P.cut.label) + skill("guile"), fn: () => T().say(null, fill(P.cut.say), () => tryIt("guile", P.cut.win, P.cut.lose)) },
        { label: fill(P.stare.label) + skill("nerve"), fn: () => T().say(null, fill(P.stare.say), () => tryIt("nerve", P.stare.win, P.stare.lose, { fear: 2 })) },
        { label: P.let.label, small: true, fn: () => T().say(null, fill(P.let.say), () => { rb.aff = GW.clamp(rb.aff - 1, -10, 10); GW.bonds.remember(R.id, P.memLet); defend("let"); }) },
      ]);
    })));

    // someone speaks up for you, if you needed it
    // someone speaks up for you, or, if you didn't need it, is glad you didn't
    function defend(how) {
      if (!db.met) { db.met = true; db.metDay = 1; }
      db.aff = GW.clamp(db.aff + (how === "won" ? 3 : 2), -10, 10);
      GW.bonds.remember(D.id, how === "won" ? P.memCheered : P.memDefend);
      const said = how === "won" ? P.cheer : P.defend, after = how === "won" ? P.cheerAfter : how === "lost" ? P.defendAfter : P.defendLet;
      T().say(sp(D), K().fill(said, D, R), () => T().say(null, K().fill(after, D, R), cup));
    }
    // and the cup
    function cup() {
      T().say(null, P.cup + (s.note ? "\n\n" + P.cupNote : ""), () => T().offer([
        { label: P.drink.label + skill("nerve"), fn: () => {
          const c = K().check("nerve", FIRST_NIGHT);
          if (c.ok) { GW.state.merit += 3; GW.ui.toast("+3 merit", c.text); T().say(null, P.drink.win, close); }
          else { GW.state.merit -= 1; rb.aff = GW.clamp(rb.aff - 1, -10, 10); GW.ui.toast("−1 merit", c.text); T().say(null, fill(P.drink.lose), close); }
        } },
        { label: K().fill(P.pass.label, R), fn: () => {
          GW.state.merit += 2;
          rb.aff = GW.clamp(rb.aff - 2, -10, 10);
          GW.bonds.record("stoodUp", R.id);
          news(fill(P.newsCup));
          GW.ui.toast("+2 merit", fill(P.pass.toast));
          T().say(null, fill(P.pass.say), close);
        } },
        { label: P.pour.label, small: true, fn: () => T().say(null, P.pour.say, close) },
      ]));
    }
    function close() {
      T().say(null, P.after, () => {
        GW.bonds.note(R.id, P.noteRival);
        GW.ui.toast(R.first + " will not forget tonight", "Written in your journal");
        T().closeScene(); GW.save();
      });
    }
  }
  function news(text) { GW.state.social.news.push({ day: GW.state.day, text, ids: [] }); }

  return api;
})();
