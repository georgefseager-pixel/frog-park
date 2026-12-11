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
    for (const id of ["hud", "clock-day", "clock-time", "clock-place", "btn-menu", "btn-act", "act-label", "hint", "toast",
      "card", "card-title", "card-text", "card-next", "title", "btn-begin", "btn-continue", "menu", "btn-resume",
      "btn-shadows", "btn-restart", "menu-note", "fade", "error"]) el[id] = $(id);
    el["btn-act"].addEventListener("click", () => GW.input.pressAct());
    el["btn-menu"].addEventListener("click", () => GW.input.pressMenu());
    el["card"].addEventListener("click", () => api.cardTap());
    // during a full-screen scene, a tap anywhere moves it on
    $("view").addEventListener("click", () => { if (card && card.scene) api.cardTap(); });
  };
  api.el = (id) => el[id];
  api.show = (id, on) => el[id].classList.toggle("hidden", !on);

  // ---------- HUD ----------
  let lastTime = "", lastPlace = "", lastDay = "";
  api.setClock = function (day, time, place) {
    if (day !== lastDay) { el["clock-day"].textContent = "Day " + day; lastDay = day; }
    if (time !== lastTime) { el["clock-time"].textContent = time; lastTime = time; }
    if (place !== lastPlace) { el["clock-place"].textContent = place; lastPlace = place; }
  };
  let lastAct = null;
  api.setAct = function (label) {
    if (label === lastAct) return;
    lastAct = label;
    api.show("btn-act", !!label);
    if (label) el["act-label"].textContent = label;
  };
  api.toast = function (text, note) {
    el["toast"].innerHTML = "";
    el["toast"].append(text);
    if (note) { const s = document.createElement("small"); s.textContent = note; el["toast"].append(s); }
    el["toast"].classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el["toast"].classList.remove("on"), 4200);
  };
  api.hint = function (text, seconds) {
    el["hint"].textContent = text; api.show("hint", true);
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => api.show("hint", false), (seconds || 6) * 1000);
  };
  api.fade = function (on) { el["fade"].classList.toggle("on", on); };

  // ---------- Text cards ----------
  // lines: an array of strings, shown one at a time. scene: centred on a dark screen.
  api.openCard = function (title, lines, o) {
    o = o || {};
    card = { lines, i: 0, shown: 0, onEnd: o.onEnd, scene: !!o.scene };
    el["card"].classList.toggle("scene", !!o.scene);
    el["card-title"].textContent = title || "";
    api.show("card-title", !!title);
    el["card-text"].textContent = "";
    api.show("card", true);
  };
  api.cardOpen = () => !!card;
  api.cardTap = function () {
    if (!card) return;
    const line = card.lines[card.i];
    if (card.shown < line.length) { card.shown = line.length; el["card-text"].textContent = line; return; }
    card.i++;
    if (card.i >= card.lines.length) {
      const end = card.onEnd;
      card = null; api.show("card", false);
      if (end) end();
      return;
    }
    card.shown = 0; el["card-text"].textContent = "";
  };
  api.update = function (dt) {
    if (!card) return;
    const line = card.lines[card.i];
    if (card.shown < line.length) {
      card.shown = Math.min(line.length, card.shown + dt * 95);
      el["card-text"].textContent = line.slice(0, Math.floor(card.shown));
    }
    el["card-next"].style.visibility = card.shown >= line.length ? "visible" : "hidden";
  };

  api.error = function (msg) { el["error"].textContent = msg; api.show("error", true); };
  return api;
})();
