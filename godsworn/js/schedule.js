// ============================================================
// schedule.js — the school day: lessons, meals, curfew, and the Standing
// ============================================================
// The year is taught in two sections of four houses. Yours (Halloran,
// Ashgrave, Morrow, Thornwick) follows a five-day round of lessons, a
// morning and an afternoon each day; the other section has the same
// lessons the other way round, so the two never need the same room.
//
//   Swordcraft  (Blade)  the training ground in the quad
//   Histories   (Lore)   the schoolroom
//   Ciphers     (Guile)  the schoolroom
//   Courtesy    (Grace)  the Great Hall
//   The Vigil   (Nerve)  round the statue in the quad
//
// Meals are in the hall at dawn, midday and dusk. After the curfew bell
// you belong in your room; anywhere else is out of bounds.
//
// The Standing is the ranking of the whole year, by merit: lessons done
// well earn it, lateness, absence and being caught out of bounds cost it.
// The board is redrawn every dawn.

GW.school = (function () {
  const api = {};
  const B = { dawn: 0, morning: 1, midday: 2, afternoon: 3, dusk: 4, evening: 5, curfew: 6 };
  api.B = B;
  api.SUBJECT = {
    blade: { name: "Swordcraft", skill: "Blade", place: "quad", act: "drill", master: "the Master-at-Arms", join: "Join the drill" },
    lore: { name: "Histories", skill: "Lore", place: "school", act: "desk", master: "Master Orrin", join: "Take your seat" },
    guile: { name: "Ciphers", skill: "Guile", place: "school", act: "desk", master: "Mistress Sallow", join: "Take your seat" },
    grace: { name: "Courtesy", skill: "Grace", place: "hall", act: "grace", master: "the Dancing Master", join: "Take your place" },
    nerve: { name: "The Vigil", skill: "Nerve", place: "quad", act: "vigil", master: "the Warden", join: "Join the vigil" },
  };
  api.SKILL_NAMES = { blade: "Blade", lore: "Lore", grace: "Grace", guile: "Guile", nerve: "Nerve" };
  const ROUND = [["lore", "blade"], ["grace", "nerve"], ["guile", "blade"], ["lore", "grace"], ["nerve", "guile"]];
  api.ROUND = ROUND;
  api.PLACE_NAMES = { quad: "the quad", hall: "the Great Hall", school: "the schoolroom", library: "the library", undercroft: "the undercroft", dorm: "the dormitory", room: "your room" };
  api.LATE = 30;        // minutes after the bell you can still arrive on time
  api.SHUT = 120;       // after this you're not let in at all

  // which lesson a section has (null outside lesson blocks)
  api.lesson = function (day, block, section) {
    if (block !== B.morning && block !== B.afternoon) return null;
    if (day <= 1) return null;                                   // the day everyone arrives: no lessons yet
    if (GW.year.isTrial(day, block)) return null;                // the last afternoon of a term: the trial
    const pair = ROUND[(day - 1) % ROUND.length];
    const i = block === B.morning ? 0 : 1;
    return section === "B" ? pair[1 - i] : pair[i];
  };
  api.myLesson = (day, block) => api.lesson(day, block, "A");

  // ---------- Where everyone is ----------
  const PLAN = {   // free blocks: [place, activity, weight]
    0: [["quad", "free", 35], ["hall", "meal", 25], ["dorm", "free", 15], ["room", "", 25]],
    2: [["hall", "meal", 62], ["quad", "free", 27], ["library", "free", 11]],
    4: [["hall", "meal", 58], ["quad", "free", 30], ["library", "free", 12]],
    5: [["quad", "free", 34], ["library", "free", 15], ["dorm", "free", 18], ["hall", "free", 10], ["room", "", 23]],
  };
  // the first afternoon: the year arriving, finding their rooms, looking about
  PLAN[1] = PLAN[3] = [["quad", "free", 42], ["dorm", "free", 24], ["hall", "free", 14], ["library", "free", 8], ["room", "", 12]];
  const pickW = (r, list) => {
    let t = 0; for (const e of list) t += e[2];
    let x = r() * t;
    for (const e of list) { x -= e[2]; if (x <= 0) return e; }
    return list[list.length - 1];
  };
  // where a student is at a block: { place, act }. Friends keep together in free time.
  api.where = function (st, day, block) {
    const seed = GW.cast.seed;
    if (st.dead && (day > st.dead.day || (day === st.dead.day && (block >= st.dead.block || GW.blood.sentHome(st.dead))))) return { place: "gone", act: "" };
    if (block === B.curfew) {
      if (GW.bonds.watcher(day, block) === st.id) return { place: "quad", act: "free" };   // keeping watch for you
      // a few are out after curfew every night, up to no good
      const r = GW.rng((seed ^ (day * 7741 + st.id * 13)) >>> 0);
      return r() < (st.traits.indexOf("reckless") >= 0 || st.traits.indexOf("cunning") >= 0 ? 0.16 : 0.05) ? { place: "quad", act: "free" } : { place: "room", act: "" };
    }
    if (GW.year.isTrial(day, block)) return { place: "quad", act: "free" };   // the whole year, for the trial
    if (day === 1 && block === B.afternoon && GW.prologue.greeter() === st.id) return { place: "quad", act: "free" };   // come to meet you
    if (day === 1 && block === B.dusk) return { place: "hall", act: "meal" };   // the welcome supper
    const lesson = api.lesson(day, block, st.section);
    if (lesson) {
      const r = GW.rng((seed ^ (day * 104729 + block * 7919 + st.id * 31)) >>> 0);
      // not everyone goes. Some skip often, and a few never would
      const has = (t) => st.traits.indexOf(t) >= 0;
      const odds = has("timid") || has("bookish") || has("honest") || has("pious") ? 0.01 : has("reckless") ? 0.24 : has("brooding") || has("cunning") || has("cruel") ? 0.12 : has("ambitious") ? 0.02 : 0.06;
      // (and some hate one lesson in particular)
      const loathes = ["blade", "lore", "guile", "grace", "nerve"][(st.id * 7 + seed) % 5] === lesson && !has("bookish") && !has("honest");
      if (day > 2 && r() < odds + (loathes ? 0.22 : 0)) {
        const x = r();
        return { place: x < 0.5 ? "quad" : x < 0.75 ? "library" : "dorm", act: "free", truant: lesson, loathes };
      }
      const sub = api.SUBJECT[lesson];
      return { place: sub.place, act: sub.act, lesson };
    }
    const g = GW.cast.groupOf[st.id];
    const r = GW.rng((seed ^ (day * 15485863 + block * 7919 + g * 131)) >>> 0);
    const e = pickW(r, PLAN[block]);
    return { place: e[0], act: e[1] };
  };
  // everyone in a place at a block: [{ id, act, lesson }]
  api.present = function (place, day, block) {
    const out = [];
    for (const st of GW.cast.students) {
      if (st.dead) continue;                  // whatever the hour, the dead and the sent-home aren't about
      const w = api.where(st, day, block);
      if (w.place === place) out.push({ id: st.id, act: w.act, lesson: w.lesson });
    }
    return out;
  };

  // ---------- Doors ----------
  api.isOpen = function (place, minutes) {
    const block = GW.clock.blockIndex(minutes), day = GW.state.day;
    if (place === "quad" || place === "dorm" || place === "room" || place === "undercroft") return true;
    if (GW.state.brokeIn && GW.state.brokeIn.place === place && GW.state.brokeIn.day === day) return true;      // you picked this lock tonight
    if (GW.world.current && GW.world.current.id === place) return true;
    if (block === B.curfew) return false;
    const lessons = [api.lesson(day, block, "A"), api.lesson(day, block, "B")].filter(Boolean);
    if (place === "school") return lessons.some(l => api.SUBJECT[l].place === "school");
    if (place === "hall") return !lessons.length || lessons.some(l => api.SUBJECT[l].place === "hall");
    if (place === "library" || place === "undercroft") return true;
    return true;
  };
  api.outOfBounds = (place, minutes) => GW.clock.blockIndex(minutes) === B.curfew && place !== "dorm" && place !== "room";

  // ---------- Your lessons ----------
  const key = (day, block) => day + ":" + block;
  api.attended = (day, block) => GW.state.attend[key(day, block)];
  // what you should be doing now or next, for the line under the clock
  api.task = function () {
    const m = GW.state.minutes, day = GW.state.day, block = GW.clock.blockIndex(m);
    const now = api.myLesson(day, block);
    if (now && !api.attended(day, block)) {
      const since = m - GW.BELLS[block].at, sub = api.SUBJECT[now];
      if (since <= api.SHUT) return { lesson: now, place: sub.place, text: sub.name + " · " + api.PLACE_NAMES[sub.place] + (since > api.LATE ? " · late!" : " · now"), urgent: true };
    }
    const called = GW.director && GW.director.calling && GW.director.calling();
    if (called && block !== B.curfew) return called;
    if (block === B.curfew) return { place: "room", text: "Curfew · be in your room", urgent: true };
    if (GW.year.isTrial(day, block) && !GW.year.trialDone(day)) return { place: "quad", text: "The trial · the quad · now", urgent: true };
    // the next lesson today
    for (const b of [B.morning, B.afternoon]) {
      if (b <= block) continue;
      const l = api.myLesson(day, b);
      if (l) return { text: "Next: " + api.SUBJECT[l].name + " at the " + GW.BELLS[b].name.toLowerCase() + " bell", place: null };
    }
    const pro = GW.prologue.task();
    if (pro) return pro;
    if (day <= 1 && block <= B.afternoon) return { text: "Settle in · lessons begin tomorrow", place: null };
    if (block === B.dusk || block === B.midday || block === B.dawn) return { text: "The hall is serving", place: null };
    return { text: "Your time is your own", place: null };
  };

  // the result of a lesson you took: score 0..1. Returns { gain, merit }
  api.finishLesson = function (subject, score, late) {
    const s = GW.state, k = key(s.day, GW.clock.blockIndex(s.minutes));
    const gain = Math.round(2 + score * 6) - (late ? 1 : 0);
    let merit = Math.round(score * 10) + (late ? -2 : 2);
    // bought answers (events.js): they help, unless the master notices the same answers twice
    if (s.answers && s.answers.subject === subject) {
      const seen = Math.random() < 0.3;
      merit += seen ? -6 : 4;
      GW.ui.toast(seen ? "−6 merit" : "+4 merit", seen ? "The master has seen those answers before, word for word" : "The bought answers were good");
      s.answers = null;
    }
    s.skills[subject] = Math.min(100, s.skills[subject] + gain);
    s.merit += merit;
    s.attend[k] = late ? "late" : "done";
    return { gain, merit };
  };
  api.practise = function (skill, score) {
    const gain = Math.round(1 + score * 2.5);
    GW.state.skills[skill] = Math.min(100, GW.state.skills[skill] + gain);
    return gain;
  };
  // after the bell: did you miss the lesson that just ended?
  api.checkMissed = function (day, block) {
    const l = api.myLesson(day, block);
    if (!l || api.attended(day, block)) return null;
    // a friend answering your name at roll call
    const cover = GW.bonds.call("cover");
    if (cover && cover.kept) { GW.state.attend[key(day, block)] = "covered"; return Object.assign({ cover }, api.SUBJECT[l]); }
    GW.state.attend[key(day, block)] = "absent";
    GW.state.merit -= 5;
    return Object.assign({ cover }, api.SUBJECT[l]);
  };

  // ---------- The Standing ----------
  // how a student did in a lesson: their skill, the day's luck, their temper
  // Balanced (Phase 9) so that a player who does about as well as an "adequate"
  // verdict sits mid-table, the cull takes those who do poorly or stay away,
  // and nobody has to be perfect: the year averages about 0.4 at the start
  // and 0.55 by the end, spread by talent and the day's luck.
  // drive: some students work, some coast, all year (from the seed, so it
  // spreads the Standing out rather than bunching everyone in the middle)
  const drive = (st) => st.drive != null ? st.drive : (st.drive = (GW.rng((GW.cast.seed ^ (st.id * 7919 + 13)) >>> 0)() - 0.5) * 0.36);
  // (Rebalanced after play: the lesson games are easy to do well in, so the year has to be good
  // too. The middle of the year is "adequate to well done"; the best few are excellent most days,
  // and being first means out-working them, not just turning up.)
  function npcScore(st, subject, r) {
    return GW.clamp(0.47 + st.skills[subject] / 100 * 0.45 + drive(st) * 2.3 + (r() - 0.5) * 0.3, 0, 1);
  }
  const npcGrowth = (sc) => Math.round(1.5 + sc * 3.5);
  api.npcScore = npcScore;
  const has = (st, t) => st.traits.indexOf(t) >= 0;
  // One lesson block for everyone else: merit won in the lesson (or lost by staying away), and after
  // the day's last lesson, whatever else they did with their day: commended, noted, caught out.
  // Settled when the bell ends the lesson, so the board moves through the day as yours does.
  function settleBlock(d, b) {
    const s = GW.state, k = d + ":" + b;
    s.settled = s.settled || {};
    if (s.settled[k]) return;
    s.settled[k] = true;
    for (const kk in s.settled) if (+kk.split(":")[0] < d - 2) delete s.settled[kk];
    let told = false;
    for (const st of GW.cast.students) {
      if (st.dead && (st.dead.day < d || (st.dead.day === d && st.dead.block <= b))) continue;
      const l = api.lesson(d, b, st.section);
      if (l) {
        const r = GW.rng((GW.cast.seed ^ (d * 92821 + b * 31 + st.id * 7)) >>> 0);
        if (api.where(st, d, b).lesson) {
          const sc = npcScore(st, l, r);
          s.merits[st.id] = (s.merits[st.id] || 0) + Math.round(sc * 10) + 2;
          st.skills[l] = Math.min(100, st.skills[l] + npcGrowth(sc));
        } else s.merits[st.id] = (s.merits[st.id] || 0) - 5;
      }
      if (b !== B.afternoon || d <= 1) continue;
      // their own conduct, good and bad
      const c = GW.rng((GW.cast.seed ^ (d * 15733 + st.id * 389 + 5)) >>> 0), x = c();
      const wild = has(st, "reckless") || has(st, "cunning") || has(st, "cruel"), good = has(st, "kind") || has(st, "honest") || has(st, "pious") || has(st, "ambitious");
      let m = 0, why = null;
      if (x < (wild ? 0.11 : 0.04)) { m = -8; why = "caught"; }
      else if (x < (wild ? 0.2 : 0.1)) { m = -3; why = "noted"; }
      else if (x > (good ? 0.86 : 0.93)) { m = 4; why = "commended"; }
      else if (x > 0.985 - (has(st, "proud") || has(st, "ambitious") ? 0.03 : 0)) { m = 6; why = "prize"; }
      if (!m) continue;
      // (commended or given a prize in a lesson they never sat? no: the good news needs a lesson that day)
      if (m > 0 && ![B.morning, B.afternoon].some(bb => api.lesson(d, bb, st.section) && api.where(st, d, bb).lesson)) continue;
      s.merits[st.id] = (s.merits[st.id] || 0) + m;
      // the year hears about the worst and the best of it
      if (!told && (why === "caught" || why === "prize") && s.social && s.social.news && d === s.day) {
        told = true;
        const N = GW.lines.blood.conductNews[why];
        s.social.news.push({ day: d, text: N[Math.floor(c() * N.length)].replace(/\{s\}/g, st.full), ids: [st.id] });
      }
    }
  }
  // the bell that ends a lesson: settle it for everyone, and chalk the board up again
  api.afterLesson = function (d, b) {
    if (b !== B.morning && b !== B.afternoon) return;
    settleBlock(d, b);
    api.redraw();
  };
  // Settle every day up to (not including) today, then redraw the board
  api.tally = function () {
    const s = GW.state;
    let moved = false;
    while (s.tallied < s.day - 1) {
      moved = true;
      const d = ++s.tallied;
      for (const b of [B.morning, B.afternoon]) settleBlock(d, b);
      // the term's trial, if it fell that day
      if (GW.year.trialDay(d)) GW.year.npcTrial(d);
      // and any lessons of yours that day that were never settled
      for (const b of [B.morning, B.afternoon]) api.checkMissed(d, b);
      // how the students got on with each other that day
      GW.bonds.simulateDay(d);
    }
    // the board is redrawn at dawn (or when a save from before it is opened)
    if (moved || !s.board || s.board.day !== s.day) api.redraw();
  };
  api.redraw = function () {
    const s = GW.state;
    // movement is against the last dawn's board (the first day's, when nobody
    // had earned anything yet, counts for nothing)
    let prev = {};
    if (s.board.day === s.day) prev = s.board.prev || {};
    else if (s.board.day > 1) (s.board.order || []).forEach((id, i) => { prev[id] = i + 1; });
    const rows = GW.cast.students.filter(st => !st.dead).map(st => ({ id: st.id, merit: s.merits[st.id] || 0 }));
    rows.push({ id: "me", merit: s.merit });
    rows.sort((a, b) => b.merit - a.merit || (a.id === "me" ? 1 : b.id === "me" ? -1 : a.id - b.id));
    s.board = { day: s.day, order: rows.map(r => r.id), merit: rows.map(r => r.merit), prev };
  };
  api.myRank = function () {
    const o = GW.state.board.order || [];
    return o.indexOf("me") + 1;
  };
  // your skills and the others' grow through the year; NPC skills are
  // regrown from the seed each load, then the days they've had are replayed
  api.replaySkills = function () {
    const live = GW.state.settled || {};
    for (let d = 1; d <= GW.state.tallied + 1; d++) {
      for (const st of GW.cast.students) for (const b of [B.morning, B.afternoon]) {
        if (d > GW.state.tallied && !live[d + ":" + b]) continue;       // today's, only if the bell has settled it
        const l = api.lesson(d, b, st.section);
        if (!l) continue;
        const r = GW.rng((GW.cast.seed ^ (d * 92821 + b * 31 + st.id * 7)) >>> 0);
        if (api.where(st, d, b).lesson) st.skills[l] = Math.min(100, st.skills[l] + npcGrowth(npcScore(st, l, r)));
      }
    }
  };
  return api;
})();
