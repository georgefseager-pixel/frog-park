// ============================================================
// tutor.js — learning the Academy on the first day
// ============================================================
// No lecture before you play: a short note appears the first time something
// matters, pointing at the thing it's about, and goes away once you've done
// it (or after a while). Each is shown once, ever. Tips can be turned off in
// the menu.
//
//   GW.tutor.update(dt, mode)    every frame
//   GW.tutor.note(id)            something happened (e.g. "talked", "journal")
//   GW.tutor.reset()             show them all again

GW.tutor = (function () {
  const api = {};
  const $ = (id) => document.getElementById(id);
  const S = function () {
    if (GW.state.tutor) return GW.state.tutor;
    GW.state.tutor = { seen: {}, done: {} };
    // a year begun before there were tips: past the first day, don't start now
    if (GW.state.day > 1) for (const tip of TIPS) GW.state.tutor.seen[tip.id] = GW.state.tutor.done[tip.id] = true;
    return GW.state.tutor;
  };
  api.on = () => GW.state.settings.tips !== false;
  api.set = (on) => { GW.state.settings.tips = !!on; if (!on) hide(); };

  // Each tip: when it may appear, what it says, what it points at, when it's done.
  //   target   an element id to point at (or null)
  //   after    another tip that must be finished first
  //   until    finished when this is true (checked every frame)
  //   last     seconds it stays at most
  const TIPS = [
    { id: "walk", text: "Drag on the left to walk; push further to run.\nDrag on the right to look around.", target: null,
      when: () => GW.state.arrived, until: () => moved > 5, last: 14 },
    { id: "task", text: "Your next duty is always written here. Follow the ▼ marker to find the way.", target: "clock-task", after: "walk",
      when: () => !!$("clock-task").textContent, last: 8 },
    { id: "now", text: "Lost track? Tap the clock: what's next, what's hanging over you, and who's looking for you.", target: "clock", after: "journal",
      when: () => GW.mode() === "play", until: () => S().done.nowOpened, last: 10 },
    { id: "talk", text: "Someone to talk to. Tap here.\nFriends will speak for you; enemies talk about you.", target: "btn-act",
      when: () => /^Talk/.test(GW.ui.act() || ""), until: () => S().done.talked, last: 12 },
    { id: "join", text: "Your lesson. Tap to take your place.\nDo well and you earn merit.", target: "btn-act",
      when: () => !!GW.day.joinable(GW.player.pos), until: () => GW.mode() === "lesson", last: 14 },
    { id: "look", text: "Tap to look closer. The Academy keeps its secrets in plain sight.", target: "btn-act",
      when: () => { const a = GW.ui.act() || ""; return a && !/^Talk|^Go |^Join/.test(a) && !GW.day.joinable(GW.player.pos); }, until: () => GW.mode() === "card", last: 8 },
    { id: "journal", text: "Your journal: the people you've met, what you've heard, and the Standing.", target: "btn-journal",
      when: () => S().done.talked || S().done.lesson, until: () => S().done.journal, last: 12 },
    { id: "standing", text: "Merit sets your place in the Standing.\nAt the end of each term the lowest are culled.", target: "btn-journal", after: "journal",
      when: () => S().done.lesson, last: 9 },
    { id: "curfew", text: "After the curfew bell, be in your room: the dormitory door is in the east cloister.\nSleep in your bed to end the day.", target: "clock-task",
      when: () => GW.clock.blockIndex(GW.state.minutes) >= GW.school.B.evening, last: 12 },
    { id: "seen", text: "The eye fills while a proctor sees you out of bounds.\nBreak their line of sight, or be caught.", target: "seen",
      when: () => !$("seen").classList.contains("hidden"), last: 9 },
    { id: "time", text: "The bells keep the day. Miss a lesson and your absence is noted.", target: "clock",
      when: () => GW.state.day >= 2, last: 9 },
  ];

  // ---------- the coach bubble ----------
  let box = null, ring = null, showing = null, t = 0, moved = 0, last = null, wait = 0;
  function make() {
    box = document.createElement("div"); box.id = "coach"; box.className = "hidden";
    box.innerHTML = '<div class="coach-text"></div><div class="coach-arrow"></div>';
    box.addEventListener("pointerdown", (e) => { e.stopPropagation(); finish(); });
    document.body.appendChild(box);
  }
  function hide() {
    if (!box) return;
    box.classList.add("hidden");
    if (ring) { ring.classList.remove("coach-ring"); ring = null; }
  }
  function show(tip) {
    if (!box) make();
    showing = tip; t = 0;
    S().seen[tip.id] = true;
    box.querySelector(".coach-text").textContent = tip.text;
    box.classList.remove("hidden", "up", "down", "free");
    place();
    GW.fx.play("tap");
  }
  // sit next to the thing it's about, with the arrow pointing at it
  function place() {
    const tip = showing, el = tip.target && $(tip.target);
    if (ring && ring !== el) { ring.classList.remove("coach-ring"); ring = null; }
    if (!el || el.classList.contains("hidden") || !el.offsetParent) { box.classList.add("free"); box.style.cssText = ""; return; }
    if (ring !== el) { ring = el; el.classList.add("coach-ring"); }
    const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const bw = Math.min(W * 0.86, 340), bx = GW.clamp(r.left + r.width / 2 - bw / 2, 10, W - bw - 10);
    box.classList.remove("free");
    box.style.width = bw + "px"; box.style.left = bx + "px";
    const below = r.top + r.height / 2 < H / 2;
    box.classList.toggle("down", below); box.classList.toggle("up", !below);
    box.style.top = below ? (r.bottom + 14) + "px" : "";
    box.style.bottom = below ? "" : (H - r.top + 14) + "px";
    box.querySelector(".coach-arrow").style.left = GW.clamp(r.left + r.width / 2 - bx, 18, bw - 18) + "px";
  }
  function finish() {
    if (!showing) return;
    S().done[showing.id] = true;
    showing = null; wait = 2.5;
    hide();
  }

  api.note = function (what) { S().done[what] = true; };
  api.reset = function () { GW.state.tutor = { seen: {}, done: {} }; };

  let was = null;
  api.update = function (dt, mode) {
    // what you've done, from the modes you pass through
    if (mode !== was) {
      if (GW.state.arrived && was === "lesson") api.note("lesson");
      if (mode === "talk") api.note("talked");
      if (mode === "journal") api.note("journal");
      was = mode;
    }
    if (!api.on() || !GW.state.arrived) { if (showing) { showing = null; hide(); } return; }
    // how far you've walked (for the first tip)
    const p = GW.player.pos;
    if (last && mode === "play") moved += Math.hypot(p.x - last.x, p.z - last.z);
    last = last || { x: 0, z: 0 }; last.x = p.x; last.z = p.z;

    if (showing) {
      // only over the world, not over cards, talk or the journal
      if (mode !== "play") { box.classList.add("hidden"); return; }
      box.classList.remove("hidden");
      t += dt;
      place();
      if ((showing.until && showing.until()) || t > showing.last) finish();
      return;
    }
    if (mode !== "play") return;
    wait -= dt;
    if (wait > 0) return;
    if ($("toast").classList.contains("on")) { wait = 0.5; return; }      // let the toast be read first
    const s = S();
    for (const tip of TIPS) {
      if (s.seen[tip.id]) continue;
      if (tip.after && !s.done[tip.after]) continue;
      let ok = false;
      try { ok = tip.when(); } catch (e) { ok = false; }
      if (!ok) continue;
      if (tip.until && tip.until()) { s.seen[tip.id] = s.done[tip.id] = true; continue; }    // already doing it
      show(tip);
      break;
    }
  };
  api.showing = () => showing && showing.id;
  return api;
})();
