// ============================================================
// year.js — who you are, the three terms, the cull, and how a year ends
// ============================================================
// You choose at the gate: a name, a house, a face, a patron god (create.js
// shows the choices; this file knows what they mean). Your house sets the
// name the year calls you by, and every line that says "Halloran" says your
// house instead.
//
// The year is thirty days in three terms of ten. The last afternoon of each
// term is the trial: the whole year in the quad, each showing the skill they
// choose, for a great deal of merit. At the next dawn the bottom four of the
// Standing are culled (sent home), you included. After the third trial the
// year is over: the highest-ranked survivor of each house goes home as its
// heir. Every ending is told back to you: who you killed and whether anyone
// knew, who you loved, who you swore to and who sold you, what became of
// your cousins, and who's left. Then a new year, with a new cast.

GW.year = (function () {
  const api = {};
  const Y = () => GW.state.year;
  const L = () => GW.lines.year;
  const B = () => GW.school.B;
  const by = (id) => GW.cast.byId[id];
  const now = () => GW.state.day * 1440 + GW.state.minutes;
  api.DAYS = 30; api.TERM = 10; api.CULL = 4;
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
    "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const num = (n) => WORD[n] || String(n);
  api.num = num;
  const are = (n) => (n ? num(n) : "none") + (n === 1 ? " is" : " are"), were = (n) => (n ? num(n) : "none") + (n === 1 ? " was" : " were");
  const cullWord = () => WORD[api.CULL] || String(api.CULL);
  api.TERMS = ["the Term of Ash", "the Term of Frost", "the Term of Embers"];

  // ---------- The gods ----------
  api.GODS = {
    vael: { name: "Vael", title: "the Iron Father", skill: "blade",
      about: "God of oaths and edges. Soldiers pray to him before a battle.",
      boon: "A duel you win is worth twice the merit." },
    ismene: { name: "Ismene", title: "the Lamp", skill: "lore",
      about: "Goddess of ink, memory and slow remedies. Her priests keep the libraries.",
      boon: "The herbals give up their poison at Lore 12, not 16." },
    sarth: { name: "Sarth", title: "the Veiled", skill: "guile",
      about: "God of locks, masks and second faces. His shrines are hard to find.",
      boon: "Being seen about the place, or out after curfew, counts for half at an inquest." },
    aune: { name: "Aune", title: "the Fair", skill: "grace",
      about: "Goddess of feasts, marriages and treaties. Treaties are signed in her temples.",
      boon: "Everyone you meet starts a little warmer towards you." },
    bellwarden: { name: "the Bellwarden", title: "who does not sleep", skill: "nerve",
      about: "The god who rings the hours, and keeps watch on the watchers. The Academy's bells are his.",
      boon: "The proctors are slower to notice you after curfew." },
  };
  api.god = (id) => api.GODS[id] || null;
  api.myGod = () => api.god(GW.state.me && GW.state.me.god);
  api.boon = (skill) => { const g = api.myGod(); return !!g && g.skill === skill; };

  // ---------- Who you are ----------
  api.first = () => (GW.state.me && GW.state.me.first) || "";
  api.houseName = () => GW.cast.HOUSE[GW.cast.PLAYER_HOUSE].name;
  api.fullName = () => (api.first() ? api.first() + " " : "") + api.houseName();
  api.startSkills = function (me) {
    const sk = { blade: 10, lore: 10, grace: 10, guile: 10, nerve: 10 };
    sk[GW.cast.HOUSE[me.house].skill] += 4;
    const g = api.god(me.god);
    if (g) sk[g.skill] += 5;
    return sk;
  };
  api.DEFAULT_LOOK = { skin: 1, hair: "brown", style: "tousled", eye: "grey", lower: "trousers", build: 1, face: "fine", specs: "none" };
  // face shapes for the creator: multipliers on the head and the painted face ("fine" is the face as first drawn)
  api.FACES = {
    fine: {},
    sharp: { cheek: 0.9, chin: 0.85, chinLen: 1.1, nose: 0.95, noseLen: 1.08, eyeTilt: 0.035, arch: 1.35 },
    strong: { cheek: 1.06, chin: 1.3, chinLen: 1.05, browW: 1.05, nose: 1.12, eyeSize: 0.92, arch: 0.8, mouthW: 1.08 },
    soft: { cheek: 1.12, chin: 0.85, chinLen: 0.9, nose: 0.94, noseLen: 0.9, eyeSize: 1.1 },
    long: { cheek: 0.95, chinLen: 1.14, noseLen: 1.14, eyeSet: -0.015, mouthW: 0.94 },
  };
  api.BUILDS = [{ name: "Slight", h: 0.95, w: 0.93 }, { name: "Middling", h: 1, w: 1 }, { name: "Tall", h: 1.05, w: 1.07 }];
  // the model's look: your choices, in your house's colours
  api.lookFor = function (me) {
    const C = GW.cast, H = C.HOUSE[me && C.HOUSE[me.house] ? me.house : "halloran"];
    if (!me) return {};                                   // the fifth Halloran, as first drawn
    const look = { lining: H.lining, liningDark: H.dark, metal: C.METALS[H.metal], gem: H.gem, cord: H.cord, sash: H.sash };
    if (!me.look) return look;
    const l = Object.assign({}, api.DEFAULT_LOOK, me.look), b = api.BUILDS[l.build] || api.BUILDS[1];
    look.skin = C.SKIN[l.skin] || C.SKIN[1]; look.hair = C.HAIR[l.hair] || C.HAIR.brown; look.hairStyle = l.style;
    look.eye = C.EYES[l.eye] || C.EYES.grey; look.lower = l.lower; look.height = b.h; look.width = b.w;
    look.brow = C.browFor(C.HAIR[l.hair] ? l.hair : "brown");
    // a young woman: a finer jaw and brow, fuller lips (on top of the face shape chosen)
    const F = me.gender === "f" ? { jaw: 0.94, full: 1.2, browThick: 0.78, chin: 0.9, browW: 0.97, mouthW: 0.96 } : {};
    const shape = api.FACES[l.face] || {};
    for (const k of new Set(Object.keys(F).concat(Object.keys(shape)))) {
      if (k === "eyeSet" || k === "eyeTilt") look[k] = (shape[k] || 0) + (F[k] || 0);
      else look[k] = (shape[k] !== undefined ? shape[k] : 1) * (F[k] !== undefined ? F[k] : 1);
    }
    if (l.specs === "round" || l.specs === "half") look.specs = l.specs;
    // an outfit of your choosing (none: the robe as issued), without the odds and ends others add to theirs
    if (l.outfit && C.CUTS.indexOf(l.outfit) >= 0) Object.assign(C.dressAs(look, l.outfit, H), { hat: null, pack: null, pauldron: null });
    // and the hat, face piece and earrings you chose
    if (C.wear) C.wear(look, l, H);
    // a painted face that suits your skin (look.face is the shape chosen above; the painting is kept in look.painted)
    if (GW.faces) { look.face = me.look.painted; look.seed = me.look.faceSeed || 101; GW.faces.ensure(look, me.gender); me.look.painted = look.face; GW.faces.load(look.face); }
    return look;
  };

  // ---------- Every line says your house ----------
  let base = null, named = "Halloran";
  // Halloran is the poor house: a richer one is mocked for other things
  const POOR = [["No wonder you're poor.", "No wonder your house never wins anything."], ["the Hallorans eat off tin plates now", "the Hallorans still write home every night"],
    ["Hallorans can't afford baths.", "Hallorans don't cry."], ["is nearly broke. My father sold the horses to send me here.", "is in more trouble than anyone knows. My father hasn't slept since the spring."],
    ["is nearly broke.", "is in more trouble than anyone knows."],
    ["I heard they sold the horses to send you. Did they sell the plates as well, or are you eating off tin now?", "I heard they had to be talked into sending you. Did they draw lots, and you lost?"],
    ["Did your house sell the horses to pay for that robe?", "Did your house borrow that robe, or just the face?"],
    ["Did they sell the last horse to pay for that robe?", "Did they borrow that robe from the steward?"]];
  const swap = (s, name) => POOR.reduce((t, [a, b]) => t.split(a).join(b), s).replace(/\b([Aa]) Halloran/g, (m, a) => a + (/^[AEIOU]/.test(name) ? "n " : " ") + name).replace(/Halloran/g, name);
  function clone(v, name) {
    if (typeof v === "string") return name === "Halloran" ? v : swap(v, name);
    if (Array.isArray(v)) return v.map(x => clone(x, name));
    if (v && typeof v === "object") { const o = {}; for (const k in v) o[name === "Halloran" ? k : swap(k, name)] = clone(v[k], name); return o; }
    return v;
  }
  function rename(name) {
    if (!base) base = clone(GW.lines, "Halloran");
    if (name === named) return;
    const fresh = clone(base, name);
    for (const k in fresh) GW.lines[k] = fresh[k];
    named = name;
    if (GW.say.vary) GW.say.vary();          // (the fresh copies are plain strings again)
  }

  // ---------- Setting up a year (before the cast is dealt) ----------
  api.setup = function () {
    GW.state.year = Object.assign({ trials: {}, culled: {}, over: false }, GW.state.year || {});
    GW.cast.setPlayerHouse(GW.state.me ? GW.state.me.house : "halloran");
    rename(api.houseName());
  };

  // ---------- The calendar ----------
  api.term = (d) => GW.clamp(Math.ceil((d || GW.state.day) / api.TERM), 1, 3);
  api.trialDay = (d) => d % api.TERM === 0 && d <= api.DAYS;
  api.isTrial = (d, b) => api.trialDay(d) && b === B().afternoon;
  api.trialDone = (d) => !!(Y() && Y().trials && Y().trials[d] && Y().trials[d].me);
  // a line for the journal: where you are in the year
  api.calendar = function () {
    const d = GW.state.day, t = api.term(d), end = t * api.TERM;
    const s = "Day " + Math.min(d, api.DAYS) + " of " + api.DAYS + " · " + cap(api.TERMS[t - 1]) + ".";
    if (d > api.DAYS) return "The year is over. The heirs are being named.";
    if (d === end && api.trialDone(d)) return s + (t < 3 ? " The trial is done. At dawn, the bottom " + cullWord() + " of the Standing are sent home." : " The last trial is done. At dawn, the heirs are named.");
    if (d === end) return s + " The trial is this afternoon, in the quad.";
    return s + " The trial is on day " + end + (t < 3 ? "; at dawn after it, the bottom " + cullWord() + " of the Standing are sent home." : "; at dawn after it, the heirs are named.");
  };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- The trial ----------
  // how the others did (from the seed): applied once, whenever it's first needed
  function npcTrial(d) {
    const s = Y(), T = s.trials[d] = s.trials[d] || {};
    if (T.npc) return T;
    T.npc = {};
    for (const st of GW.cast.students) {
      if (st.dead && st.dead.day <= d) continue;
      const r = GW.rng((GW.cast.seed ^ (d * 6151 + st.id * 97)) >>> 0);
      let best = 0;
      for (const k of GW.cast.SKILLS) best = Math.max(best, st.skills[k]);
      const sc = GW.clamp(0.3 + best / 100 * 0.6 + (r() - 0.5) * 0.4, 0, 1);
      const m = Math.round(sc * 18) + 2;
      T.npc[st.id] = m;
      GW.state.merits[st.id] = (GW.state.merits[st.id] || 0) + m;
    }
    return T;
  }
  api.npcTrial = npcTrial;
  function sit(k, d) {
    GW.setMode("lesson");
    GW.ui.show("hud", false);
    GW.games.start(k, {
      skill: GW.state.skills[k], title: "The trial · " + GW.school.SUBJECT[k].name, sub: "Before the whole year",
      onDone: (score) => {
        const T = npcTrial(d), merit = Math.round(score * 18) + 2;
        T.me = { skill: k, score, merit };
        GW.state.merit += merit;
        GW.state.skills[k] = Math.min(100, GW.state.skills[k] + 2);
        const rows = Object.keys(T.npc).map(id => ({ id: +id, m: T.npc[id] })).concat([{ id: "me", m: merit }])
          .sort((a, b) => b.m - a.m || (a.id === "me" ? -1 : b.id === "me" ? 1 : a.id - b.id));
        const place = rows.findIndex(x => x.id === "me") + 1;
        const nm = (x) => x.id === "me" ? "you" : by(x.id).full;
        GW.setMode("card");
        GW.ui.show("hud", true);
        GW.ui.openCard("The trial", [
          "+" + merit + " merit, and +2 " + GW.school.SKILL_NAMES[k] + ". You placed " + GW.day.ordinal(place) + " of " + rows.length + ".",
          L().trialTop.replace("{a}", nm(rows[0])).replace("{b}", nm(rows[1])).replace("{c}", nm(rows[2])),
          api.term(d) < 3 ? L().cullWarn.replace("{n}", cullWord()) : L().lastWarn,
        ], { onEnd: () => { GW.setMode("play"); GW.save(); } });
      },
    });
  }

  // ---------- At the bells ----------
  api.onBell = function (block) {
    const s = Y(), d = GW.state.day;
    if (!s || s.over) return;
    if (block === B().afternoon && api.trialDay(d) && !api.trialDone(d)) GW.director.queue("termTrial", { day: d }, now() + 3, 225);
    if (block === B().dusk && api.trialDay(d)) {
      const T = npcTrial(d);
      if (!T.me) {
        T.me = { missed: true, merit: -8 };
        GW.state.merit -= 8;
        GW.ui.toast("You missed the trial", "−8 merit. The whole year noticed.");
      }
    }
    if (block === B().dawn) dawn();
  };
  // after a load: put back whatever was interrupted (cards leave the queue when they start)
  api.resume = function () {
    const s = Y(), d = GW.state.day, q = GW.state.director && GW.state.director.queue;
    if (!s || !q) return;
    const queued = (k) => q.some(c => c.kind === k);
    if (s.over) {
      if (queued("graduation") || queued("culledYou")) return;
      const mine = Object.keys(s.culled).find(k => s.culled[k].indexOf("me") >= 0);
      if (mine) GW.director.queue("culledYou", { day: +mine, ids: s.culled[mine] }, now(), 1e7);
      else GW.director.queue("graduation", {}, now(), 1e7);
      return;
    }
    if (api.isTrial(d, GW.clock.blockIndex(GW.state.minutes)) && !api.trialDone(d) && !queued("termTrial")) GW.director.queue("termTrial", { day: d }, now() + 1, 225);
  };
  // a new day: the term may have ended in the night
  function dawn() {
    const s = Y(), prev = GW.state.day - 1;
    if (prev >= api.DAYS) {
      s.over = true;
      GW.director.queue("graduation", {}, now(), 1e7);
    } else if (prev > 0 && prev % api.TERM === 0 && !s.culled[prev]) cull(prev);
  }
  function cull(d) {
    const s = Y();
    npcTrial(d);
    GW.school.redraw();
    const order = GW.state.board.order || [];
    const bottom = order.slice(-api.CULL);
    s.culled[d] = bottom;
    if (bottom.indexOf("me") >= 0) {
      s.over = true;
      GW.director.queue("culledYou", { day: d, ids: bottom }, now(), 1e7);
      return;
    }
    for (const id of bottom) GW.blood.expel(id, "culled");
    GW.state.social.news.push({ day: GW.state.day, text: L().cullNews.replace("{names}", list(bottom.map(id => by(id).full))), ids: bottom });
    GW.school.redraw();
    GW.director.queue("cull", { day: d, ids: bottom }, now(), 1e7);
  }
  const list = (a) => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  api.list = list;

  // the highest-ranked survivor of each house: { house: id | "me" }
  api.heirs = function () {
    const out = {};
    for (const id of GW.state.board.order || []) {
      const h = id === "me" ? GW.cast.PLAYER_HOUSE : by(id) && !by(id).dead ? by(id).house : null;
      if (h && !(h in out)) out[h] = id;
    }
    return out;
  };

  // ---------- The cards ----------
  function registerCards() {
    const C = GW.director.CARDS, T = GW.talk;
    C.termTrial = function (data) {
      GW.fx.play("bell", { n: 2, f: 220 });
      if (data.day !== GW.state.day || api.trialDone(data.day)) return;
      const t = api.term(data.day), sk = GW.state.skills;
      GW.director.go("quad", -1.2, 4.2, Math.PI, () => {
        T.scene({ plate: "provost" });
        const PROVOST = { title: ["The first trial", "The second trial", "The last trial"][t - 1], sub: cap(api.TERMS[t - 1]) + ", before the whole year", css: "#c9a35a" };
        T.say(PROVOST, L().trialOpen[t - 1].replace("{n}", cullWord()), () => T.offer(GW.cast.SKILLS.map(k => ({
          label: GW.school.SUBJECT[k].name + " (" + GW.school.SKILL_NAMES[k] + " " + sk[k] + ")",
          fn: () => { T.closeScene(); sit(k, data.day); },
        })).concat([{ label: "Stand aside (−8 merit)", small: true, fn: () => {
          const R = npcTrial(data.day);
          R.me = { missed: true, merit: -8 }; GW.state.merit -= 8;
          T.say(null, L().trialAside, () => { T.closeScene(); GW.save(); });
        } }])));
      });
    };
    C.cull = function (data) {
      GW.setMode("card");
      GW.fx.play("dread"); GW.fx.pulse();
      const rank = GW.school.myRank(), n = (GW.state.board.order || []).length, t = api.term(data.day + 1);
      GW.ui.openCard("The cull", [L().cullOpen, list(data.ids.map(id => by(id).full)) + ".",
        L().cullAfter.replace("{rank}", GW.day.ordinal(rank)).replace("{n}", n).replace("{term}", api.TERMS[t - 1])],
        { plate: "cull", onEnd: () => { GW.setMode("play"); GW.save(); } });
    };
    C.culledYou = function (data) {
      GW.setMode("card");
      const others = data.ids.filter(id => id !== "me").map(id => by(id).full);
      GW.fx.play("dread"); GW.fx.shake(0.4); GW.fx.pulse();
      GW.ui.openCard("The cull", [L().cullOpen, list(others.concat(["you"])) + ".", L().cullYou], { plate: "cull", onEnd: () => api.finish("culled") });
    };
    C.graduation = function () {
      const H = api.heirs(), mine = H[GW.cast.PLAYER_HOUSE] === "me";
      const lines = [L().gradOpen];
      for (const h of GW.cast.HOUSES) {
        const id = H[h.id];
        lines.push("House " + h.name + ": " + (id === "me" ? "you." : id != null ? by(id).full + "." : L().noHeir));
      }
      GW.setMode("card");
      GW.fx.play("bell", { n: 2, f: 220 });
      GW.ui.openCard("Graduation", lines, { plate: "graduation", onEnd: () => api.finish(mine ? "heir" : "spare") });
    };
  }

  // ---------- The end of your year ----------
  // how: heir / spare / culled (this file) or hanged / confessed / killed (blood.js, which passes its own words)
  api.finish = function (how, title, text) {
    GW.setMode("ended");
    for (const id of ["hud", "talk", "game"]) GW.ui.show(id, false);
    const E = L().ending[how];
    if (E) {
      const H = api.heirs(), heir = H[GW.cast.PLAYER_HOUSE];
      title = E.title;
      text = E.text.replace(/\{house\}/g, api.houseName()).replace("{h}", heir != null && heir !== "me" ? by(heir).full : "nobody");
    }
    const lines = [text].concat(epilogue(how));
    GW.ui.el("end-title").textContent = title;
    // read out one paragraph at a time
    const box = GW.ui.el("end-text");
    box.textContent = "";
    lines.forEach((t, i) => {
      const p = document.createElement("span"); p.className = "epi"; p.textContent = t;
      p.style.animationDelay = (1.1 + i * 0.55).toFixed(2) + "s";
      box.appendChild(p);
    });
    GW.ui.el("ending").style.setProperty("--last", (1.4 + lines.length * 0.55).toFixed(2) + "s");
    GW.ui.show("ending", true);
    GW.ui.el("ending").scrollTop = 0;
    if (how === "heir") { GW.fx.play("great"); GW.fx.play("bell", { n: 3, f: 262 }); GW.fx.flash("rgba(201,163,90,0.9)", 0.5); }
    else if (how === "spare") GW.fx.play("bell", { n: 1, f: 175 });
    else { GW.fx.play("dread"); GW.fx.flash("#8e1f26", 0.6); }
    chronicle(how, title);
    // the year is over: the save goes with it
    try { localStorage.removeItem(GW.SAVE_KEY); } catch (e) { /* fine */ }
  };

  // what you did, and who's left
  function epilogue(how) {
    const st = GW.state, H = st.hearts || {}, out = [], E = L().epi;
    const alive = (id) => !!by(id) && !by(id).dead;
    const gone = how === "hanged" || how === "confessed" || how === "killed";
    const god = api.myGod();
    out.push(api.fullName() + (god ? ", sworn to " + god.name : "") + ". Day " + Math.min(st.day, api.DAYS) + " of the year" +
      (st.board && st.board.order ? "; last drawn " + GW.day.ordinal(GW.school.myRank()) + " of " + st.board.order.length + " in the Standing." : "."));
    // by your hand
    const recs = st.blood ? Object.keys(st.blood.dead).map(id => Object.assign({ id: +id }, st.blood.dead[id])) : [];
    const mine = recs.filter(r => r.by === "me" && ["attempt", "expelled", "culled"].indexOf(r.how) < 0);
    if (mine.length) {
      let s = E.kills.replace("{names}", list(mine.map(r => by(r.id).full)));
      const unfound = mine.filter(r => !r.found).length;
      const cases = st.blood.cases.filter(c => c.by === "me");
      const accident = cases.filter(c => c.verdict === "accident").length, open = cases.filter(c => c.found && c.verdict === "open").length;
      if (unfound) s += " " + (unfound === mine.length ? (unfound === 1 ? E.unfoundAll1 : E.unfoundAll) : (unfound === 1 ? E.unfound1 : E.unfound.replace("{n}", unfound)));
      if (accident) s += " " + E.accident.replace("{n}", accident === 1 ? "one" : accident);
      if (open) s += " " + E.open.replace("{n}", open === 1 ? "One case is" : open + " cases are");
      out.push(s);
    } else if (!gone) out.push(E.clean);
    // who you loved
    if (H.lover != null && alive(H.lover)) out.push(E.lover[how === "heir" || how === "spare" ? "home" : how === "culled" ? "culled" : "dead"].replace(/\{l\}/g, by(H.lover).full).replace(/\{they\}/g, GW.cast.pronoun(by(H.lover)).they));
    else {
      const lost = H.lover != null ? H.lover : H.lostLover;
      if (lost != null && by(lost) && by(lost).dead) out.push((GW.blood.sentHome(by(lost).dead) ? E.loverHome : E.loverLost).replace("{l}", by(lost).full));
    }
    if (H.exes && H.exes.length) out.push(E.exes.replace("{n}", H.exes.length === 1 ? "One former lover" : H.exes.length + " former lovers"));
    // who you swore to, and who sold you
    const sworn = H.pacts ? Object.keys(H.pacts).map(Number).filter(alive) : [];
    if (sworn.length) out.push(E.sworn.replace("{names}", list(sworn.map(id => by(id).full))));
    if (H.betrayals && H.betrayals.length) out.push(E.sold.replace("{names}", list(H.betrayals.map(b => by(b.id).full))));
    // what you knew
    const known = H.known ? Object.keys(H.known).filter(id => !H.known[id].exposed && alive(+id)).length : 0;
    const ruined = H.exposed ? Object.keys(H.exposed).length : 0;
    if (known) out.push((gone ? E.secretsBuried : E.secretsKept).replace("{n}", known === 1 ? "one secret" : num(known) + " secrets"));
    if (ruined) out.push(E.ruined.replace("{n}", ruined === 1 ? "one person" : num(ruined) + " people"));
    // your cousins
    const kin = GW.cast.students.filter(s => s.house === GW.cast.PLAYER_HOUSE);
    const kAlive = kin.filter(s => !s.dead), kDead = kin.filter(s => s.dead && ["expelled", "culled"].indexOf(s.dead.how) < 0), kHome = kin.filter(s => s.dead && ["expelled", "culled"].indexOf(s.dead.how) >= 0);
    const parts = [];
    if (kAlive.length) parts.push(list(kAlive.map(s => s.first)) + (kAlive.length === 1 ? " is" : " are") + " still standing");
    if (kDead.length) parts.push(list(kDead.map(s => s.first)) + (kDead.length === 1 ? " is" : " are") + " on the Tally Stone");
    if (kHome.length) parts.push(list(kHome.map(s => s.first)) + (kHome.length === 1 ? " was" : " were") + " sent home");
    out.push(E.kin.replace("{n}", num(kin.length)) + " " + list(parts) + ".");
    // the year
    const all = GW.cast.students, left = all.filter(s => !s.dead).length + (gone || how === "culled" ? 0 : 1);
    const stone = all.filter(s => s.dead && ["expelled", "culled"].indexOf(s.dead.how) < 0 && (s.dead.found || s.dead.how === "hanged")).length + (gone ? 1 : 0);
    const home = all.filter(s => s.dead && ["expelled", "culled"].indexOf(s.dead.how) >= 0).length + (how === "culled" ? 1 : 0);
    out.push(E.year.replace("{n}", num(all.length + 1)).replace("{left}", num(left)).replace("{stone}", are(stone)).replace("{home}", were(home)));
    const friends = Object.keys(st.bonds).filter(id => st.bonds[id].aff >= 5 && alive(+id)).length;
    out.push(friends ? friends + (friends === 1 ? " friend" : " friends") + " to remember you." : "Nobody in particular to remember you.");
    return out;
  }

  // ---------- The chronicle: every year you've played ----------
  const CHRON = "godsworn.chronicle";
  function chronicle(how, title) {
    try {
      const list = JSON.parse(localStorage.getItem(CHRON) || "[]");
      const st = GW.state;
      list.push({ n: list.length ? list[list.length - 1].n + 1 : 412, name: api.fullName(), god: st.me && st.me.god || null, title, how, day: Math.min(st.day, api.DAYS),
        rank: st.board && st.board.order ? GW.school.myRank() : 0, of: st.board && st.board.order ? st.board.order.length : 0 });
      while (list.length > 30) list.shift();
      localStorage.setItem(CHRON, JSON.stringify(list));
    } catch (e) { /* private mode: no memory of past years */ }
  }
  api.chronicle = function () { try { return JSON.parse(localStorage.getItem(CHRON) || "[]"); } catch (e) { return []; } };
  api.yearNumber = function () { const c = api.chronicle(); return c.length ? c[c.length - 1].n + 1 : 412; };
  // the title screen: the years before this one
  api.showChronicle = function () {
    const el = document.getElementById("chronicle");
    if (!el) return;
    const past = api.chronicle().slice(-6).reverse();
    el.innerHTML = "";
    if (!past.length) { el.classList.add("hidden"); return; }
    el.classList.remove("hidden");
    const head = document.createElement("div"); head.className = "chead"; head.textContent = "The years before";
    el.appendChild(head);
    for (const y of past) {
      const row = document.createElement("div"); row.className = "crow";
      row.textContent = "Year " + y.n + " · " + y.name + " · " + y.title + (y.how === "heir" || y.how === "spare" ? "" : ", day " + y.day);
      el.appendChild(row);
    }
  };

  api.init = function () { registerCards(); api.showChronicle(); };
  return api;
})();
