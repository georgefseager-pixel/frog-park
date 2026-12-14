// ============================================================
// journal.js — your journal: the people you've met, those you've heard of,
// the Standing, the houses
// ============================================================
// Opened from the book button. Everything in it comes from GW.state.bonds
// (talk.js): how each person feels about you, what you've learnt about them,
// and what others have said. Portraits are drawn from the 3D models into
// little pictures, one per frame, so opening the journal never stalls.

GW.journal = (function () {
  const api = { open: false };
  let el = {}, tab = "people", portraits = new Map(), queue = [];
  let pScene, pCam, target, pixels, canvas2d;

  api.init = function () {
    for (const id of ["journal", "journal-body", "btn-journal", "btn-journal-close"]) el[id] = document.getElementById(id);
    const press = (node, fn) => node.addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => { e.preventDefault(); e.stopPropagation(); fn(e); });
    press(el["btn-journal-close"], () => api.close());
    for (const b of document.querySelectorAll("#journal .tabs button")) press(b, () => { tab = b.getAttribute("data-tab"); render(); });
  };

  // ---------- Portraits ----------
  const PW = 120, PH = 150;
  function setupPortraits() {
    pScene = new THREE.Scene();
    pScene.add(new THREE.HemisphereLight(0xe6e9ff, 0x4a3a30, 0.75));
    const key = new THREE.DirectionalLight(0xffeedd, 0.85); key.position.set(1.5, 2.5, 3); pScene.add(key);
    pCam = new THREE.PerspectiveCamera(13, PW / PH, 0.1, 20);
    target = new THREE.WebGLRenderTarget(PW * 2, PH * 2);
    pixels = new Uint8Array(PW * 2 * PH * 2 * 4);
    canvas2d = document.createElement("canvas"); canvas2d.width = PW * 2; canvas2d.height = PH * 2;
  }
  function drawPortrait(id) {
    if (!pScene) setupPortraits();
    const model = GW.people.model(id);
    const parent = model.parent, pos = model.position.clone(), rot = model.rotation.y, vis = model.visible;
    const fm = model.userData.faceMat, glow = fm.emissiveIntensity;
    pScene.add(model);
    model.position.set(0, 0, 0); model.rotation.y = -0.18; model.visible = true;
    fm.emissiveIntensity = 0.34;
    const h = 1.55 * model.scale.y;
    pCam.position.set(0.12, h + 0.06, 2.6); pCam.lookAt(0, h, 0);
    const R = GW.renderer, clear = R.getClearColor(new THREE.Color()), alpha = R.getClearAlpha();
    R.setRenderTarget(target); R.setClearColor(0x000000, 0); R.clear();
    R.render(pScene, pCam);
    R.readRenderTargetPixels(target, 0, 0, PW * 2, PH * 2, pixels);
    R.setRenderTarget(null); R.setClearColor(clear, alpha);
    pScene.remove(model);
    if (parent) parent.add(model);
    model.position.copy(pos); model.rotation.y = rot; model.visible = vis; fm.emissiveIntensity = glow;
    // the picture comes out upside down
    const g = canvas2d.getContext("2d"), img = g.createImageData(PW * 2, PH * 2), row = PW * 2 * 4;
    for (let y = 0; y < PH * 2; y++) img.data.set(pixels.subarray((PH * 2 - 1 - y) * row, (PH * 2 - y) * row), y * row);
    g.putImageData(img, 0, 0);
    const url = canvas2d.toDataURL("image/png");
    portraits.set(id, url);
    return url;
  }
  api.cached = (id) => portraits.get(id);
  // a painted portrait if they have one (roster.js), else a picture of them as they stand
  const art = (id) => { const st = GW.cast.byId && GW.cast.byId[id]; return st && st.portrait; };
  api.portrait = (id) => art(id) || portraits.get(id) || drawPortrait(id);
  // one portrait per frame while the journal is open
  api.update = function () {
    if (!api.open || !queue.length) return;
    const id = queue.shift();
    const url = portraits.get(id) || drawPortrait(id);
    for (const img of el["journal-body"].querySelectorAll('[data-portrait="' + id + '"]')) { img.style.backgroundImage = "url(" + url + ")"; img.classList.add("drawn"); }
  };

  // ---------- Pages ----------
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function personCard(st, b, met) {
    const house = GW.cast.house(st);
    const card = h("div", "person");
    const pic = h("div", "portrait");
    pic.style.borderColor = house.css;
    pic.style.background = "linear-gradient(180deg, rgba(255,255,255,0.04), " + house.css + "33)";
    if (met) {
      pic.setAttribute("data-portrait", st.id);
      if (st.portrait) GW.roster.frame(pic, st);
      else if (portraits.has(st.id)) { pic.style.backgroundImage = "url(" + portraits.get(st.id) + ")"; pic.classList.add("drawn"); } else queue.push(st.id);
    } else pic.appendChild(h("span", "initial", st.first.charAt(0)));
    card.appendChild(pic);
    const info = h("div", "info");
    const name = h("div", "name", st.full); name.style.color = house.css; name.appendChild(GW.cast.markEl(st.gender));
    info.appendChild(name);
    if (met && st.about) info.appendChild(h("div", "about", st.about));
    const rec = st.dead, mine = rec && rec.by === "me";
    if (rec) {
      // (nobody knows yet, you included, unless it was you: just someone not seen about)
      if (rec.found || mine || GW.blood.sentHome(rec)) card.classList.add("dead");
      info.appendChild(h("div", "feel", rec.how === "hanged" ? "† Hanged, day " + rec.day
        : rec.how === "expelled" ? "Sent home in disgrace, day " + rec.day
        : rec.how === "culled" ? "Culled at the end of term, day " + rec.day
        : rec.found ? "† Dead · day " + rec.day + (mine ? " · by your hand" : "")
        : mine ? "† Dead · by your hand · not yet found" : "Not seen since day " + rec.day));
    } else if (met) {
      info.appendChild(h("div", "feel", GW.lines.affinityWord(b.aff)));
      const bar = h("div", "bar"), fill = h("i");
      const v = b.aff / 10;
      fill.style.left = (v < 0 ? 50 + v * 50 : 50) + "%"; fill.style.width = Math.abs(v) * 50 + "%";
      fill.className = v < 0 ? "neg" : "pos";
      bar.appendChild(fill); info.appendChild(bar);
      const more = [];
      if (b.trust >= 4) more.push("Trusts you"); else if (b.trust <= -3) more.push("Doesn't trust you");
      if (b.fear >= 4) more.push("Afraid of you");
      if (b.attr >= 3 && b.aff >= 0) more.push(b.attr >= 6 ? "Drawn to you" : "Taken with you");
      if (GW.bonds.willing(st, b)) more.push(b.favourDay && GW.state.day - b.favourDay < 3 ? "Did you a favour lately" : "Would do you a favour");
      if (more.length) info.appendChild(h("div", "more", more.join(" · ")));
    } else info.appendChild(h("div", "feel", "Not met"));
    const ties = GW.hearts.tieLines(st.id);
    if (ties.length) info.appendChild(h("div", "ties", ties.join(" · ")));
    const secret = GW.hearts.known(st.id);
    if (secret) info.appendChild(h("div", "secret", GW.say.pro(st).His + (secret.exposed ? " secret (out now): " : " secret: ") + GW.hearts.tell(st.id)));
    if (rec && met) {
      const more = [];
      if (b.trust >= 4) more.push("Trusted you");
      if (b.aff >= 6) more.push("Was fond of you"); else if (b.aff <= -6) more.push("Hated you");
      if (more.length) info.appendChild(h("div", "more", more.join(" · ")));
    }
    const tags = h("div", "tags");
    for (let i = 0; i < 2; i++) tags.appendChild(h("span", b.known[i] ? "tag" : "tag unknown", b.known[i] ? cap(b.known[i]) : "?"));
    info.appendChild(tags);
    const HL = GW.lines.hearts, said = [HL.notePact, HL.noteLover, HL.noteLever, HL.noteEx];     // shown above, as ties
    for (const n of b.notes) if (!(secret && n.indexOf("Secret: ") === 0) && !(ties.length && said.indexOf(n) >= 0)) info.appendChild(h("div", "note", GW.say.unbrace(n, st)));
    for (const m of (b.mem || []).slice(-3).reverse()) info.appendChild(h("div", "mem", "Day " + m.day + " · " + GW.say.unbrace(m.text, st)));
    card.appendChild(info);
    return card;
  }

  function render() {
    const body = el["journal-body"];
    body.innerHTML = ""; queue = [];
    for (const b of document.querySelectorAll("#journal .tabs button")) b.classList.toggle("on", b.getAttribute("data-tab") === tab);
    const bonds = GW.state.bonds;
    if (tab === "heard") {
      // what you know the others are up to
      const th = GW.schemes.threads();
      if (th.length) {
        const box = h("div", "news threads");
        box.appendChild(h("div", "nhead", "Going on around you"));
        for (const t of th) box.appendChild(h("div", "nline" + (t.about ? " about" : "") + (t.done ? " done" : ""), t.text));
        body.appendChild(box);
      }
      const lv = GW.schemes.level();
      if (lv) body.appendChild(h("div", "news dread", GW.lines.schemes.mood[lv]));
      const news = GW.bonds.news(8);
      if (news.length) {
        const box = h("div", "news");
        box.appendChild(h("div", "nhead", "Talk at breakfast"));
        for (const n of news) box.appendChild(h("div", "nline", "Day " + n.day + " · " + n.text));
        body.appendChild(box);
      }
    }
    if (tab === "people" || tab === "heard") {
      const met = tab === "people";
      const list = GW.cast.students.filter(st => bonds[st.id] && !!bonds[st.id].met === met && (met || bonds[st.id].known.length || bonds[st.id].notes.length));
      if (met) list.sort((p, q) => (bonds[q.id].metDay || 0) - (bonds[p.id].metDay || 0) || bonds[q.id].aff - bonds[p.id].aff);
      if (!list.length) body.appendChild(h("p", "empty", met
        ? "You haven't spoken to anyone yet. Walk up to a student and press Talk."
        : "Nobody has told you anything about anyone. Ask around."));
      for (const st of list) body.appendChild(personCard(st, bonds[st.id], met));
    } else if (tab === "standing") {
      standing(body);
    } else {
      const sworn = GW.cast.students.length + 1, left = GW.blood.alive().length + 1;
      const home = GW.cast.students.filter(st => st.dead && GW.blood.sentHome(st.dead)).length, dead = sworn - left - home;
      body.appendChild(h("p", "lead", "Eight houses, five heirs-in-contention each. " + sworn + " sworn this year" + (left < sworn ? ", " + left + " still here" + (dead ? " (" + dead + " dead" + (home ? ", " + home + " sent home" : "") + ")" : home ? " (" + home + " sent home)" : "") : "") + ". One from each house goes home as heir."));
      for (const house of GW.cast.HOUSES) {
        const card = h("div", "house");
        card.style.borderLeftColor = house.css;
        const name = h("div", "name", house.name + (house.id === GW.cast.PLAYER_HOUSE ? " · your house" : ""));
        name.style.color = house.css;
        card.appendChild(name);
        card.appendChild(h("div", "motto", "“" + house.motto + "”"));
        card.appendChild(h("div", "about", house.about));
        const members = GW.cast.students.filter(st => st.house === house.id);
        const met = members.filter(st => bonds[st.id] && bonds[st.id].met).length, gone = members.filter(st => st.dead && !GW.blood.sentHome(st.dead) && (st.dead.found || st.dead.by === "me")).length,
          home = members.filter(st => st.dead && GW.blood.sentHome(st.dead)).length;
        card.appendChild(h("div", "count", "Met " + met + " of " + members.length + (house.id === GW.cast.PLAYER_HOUSE ? " (and you)" : "") + (gone ? " · " + gone + " dead" : "") + (home ? " · " + home + " sent home" : "")));
        body.appendChild(card);
      }
    }
    body.scrollTop = 0;
  }

  // ---------- Hearts: lovers, oaths, and what you hold over people ----------
  function hearts(body) {
    const lines = GW.hearts.summary();
    if (!lines.length) return;
    const box = h("div", "bloodbox heartsbox");
    box.appendChild(h("div", "nhead", "Hearts and knives"));
    for (const t of lines) box.appendChild(h("div", "wk", t));
    body.appendChild(box);
  }

  // ---------- Blood: what the proctors might know, and who might come for you ----------
  function blood(body) {
    const s = GW.state.blood, B = GW.blood;
    if (!s) return;
    const open = s.cases.filter(c => c.found && !c.closed);
    const mine = s.cases.filter(c => c.by === "me");
    const lines = [];
    if (s.knife === "carried") lines.push(s.knifeBloody ? "Your father's knife is up your sleeve, and it isn't clean." : "Your father's knife is up your sleeve.");
    else if (s.knifeBloody) lines.push("The knife in your trunk is still bloody.");
    if (s.knife === "planted") lines.push("Your father's knife is under someone else's door.");
    if (s.bloody) lines.push("There's blood on your sleeves.");
    if (s.poison) lines.push(s.poison + " vial" + (s.poison > 1 ? "s" : "") + " of something clear, wrapped in a stocking.");
    if (s.wounds) lines.push("A stitched wound in your side that pulls when you run.");
    if (s.warned && s.intent) lines.push(GW.cast.byId[s.warned.by].first + " warned you: " + GW.cast.byId[s.intent.id].full + " means you harm.");
    if (!open.length && !mine.length && !lines.length) return;
    const box = h("div", "bloodbox");
    box.appendChild(h("div", "nhead", "Blood"));
    if (open.length || mine.length) {
      const heat = B.heat();
      const row = h("div", "skill");
      row.appendChild(h("span", "sk", "Suspicion"));
      const bar = h("div", "sbar heat"), fill = h("i");
      fill.style.width = Math.min(100, Math.max(0, heat)) + "%";
      bar.appendChild(fill); row.appendChild(bar);
      row.appendChild(h("span", "sv", heat >= 60 ? "Grave" : heat >= 30 ? "Some" : heat > 0 ? "Little" : "None"));
      box.appendChild(row);
    }
    for (const c of open) {
      const v = GW.cast.byId[c.victim];
      box.appendChild(h("div", "wk", "The death of " + v.full + " (day " + c.day + ") is still open."));
    }
    for (const t of lines) box.appendChild(h("div", "wk", t));
    body.appendChild(box);
  }

  // ---------- The Standing: you, then the whole year by merit ----------
  function standing(body) {
    const st = GW.state, S = GW.school, board = st.board || {};
    const order = board.order || [], sworn = order.length || GW.blood.alive().length + 1;
    const me = h("div", "me");
    const rank = order.indexOf("me") + 1;
    me.appendChild(h("div", "name", "You, " + (GW.year.first() ? GW.year.first() + " " : "") + "of " + GW.year.houseName()));
    me.appendChild(h("div", "feel", (rank ? GW.day.ordinal(rank) + " of " + sworn + " at the last bell" : "Unranked") + " · " + st.merit + " merit now"));
    const skills = h("div", "skills");
    for (const k of GW.cast.SKILLS) {
      const row = h("div", "skill");
      row.appendChild(h("span", "sk", S.SKILL_NAMES[k]));
      const bar = h("div", "sbar"), fill = h("i");
      fill.style.width = Math.min(100, st.skills[k]) + "%";
      bar.appendChild(fill); row.appendChild(bar);
      row.appendChild(h("span", "sv", String(st.skills[k])));
      skills.appendChild(row);
    }
    me.appendChild(skills);
    const rep = GW.bonds.reputation();
    me.appendChild(h("div", "rep", rep.words.length ? "They say you are " + rep.words.join(", ").replace(/, ([^,]*)$/, " and $1") + "." : "The year hasn't made up its mind about you yet."));
    const pockets = [];
    if (st.items.cake) pockets.push(st.items.cake + " honey cake" + (st.items.cake > 1 ? "s" : ""));
    if (st.items.book) pockets.push(st.items.book + " library book" + (st.items.book > 1 ? "s" : ""));
    if (st.picks) pockets.push("a set of lock picks");
    for (const id in st.keys || {}) if (st.keys[id] >= st.day && GW.cast.byId[id] && !GW.cast.byId[id].dead) pockets.push(GW.cast.byId[id].first + "'s room key");
    if (pockets.length) me.appendChild(h("div", "week", "In your pockets: " + pockets.join(", ") + "."));
    for (const k in GW.bonds.FAVOURS) {
      const f = GW.bonds.favour(k);
      if (f) me.appendChild(h("div", "week", GW.cast.byId[f.id].first + " has promised: " + GW.bonds.FAVOURS[k].label.toLowerCase().replace(/\bme\b/g, "you").replace(/i'm/g, "you're") + "."));
    }
    // this week's lessons
    const days = h("div", "week");
    for (let d = st.day; d < Math.min(st.day + 3, GW.year.DAYS + 1); d++) {
      const parts = [S.B.morning, S.B.afternoon].map(b => {
        const l = S.myLesson(d, b), a = S.attended(d, b);
        if (!l) return GW.year.isTrial(d, b) ? "the trial" + (GW.year.trialDone(d) ? " ✓" : "") : "nothing";
        return S.SUBJECT[l].name + (a === "absent" ? " (absent)" : a === "late" ? " (late)" : a === "excused" ? " (before you came)" : a === "covered" ? " (covered for)" : a ? " ✓" : "");
      });
      days.appendChild(h("div", "wk", (d === st.day ? "Today" : d === st.day + 1 ? "Tomorrow" : "Day " + d) + ": " + parts.join(", then ")));
    }
    me.appendChild(days);
    me.appendChild(h("div", "", GW.year.calendar())).id = "standing-year";
    body.appendChild(me);
    blood(body);
    hearts(body);
    body.appendChild(h("p", "lead", "The board in the quad, chalked up after every lesson (day " + (board.day || st.day) + "). Everyone wins merit in lessons and loses it to lateness, absence and the proctors, you and they alike. The arrows are against this morning's dawn."));
    const bonds = st.bonds, prev = board.prev || {};
    order.forEach((id, i) => {
      const row = h("div", "rank" + (id === "me" ? " mine" : "") + (GW.year.term() < 3 && i >= order.length - GW.year.CULL ? " cull" : ""));
      row.appendChild(h("span", "no", String(i + 1)));
      let name, color;
      if (id === "me") { name = "You, of " + GW.year.houseName(); color = GW.cast.HOUSES.find(x => x.id === GW.cast.PLAYER_HOUSE).css; }
      else { const p = GW.cast.byId[id]; name = p.full; color = GW.cast.house(p).css; }
      const n = h("span", "who", name); n.style.color = color;
      if (id !== "me" && !(bonds[id] && bonds[id].met)) n.classList.add("stranger");
      row.appendChild(n);
      const was = prev[id];
      const mv = h("span", "mv", !was ? "" : was > i + 1 ? "▲" + (was - i - 1) : was < i + 1 ? "▼" + (i + 1 - was) : "");
      if (was && was > i + 1) mv.classList.add("up"); else if (was && was < i + 1) mv.classList.add("down");
      row.appendChild(mv);
      row.appendChild(h("span", "mer", String(board.merit[i])));
      body.appendChild(row);
    });
  }

  api.show = function (which) {
    if (which) tab = which;
    api.open = true;
    GW.ui.show("journal", true);
    render();
  };
  api.close = function () {
    api.open = false; queue = [];
    GW.ui.show("journal", false);
    if (api.onClose) api.onClose();
  };
  api.forget = function () { portraits.clear(); };      // a new year: new faces
  return api;
})();
