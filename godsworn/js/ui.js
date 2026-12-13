// ============================================================
// ui.js — everything drawn over the 3D view
// ============================================================
// The clock, the act button, bell toasts, text cards (examining things, the
// arrival scene, and later all dialogue), the title screen and pause menu.

GW.ui = (function () {
  const api = {};
  const $ = (id) => document.getElementById(id);
  let el = {};
  let card = null;        // { lines, i, shown, done, onEnd }
  let toastTimer = 0, hintTimer = 0;

  api.init = function () {
    for (const id of ["hud", "clock-day", "clock-time", "clock-place", "btn-menu", "btn-act", "act-label", "btn-alt", "hint", "toast",
      "card", "card-title", "card-text", "card-next", "title", "btn-begin", "btn-continue", "menu", "btn-resume",
      "btn-quality", "btn-full", "btn-restart", "menu-note", "title-note", "fade", "scrim", "error", "btn-journal", "talk", "journal"]) el[id] = $(id);
    // Buttons answer the moment they're touched (and still work while
    // another thumb is holding the joystick, which "click" does not on iOS)
    const press = (id, fn) => el[id].addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => { e.preventDefault(); e.stopPropagation(); fn(); });
    press("btn-act", () => {
      GW.input.pressAct(); api.buzz(12); GW.fx.play("tap");
      const b = el["btn-act"]; b.classList.remove("press"); void b.offsetWidth; b.classList.add("press");
    });
    press("btn-alt", () => { GW.input.pressAlt(); api.buzz(10); GW.fx.play("tap"); });
    press("btn-menu", () => GW.input.pressMenu());
    press("card", () => api.cardTap());
  };
  api.el = (id) => el[id] || (el[id] = $(id));
  api.show = (id, on) => {
    (el[id] || (el[id] = $(id))).classList.toggle("hidden", !on);
    if (id === "talk" && !on) (el["talk-portrait"] || (el["talk-portrait"] = $("talk-portrait"))).classList.add("hidden");     // the portrait goes with the panel
  };

  // ---------- HUD ----------
  let lastTime = "", lastPlace = "", lastDay = "";
  api.setClock = function (day, time, place) {
    if (day !== lastDay) { el["clock-day"].textContent = "Day " + day + " of " + GW.year.DAYS; lastDay = day; }
    if (time !== lastTime) { el["clock-time"].textContent = time; lastTime = time; }
    if (place !== lastPlace) { el["clock-place"].textContent = place; lastPlace = place; }
  };
  let lastAct = null;
  api.act = () => lastAct;
  api.setAct = function (label) {
    if (!label) api.setAlt(null);
    if (label === lastAct) return;
    const was = lastAct;
    lastAct = label;
    api.show("btn-act", !!label);
    if (label) {
      el["act-label"].textContent = label;
      if (!was) { const b = el["btn-act"]; b.classList.remove("appear"); void b.offsetWidth; b.classList.add("appear"); }
    }
  };
  // a second, smaller button above it: Sit, Eat, Stand up, Sit a while
  let lastAlt = null;
  api.setAlt = function (label) {
    if (label === lastAlt) return;
    lastAlt = label;
    api.show("btn-alt", !!label);
    if (label) el["btn-alt"].textContent = label;
  };
  api.toast = function (text, note) {
    el["toast"].innerHTML = "";
    text = GW.say.unbrace(text); note = GW.say.unbrace(note);
    el["toast"].append(text);
    if (note) { const s = document.createElement("small"); s.textContent = note; el["toast"].append(s); }
    // in a conversation, up out of the way of the face you're talking to
    el["toast"].classList.toggle("intalk", !el["talk"].classList.contains("hidden"));
    el["toast"].classList.remove("on"); void el["toast"].offsetWidth;
    el["toast"].classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el["toast"].classList.remove("on"), 4200);
  };
  api.toastOn = () => el["toast"].classList.contains("on");
  api.hint = function (text, seconds) {
    el["hint"].textContent = GW.say.unbrace(text); api.show("hint", true);
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => api.show("hint", false), (seconds || 6) * 1000);
  };
  api.fade = function (on) { el["fade"].classList.toggle("on", on); };

  // ---------- Text cards ----------
  // lines: an array of strings, shown one at a time. scene: centred on a dark screen.
  api.openCard = function (title, lines, o) {
    o = o || {};
    card = { lines, i: 0, shown: 0, onEnd: o.onEnd, scene: !!o.scene, st: o.st, plate: !!o.plate };
    if (o.plate && GW.plates) GW.plates.show(o.plate);
    el["card"].classList.toggle("scene", !!o.scene);
    el["card-title"].textContent = title || "";
    api.show("card-title", !!title);
    el["card-text"].textContent = "";
    api.show("card", true);
  };
  api.cardOpen = () => !!card;
  api.cardTap = function () {
    if (!card) return;
    const line = GW.say.unbrace(card.lines[card.i], card.st);     // he or she, never a stray {he}
    if (card.shown < line.length) { card.shown = line.length; el["card-text"].textContent = line; return; }
    card.i++;
    GW.fx.play("page");
    if (card.i >= card.lines.length) {
      const end = card.onEnd;
      if (card.plate && GW.plates && !(GW.talk && GW.talk.inScene())) GW.plates.hide();
      card = null; api.show("card", false);
      if (end) end();
      return;
    }
    card.shown = 0; el["card-text"].textContent = "";
  };
  api.update = function (dt) {
    if (!card) return;
    const line = GW.say.unbrace(card.lines[card.i], card.st);
    if (card.shown < line.length) {
      card.shown = Math.min(line.length, card.shown + dt * 95);
      el["card-text"].textContent = line.slice(0, Math.floor(card.shown));
    }
    el["card-next"].style.visibility = card.shown >= line.length ? "visible" : "hidden";
  };

  // a little kick from the phone, where it can
  api.buzz = function (pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* no haptics */ } };

  api.error = function (msg) { el["error"].textContent = msg; api.show("error", true); };
  return api;
})();
