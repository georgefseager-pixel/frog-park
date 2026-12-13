// ============================================================
// create.js — at the gate: who you are
// ============================================================
// Four choices, on one panel under (or beside) a turning view of yourself:
//   Name   what your lover and your sworn friends will call you (everyone
//          else calls you by your house)
//   House  which of the eight you were born to: their colours, their head
//          start, and who they're at odds with
//   Look   skin, hair, eyes, dress and build
//   God    your patron, for a head start in one skill and a boon
// GW.create.open(onDone) shows it; onDone(me) is called with the choices.

GW.create = (function () {
  const api = {};
  const STEPS = ["name", "house", "look", "god"];
  let el = {}, me = null, step = "name", onDone = null, spin = 0, turn = 0, still = 9, dirty = false, wait = 0;

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function randomName() {
    const N = GW.cast.NAMES, g = me && me.gender, pool = (g === "f" ? N.f : g === "m" ? N.m : N.f.concat(N.m)).concat(N.n);
    // not one the year's cast is likely to have: the classmates are dealt after you choose, and skip your name
    return pick(pool);
  }

  api.init = function () {
    for (const id of ["create", "create-body", "create-sum", "btn-gate"]) el[id] = document.getElementById(id);
    for (const b of document.querySelectorAll("#create .ctabs button")) b.addEventListener("click", () => { step = b.getAttribute("data-step"); render(); });
    el["btn-gate"].addEventListener("click", () => {
      const i = STEPS.indexOf(step);
      if (i < STEPS.length - 1) { step = STEPS[i + 1]; render(); return; }
      finish();
    });
  };

  api.open = function (done) {
    onDone = done;
    me = { gender: Math.random() < 0.5 ? "f" : "m", house: "halloran", god: "bellwarden", look: Object.assign({}, GW.year.DEFAULT_LOOK) };
    me.first = randomName();
    step = "name"; spin = 0; turn = 0; still = 9;
    GW.setMode("create");
    GW.ui.show("create", true);
    GW.player.place(0, 17, Math.PI);
    dirty = true; wait = 0;
    render();
  };
  api.me = () => me;

  function finish() {
    const n = (document.getElementById("cname") || {}).value;
    if (n !== undefined) me.first = clean(n) || me.first;
    if (!me.first || me.first.length < 2) me.first = randomName();
    GW.ui.show("create", false);
    GW.camera.clearViewOffset();
    const done = onDone; onDone = null;
    done(JSON.parse(JSON.stringify(me)));
  }
  const clean = (s) => { const v = String(s || "").replace(/[^\p{L}\p{M}' -]/gu, "").trim().slice(0, 14); return v.charAt(0).toUpperCase() + v.slice(1); };

  // ---------- The panel ----------
  function h(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // keep: an option was picked, so stay where the player was scrolled and don't replay the fade
  function render(keep) {
    for (const b of document.querySelectorAll("#create .ctabs button")) b.classList.toggle("on", b.getAttribute("data-step") === step);
    const body = el["create-body"], top = body.scrollTop;
    body.classList.toggle("still", !!keep);
    body.innerHTML = "";
    ({ name: nameStep, house: houseStep, look: lookStep, god: godStep })[step](body);
    body.scrollTop = keep ? top : 0;
    el["btn-gate"].textContent = step === "god" ? "Through the gate" : "Next";
    summary();
  }
  function summary() {
    const H = GW.cast.HOUSE[me.house], g = GW.year.god(me.god), sk = GW.year.startSkills(me);
    el["create-sum"].textContent = me.first + " " + H.name + " " + GW.cast.mark(me.gender) + (g ? " · sworn to " + g.name : "") + " · " +
      GW.cast.SKILLS.map(k => GW.school.SKILL_NAMES[k] + " " + sk[k]).join(", ");
    el["create-sum"].style.color = H.css;
  }
  function nameStep(body) {
    body.appendChild(h("div", "clabel", "Your name"));
    const row = h("div", "crow-name");
    const input = h("input"); input.id = "cname"; input.maxLength = 14; input.value = me.first;
    input.setAttribute("autocomplete", "off"); input.setAttribute("autocapitalize", "words"); input.setAttribute("spellcheck", "false");
    input.addEventListener("input", () => { const v = clean(input.value); if (v) { me.first = v; summary(); } });
    input.addEventListener("keydown", e => { if (e.key === "Enter") { input.blur(); } });
    row.appendChild(input);
    const again = h("button", "small", "Another");
    again.addEventListener("click", () => { me.first = randomName(); input.value = me.first; summary(); });
    row.appendChild(again);
    body.appendChild(row);
    body.appendChild(h("div", "clabel", "You are"));
    const gr = h("div", "cwords");
    for (const [g, t] of [["m", "♂ A young man"], ["f", "♀ A young woman"]]) {
      const b = h("button", "cw" + (me.gender === g ? " on" : ""), t);
      b.addEventListener("click", () => {
        if (me.gender === g) return;
        me.gender = g;
        // a name to match, unless you've written your own
        const N = GW.cast.NAMES; if (N.f.concat(N.m).indexOf(me.first) >= 0 && N.n.indexOf(me.first) < 0) me.first = randomName();
        dirty = true; render(true);
      });
      gr.appendChild(b);
    }
    body.appendChild(gr);
    body.appendChild(h("p", "cnote", "The year will call you by your house. Your name is for the people you let close: a lover, a sworn friend."));
  }
  function houseStep(body) {
    for (const H of GW.cast.HOUSES) {
      const b = h("button", "copt" + (me.house === H.id ? " on" : ""));
      b.style.borderLeftColor = H.css;
      const crest = document.createElement("img");
      crest.className = "ccrest"; crest.src = "art/crests/" + H.id + ".webp"; crest.alt = ""; crest.width = 201; crest.height = 256;
      b.appendChild(crest);
      const t = h("div", "cname", H.name); t.style.color = H.css;
      b.appendChild(t);
      b.appendChild(h("div", "cmotto", "“" + H.motto + "”"));
      b.appendChild(h("div", "cabout", H.about));
      b.appendChild(h("div", "cboon", "A head start in " + GW.school.SKILL_NAMES[H.skill] + "." + feelings(H.id)));
      b.addEventListener("click", () => { me.house = H.id; dirty = true; render(true); });
      body.appendChild(b);
    }
  }
  function feelings(id) {
    const warm = [], cool = [];
    for (const o of GW.cast.HOUSES) { const f = GW.cast.feeling(id, o.id); if (f > 0) warm.push(o.name); if (f < 0) cool.push(o.name); }
    return (warm.length ? " Friendly with " + GW.year.list(warm) + "." : "") + (cool.length ? " At odds with " + GW.year.list(cool) + "." : "");
  }
  function lookStep(body) {
    const C = GW.cast, L = me.look;
    const set = (k, v) => { L[k] = v; dirty = true; render(true); };
    const swatches = (label, keys, colour, k) => {
      body.appendChild(h("div", "clabel", label));
      const row = h("div", "cswatches");
      for (const key of keys) {
        const s = h("button", "sw" + (L[k] === key ? " on" : ""));
        s.style.background = colour(key);
        s.setAttribute("aria-label", label + " " + key);
        s.addEventListener("click", () => set(k, key));
        row.appendChild(s);
      }
      body.appendChild(row);
    };
    const words = (label, opts, k) => {
      body.appendChild(h("div", "clabel", label));
      const row = h("div", "cwords");
      for (const [key, text] of opts) {
        const s = h("button", "cw" + (L[k] === key ? " on" : ""), text);
        s.addEventListener("click", () => set(k, key));
        row.appendChild(s);
      }
      body.appendChild(row);
    };
    swatches("Skin", C.SKIN.map((_, i) => i), (i) => C.SKIN[i], "skin");
    swatches("Hair", Object.keys(C.HAIR), (k) => C.HAIR[k], "hair");
    words("Worn", [["tousled", "Tousled"], ["swept", "Swept"], ["crop", "Cropped"], ["tail", "Tied back"], ["long", "Long"], ["bob", "Bob"], ["braid", "Braided"]], "style");
    // the painted face itself: step through the faces painted for your skin
    if (GW.faces) {
      body.appendChild(h("div", "clabel", "Features"));
      const row = h("div", "cwords");
      const n = GW.faces.count(GW.year.lookFor(me), me.gender), i = ((L.faceSeed || 101) % Math.max(1, n)) + 1;
      const b = h("button", "cw", "\u21bb Another face" + (n > 1 ? "  (" + i + " of " + n + ")" : ""));
      b.addEventListener("click", () => { L.faceSeed = (L.faceSeed || 101) + 1; delete L.painted; dirty = true; render(true); });
      row.appendChild(b);
      body.appendChild(row);
    }
    words("Face shape", [["fine", "Fine"], ["sharp", "Sharp"], ["strong", "Strong"], ["soft", "Soft"], ["long", "Long"]], "face");
    swatches("Eyes", Object.keys(C.EYES), (k) => "radial-gradient(circle, " + C.EYES[k][0] + " 20%, " + C.EYES[k][1] + " 60%, " + C.EYES[k][2] + ")", "eye");
    words("Outfit", [[undefined, "As issued"], ["houserobe", "House robe"], ["pale", "Undyed robe"], ["gown", "Gown"], ["coat", "Short coat"], ["tunic", "Tunic"],
      ["tabard", "Tabard"], ["cloak", "Cloak"], ["halfcape", "Half-cape"], ["sleeveless", "Sleeveless"]], "outfit");
    words("Dress", [["trousers", "Trousers"], ["skirt", "Hakama"]], "lower");
    words("Build", GW.year.BUILDS.map((b, i) => [i, b.name]), "build");
    words("Hat", [[undefined, "None"], ["cap", "Soft cap"], ["biretta", "Biretta"], ["felt", "Felt hat"], ["tricorn", "Tricorn"], ["hood", "Hood up"],
      ["coif", "Coif"], ["veil", "Veil"], ["circlet", "Circlet"], ["bow", "Ribbon"]], "hat");
    // spectacles, or something else over the eyes (one or the other)
    {
      body.appendChild(h("div", "clabel", "Over the eyes"));
      const row = h("div", "cwords");
      const now = L.facewear ? L.facewear + (L.facewear === "patch" ? ":" + (L.faceSide < 0 ? -1 : 1) : "") : (L.specs || "none");
      for (const [key, text] of [["none", "Nothing"], ["round", "Spectacles"], ["half", "Half-moons"], ["pincenez", "Pince-nez"], ["monocle", "Monocle"],
        ["patch:1", "Patch, left"], ["patch:-1", "Patch, right"], ["halfmask", "Half-mask"], ["domino", "Velvet mask"]]) {
        const s = h("button", "cw" + (now === key ? " on" : ""), text);
        s.addEventListener("click", () => {
          const [fw, side] = key.split(":");
          if (fw === "none" || fw === "round" || fw === "half") { L.specs = fw; delete L.facewear; delete L.faceSide; }
          else { L.specs = "none"; L.facewear = fw; L.faceSide = side ? +side : 1; }
          dirty = true; render(true);
        });
        row.appendChild(s);
      }
      body.appendChild(row);
    }
    words("Earrings", [[undefined, "None"], ["stud", "Studs"], ["hoop", "Hoops"], ["drop", "Drops"]], "earring");
  }
  function godStep(body) {
    for (const id in GW.year.GODS) {
      const g = GW.year.GODS[id];
      const b = h("button", "copt" + (me.god === id ? " on" : ""));
      b.appendChild(h("div", "cname", g.name.charAt(0).toUpperCase() + g.name.slice(1) + ", " + g.title));
      b.appendChild(h("div", "cabout", g.about));
      b.appendChild(h("div", "cboon", "+5 " + GW.school.SKILL_NAMES[g.skill] + ". " + g.boon));
      b.addEventListener("click", () => { me.god = id; render(true); });
      body.appendChild(b);
    }
  }

  // ---------- The view: you, turning slowly, in the gateway ----------
  // the phone's safe-area insets, in pixels (the notch, the camera, the home bar)
  let probe = null;
  function safe() {
    if (!probe) {
      probe = document.createElement("div");
      probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--safe-t) var(--safe-r) var(--safe-b) var(--safe-l)";
      document.body.appendChild(probe);
    }
    const c = getComputedStyle(probe);
    return { t: parseFloat(c.paddingTop) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 };
  }
  api.update = function (dt, camera) {
    if (!onDone) return;                  // through the gate: the arrival has the camera now
    const [dx] = GW.input.takeLook();
    GW.input.takeZoom(); GW.input.takeAct(); GW.input.takeMenu(); GW.input.takeTap();
    // drag to turn yourself all the way round; left alone, you sway gently about the way you were left facing
    if (dx) { turn += dx * 0.012; still = 0; } else still += dt;
    if (still > 1.5) spin += dt * 0.25 * Math.min(1, still - 1.5);
    // rebuild the model a moment after the last change, not on every tap
    if (dirty) { wait += dt; if (wait > 0.12) { dirty = false; wait = 0; GW.player.rebuild(GW.year.lookFor(me)); } }
    const p = GW.player.pos;
    GW.player.yaw = Math.PI + turn + Math.sin(spin) * 0.9;
    GW.player.idle(dt);
    // the panel covers part of the screen, and a phone's notch or camera the top of it:
    // centre yourself in what's left, and stand the camera back if that's small
    const W = innerWidth, H = innerHeight, panel = document.querySelector("#create .cpanel"), sa = safe();
    const r = panel ? panel.getBoundingClientRect() : { top: H, left: W };
    const land = W > H;
    const room = land ? H - sa.t - sa.b : r.top - sa.t;                 // the height you've got to stand in
    const far = land ? 3.6 * Math.max(1, (H * 0.92) / room) : 4.4 * Math.max(1, (H * 0.44) / room);
    camera.position.set(p.x, p.y + 1.25, p.z - far);
    camera.lookAt(p.x, p.y + 0.9, p.z);
    if (panel) {
      if (land) camera.setViewOffset(W, H, (W - r.left - sa.l) / 2, (sa.b - sa.t) / 2, W, H);
      else camera.setViewOffset(W, H, 0, (H - r.top - sa.t) / 2, W, H);
    }
  };
  return api;
})();
