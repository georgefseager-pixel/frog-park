// Godsworn: who's who. While you talk, or while an event plays out in front of you, the
// people in it are shown at the top of the screen as small cards: a portrait, their name and
// house, how they feel about you, what binds you, and (when there's more than one of them)
// what they are to each other. So you can tell at a glance who these people are.
"use strict";

GW.who = (function () {
  const api = {};
  let box = null, ids = [], speaking = null, pending = [], focus = null, onPick = null;
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const KIND = { rival: "Rival", friend: "Friend" };     // sweethearts are a secret

  api.init = function () { box = document.getElementById("who"); };

  // show these people (ids of students); anyone else (staff, the Provost) has no card
  // (pick: called with an id when a card is tapped, for a conversation with several people in it)
  api.set = function (list, pick) {
    onPick = pick || null; focus = null;
    ids = [];
    for (const id of list || []) if (GW.cast.byId[id] && ids.indexOf(id) < 0) ids.push(id);
    ids = ids.slice(0, 3);
    render();
  };
  // someone speaks: their card is lit, and added if it wasn't there
  api.speak = function (id, alone) {
    speaking = id;
    if (id != null && GW.cast.byId[id] && ids.indexOf(id) < 0) {
      if (alone) ids = [];
      ids.push(id);
      if (ids.length > 3) ids.shift();
      render();
    } else light();
  };
  api.clear = function () { ids = []; speaking = null; focus = null; onPick = null; render(); };
  // the one you're speaking to, of several
  api.focus = function (id) { focus = id; light(); };
  api.refresh = function () { if (ids.length) render(); };

  function light() {
    if (!box) return;
    for (const c of box.children) {
      const id = +c.getAttribute("data-id");
      c.classList.toggle("on", id === speaking);
      c.classList.toggle("focus", !!onPick && id === focus);
      const t = c.querySelector(".wturn");
      if (t) t.textContent = id === focus ? "Speaking to" : "Turn to";
    }
    // anything shown below the cards (the toast) keeps clear of them
    document.body.style.setProperty("--who-h", (ids.length ? box.offsetHeight : 0) + "px");
  }

  function render() {
    if (!box) return;
    box.innerHTML = "";
    document.body.classList.toggle("who-on", ids.length > 0);
    box.classList.toggle("hidden", !ids.length);
    box.classList.toggle("many", ids.length > 2);
    box.classList.toggle("pick", !!onPick);
    for (const id of ids) box.appendChild(card(id));
    light();
    // portraits are drawn one a frame, after the cards are up
    pending = ids.filter(id => !(GW.journal.cached && GW.journal.cached(id)));
    requestAnimationFrame(drawNext);
  }
  function drawNext() {
    const id = pending.shift();
    if (id == null || !box) return;
    const pic = box.querySelector('[data-id="' + id + '"] .wpic');
    if (pic && GW.journal.portrait) {
      const st = GW.cast.byId[id];
      if (st && st.portrait && GW.roster) GW.roster.frame(pic, st);
      else try { pic.style.backgroundImage = "url(" + GW.journal.portrait(id) + ")"; pic.classList.add("drawn"); } catch (e) { /* no portrait: the initial stays */ }
    }
    if (pending.length) requestAnimationFrame(drawNext);
  }

  function card(id) {
    const st = GW.cast.byId[id], house = GW.cast.house(st), b = GW.state.bonds[id] || null, met = !!(b && b.met);
    const c = h("div", "wcard" + (st.dead ? " dead" : ""));
    c.setAttribute("data-id", id);
    c.style.borderColor = house.css;
    const pic = h("div", "wpic");
    pic.style.borderColor = house.css;
    const url = GW.journal.cached && GW.journal.cached(id);
    if (url) { pic.style.backgroundImage = "url(" + url + ")"; pic.classList.add("drawn"); } else pic.appendChild(h("span", "initial", st.first.charAt(0)));
    c.appendChild(pic);
    const info = h("div", "winfo");
    const name = h("div", "wname", st.full); name.style.color = house.css; name.appendChild(GW.cast.markEl(st.gender));
    info.appendChild(name);
    const cousin = st.house === GW.cast.PLAYER_HOUSE;
    info.appendChild(h("div", "whouse", cousin ? "Your cousin" : "House " + house.name));
    // how they feel about you
    const feel = h("div", "wfeel");
    if (st.dead) feel.textContent = GW.blood.sentHome && GW.blood.sentHome(st.dead) ? "Sent home" : "† Dead";
    else if (!met) feel.textContent = "You haven't met";
    else {
      feel.textContent = GW.lines.affinityWord(b.aff);
      const bar = h("span", "wbar"), fill = h("i"), v = b.aff / 10;
      fill.style.left = (v < 0 ? 50 + v * 50 : 50) + "%"; fill.style.width = Math.abs(v) * 50 + "%";
      fill.className = v < 0 ? "neg" : "pos";
      bar.appendChild(fill); feel.appendChild(bar);
    }
    info.appendChild(feel);
    // what binds you, and what they are to the others here
    const ties = [];
    for (const t of GW.hearts.tieLines(id)) ties.push(t.split(" · ")[0]);
    if (met && !st.dead) {
      if (b.trust >= 4) ties.push("Trusts you"); else if (b.trust <= -3) ties.push("Distrusts you");
      if (b.fear >= 4) ties.push("Afraid of you");
      if (b.attr >= 3 && b.aff >= 0 && GW.hearts.lover() !== id) ties.push("Taken with you");
    }
    if (GW.hearts.known(id)) ties.push("You know " + GW.say.pro(st).his + " secret");
    for (const x of st.relations || []) {
      if (ids.indexOf(x.id) >= 0 && x.id !== id && KIND[x.kind]) ties.push(KIND[x.kind] + " of " + GW.cast.byId[x.id].first);
    }
    if (ties.length) info.appendChild(h("div", "wties", ties.slice(0, 3).join(" · ")));
    // what you know of their nature
    if (b && b.known && b.known.length) info.appendChild(h("div", "wtraits", b.known.slice(0, 2).map(cap).join(" · ")));
    c.appendChild(info);
    if (onPick) {
      info.insertBefore(h("div", "wturn", ""), info.firstChild);
      c.addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => { e.preventDefault(); e.stopPropagation(); if (onPick && id !== focus) onPick(id); });
    }
    return c;
  }
  return api;
})();
