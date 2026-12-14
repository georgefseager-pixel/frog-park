// ============================================================
// blood.js — killing, being found out, and being hunted
// ============================================================
// The Academy forbids killing, and punishes being *found*. This is the part
// of the game that keeps count.
//
//   Deaths     a student killed (by you, by another student, or hanged after
//              an inquest) is gone for the rest of the year: off the
//              timetable, off the Standing, a name for the Tally Stone.
//   Ways       your father's knife (from your trunk), in a struggle; or a
//              honey cake laced with nightshade brewed in the library, which
//              kills in the night.
//   Bodies     lie where they fell until someone finds them: anyone who
//              walks close, or whoever comes by at the next bell. Hidden,
//              they may lie for days. Blood on you stays until you wash.
//   Witnesses  everyone who could see you do it. Friends who trust you and
//              people who are afraid of you keep quiet; the rest go to the
//              proctors at the next bell, so you have until then to change
//              their minds. A master who sees it doesn't wait.
//   Inquests   when a death is found, the proctors weigh everyone: who was
//              there, who had reason, who was seen with blood on them, who
//              gave the victim food, what was found in whose room. You can
//              keep quiet, call in a friend's word, or point at someone
//              else. The likeliest is hanged, if the case is strong enough;
//              if that's you, you're tried.
//   The others kill too: bitter rivals with the temper for it, a night at a
//              time. Their deaths come to inquest like yours, and you are
//              always a suspect.
//   Hunted     someone who hates you enough, and has the nerve, will come
//              for you when you're alone. Friends may warn you first.
//   Duels      the sanctioned kind: in the ring, to the first three touches,
//              in front of everyone. Winning is merit and fear.
//
// Everything is in GW.state.blood, and saved.

GW.blood = (function () {
  const api = {};
  const S = () => GW.state.blood;
  const B = () => GW.school.B;
  const has = (st, t) => st.traits.indexOf(t) >= 0;
  const L = () => GW.lines.blood;
  const key = (d, b) => d + ":" + b;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  api.fresh = () => ({
    dead: {},          // id -> { day, block, place, x, z, how, by, hidden, found, caseId }
    cases: [],         // see open()
    nextCase: 1,
    bloody: 0,         // blood on your hands and sleeves (the day it got there), 0 = clean
    knife: "trunk",    // your father's knife: "trunk" | "carried" | "planted"
    knifeBloody: false,
    poison: 0,         // vials of nightshade
    brewed: -9,        // the day you last brewed
    poisoned: [],      // [{ id, day }] who has eaten what you gave them
    where: {},         // "day:block" -> [places you were]
    seen: [],          // [{ id, day, staff }] who saw blood on you
    intent: null,      // { id, from } someone who means to kill you
    warned: null,      // who warned you, and about whom
    wounds: 0,         // times you've come off worse in an ambush
    duelDay: 0, duels: {},
    lastNpcKill: 0,
    pending: [],       // scenes waiting to be played: { kind: "inquest" | "arrest", caseId }
    planted: null,     // { id, day } whose room your bloody knife is in
    suspicion: 0,      // how close the proctors are to you (0..100), as last weighed
  });

  // ---------- Setting up ----------
  const bodies = {};   // id -> model lying in the current place
  api.init = function () {
    GW.state.blood = Object.assign(api.fresh(), GW.state.blood || {});
    for (const st of GW.cast.students) st.dead = null;
    for (const id in S().dead) { const st = GW.cast.byId[id]; if (st) st.dead = S().dead[id]; }
    for (const id in bodies) dropBody(id);
    for (const p of S().pending) p.live = false;          // a scene cut short by a reload is played again
  };
  api.alive = () => GW.cast.students.filter(st => !st.dead);
  // gone from the year, but not dead: expelled, or culled
  api.sentHome = (rec) => !!rec && (rec.how === "expelled" || rec.how === "culled");
  api.isDead = (id) => !!(GW.cast.byId[id] && GW.cast.byId[id].dead);

  // ---------- Who can see you ----------
  // students and staff close enough to see what you do now (except those named)
  api.hides = (place) => HIDES[place] || [];
  // Out of sight: tucked into one of the corners nobody looks into (the same ones you'd hide a
  // body in). There, only someone close by can see what you do. Returns the corner, or null
  api.nook = function (pos) {
    if (GW.world.current.secluded) return { x: pos.x, z: pos.z, name: "down here" };
    for (const h of HIDES[GW.world.current.id] || []) if (dist(h, pos) < 3.4) return h;
    return null;
  };
  api.watchers = function (except, range) {
    except = except || [];
    const p = GW.player.pos, out = { students: [], staff: 0 };
    const tucked = api.nook(p);
    if (!range && tucked) range = 5.5;
    for (const a of GW.people.actors) {
      if (!a.model || a.hidden > 0 || a.leaving || except.indexOf(a.id) >= 0) continue;
      if (dist(a.pos, p) < (range || 15)) out.students.push(a.id);
    }
    // a master sees you if you're close, or in front of them and not far (a turned back sees nothing)
    for (const a of GW.staff.actors) {
      if (!a.model || a.model.visible === false) continue;
      const d = dist(a.pos, p);
      if (d < (range ? Math.min(range, 4.5) : 4.5) || (d < (range ? range + 2 : 16) && GW.staff.sees(a, p, range ? range + 2 : 16) > 0)) out.staff++;
    }
    return out;
  };
  // would this witness keep quiet about you?
  // what someone who saw you do it will do about it:
  //   afraid  too frightened of you to say a word
  //   lie     loves you, or is sworn to you, or near enough: keeps quiet, and will lie for you
  //   silent  likes and trusts you: keeps quiet
  //   hedge   likes you a little: tells, but won't swear to it
  //   spite   hates you, or loved the dead: tells, and adds what they can
  //   tell    tells
  api.stance = function (id, victim) {
    const b = GW.talk.bond(id), tie = GW.hearts && GW.state.hearts ? GW.hearts.tie(id) : null;
    const loved = victim != null && (GW.bonds.rel(id, victim) === "friend" || GW.bonds.rel(id, victim) === "sweetheart");
    if ((b.fear || 0) >= 6) return "afraid";
    if (tie === "lover" || tie === "pact" || (b.aff >= 8 && (b.trust || 0) >= 5)) return loved ? "silent" : "lie";
    if (b.aff >= 6 && (b.trust || 0) >= 3) return loved ? "hedge" : "silent";
    if (b.aff >= 3) return loved ? "tell" : "hedge";
    if (b.aff <= -6 || loved) return "spite";
    return "tell";
  };
  api.silent = function (id, victim) { const k = api.stance(id, victim); return k === "afraid" || k === "lie" || k === "silent"; };

  // ---------- Deaths ----------
  function die(id, how, by, where) {
    const st = GW.cast.byId[id];
    if (!st || st.dead) return null;
    const blk = where.block !== undefined ? where.block : GW.clock.blockIndex(GW.state.minutes);
    const rec = { day: where.day || GW.state.day, block: blk, place: where.place, x: where.x || 0, z: where.z || 0, how, by, hidden: false, found: false };
    S().dead[id] = rec; st.dead = rec;
    if (GW.hearts && GW.state.hearts) GW.hearts.prune();      // a lover, a sworn friend, a lever: gone with them
    return rec;
  }
  // a case for the proctors: one per death
  function open(victim, rec, witnesses) {
    const c = { id: S().nextCase++, victim, day: rec.day, block: rec.block, place: rec.place, how: rec.how, by: rec.by,
      witnesses: (witnesses || []).map(id => ({ id, done: false })), found: false, foundDay: 0, closed: false, verdict: null, accused: {}, alibi: null, score: 0 };
    S().cases.push(c);
    rec.caseId = c.id;
    return c;
  }
  api.caseOf = (id) => S().cases.find(c => c.id === id);
  const now = () => GW.state.day * 1440 + GW.state.minutes;
  // found in bed this morning? (only said so when it's still the morning it was found)
  const morning = (c) => c.foundDay === GW.state.day && (c.foundBlk == null ? GW.clock.blockIndex(GW.state.minutes) : c.foundBlk) <= B().morning && c.place === "room";
  // the death is found: the proctors will hold an inquest
  function found(c, how) {
    if (c.found) return;
    c.found = true; c.foundDay = GW.state.day; c.foundBlk = GW.clock.blockIndex(GW.state.minutes);
    const rec = S().dead[c.victim];
    if (rec) { rec.found = true; rec.foundDay = GW.state.day; }
    unprompt(c.victim);         // the body stays where it lies until you leave; it's out of your hands now
    const st = GW.cast.byId[c.victim], text = GW.lines.blood.foundNews[c.how === "poison" && !morning(c) ? "poisonLate" : ["poison", "fall", "ring", "well", "case"].indexOf(c.how) >= 0 && GW.lines.blood.foundNews[c.how] ? c.how : rec && rec.hidden ? "hidden" : "knife"]
      .replace("{v}", st.full).replace("{place}", GW.school.PLACE_NAMES[c.place] || "the grounds");
    GW.state.social.news.push({ day: GW.state.day, text, ids: [c.victim] });
    // those close to the dead grieve, and look round for someone to blame
    for (const r of st.relations) {
      if (r.kind === "friend" || r.kind === "sweetheart") GW.bonds.note(r.id, (r.kind === "friend" ? "Lost a friend: " : "Lost someone {he} loved: ") + st.full + ".");
    }
    if (how !== "quiet") S().pending.push({ kind: "inquest", caseId: c.id, at: now() + 60 });
    if (GW.schemes) GW.schemes.onDeath(c);       // an hour to hear of it, and do something
    if (GW.director) GW.director.funeral(c.victim, c.id);     // the proctors take a while to gather everyone
  }

  // what follows a death in front of people: they see it (and show it) before the card comes up
  function aftermath(at, w, title, lines) {
    const done = () => { GW.setMode("card"); GW.ui.openCard(title, lines, { plate: "death", onEnd: () => { GW.setMode("play"); GW.input.clear(); GW.save(); } }); };
    const near = GW.people.actors.some(a => a.model && !(a.hidden > 0) && Math.hypot(a.pos.x - at.x, a.pos.z - at.z) < 24);
    if (!near || (w && w.quiet && !w.students.length && !w.staff)) return done();       // tucked away, and nobody near enough to know
    GW.people.react(at, w ? w.students : []);
    GW.setMode("busy");
    // the camera stands back so you can see them
    GW.cam.dist = Math.max(GW.cam.dist, 6); GW.cam.pitch = Math.max(GW.cam.pitch, 0.42);
    setTimeout(done, 2600);
  }

  // ---------- You, with the knife ----------
  // after "Do it" in a conversation: the struggle decides
  // o.betray: they came away with you because they trusted you, and never see it coming;
  // o.range: tucked away somewhere, only those close by can see
  api.attack = function (a, o) {
    o = o || {};
    const st = a.st, me = GW.state.skills, w = api.watchers([a.id], o.range);
    w.quiet = !!o.range;
    GW.setMode("lesson"); GW.ui.show("hud", false); GW.ui.setAct(null);
    GW.player.hold(null);
    GW.games.start("struggle", {
      mine: (me.blade + me.nerve) / 2, theirs: (st.skills.blade + st.skills.nerve) / 2 - (GW.talk.bond(a.id).fear || 0) * 2 - (o.betray ? 7 : 0) - (o.weak || 0),
      title: o.betray ? "The knife, and a friend's back" : "The knife", sub: st.full, st, how: L().attackHow,
      onDone: (score) => {
        GW.ui.show("hud", true);
        if (score >= 0.5) killed(a, w); else botched(a, w);
      },
    });
  };
  function killed(a, w) {
    const id = a.id, st = a.st;
    const rec = die(id, "knife", "me", { place: GW.world.current.id, x: a.pos.x, z: a.pos.z });
    GW.people.remove(id);
    if (!rec) { GW.setMode("play"); return; }          // already dead: nothing to do but walk away
    S().bloody = GW.state.day; S().knifeBloody = true;
    GW.fx.play("dread"); GW.fx.flash("#5a0a10", 0.7); GW.fx.shake(0.5); GW.fx.pulse();
    const c = open(id, rec, w.students);
    // they were last seen walking off with you
    if (a.lured && a.lured.day === GW.state.day) c.lured = a.lured.seen.filter(k => !api.isDead(k) && w.students.indexOf(k) < 0);
    GW.bonds.remember(id, "You killed {him}.");
    showBody(id);
    // a master who sees it acts at once
    if (w.staff) { c.staffSaw = true; found(c, "quiet"); S().pending.push({ kind: "arrest", caseId: c.id, at: now() }); }
    const lines = [L().killed[Math.floor(Math.random() * L().killed.length)].replace(/\{v\}/g, st.first)];
    if (w.staff) lines.push(L().staffSaw);
    else if (w.students.length) lines.push(GW.say.gender(L().wereSeen.replace("{n}", w.students.length === 1 ? GW.cast.byId[w.students[0]].full : w.students.length + " people"), w.students.length === 1 ? GW.cast.byId[w.students[0]] : "x", "n"));
    else lines.push(L().unseen);
    lines.push(L().bloodHint);
    aftermath(rec, w, "", lines);
  }
  function botched(a, w, first) {
    const st = a.st, b = GW.talk.bond(a.id);
    const was = b.fear || 0;
    b.aff = -10; b.trust = -10; b.fear = Math.min(10, was + 4);
    GW.bonds.remember(a.id, "You tried to kill {him}.");
    GW.bonds.note(a.id, "Knows you tried to kill {him}.");
    S().bloody = GW.state.day;
    // a failed attempt is a case without a body: they'll talk, unless they're too frightened
    const rec = { day: GW.state.day, block: GW.clock.blockIndex(GW.state.minutes), place: GW.world.current.id, how: "attempt", by: "me" };
    const c = open(a.id, rec, w.students);
    c.attempt = true; c.found = true; c.foundDay = GW.state.day;
    if (w.staff || !api.silent(a.id)) S().pending.push({ kind: "arrest", caseId: c.id, at: now() + (w.staff ? 0 : 45) });
    else c.closed = true;
    a.leaving = true; a.approach = null;
    GW.setMode("card");
    GW.ui.openCard("", [GW.say.gender((first || L().botched).replace(/\{v\}/g, st.first), st, "v"), w.staff ? L().staffSaw : GW.say.gender((api.silent(a.id) ? L().botchedQuiet : L().botchedLoud).replace(/\{v\}/g, st.first), st, "v")],
      { onEnd: () => { GW.setMode("play"); GW.input.clear(); GW.save(); } });
  }

  // ---------- In their own bed ----------
  // You let yourself into a room at night. Asleep, they're dead before they know it (if your
  // nerve holds); awake, it's a struggle in the dark, and the corridor hears. Nobody sees: the
  // case rests on how you got in, and on who the school thinks had a reason.
  api.bedKill = function (id, o) {
    const st = GW.cast.byId[id], me = GW.state.skills;
    if (!st || st.dead) return;
    const fake = { id, st, pos: { x: 0, z: 0 } };
    const finish = () => {
      const rec = die(id, "knife", "me", { place: "dorm", x: 0, z: 0 });
      if (!rec) { GW.setMode("play"); return; }
      rec.inRoom = true;
      S().bloody = GW.state.day; S().knifeBloody = true;
      GW.fx.play("dread"); GW.fx.flash("#5a0a10", 0.7); GW.fx.shake(0.4); GW.fx.pulse();
      const c = open(id, rec, []);
      c.bedroom = { how: o.how, woke: !!o.awake, lover: GW.hearts.lover() === id };
      GW.bonds.remember(id, "You killed {him} in {his} bed.");
      const lines = [GW.say.gender((o.awake ? L().bedFought : L().bedAsleep[Math.floor(Math.random() * L().bedAsleep.length)]).replace(/\{v\}/g, st.first), st, "v")];
      if (o.awake) lines.push(L().bedHeard);
      lines.push(GW.say.gender(L().bedAfter.replace(/\{v\}/g, st.first), st, "v"), L().bloodHint);
      GW.setMode("card");
      GW.ui.openCard("", lines, { onEnd: () => { GW.setMode("play"); GW.input.clear(); GW.save(); } });
    };
    if (!o.awake) return finish();
    GW.setMode("lesson"); GW.ui.show("hud", false); GW.ui.setAct(null);
    GW.games.start("struggle", {
      mine: (me.blade + me.nerve) / 2, theirs: (st.skills.blade + st.skills.nerve) / 2 - 4 - (GW.talk.bond(id).fear || 0) * 2,
      title: "In the dark", sub: st.full, st, how: L().attackHow,
      onDone: (score) => { GW.ui.show("hud", true); if (score >= 0.5) finish(); else botched(fake, { students: [], staff: 0 }, L().bedBotched); },
    });
  };

  // ---------- Accidents ----------
  // The Great Hall steps, after dark: a push, and a fall that might be no one's fault.
  const STEPS = { x: 0, z: -19.4 }, FOOT = { x: 0.6, z: -16.6 };
  api.canFall = function () {
    if (GW.world.current.id !== "quad") return false;
    const blk = GW.clock.blockIndex(GW.state.minutes);
    return (blk === B().dusk || blk === B().evening || blk === B().curfew) && dist(GW.player.pos, STEPS) < 9;
  };
  api.fall = function (a) {
    const st = a.st, me = GW.state.skills, w = api.watchers([a.id]);
    GW.setMode("lesson"); GW.ui.show("hud", false); GW.ui.setAct(null);
    GW.games.start("struggle", {
      mine: me.nerve, theirs: st.skills.nerve - (GW.talk.bond(a.id).fear || 0) * 2,
      title: "The steps", sub: st.full, st, how: L().fallHow,
      onDone: (score) => {
        GW.ui.show("hud", true);
        if (score < 0.5) return botched(a, w, L().fallBotched);
        const rec = die(a.id, "fall", "me", { place: "quad", x: FOOT.x, z: FOOT.z });
        GW.people.remove(a.id);
        if (!rec) { GW.setMode("play"); return; }
        const c = open(a.id, rec, w.students);
        c.accident = true;
        GW.bonds.remember(a.id, "You pushed {him} down the hall steps.");
        showBody(a.id);
        if (w.staff) { c.staffSaw = true; found(c, "quiet"); S().pending.push({ kind: "arrest", caseId: c.id, at: now() }); }
        const lines = [L().fell[Math.floor(Math.random() * L().fell.length)].replace(/\{v\}/g, st.first)];
        if (w.staff) lines.push(L().staffSaw);
        else if (w.students.length) lines.push(GW.say.gender(L().wereSeen.replace("{n}", w.students.length === 1 ? GW.cast.byId[w.students[0]].full : w.students.length + " people"), w.students.length === 1 ? GW.cast.byId[w.students[0]] : "x", "n"));
        else lines.push(L().fellUnseen);
        aftermath(rec, w, "", lines);
      },
    });
  };
  // ---------- Accidents (accidents.js says where, and who's standing there) ----------
  // o: { how, title, howText, at: {x, z} where the body lies, hidden (out of sight: in the well),
  //      botched, fell (lines), unseen, memory }
  api.accident = function (a, o) {
    const st = a.st, me = GW.state.skills, w = api.watchers([a.id]);
    const wasBloody = S().bloody;
    GW.setMode("lesson"); GW.ui.show("hud", false); GW.ui.setAct(null); GW.ui.setAlt(null);
    GW.games.start("struggle", {
      // their back is to you: it's your nerve, mostly, against how wary they are of you
      mine: me.nerve + 4, theirs: st.skills.nerve - 4 + (GW.talk.bond(a.id).fear || 0) * 2 + (st.traits.indexOf("watchful") >= 0 ? 5 : 0),
      title: o.title, sub: st.full, st, how: o.howText,
      onDone: (score) => {
        GW.ui.show("hud", true);
        if (score < 0.5) { botched(a, w, o.botched); S().bloody = wasBloody; return; }
        const place = GW.world.current.id;
        const rec = die(a.id, o.how, "me", { place, x: o.at.x, z: o.at.z });
        GW.people.remove(a.id);
        if (!rec) { GW.setMode("play"); return; }
        if (o.hidden) rec.hidden = true;
        const c = open(a.id, rec, w.students);
        c.accident = true;
        GW.bonds.remember(a.id, o.memory);
        if (!o.hidden) showBody(a.id);
        if (w.staff) { c.staffSaw = true; found(c, "quiet"); S().pending.push({ kind: "arrest", caseId: c.id, at: now() }); }
        const fill = (t) => GW.say.gender(t.replace(/\{v\}/g, st.first), st, "v");
        const lines = [fill(o.fell[Math.floor(Math.random() * o.fell.length)])];
        if (w.staff) lines.push(L().staffSaw);
        else if (w.students.length) lines.push(GW.say.gender(L().wereSeen.replace("{n}", w.students.length === 1 ? GW.cast.byId[w.students[0]].full : w.students.length + " people"), w.students.length === 1 ? GW.cast.byId[w.students[0]] : "x", "n"));
        else lines.push(fill(o.unseen));
        aftermath(rec, w, "", lines);
      },
    });
  };
  // after a duel you've won: one touch too many. You get one exchange to make it look like a slip
  // (your Blade against theirs sets how forgiving it is), and the ring saw it: what each of them says
  // they saw depends on how they feel about you, and about the dead.
  // what one of the crowd makes of a death in the ring that looked like a slip: those with a reason
  // to (a friend of the dead, an enemy of yours) say you meant it; most of the rest saw a slip
  function ringStance(id, victim) {
    const k = api.stance(id, victim);
    if (k !== "tell") return k;
    const x = GW.cast.byId[id], b = GW.talk.bond(id);
    if (b.aff <= -3 || x.relations.some(q => q.id === victim && (q.kind === "friend" || q.kind === "sweetheart"))) return "tell";
    const h = (id * 7 + victim * 3 + GW.state.day) % 20;
    return h < 11 ? "silent" : h < 17 ? "hedge" : "tell";
  }
  function ringCrowd(st) {
    const out = { slip: [], unsure: [], meant: [] };
    for (const x of GW.people.actors) {
      if (!x.model || x.id === st.id || x.hidden > 0 || x.leaving || Math.hypot(x.pos.x - GW.player.pos.x, x.pos.z - GW.player.pos.z) > 22) continue;
      const k = ringStance(x.id, st.id);
      (k === "lie" || k === "silent" || k === "afraid" ? out.slip : k === "hedge" ? out.unsure : out.meant).push(x.id);
    }
    return out;
  }
  const ringEdge = (st) => (GW.state.skills.blade - st.skills.blade) / 160;
  api.ringPreview = function (st) {
    const z = 0.22 + ringEdge(st), word = z >= 0.28 ? "forgiving" : z >= 0.17 ? "fair" : "tight";
    const cr = ringCrowd(st), names = (ids) => ids.map(id => GW.cast.byId[id].first);
    const list = (ids) => { const n = names(ids); return n.length <= 3 ? n.join(", ").replace(/, ([^,]*)$/, " and $1") : n.slice(0, 2).join(", ") + " and " + (n.length - 2) + " more"; };
    const parts = [];
    if (cr.slip.length) parts.push(list(cr.slip) + " would swear it was a slip");
    if (cr.unsure.length) parts.push(list(cr.unsure) + (cr.unsure.length > 1 ? " aren't sure what they'd say" : " isn't sure what " + GW.say.pro(GW.cast.byId[cr.unsure[0]]).he + "'d say"));
    if (cr.meant.length) parts.push(list(cr.meant) + " would say you meant it");
    return L().ringPreview.replace("{me}", GW.state.skills.blade).replace("{them}", st.skills.blade).replace(/\{s\}/g, st.first).replace("{word}", word)
      + "\n" + (parts.length ? "In the crowd: " + parts.join("; ") + "." : "Hardly anyone is watching.");
  };
  function ringAccident(a, st) {
    GW.setMode("lesson"); GW.ui.show("hud", false); GW.ui.setAct(null);
    GW.games.start("struggle", {
      mine: GW.state.skills.blade, theirs: st.skills.blade,
      title: "The last touch", sub: st.full, st, how: L().ringHow, begin: "Now",
      hitText: ["A feint {he} doesn't read", "Inside {his} guard", "Now"], missText: ["Too obvious", "The Master-at-Arms looks over", "{He} steps back"],
      winWord: "A slip", loseWord: "Seen",
      onDone: (score) => { GW.ui.show("hud", true); ringDone(a, st, score >= 0.5); },
    });
  }
  function ringDone(a, st, clean) {
    const cr = ringCrowd(st), crowd = cr.slip.concat(cr.unsure, cr.meant);
    const P = GW.player.pos, rec = die(st.id, "ring", "me", { place: "quad", x: P.x + Math.sin(GW.player.yaw) * 1.3, z: P.z + Math.cos(GW.player.yaw) * 1.3 });   // in front of you, in the ring
    GW.people.remove(st.id);
    if (!rec) { GW.setMode("play"); return; }
    const c = open(st.id, rec, crowd.slice(0, 8));
    c.crowd = crowd.length;
    GW.state.merit -= 3;
    const fn = (id) => GW.cast.byId[id].first, d = GW.state.day;
    if (!clean) {
      // the Master-at-Arms saw it: no inquest, no waiting
      c.staffSaw = true;
      for (const w of c.witnesses) { w.done = true; w.reported = true; w.stance = "tell"; w.toldDay = d; }
      GW.bonds.remember(st.id, "You killed {him} in the ring, in front of everyone.");
      found(c, "quiet");
      S().pending.push({ kind: "arrest", caseId: c.id, at: now() });
      return aftermath(rec, { students: crowd }, "The ring", [GW.say.gender(L().ringSeen.replace(/\{s\}/g, st.first), st, "s"), "−3 merit."]);
    }
    c.accident = true;
    for (const w of c.witnesses) {
      const k = ringStance(w.id, st.id);
      w.done = true; w.stance = k;
      if (k === "lie") { w.lie = true; GW.bonds.note(w.id, L().noteSwore.replace("{v}", st.first)); }
      else if (k === "silent" || k === "afraid") w.silent = true;
      else { w.reported = true; w.toldDay = d; if (k === "hedge") GW.bonds.note(w.id, L().noteUnsure.replace("{v}", st.first)); else GW.bonds.note(w.id, L().noteMeant.replace("{v}", st.first)); }
    }
    GW.bonds.remember(st.id, "Died in the ring with you. An accident, they said.");
    // a death in the ring is looked into there and then, and the Master-at-Arms was watching:
    // how sure he is that it was a slip is his own affair, and not yours to know beforehand
    c.masterDoubt = Math.round(GW.clamp(12 + Math.random() * 34 - GW.state.skills.grace * 0.15 - (GW.state.skills.blade - st.skills.blade) * 0.3, 4, 48));
    found(c, "quiet");
    S().pending.push({ kind: "inquest", caseId: c.id, at: now() });
    const lines = [L().ringClean.replace(/\{s\}/g, st.first)];
    const meant = c.witnesses.filter(w => w.reported && w.stance !== "hedge").map(w => fn(w.id)), unsure = c.witnesses.filter(w => w.stance === "hedge").map(w => fn(w.id));
    const slip = c.witnesses.filter(w => w.lie || w.silent).map(w => fn(w.id));
    const and = (n) => n.length > 1 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : n[0];
    const said = [];
    if (slip.length) said.push(and(slip) + (slip.length > 1 ? " say" : " says") + " it was a slip");
    if (unsure.length) said.push(and(unsure) + (unsure.length > 1 ? " aren't" : " isn't") + " sure");
    if (meant.length) said.push(and(meant) + (meant.length > 1 ? " are" : " is") + " telling people you meant it");
    if (said.length) lines.push(said.join("; ") + ".");
    lines.push(L().ringNext);
    lines.push("−3 merit.");
    aftermath(rec, { students: crowd }, "The ring", lines);
  }

  // ---------- Poison ----------
  const brewAt = () => GW.year.boon("lore") ? 12 : 16;
  api.canBrew = () => GW.state.skills.lore >= brewAt() && GW.state.day - S().brewed >= 3 && S().poison < 1;
  api.brew = function () {
    const s = S();
    if (s.poison >= 1) return L().brewHave;
    if (GW.state.skills.lore < brewAt()) return L().brewLore.replace("16", brewAt());
    if (GW.state.day - s.brewed < 3) return L().brewSoon;
    s.poison = 1; s.brewed = GW.state.day;
    return null;
  };
  // they ate it: they die in the night
  api.poisonCake = function (id) {
    S().poison = Math.max(0, S().poison - 1);
    S().poisoned.push({ id, day: GW.state.day });
  };

  // ---------- For the other systems ----------
  // sent home in disgrace: gone from the year, but nobody's dead
  // (or culled at the end of a term: how "culled")
  api.expel = function (id, how) {
    const st = GW.cast.byId[id];
    if (!st || st.dead) return;
    const rec = die(id, how || "expelled", null, { place: "gone" });
    rec.found = true;
    GW.people.remove(id);
    if (S().intent && S().intent.id === id) S().intent = null;
  };
  // a confession taken to the proctors: they hang for it
  // ---------- For the schemes (schemes.js) ----------
  // one of them kills another, last night
  api.npcKill = function (killer, victim, o) {
    const v = GW.cast.byId[victim];
    if (!v || v.dead || api.isDead(killer)) return null;
    o = o || {};
    const d = GW.clock.blockIndex(GW.state.minutes) === B().dawn ? GW.state.day - 1 : GW.state.day;
    const w = GW.school.where(v, d, B().curfew);
    const rec = die(victim, "npc", killer, { day: d, block: B().curfew, place: w.place === "room" ? "dorm" : w.place });
    const c = open(victim, rec, []);
    const others = api.alive().filter(x => x.id !== killer && x.id !== victim);
    if (o.witness && others.length) c.npcWitness = others[Math.floor(Math.random() * others.length)].id;
    S().lastNpcKill = GW.state.day;
    GW.people.remove(victim);
    found(c);
    return c;
  };
  // someone has been to the proctors and named a name: the case is open again
  api.named = function (caseId, who, by, w, text) {
    const c = api.caseOf(caseId);
    if (!c || (who !== "me" && api.isDead(who))) return;
    c.named = c.named || {};
    c.named[who] = Math.max(c.named[who] || 0, w || 30);
    c.namedBy = c.namedBy || {}; c.namedBy[who] = by;
    if (text) c.namedText = text;
    if (c.closed && c.verdict !== "accident" && !(c.verdict != null && c.verdict !== "open" && c.verdict !== "acquitted" && !api.isDead(c.verdict))) { c.closed = false; c.verdict = null; c.ruledDay = null; }
    if (c.closed) return;
    if (!S().pending.some(p => p.caseId === c.id && p.kind === "inquest")) S().pending.push({ kind: "inquest", caseId: c.id, at: now() + 90 });
  };
  // the one who means you harm
  api.intend = function (id) { if (!S().intent) { S().intent = { id, from: GW.state.day + 1 }; S().warned = null; } };
  // the proctors turn out the dormitory at dawn
  api.search = function () {
    const s = S(), Ls = GW.lines.schemes;
    if (s.knife === "trunk") {
      const bloody = s.knifeBloody;
      s.knife = null; s.knifeBloody = false;
      if (bloody) { const c = s.cases.filter(c => c.by === "me" && c.found && !c.closed).pop(); if (c) { c.named = c.named || {}; c.named.me = Math.max(c.named.me || 0, 30); c.namedText = Ls.named.knife; } }
      return bloody ? Ls.searchBloody : Ls.searchKnife;
    }
    if (s.knife === "planted" && s.planted && !api.isDead(s.planted.id)) {
      const c = s.cases.filter(c => c.found && !c.closed).pop();
      if (c) api.named(c.id, s.planted.id, null, 45, Ls.named.planted);
      s.knife = null;
      return GW.say.gender(Ls.searchPlanted.replace("{s}", GW.cast.byId[s.planted.id].full), GW.cast.byId[s.planted.id], "s");
    }
    return Ls.searchNothing;
  };
  api.hangFor = function (caseId, id) {
    const c = api.caseOf(caseId), st = GW.cast.byId[id];
    if (!c || !st || st.dead) return;
    hang(st, c);
    c.closed = true; c.verdict = id;
  };
  // a witness to one of yours goes to the proctors after all
  api.report = function (caseId, wid) {
    const c = api.caseOf(caseId);
    if (!c || c.closed) return;
    const w = c.witnesses.find(x => x.id === wid);
    if (w) { w.silent = false; w.lie = false; w.reported = true; w.done = true; w.toldDay = GW.state.day; w.stance = w.stance === "lie" || !w.stance ? "tell" : w.stance; }
    told(c);
  };
  // an alibi, and how often you've leant on one before (and on this same friend)
  function alibiOf(st, kept) {
    const A = S().alibis || (S().alibis = { n: 0, by: {} });
    const a = { id: st.id, name: st.full, kept, n: A.n, same: !!A.by[st.id] };
    if (kept) { A.n++; A.by[st.id] = (A.by[st.id] || 0) + 1; }
    return a;
  }
  // after an inquest you walked away from, some people still have questions: whoever lied for
  // you (they know you weren't with them), and the dead one's friends
  api.doubts = function (a) {
    const st = a.st, b = GW.talk.bond(st.id);
    if (!b.met || st.dead) return null;
    for (const c of S().cases) {
      if (c.by !== "me" || c.ruledDay == null || GW.state.day - c.ruledDay > 5 || (b.doubted || {})[c.id]) continue;
      if (c.verdict === st.id) continue;
      const V = GW.cast.byId[c.victim];
      if (c.alibi && c.alibi.id === st.id && c.alibi.kept) return { c, why: "alibi" };
      const tie = (st.relations || []).find(x => x.id === c.victim);
      if (tie && (tie.kind === "friend" || tie.kind === "sweetheart" || tie.kind === "kin")) return { c, why: "friend" };
      if (V && st.house === V.house && st.house !== GW.cast.PLAYER_HOUSE && (st.id + c.id) % 3 === 0) return { c, why: "house" };
    }
    return null;
  };
  // you told someone the truth about this one, and they went to the proctors with it
  api.reopen = function (caseId, id) {
    const c = api.caseOf(caseId);
    if (!c) return;
    c.betrayed = (c.betrayed || []).concat([id]);
    c.closed = false; c.verdict = null; c.ruledDay = null;
    if (!S().pending.some(p => p.caseId === c.id && p.kind === "inquest")) S().pending.push({ kind: "inquest", caseId: c.id, at: now() + 60 });
  };
  // a death you planned with a friend: they'll swear for you, as agreed
  api.plotFor = (victim) => (S().plots || []).find(p => p.target === victim && !api.isDead(p.with));
  // someone who'd sworn to you tells the proctors what they know: the case opens again
  api.betrayed = function (id) {
    const c = S().cases.filter(c => c.by === "me" && c.found && c.verdict !== "accident" && c.verdict !== "acquitted" && !(c.closed && c.verdict !== "open")).pop();
    if (!c) return false;
    c.betrayed = (c.betrayed || []).concat([id]);
    c.closed = false;
    if (!S().pending.some(p => p.caseId === c.id && p.kind === "inquest")) S().pending.push({ kind: "inquest", caseId: c.id, at: now() + 60 });
    return true;
  };
  // silent witnesses to your work, still alive
  api.silentWitnesses = function () {
    const out = [];
    for (const c of S().cases) if (c.by === "me" && !c.closed) for (const w of c.witnesses) if (w.silent && !api.isDead(w.id)) out.push({ c, w });
    return out;
  };
  // at the feast: a cup, not a cake
  api.poisonCup = function (id) {
    S().poison = Math.max(0, S().poison - 1);
    S().poisoned.push({ id, day: GW.state.day, feast: true });
  };

  // ---------- Bodies ----------
  const HIDES = {
    quad: [{ x: -6.3, z: 14.3, name: "behind the Tally Stone" }, { x: -24.6, z: 19.2, name: "into the dark of the south-west cloister" }, { x: 24.6, z: -19.2, name: "under the north-east turret stair" }, { x: -24.6, z: -19.2, name: "behind the woodpile in the north-west cloister" }, { x: -15, z: -11.5, name: "down the old well", well: true }],
    undercroft: [{ x: -3.1, z: -4.4, name: "behind the tuns" }, { x: 3.8, z: 4.6, name: "into the old ossuary niche" }],
    library: [{ x: -7.3, z: -10.3, name: "behind the last stack" }, { x: 7.3, z: 10.3, name: "behind the far shelves" }],
    hall: [{ x: 6.2, z: 15.2, name: "behind the screens by the kitchen passage" }],
    school: [{ x: -6.3, z: 8.3, name: "into the map cupboard" }],
    dorm: [{ x: 0, z: -15.3, name: "into the linen press" }],
    room: [{ x: 1.75, z: -1.8, name: "under your bed" }],
  };
  api.hideSpot = function (id) {
    const rec = S().dead[id];
    if (!rec || rec.inRoom || rec.place !== GW.world.current.id) return null;
    let best = null, bd = 1e9;
    for (const h of HIDES[rec.place] || []) { const d = dist(h, rec); if (d < bd) { bd = d; best = h; } }
    return best && bd < 16 ? best : null;
  };
  function showBody(id) {
    const rec = S().dead[id], st = GW.cast.byId[id];
    if (!rec || bodies[id] || rec.hidden || rec.inRoom || rec.found || rec.how === "poison" || rec.place !== GW.world.current.id) return;
    const m = GW.anim.build(st.look);
    m.rotation.order = "YXZ"; m.rotation.set(-Math.PI / 2, (rec.x * 7 + rec.z * 3) % 6.28, 0);    // on its back, any which way
    m.position.set(rec.x, GW.world.heightAt(rec.x, rec.z) + 0.16, rec.z);
    m.userData.faceMat.emissiveIntensity = 0;
    // a dark stain beneath
    const stain = new THREE.Mesh(new THREE.CircleGeometry(0.95, 14), new THREE.MeshBasicMaterial({ color: 0x4a070d, transparent: true, opacity: 0.85, depthWrite: false }));
    stain.rotation.x = -Math.PI / 2; stain.position.set(rec.x, GW.world.heightAt(rec.x, rec.z) + 0.015, rec.z);
    GW.scene.add(m); GW.scene.add(stain);
    bodies[id] = { model: m, stain };
    // something you can do with it
    const P = GW.world.current;
    unprompt(id);
    P.interactables.push({ id: "body-" + id, x: rec.x, z: rec.z, r: 1.6, body: id, label: () => api.hideSpot(id) ? "Hide the body" : "Examine", title: st.full, lines: [L().bodyLook.replace("{v}", st.first)] });
  }
  // no more prompts over a body (it's been found, or it's gone)
  function unprompt(id) {
    for (const P of Object.values(GW.world.places)) if (P.interactables)
      for (let i = P.interactables.length - 1; i >= 0; i--) if (P.interactables[i].body === +id) P.interactables.splice(i, 1);
  }
  function dropBody(id) {
    unprompt(id);
    const b = bodies[id];
    if (!b) return;
    GW.scene.remove(b.model); GW.scene.remove(b.stain);
    GW.build.disposeRig(b.model); b.stain.geometry.dispose(); b.stain.material.dispose();
    delete bodies[id];
  }
  // a new place: lay out whoever lies there
  api.enter = function () {
    for (const id in bodies) dropBody(id);
    for (const id in S().dead) showBody(+id);
    api.log();
  };
  api.hide = function (id) {
    const h = api.hideSpot(id), st = GW.cast.byId[id];
    GW.day.behindFade(() => {
      const rec = S().dead[id];
      rec.hidden = true; rec.x = h.x; rec.z = h.z;
      if (h.well) rec.inWell = true;
      dropBody(id);
      S().bloody = GW.state.day;
      GW.day.skipTo((GW.state.minutes + 30) % 1440);
    }, () => {
      GW.setMode("card");
      GW.ui.openCard("", [L().hidden.replace("{v}", st.first).replace("{where}", h.name)].concat(GW.day.takeSkipped()), { onEnd: () => { GW.setMode("play"); GW.save(); } });
    });
  };

  // ---------- Blood on you ----------
  api.wash = function () {
    const was = S().bloody || S().knifeBloody;
    S().bloody = 0; S().knifeBloody = false;
    return was;
  };
  // your father's knife, in the trunk or up your sleeve
  api.trunk = function () {
    const s = S();
    if (s.knife === "trunk") { s.knife = "carried"; return L().takeKnife; }
    if (s.knife === "carried") { s.knife = "trunk"; return s.knifeBloody ? L().stowKnifeBloody : L().stowKnife; }
    return L().knifeGone;
  };
  api.canPlant = () => S().knife === "carried" && S().knifeBloody;
  api.plant = function (id) {
    S().knife = "planted"; S().knifeBloody = false;
    S().planted = { id, day: GW.state.day };
  };

  // ---------- Where you've been ----------
  api.log = function () {
    if (!GW.state.blood) return;
    const k = key(GW.state.day, GW.clock.blockIndex(GW.state.minutes)), w = S().where;
    (w[k] = w[k] || []);
    const here = GW.world.current.id;
    if (w[k].indexOf(here) < 0) w[k].push(here);
    // keep a week of it
    for (const kk in w) if (+kk.split(":")[0] < GW.state.day - 7) delete w[kk];
  };

  // someone went to the proctors about you: you hear of it, and there's an inquest coming, a bell or so off,
  // time enough to get to them first (a master who saw it doesn't wait for one: that's an arrest)
  function told(c) {
    if (c.staffSaw) { if (!S().pending.some(p => p.caseId === c.id && p.kind === "arrest")) { found(c, "quiet"); S().pending.push({ kind: "arrest", caseId: c.id, at: now() }); } return; }
    const was = c.found;
    if (!was) found(c, "quiet");
    if (!S().pending.some(p => p.caseId === c.id && (p.kind === "inquest" || p.kind === "arrest"))) S().pending.push({ kind: "inquest", caseId: c.id, at: now() + 90 });
    const ws = c.witnesses.filter(w => w.reported && !w.recanted && w.toldDay === GW.state.day);
    if (!ws.length) return;
    const w = GW.cast.byId[ws[0].id], who = ws.length > 1 ? w.full + " and " + (ws.length - 1) + (ws.length > 2 ? " others" : " other") : w.full;
    S().told = { caseId: c.id, who, day: GW.state.day };
    GW.state.social.news.push({ day: GW.state.day, text: L().toldNews.replace("{w}", w.full), ids: [w.id] });
    setTimeout(() => { GW.ui.toast(L().toldToast[0].replace("{w}", who), L().toldToast[1].replace("{wfirst}", w.first)); GW.ui.buzz([60, 40, 60]); GW.fx.play("dread"); }, 1200);
  }
  api.toldLine = function () {
    if (!S()) return "";
    const t = S().told, c = t && api.caseOf(t.caseId), due = (c) => c && !c.closed && S().pending.some(p => p.caseId === c.id && p.kind === "inquest");
    if (due(c)) return L().status.told.replace("{w} has", t.who + (/ others?$/.test(t.who) ? " have" : " has"));
    // nobody's told, but one of yours has been found: an inquest all the same
    const f = S().cases.find(c => c.by === "me" && c.found && due(c));
    return f ? L().status[f.how === "ring" ? "ring" : "inquest"].replace("{v}", GW.cast.byId[f.victim].first) : "";
  };
  // you, to someone who told: take it back. Plead (they like you enough?) or frighten them (are they frightened enough?)
  api.recantable = function (id) {
    return S().cases.some(c => c.by === "me" && !c.closed && c.witnesses.some(w => w.id === id && w.reported && !w.recanted && !w.asked)
      && S().pending.some(p => p.caseId === c.id && p.kind === "inquest"));
  };
  api.recant = function (id, how) {
    const c = S().cases.find(c => c.by === "me" && !c.closed && c.witnesses.some(w => w.id === id && w.reported && !w.recanted && !w.asked));
    if (!c) return null;
    const w = c.witnesses.find(w => w.id === id), b = GW.talk.bond(id), st = GW.cast.byId[id], sk = GW.state.skills;
    w.asked = how;
    let p;
    if (how === "plead") p = 0.1 + b.aff * 0.07 + (b.trust || 0) * 0.04 + (sk.grace - 15) / 150 - (w.stance === "spite" ? 0.3 : 0);
    else p = 0.05 + (b.fear || 0) * 0.08 + (sk.blade + sk.nerve - 30) / 220 - (st.skills.nerve - 15) / 150 - (w.stance === "spite" ? 0.15 : 0);
    p = GW.clamp(p, 0.05, 0.9);
    const ok = Math.random() < p;
    if (ok) { w.recanted = true; if (how === "threaten") b.fear = Math.min(10, (b.fear || 0) + 3); }
    else if (how === "threaten") { w.threatened = true; b.aff = GW.clamp(b.aff - 3, -10, 10); }
    else b.aff = GW.clamp(b.aff - 1, -10, 10);
    GW.bonds.remember(id, ok ? "Took back what {he} told the proctors, because you asked." : how === "threaten" ? "You threatened {him} to keep quiet." : "You asked {him} to lie for you. {He} wouldn't.");
    const R = L().recant, pick = (a) => a[Math.floor(Math.random() * a.length)];
    return { ok, say: ok ? pick(how === "threaten" ? R.scared : R.yes) : pick(how === "threaten" ? R.defy : R.no), odds: Math.round(p * 100) };
  };

  // the witnesses to a case make up their minds: true if any went to the proctors
  function decide(c) {
    let told = false;
    for (const w of c.witnesses) {
      if (w.done || api.isDead(w.id)) continue;
      w.done = true;
      if (c.by === "me") {
        w.stance = api.stance(w.id, c.victim);
        if (w.stance === "afraid" || w.stance === "lie" || w.stance === "silent") {
          w.silent = true; if (w.stance === "lie") w.lie = true;
          GW.bonds.note(w.id, w.stance === "lie" ? L().noteLied : L().noteSawSilent);
          continue;
        }
        if (w.stance === "hedge") GW.bonds.note(w.id, L().noteHedged);
      }
      w.reported = told = true; w.toldDay = GW.state.day;
      if (c.by !== "me") found(c);
    }
    return told;
  }

  // ---------- Each bell ----------
  api.onBell = function (block) {
    const s = S(), day = GW.state.day;
    api.log();
    // witnesses make up their minds
    for (const c of s.cases) {
      if (c.closed) continue;
      if (decide(c) && c.by === "me") told(c);
    }
    // a body in the open is found by whoever comes by next (by daylight)
    if (block !== B().curfew) for (const id in s.dead) {
      const rec = s.dead[id], c = api.caseOf(rec.caseId);
      // (nobody goes down to the undercroft from one week to the next)
      if (c && !c.found && !rec.hidden && (rec.how === "knife" || rec.how === "fall" || rec.how === "case") && (rec.place !== "undercroft" || Math.random() < 0.2)) found(c);
    }
    if (block === B().dawn) {
      // last night's poison
      for (const p of s.poisoned.splice(0)) {
        const st = GW.cast.byId[p.id];
        if (!st || st.dead) continue;
        const rec = die(p.id, "poison", "me", { day: GW.state.day - 1, block: B().curfew, place: "room" });
        const pc = open(p.id, rec, []);
        if (p.feast) pc.feast = true;
        found(pc);
      }
      // the hidden are found, sooner or later
      for (const id in s.dead) {
        const rec = s.dead[id], c = api.caseOf(rec.caseId);
        if (c && !c.found && rec.hidden && Math.random() < (rec.how === "well" || rec.inWell ? 0.4 : 0.14)) found(c);        // (the well: the water tastes wrong)
      }
      // the one who means you harm may lose their nerve
      if (s.intent) {
        const b = GW.talk.bond(s.intent.id);
        if (api.isDead(s.intent.id) || b.fear >= 5 || b.aff > -4) s.intent = null;
      }
    }
  };

  // ---------- The others: a day of hatred (called as each day is settled) ----------
  api.simulate = function (d) {
    const s = S(), alive = api.alive(), r = GW.rng((GW.cast.seed ^ (d * 31337 + 7)) >>> 0);
    // a killing in the night, now and then, between those who'd do it
    if (d >= 3 && d - s.lastNpcKill >= 6) {
      const pairs = [];
      for (const a of alive) {
        if (!(has(a, "cruel") || has(a, "ambitious") || has(a, "reckless"))) continue;
        for (const b of alive) {
          if (a === b) continue;
          const v = GW.bonds.pair(a.id, b.id);
          if (v <= -8 || (v <= -6 && GW.bonds.rel(a.id, b.id) === "rival" && has(a, "cruel"))) pairs.push([a, b, -v]);
        }
      }
      if (pairs.length && r() < 0.1) {
        pairs.sort((p, q) => q[2] - p[2]);
        const [a, b] = pairs[Math.floor(r() * Math.min(3, pairs.length))];
        const w = GW.school.where(b, d, B().curfew);
        const rec = die(b.id, "npc", a.id, { day: d, block: B().curfew, place: w.place === "room" ? "dorm" : w.place });
        const c = open(b.id, rec, []);
        // someone may have seen something
        const others = alive.filter(x => x !== a && x !== b);
        if (r() < 0.35 && others.length) c.npcWitness = r.pick(others).id;
        s.lastNpcKill = d;
        found(c);
      }
    }
    // someone who hates you enough starts to think about it
    if (!s.intent && d >= 2) {
      const want = alive.filter(st => {
        const b = GW.state.bonds[st.id];
        if (!b || !b.met) return false;
        const temper = has(st, "cruel") || has(st, "reckless") || has(st, "proud") || (has(st, "ambitious") && st.house === GW.cast.PLAYER_HOUSE);
        return temper && b.aff <= -7 && (b.fear || 0) < 4;
      });
      if (want.length && r() < 0.45) { const st = r.pick(want); s.intent = { id: st.id, from: d + 1 }; s.warned = null; }
    }
    // the year's other duels: a little merit, a little news
    if (r() < 0.4) {
      const proud = alive.filter(st => has(st, "proud") || has(st, "reckless"));
      const a = proud.length && r.pick(proud);
      const foe = a && a.relations.filter(x => x.kind === "rival" && !api.isDead(x.id));
      if (foe && foe.length) {
        const b = GW.cast.byId[r.pick(foe).id];
        const win = a.skills.blade + r() * 20 > b.skills.blade + r() * 20;
        const [wn, ls] = win ? [a, b] : [b, a];
        GW.state.merits[wn.id] = (GW.state.merits[wn.id] || 0) + 4;
        GW.state.social.news.push({ day: d + 1, text: r.pick(GW.lines.blood.duelNews).replace("{a}", wn.full).replace("{b}", ls.full), ids: [wn.id, ls.id] });
      }
    }
  };

  // ---------- Weighing a case ----------
  // the evidence against someone ("me" or a student id): [{ w, text }]
  api.evidence = function (c, who) {
    const s = S(), out = [], V = GW.cast.byId[c.victim], vn = V.first;
    const add = (w, text) => out.push({ w, text });
    if (who === "me") {
      let n = 0;
      const tells = c.witnesses.filter(w => w.reported && !w.recanted).length;
      for (const w of c.witnesses) {
        const wn = GW.cast.byId[w.id].full, sub = (t) => GW.say.genders(t.replace("{w}", wn).replace("{v}", vn), { w: GW.cast.byId[w.id], v: V });
        if (c.how === "ring" && c.accident) {
          // a death in the ring that looked like a slip: what each of the crowd will say
          if (w.reported && !w.recanted) add(w.stance === "hedge" ? (n++ ? 6 : 12) : (n++ ? 15 : 30) + (w.stance === "spite" ? 8 : 0), sub(L().ev[w.stance === "hedge" ? "ringUnsure" : "ringMeant"]));
          else if (w.recanted) add(4, sub(L().ev.recanted));
          else if (w.lie && !api.isDead(w.id)) add(-10, sub(L().ev.ringSwears));
          if (w.threatened) add(20, sub(L().ev.threatened));
          continue;
        }
        if (w.reported && !w.recanted) {
          if (w.stance === "hedge") add(n++ ? 15 : 30, sub(L().ev.hedge));
          else { add(n++ ? 35 : 75, sub(L().ev.witness)); if (w.stance === "spite") add(12, sub(L().ev.spite)); }
        } else if (w.recanted) add(8, sub(L().ev.recanted));
        if (w.threatened) add(20, sub(L().ev.threatened));
        // a friend's lie holds, unless a master saw it too or two others say otherwise
        if (w.lie && !w.reported && !api.isDead(w.id)) {
          if (c.staffSaw || tells >= 2) add(12, sub(L().ev.lieFailed)); else add(tells ? -25 : -35, sub(L().ev.lie));
        }
      }
      if (c.lured) {
        const live = c.lured.filter(k => !api.isDead(k) && api.stance(k, c.victim) !== "lie" && api.stance(k, c.victim) !== "afraid");
        if (live.length) add(live.length > 1 ? 24 : 16, L().ev.lured.replace("{w}", live.length === 1 ? GW.cast.byId[live[0]].full : live.length + " people").replace(/\{v\}/g, vn));
        else add(-6, L().ev.luredUnseen.replace(/\{v\}/g, vn));
      }
      if (c.bedroom) {
        const B = c.bedroom;
        if (B.how === "picks") add(GW.state.picksKnown ? 14 : 6, L().ev.bedPicks);
        else if (B.how === "key") add(B.lover ? 18 : 4, L().ev[B.lover ? "bedLover" : "bedKey"].replace(/\{v\}/g, vn));
        if (B.woke) add(10, L().ev.bedNoise);
      }
      if (c.staffSaw) add(90, L().ev[c.how === "ring" ? "staffRing" : "staff"].replace("{v}", vn));
      if (c.attempt) add(85, GW.say.gender(L().ev.attempt.replace("{v}", V.full), V, "v"));
      const was = s.where[key(c.day, c.block)] || [];
      if (c.accident) add(c.how === "ring" ? -22 : -20, L().ev[c.how + "Accident"] || L().ev.fallAccident);
      if (c.masterDoubt) add(c.masterDoubt, L().ev[c.masterDoubt >= 30 ? "ringMasterSure" : c.masterDoubt >= 16 ? "ringMaster" : "ringMasterMild"]);
      if (c.how === "ring") add(10, L().ev.ring);
      else if (c.how !== "poison" && !c.bedroom && was.indexOf(c.place) >= 0) add(GW.year.boon("guile") ? 8 : 15, L().ev.there.replace("{place}", GW.school.PLACE_NAMES[c.place]));
      if (c.block === B().curfew && GW.state.wentOut === c.day && c.how !== "poison") add(GW.year.boon("guile") ? 6 : 12, L().ev.out);
      const att = GW.state.attend[key(c.day, c.block)];
      if (att === "done" || att === "late") add(-40, L().ev.lesson);
      // food
      if (c.how === "poison") {
        const gifts = GW.state.social.deeds.filter(dd => dd.kind === "gift" && dd.t === c.victim && dd.what === "cake" && dd.day >= c.day - 1 && dd.day <= c.day);
        const saw = [];
        for (const dd of gifts) for (const k of dd.saw || []) if (k !== c.victim && !api.isDead(k) && saw.indexOf(k) < 0) saw.push(k);
        const who = saw.length === 1 ? GW.cast.byId[saw[0]].full : saw.length + " people";
        if (gifts.length) add(saw.length ? 40 : 12, saw.length ? L().ev.cakeSeen.replace("{v}", vn).replace("{n}", who) : L().ev.cake.replace("{v}", vn));
      }
      // bad blood
      let m = 0;
      for (const dd of GW.state.social.deeds) {
        if (dd.t !== c.victim || c.day - dd.day > 5 || dd.day > c.day) continue;
        if (dd.kind === "mock" || dd.kind === "threaten" || dd.kind === "duelWon" || dd.kind === "duelLost") m += dd.kind === "threaten" ? 12 : 7;
      }
      if (m) add(Math.min(26, m), L().ev.motive.replace("{v}", vn));
      const sb = s.seen.filter(x => x.day >= c.day && x.day <= c.day + 1);
      const staffSeen = sb.filter(x => x.staff).length, studSeen = sb.filter(x => !x.staff);
      if (staffSeen) add(40, L().ev.bloodStaff);
      if (studSeen.length) add(Math.min(40, 18 * studSeen.length), L().ev.blood.replace("{w}", GW.cast.byId[studSeen[0].id] ? GW.cast.byId[studSeen[0].id].first : "someone").replace("{n}", studSeen.length > 1 ? " and " + (studSeen.length - 1) + " more" : ""));
      if (c.how === "knife" && s.knifeBloody && s.knife === "trunk") add(35, L().ev.knife);
      // (an alibi the masks have heard before counts for less each time)
      if (c.alibi) add(c.alibi.kept ? -Math.round(35 * [1, 0.55, 0.3, 0.15][Math.min(3, c.alibi.n || 0)]) : 10, (c.alibi.kept ? (c.alibi.n ? (c.alibi.same ? L().ev.alibiSame : L().ev.alibiAgain) : L().ev.alibi) : L().ev.noAlibi).replace("{f}", c.alibi.name));
      if (c.accused.me) add(c.accused.me, L().ev.pointed);
      if (c.named && c.named.me) add(c.named.me, c.namedBy && c.namedBy.me != null && GW.cast.byId[c.namedBy.me] ? GW.say.gender(GW.lines.schemes.named.by.replace(/\{n\}/g, GW.cast.byId[c.namedBy.me].full), GW.cast.byId[c.namedBy.me], "n") : c.namedText || GW.lines.schemes.named.dead);
      if (c.feast) add(8, L().ev.feast);
      for (const id of c.betrayed || []) add(35, GW.say.gender(L().ev.betrayed.replace("{s}", GW.cast.byId[id].full), GW.cast.byId[id], "s"));
      if (c.faltered) add(12, L().ev.faltered.replace("{v}", vn));
      const rep = GW.bonds.reputation().words;
      if (rep.indexOf("dangerous") >= 0 || rep.indexOf("cruel") >= 0) add(6, L().ev.name);
    } else {
      const st = GW.cast.byId[who];
      if (!st || st.dead || who === c.victim) return out;
      const rel = GW.bonds.rel(who, c.victim), v = GW.bonds.pair(who, c.victim);
      if (rel === "rival") add(18, L().ev.npcRival.replace("{v}", vn));
      else if (v <= -6) add(10, L().ev.npcBad.replace("{v}", vn));
      if (has(st, "cruel") || has(st, "reckless")) add(5, L().ev.npcTemper);
      if (c.how !== "poison") {
        const w = GW.school.where(st, c.day, c.block);
        if (w.place === c.place || (c.place === "dorm" && w.place === "room")) add(c.block === B().curfew && w.place === "quad" ? 18 : 10, L().ev.npcThere.replace("{place}", GW.school.PLACE_NAMES[c.place]));
        if (w.lesson) add(-35, L().ev.npcLesson);
      }
      if (c.by === who) { add(14, L().ev.npcGuilty); if (c.npcWitness != null) add(55, GW.say.gender(L().ev.npcSeen.replace("{w}", GW.cast.byId[c.npcWitness].full), st)); }
      if (s.planted && s.planted.id === who && s.planted.day >= c.day) add(55, GW.say.gender(L().ev.planted, st));
      if (c.accused[who]) add(c.accused[who], GW.say.gender(L().ev.youPointed, st));
      if (c.named && c.named[who]) { const nb = c.namedBy && GW.cast.byId[c.namedBy[who]]; add(c.named[who], nb ? GW.say.genders(GW.lines.schemes.named.byOther.replace(/\{n\}/g, nb.full).replace(/\{s\}/g, st.first), { n: nb, s: st }) : GW.say.gender(c.namedText || GW.lines.schemes.named.planted, st)); }
    }
    return out;
  };
  api.score = (c, who) => GW.clamp(api.evidence(c, who).reduce((n, e) => n + e.w, 0), 0, 100);
  // the likeliest suspects among the others, with what's against them
  api.suspects = function (c, n) {
    return api.alive().filter(st => st.id !== c.victim).map(st => ({ st, score: api.score(c, st.id) }))
      .filter(x => x.score > 0).sort((p, q) => q.score - p.score).slice(0, n || 3);
  };
  // how hard the proctors are looking at you, across every open case
  api.heat = function () {
    let h = 0;
    for (const c of S().cases) if (!c.closed && c.found) h = Math.max(h, api.score(c, "me"));
    S().suspicion = h;
    return h;
  };

  // ---------- Inquests and trials ----------
  const PROVOST = { title: "The Provost", sub: "the inquest", css: "#c9a35a" };
  const TRIBUNAL = { title: "The Tribunal", sub: "three masks and the Provost", css: "#b3343c" };
  function inquest(c) {
    const V = GW.cast.byId[c.victim], T = GW.talk, I = L().inquest;
    const placeName = GW.school.PLACE_NAMES[c.place] || "the grounds";
    decide(c);
    T.scene({ cast: [], plate: "inquest" });
    GW.court.open("inquest", c);
    const opening = I.open[c.how === "poison" && !morning(c) ? "poisonLate" : I.open[c.how] ? c.how : "knife"].replace("{v}", V.full).replace("{house}", GW.cast.house(V).name).replace("{place}", placeName).replace("{day}", c.day === GW.state.day ? "today" : c.day === GW.state.day - 1 ? "last night" : "on day " + c.day);
    T.say(PROVOST, I.call, () => T.say(PROVOST, opening, () => witnesses(() => weigh())));
    // those who saw it, and those who'll lie for you, say so in person
    function witnesses(then) {
      if (c.by !== "me") return then();
      const Ty = c.how === "ring" && c.accident ? L().testifyRing : L().testify, pick = (a) => a[Math.floor(Math.random() * a.length)];
      const tells = c.witnesses.filter(w => w.reported && !w.recanted).length;
      const say = [];
      for (const w of c.witnesses) {
        if (api.isDead(w.id)) continue;
        let set = null;
        if (w.recanted) set = Ty.recanted;
        else if (w.reported) set = Ty[w.stance === "hedge" ? "hedge" : w.stance === "spite" ? "spite" : "tell"];
        else if (w.lie) set = c.staffSaw || tells >= 2 ? Ty.lieBad : Ty.lie;
        if (set) say.push([GW.cast.byId[w.id], pick(set)]);
      }
      if (!say.length) return then();
      const next = (i) => {
        if (i >= say.length) return then();
        const [st, t] = say[i], hs = GW.cast.house(st);
        T.say({ title: st.full, sub: "House " + hs.name + " · a witness", css: hs.css },
          GW.say.gender(t.replace(/\{v\}/g, V.first).replace(/\{place\}/g, placeName), V, "v"), () => next(i + 1));
      };
      T.say(PROVOST, L().witnessesCalled, () => next(0));
    }
    function weigh() {
      const all = api.evidence(c, "me"), ev = all.filter(e => e.w > 0), good = all.filter(e => e.w < 0);
      // the case goes up on the board as cards; the Provost only reads out the gist
      GW.court.evidence(ev.length ? all : []);
      GW.court.weigh(c);
      let said = ev.length ? I.know.replace(/:$/, ".") + " Everything against you" + (good.length ? ", and the little in your favour," : "") + " is set out above." : I.nothing;
      T.say(PROVOST, said, () => choices());
    }
    function choices() {
      const opts = [];
      const v = GW.bonds.favour("vouch");
      if (v && !c.alibi) opts.push({ label: "Ask " + GW.cast.byId[v.id].first + " to speak for you", fn: () => {
        const r = GW.bonds.call("vouch");
        c.alibi = alibiOf(r.st, r.kept);
        T.say(null, GW.say.gender(I.askAlibi.replace("{f}", r.st.first), r.st, "f"), () => T.say({ title: r.st.full, sub: "House " + GW.cast.house(r.st).name, css: GW.cast.house(r.st).css }, r.kept ? I.alibiKept : I.alibiFailed, () => { reweigh(); choices(); }));
      } });
      // (only if there's anything against you to answer)
      if (!c.alibi && api.evidence(c, "me").some(e => e.w > 0)) for (const x of GW.hearts.swearers(c)) {
        const st = GW.cast.byId[x.id];
        opts.push({ label: "Ask " + st.first + " to swear you were together", fn: () => {
          const kept = GW.hearts.swears(x, c);
          c.alibi = alibiOf(st, kept);
          T.say(null, GW.say.gender(I.askAlibi.replace("{f}", st.first), st, "f"), () => T.say({ title: st.full, sub: "House " + GW.cast.house(st).name, css: GW.cast.house(st).css }, kept ? I.alibiKept : I.alibiFailed, () => { reweigh(); choices(); }));
        } });
      }
      const pl = api.plotFor(c.victim);
      if (!c.alibi && pl) { const st = GW.cast.byId[pl.with]; opts.unshift({ label: "Let " + st.first + " tell the story you agreed on", fn: () => {
        const b = GW.talk.bond(st.id), kept = Math.random() < (b.aff >= 4 ? 0.92 : 0.5);
        c.alibi = alibiOf(st, kept);
        if (!kept) GW.bonds.remember(st.id, "Lost {his} nerve at the inquest, and wouldn't lie for you.");
        T.say(null, GW.say.gender(I.askAlibi.replace("{f}", st.first), st, "f"), () => T.say({ title: st.full, sub: "House " + GW.cast.house(st).name, css: GW.cast.house(st).css }, kept ? I.alibiKept : I.alibiFailed, () => { reweigh(); choices(); }));
      } }); }
      if (!c.pointed) opts.push({ label: "Accuse someone else…", fn: () => point() });
      opts.push({ label: "Say nothing", fn: () => T.say(null, I.silence, () => verdict()) });
      opts.push({ label: "Confess", small: true, fn: () => T.say(null, I.confess, () => { closeScene(); api.end("confessed", c); }) });
      T.offer(opts);
    }
    function reweigh() { GW.court.evidence(api.evidence(c, "me")); GW.court.weigh(c); }
    function point() {
      const list = api.suspects(c, 3);
      const others = api.alive().filter(st => st.id !== c.victim && list.every(x => x.st !== st) && GW.state.bonds[st.id] && GW.state.bonds[st.id].met).slice(0, 2);
      const opts = list.map(x => x.st).concat(others).map(st => ({ label: st.full, fn: () => accuse(st) }));
      opts.push({ label: "Back", small: true, fn: () => choices() });
      T.offer(opts);
    }
    function accuse(st) {
      c.pointed = true;
      const base = api.score(c, st.id), mine = GW.state.skills.guile;
      const p = GW.clamp(0.25 + base / 140 + (mine - 25) / 120, 0.08, 0.9);
      const ok = Math.random() < p;
      if (ok) { c.accused[st.id] = 30; c.accused.me = -10; } else { c.accused.me = 12; }
      GW.bonds.record("accused", st.id);
      // being named for a murder in front of the Provost is not forgiven quickly, by them or by those who love them
      const b = GW.talk.bond(st.id); b.aff = GW.clamp(b.aff - 8, -10, 10); b.trust = GW.clamp((b.trust || 0) - 7, -10, 10);
      for (const q of st.relations || []) if (q.kind === "friend" || q.kind === "sweetheart") { const fb = GW.talk.bond(q.id); fb.aff = GW.clamp(fb.aff - 3, -10, 10); }
      GW.bonds.remember(st.id, "Accused {him} at the inquest into " + GW.cast.byId[c.victim].first + "'s death.");
      T.say(null, GW.say.gender(I.accuse.replace("{s}", st.full), st, "s"), () => T.say(PROVOST, (ok ? I.accuseLands : I.accuseFails).replace("{s}", st.first) + "  (Guile " + mine + ")", () => choices()));
      reweigh();
    }
    function verdict() {
      settle(c); c.ruledDay = GW.state.day;
      const mine = api.score(c, "me"), top = api.suspects(c, 1)[0];
      c.score = mine;
      if (mine >= 60 && (!top || mine >= top.score)) {
        S().pending.push({ kind: "arrest", caseId: c.id, live: true });       // a reload mid-trial comes back to it
        GW.court.stamp("Arrested", "guilty");
        T.say(PROVOST, I.turnToYou, () => { closeScene(); trial(c); });
      } else if (top && top.score >= 60) {
        hang(top.st, c);
        if (GW.plates) GW.plates.show("hanged");
        GW.court.stamp(top.st.first + " taken", "free");
        if (GW.schemes) GW.schemes.onVerdict(c, "hanged", top.st.id);
        T.say(PROVOST, I.taken.replace(/\{s\}/g, top.st.full), () => { c.closed = true; c.verdict = top.st.id; closeScene(); });
      } else if (c.accident && mine < 45) {
        c.closed = true; c.verdict = "accident";
        GW.state.social.news.push({ day: GW.state.day, text: L().ruledAccident.replace("{v}", GW.cast.byId[c.victim].full), ids: [c.victim] });
        GW.court.stamp("Misadventure", "free");
        T.say(PROVOST, I.misadventure, () => closeScene());
      } else {
        c.closed = mine < 30;
        c.verdict = "open";
        if (mine >= 30) believed(c);
        if (GW.schemes) GW.schemes.onVerdict(c, mine >= 30 ? "believed" : "open");
        GW.court.stamp(mine >= 30 ? "Left open" : "Unsolved", mine >= 30 ? "grey" : "free");
        T.say(PROVOST, mine >= 30 ? I.openWatching : I.unsolved, () => closeScene());
      }
    }
  }
  // The tribunal let you go, or couldn't decide. The year has made up its own mind: the dead
  // one's friends and house won't forgive it, their enemies think better of you, and everyone
  // else is a little more careful around you. (And whoever you sent to the rope had friends too.)
  function believed(c, blamed) {
    const V = GW.cast.byId[c.victim];
    const deed = { id: GW.state.social.nextDeed++, day: GW.state.day, kind: "killer", t: c.victim, known: [] };
    GW.state.social.deeds.push(deed);
    for (const st of GW.cast.students) {
      if (st.dead || (blamed && st.id === blamed.st.id)) continue;
      const b = GW.talk.bond(st.id), house = st.house === V.house && st.house !== GW.cast.PLAYER_HOUSE;
      const d = GW.bonds.hear(st.id, deed, false);
      if (house && d > -3) { b.aff = GW.clamp(b.aff - 3, -10, 10); b.trust = GW.clamp((b.trust || 0) - 2, -10, 10); }
      if (b.met && (d <= -3 || house)) GW.bonds.remember(st.id, "Believes you killed " + V.first + ".");
      if (blamed) {
        const tie = st.relations.find(x => x.id === blamed.st.id);
        if ((tie && tie.kind !== "rival") || st.house === blamed.st.house) { b.aff = GW.clamp(b.aff - 4, -10, 10); b.trust = GW.clamp((b.trust || 0) - 3, -10, 10); if (b.met) GW.bonds.remember(st.id, "You named " + blamed.st.first + ", and " + blamed.st.first + " hanged."); }
      }
    }
  }
  // the year is called to the Great Hall
  function summon(c) {
    const from = GW.world.current.id;
    GW.ui.toast(L().inquest.bell, "");
    GW.ui.buzz([120, 80, 120]);
    GW.fx.play("bell", { n: 3, f: 147 });
    GW.day.behindFade(() => {
      if (from !== "hall") GW.day.arrive("hall", from, null);
      GW.player.place(1.6, -6, Math.PI); GW.cam.snap();
    }, () => inquest(c));
  }
  function hang(st, c) {
    die(st.id, "hanged", null, { place: "quad" });
    S().dead[st.id].found = true;
    GW.state.social.news.push({ day: GW.state.day, text: L().hangedNews.replace("{s}", st.full).replace("{v}", GW.cast.byId[c.victim].first), ids: [st.id] });
    GW.people.remove(st.id);
    if (S().intent && S().intent.id === st.id) S().intent = null;
  }
  function trial(c) {
    const T = GW.talk, R = L().trial;
    T.scene({ cast: [], plate: "trial" });
    GW.court.open("trial", c);
    GW.court.evidence(api.evidence(c, "me"));
    const ev = api.evidence(c, "me").filter(e => e.w > 0);
    T.say(TRIBUNAL, R.open.replace("{v}", GW.cast.byId[c.victim].full), () => T.say(TRIBUNAL, R.evidence, () => plead()));
    function plead() {
      const opts = [{ label: "Plead your innocence", fn: () => T.say(null, R.innocent, () => decide(0)) }];
      const top = api.suspects(c, 1)[0];
      if (top) opts.push({ label: "Blame " + top.st.full, fn: () => T.say(null, R.blame.replace("{s}", top.st.full), () => decide(top)) });
      opts.push({ label: "Confess", small: true, fn: () => T.say(null, R.confess, () => { closeScene(); api.end("confessed", c); }) });
      T.offer(opts);
    }
    function decide(blamed) {
      settle(c); c.ruledDay = GW.state.day;
      const mine = api.score(c, "me"), sk = GW.state.skills;
      let p = GW.clamp((100 - mine) / 90 + (sk.grace - 20) / 160 + GW.hearts.character(), 0.05, 0.85);           // the chance they let you go
      if (blamed) p = GW.clamp(p + (api.score(c, blamed.st.id) - 30) / 150 + (sk.guile - 20) / 200, 0.05, 0.85);
      if (c.staffSaw) p = Math.min(p, 0.02);             // a master saw it with their own eyes: next to no chance
      if (Math.random() < p) {
        c.closed = true; c.verdict = blamed ? blamed.st.id : "acquitted";
        believed(c, blamed);
        if (blamed) hang(blamed.st, c);
        if (GW.schemes) GW.schemes.onVerdict(c, blamed ? "hanged" : "believed", blamed ? blamed.st.id : null);
        GW.state.merit -= 10;
        GW.court.stamp(blamed ? blamed.st.first + " hangs" : "Acquitted", "free");
        T.say(TRIBUNAL, blamed ? R.blamedFree.replace(/\{s\}/g, blamed.st.full) : R.acquitted, () => closeScene());
      } else {
        GW.court.stamp("Guilty", "guilty");
        T.say(TRIBUNAL, R.guilty, () => { closeScene(); api.end("hanged", c); });
      }
    }
  }
  // arrested: a witness went to the proctors, or a master saw it
  function arrest(c) {
    GW.setMode("card");
    GW.ui.openCard("", [c.staffSaw ? L().arrestNow : L().arrest], { plate: "caught", onEnd: () => trial(c) });
  }
  function closeScene() {
    for (const x of GW.people.actors) if (x.duelling) { x.duelling = false; GW.people.unstage(x.id); }
    GW.talk.closeScene(); GW.court.close(); api.heat(); GW.save();
  }
  // a scene reached its end: it won't be played again
  function settle(c) { S().pending = S().pending.filter(p => !(p.live && p.caseId === c.id)); }

  // ---------- The end of your year ----------
  api.end = function (how, c, killer) {
    const E = L().ending[how] || L().ending.hanged;
    GW.court.close();
    GW.year.finish(how, E.title, E.text.replace("{v}", c ? GW.cast.byId[c.victim].full : "").replace("{h}", killer ? killer.full : ""));
  };

  // ---------- Each frame ----------
  let tick = 0, toldBlood = 0;
  api.update = function (dt) {
    const s = GW.state.blood;
    if (!s) return;
    const mode = GW.mode();
    // a scene waiting to be played
    if (mode === "play" && s.pending.length && !GW.ui.cardOpen() && !GW.talk.active) {
      for (const p of s.pending) p.live = false;           // back in the world with no scene up: anything cut short plays again
      const t = now(), night = GW.clock.blockIndex(GW.state.minutes) === B().curfew;
      const i = s.pending.findIndex(p => !p.live && !(p.at > t) && (p.kind === "arrest" || !night));
      if (i >= 0) {
        const p = s.pending[i], c = api.caseOf(p.caseId);
        if (!c || c.closed) s.pending.splice(i, 1);
        else { p.live = true; if (p.kind === "arrest") arrest(c); else summon(c); return; }
      }
    }
    if (mode !== "play") return;
    tick -= dt;
    if (tick > 0) return;
    tick = 0.5;
    // a body found by someone walking past
    for (const id in bodies) {
      const rec = s.dead[id], c = api.caseOf(rec.caseId);
      if (!c || c.found) continue;
      const by = GW.people.actors.find(a => a.model && !(a.hidden > 0) && dist(a.pos, rec) < 6) || GW.staff.actors.find(a => a.model && dist(a.pos, rec) < 8);
      if (by) {
        GW.ui.toast(L().scream, (by.st ? by.st.first : "A proctor") + " " + L().screamBy);
        GW.ui.buzz([60, 40, 60]);
        GW.fx.play("dread"); GW.fx.shake(0.3); GW.fx.pulse();
        found(c);
      }
    }
    // blood on you, seen
    if (s.bloody) {
      for (const a of GW.people.actors) {
        if (!a.model || a.hidden > 0 || dist(a.pos, GW.player.pos) > 4.5) continue;
        if (s.seen.some(x => x.id === a.id && x.day === GW.state.day)) continue;
        s.seen.push({ id: a.id, day: GW.state.day });
        if (performance.now() - toldBlood > 8000) { toldBlood = performance.now(); GW.ui.toast(a.st.first + " " + L().stares, L().staresSub.replace(/^They've/, GW.say.pro(a.st).He + "'s")); }
      }
      for (const a of GW.staff.actors) {
        if (!a.model || dist(a.pos, GW.player.pos) > 5.5 || s.seen.some(x => x.staff && x.day === GW.state.day)) continue;
        s.seen.push({ id: -1, day: GW.state.day, staff: true });
        GW.ui.toast(L().staffStares, L().staresSub);
      }
      if (s.seen.length > 40) s.seen.splice(0, s.seen.length - 40);
    }
  };

  // ---------- Hunted ----------
  // is this student the one who means you harm, and are you alone with them?
  api.hunting = function (a) {
    const s = S();
    if (!s.intent || s.intent.id !== a.id || GW.state.day < s.intent.from) return false;
    const w = api.watchers([a.id]);
    return !w.students.length && !w.staff && GW.world.current.id !== "room";
  };
  // a friend's warning, once
  api.warning = function (a) {
    const s = S();
    if (!s.intent || s.warned || a.id === s.intent.id) return null;
    const b = GW.talk.bond(a.id);
    if (b.aff < 4) return null;
    s.warned = { by: a.id, about: s.intent.id };
    const h = GW.cast.byId[s.intent.id];
    GW.bonds.note(h.id, L().noteWarned.replace("{w}", a.st.first));
    return L().warn[Math.floor(Math.random() * L().warn.length)].replace(/\{h\}/g, h.full).replace(/\{hfirst\}/g, h.first);
  };
  // they came for you: you fought them off (and maybe finished it) or you didn't
  api.ambushed = function (a, won, finish) {
    const s = S(), st = a.st;
    if (won && finish) {
      const w = api.watchers([a.id]);
      const rec = die(a.id, "knife", "me", { place: GW.world.current.id, x: a.pos.x, z: a.pos.z });
      GW.people.remove(a.id);
      if (!rec) { GW.setMode("play"); return; }
      s.bloody = GW.state.day;
      open(a.id, rec, w.students);
      showBody(a.id);
      s.intent = null;
      return L().finished.replace(/\{h\}/g, st.first);
    }
    if (won) {
      const b = GW.talk.bond(a.id); b.fear = 9; b.aff = Math.min(b.aff, -6);
      s.intent = null;
      GW.bonds.remember(a.id, "Came for you in the dark. You let {him} run.");
      a.leaving = true;
      return L().letGo.replace(/\{h\}/g, st.first);
    }
    s.wounds++;
    GW.bonds.remember(a.id, "Came for you in the dark, and left you bleeding.");
    s.intent.from = GW.state.day + 3;        // they'll be back
    return null;
  };

  // ---------- Wounded ----------
  api.infirmary = function () {
    GW.day.behindFade(() => {
      GW.day.skipTo(5 * 60);
      GW.day.arrive("room");
      GW.player.place(0.2, -1.2, Math.PI);
    }, () => {
      GW.setMode("card");
      GW.ui.openCard("The infirmary", L().infirmary.concat(GW.day.takeSkipped()), { plate: "infirmary", onEnd: () => { GW.setMode("play"); GW.save(); } });
    });
  };

  // ---------- Duels ----------
  api.duelDeclined = function (st) { S().duels[st.id] = GW.state.day; S().duelDay = GW.state.day; };
  api.canDuel = function (st) {
    const s = S(), blk = GW.clock.blockIndex(GW.state.minutes);
    if (blk === B().curfew || GW.school.task().lesson) return false;        // not at night, and not while you're wanted in class
    if (s.duelDay === GW.state.day) return false;
    return !(s.duels[st.id] && GW.state.day - s.duels[st.id] < 3);
  };
  api.duel = function (a, theyAsked) {
    const s = S(), st = a.st;
    s.duelDay = GW.state.day; s.duels[st.id] = GW.state.day;
    const from = GW.world.current.id;
    GW.day.behindFade(() => {
      if (from !== "quad") GW.day.arrive("quad", from, null);
      // the two of you on the grass, blades up, and the camera off to one side of it
      const X = 5.2, Z = 11.2;
      GW.player.place(X + 2.3, Z, -Math.PI / 2);
      const foe = GW.people.stage(st.id, X, Z, Math.PI / 2, { pose: "spar" });
      if (foe) { foe.duelling = true; a = foe; }
      GW.cam.snap(); GW.cam.yaw = Math.PI / 2 - 0.5; GW.cam.pitch = 0.2; GW.cam.dist = 4.4;
    }, () => {
      GW.setMode("card");
      GW.ui.openCard("The ring", [GW.say.gender(L().ringOpen.replace("{s}", st.full), st, "s")], { plate: "duel", onEnd: () => {
        GW.setMode("lesson"); GW.ui.show("hud", false);
        GW.player.hold("spar");
        GW.cam.snap(); GW.cam.yaw = Math.PI / 2 - 0.5; GW.cam.pitch = 0.2; GW.cam.dist = 4.4;
        GW.games.start("duel", {
          skill: GW.state.skills.blade, foe: st.skills.blade + (theyAsked ? 4 : 0), foeName: st.first, st, foeColor: GW.cast.house(st).css, title: "The duel", sub: st.full + " · to three touches",
          onDone: (score) => { GW.player.hold(null); GW.ui.show("hud", true); duelResult(a, st, score >= 0.5); },
        });
      } });
    });
  };
  function duelResult(a, st, won) {
    const b = GW.talk.bond(st.id);
    const foe = GW.people.actor(st.id);
    if (foe && foe.staged) { foe.staged.pose = "stand"; foe.staged.look = GW.player.pos; }
    if (won) {
      GW.state.merit += GW.year.boon("blade") ? 10 : 5;
      b.aff = GW.clamp(b.aff - 2, -10, 10); b.fear = GW.clamp((b.fear || 0) + 2, 0, 10);
      if (has(st, "proud") || has(st, "reckless")) b.aff = GW.clamp(b.aff + 1, -10, 10);   // they respect it
    } else {
      GW.state.merit -= 2;
      b.fear = Math.max(0, (b.fear || 0) - 2);
    }
    GW.bonds.remember(st.id, won ? "You beat {him} in the ring." : "{He} beat you in the ring.");
    // the whole quad saw it
    const r = GW.bonds.record(won ? "duelWon" : "duelLost", st.id);
    const crowd = GW.people.actors.filter(x => x.model && r.deed.known.indexOf(x.id) < 0 && x.id !== st.id).slice(0, 6);
    for (const x of crowd) { r.deed.known.push(x.id); GW.bonds.hear(x.id, r.deed, true); }
    const T = GW.talk;
    T.scene({ cast: [st.id], plate: "duel" });
    T.say(null, (won ? L().duelWon : L().duelLost).replace(/\{s\}/g, st.first) + (won ? "  +" + (GW.year.boon("blade") ? 10 : 5) + " merit." : "  −2 merit."), () => {
      // they have something to say about it, and the ring breaks up
      const after = (sparedThem) => () => {
        const bb = GW.talk.bond(st.id), t = st.traits[0], P = GW.say.pro(st);
        const tone = won ? (has(st, "proud") || has(st, "cruel") || bb.aff <= -3 ? "sore" : has(st, "kind") || has(st, "honest") || has(st, "cheerful") || bb.aff >= 3 ? "fair" : "plain")
          : (has(st, "cruel") || has(st, "proud") || bb.aff <= -3 ? "gloat" : has(st, "kind") || has(st, "charming") || bb.aff >= 3 ? "gracious" : "plain");
        const D = L().duelAfter[tone];
        const line = D[Math.floor(Math.random() * D.length)];
        T.say({ st, id: st.id }, GW.say.sub(line, st), () => T.say(null, GW.say.gender(L().duelDisperse[won ? "won" : "lost"], st), () => {
          closeScene();
          GW.day.behindFade(() => GW.day.skipTo((GW.state.minutes + 10) % 1440));
        }));
      };
      if (!won) return after(false)();
      T.offer([
        { label: "Lower your blade", fn: after(true) },
        { label: "Make it look like an accident…", small: true, fn: () => T.say(null, api.ringPreview(st), () => T.offer([
          { label: "Do it", fn: () => T.say(null, GW.say.gender(L().ringTouch.replace(/\{s\}/g, st.first), st, "s"), () => { GW.talk.closeScene(); ringAccident(a, st); }) },
          { label: "Lower your blade", fn: after(true) },
        ])) },
      ]);
    });
  }
  return api;
})();
