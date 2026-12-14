// ============================================================
// schemes.js — the year moves on its own
// ============================================================
// Every student can want something badly enough to do something about it. A want becomes a
// scheme: a plot in stages, with an owner (a), a target (t: a student's id, or "me"), a clock,
// and traces left in the world: a rumour at breakfast, a line overheard as you pass, a scene
// played in front of you if you're there, someone who comes to find you, to recruit you, or to
// beg. Schemes go on whether or not you're watching. You can join them, warn their targets,
// turn them to your own ends, or be their target.
//
//   climb      the ambitious pull down whoever is just above them on the board
//   grudge     a slight grows: humiliation, a beating in the dark, and for the cruel, a death
//   leverage   someone learns another's secret and bleeds them for it
//   questions  after a death, someone who loved the dead asks who was where; in the end they
//              name someone to the proctors, right or wrong
//   silence    a student who killed goes after whoever saw it
//   feud       a death or a hanging sets one house against another
//
// Dread is the Academy's fear. Every body found raises it, an unsolved death more, a hanging
// lets it out a little, and quiet days cool it. As it climbs the school changes its habits:
// proctors stay at their posts, nobody prowls after curfew, people won't walk alone with
// someone they don't trust, the Provost nails up notices, and the dormitory is searched.
//
// State: GW.state.schemes = { list: [scheme], next, dread, level, log: [] }
// scheme: { id, kind, a, t, x, stage, at, made, n, ask, known, knownBy, warned, helped, done, log }

GW.schemes = (function () {
  const api = {};
  const S = () => GW.state.schemes || (GW.state.schemes = { list: [], next: 1, dread: 0, level: 0, log: [] });
  const by = (id) => GW.cast.byId[id];
  const live = (id) => id === "me" || (by(id) && !by(id).dead);
  const has = (st, t) => !!st && st.traits.indexOf(t) >= 0;
  const now = () => GW.state.day * 1440 + GW.state.minutes;
  const B = () => GW.school.B;
  const DAY = 1440;
  const bond = (id) => GW.talk.bond(id);
  const clamp = (v) => GW.clamp(v, -10, 10);
  const rnd = (l) => l[Math.floor(Math.random() * l.length)];
  const block = () => GW.clock.blockIndex(GW.state.minutes);
  const L = () => GW.lines.schemes;

  // ---------- Words ----------
  // {a} {A}: the schemer, first and full name; {t} {T}: the target ("you" when it's you); {v} the
  // dead; {x} {X} someone else; {H} {K}: houses. Pronouns as {a:he} {t:him} {x:his}.
  function F(text, s, extra) {
    if (Array.isArray(text)) text = rnd(text);
    const A = s && s.a != null && s.a !== "me" ? by(s.a) : null, T = s && s.t != null && s.t !== "me" ? by(s.t) : null;
    const X = extra && extra.x != null ? by(extra.x) : s && s.x != null && typeof s.x === "number" && by(s.x) ? by(s.x) : null;
    const V = extra && extra.v != null ? by(extra.v) : s && s.v != null ? by(s.v) : null;
    let o = text;
    if (A) o = o.replace(/\{a\}/g, A.first).replace(/\{A\}/g, A.full);
    if (T) o = o.replace(/\{t\}/g, T.first).replace(/\{T\}/g, T.full);
    else o = o.replace(/\{t\}/g, "you").replace(/\{T\}/g, "you");
    if (X) o = o.replace(/\{x\}/g, X.first).replace(/\{X\}/g, X.full);
    if (V) o = o.replace(/\{v\}/g, V.first).replace(/\{V\}/g, V.full);
    if (extra && extra.H) o = o.replace(/\{H\}/g, extra.H);
    if (extra && extra.K) o = o.replace(/\{K\}/g, extra.K);
    if (s && s.H) o = o.replace(/\{H\}/g, s.H);
    if (s && s.K) o = o.replace(/\{K\}/g, s.K);
    const map = {};
    if (A) map.a = A; if (T) map.t = T; if (X) map.x = X; if (V) map.v = V;
    o = GW.say.genders(o, map);
    return o.indexOf("{you}") >= 0 ? GW.say.sub(o, A || T || V || GW.cast.students[0]) : o;
  }
  const news = (text, ids) => GW.state.social.news.push({ day: GW.state.day, text, ids: ids || [] });
  function merit(id, n) {
    if (id === "me") { GW.state.merit += n; return; }
    GW.state.merits[id] = (GW.state.merits[id] || 0) + n;
  }
  function pairShift(a, b, n) {
    if (a === "me" || b === "me") return;
    GW.bonds.pair(a, b);
    const k = a < b ? a + ":" + b : b + ":" + a, P = GW.state.social.pairs;
    P[k] = GW.clamp((P[k] || 0) + n, -10, 10);
  }
  const rankOf = (id) => (GW.state.board.order || []).indexOf(id) + 1;
  const placeOf = (id, blk) => id === "me" ? GW.world.current.id : GW.school.where(by(id), GW.state.day, blk == null ? block() : blk).place;
  const hereNow = (id) => id === "me" || (GW.people.actor(id) && placeOf(id) === GW.world.current.id);
  const busy = (id) => S().list.some(s => !s.done && (s.a === id) && s.kind !== "feud");
  const log = (s, text) => { s.log.push({ day: GW.state.day, text }); S().log.push({ day: GW.state.day, id: s.id, kind: s.kind, text }); if (S().log.length > 200) S().log.shift(); };
  // the player has seen enough of it to know something's going on (and who's behind it, if `who`)
  function know(s, who) { if (!s.known) s.known = GW.state.day; if (who) s.knownBy = true; }

  // ---------- Making them ----------
  function add(kind, a, t, more) {
    const s = Object.assign({ id: S().next++, kind, a, t, x: null, stage: 0, at: now() + 30, made: GW.state.day, n: 0, ask: null, known: 0, knownBy: false, warned: false, helped: false, done: false, log: [] }, more || {});
    S().list.push(s);
    log(s, "begins");
    return s;
  }
  function end(s, why) { if (s.done) return; s.done = why || "over"; s.ask = null; log(s, "ends: " + s.done); }
  api.active = () => S().list.filter(s => !s.done);
  api.byId = (id) => S().list.find(s => s.id === id);

  // once a day, as the day is settled: who starts something
  api.simulate = function (d) {
    const st = S(), r = GW.rng((GW.cast.seed ^ (d * 6151 + 17)) >>> 0);
    // dread cools on quiet days
    st.dread = Math.max(0, st.dread - 0.7);
    if (d < 2) return;
    const alive = GW.blood.alive();
    const count = (k) => st.list.filter(s => !s.done && s.kind === k).length;
    const players = api.active().filter(s => s.kind === "climb" || s.kind === "grudge" || s.kind === "leverage").length;
    if (players >= 6) return;
    // climb: someone ambitious, one to four places below someone they can reach
    if (d >= 3 && count("climb") < 2 && r() < 0.4) {
      const order = GW.state.board.order || [];
      const want = alive.filter(x => (has(x, "ambitious") || (has(x, "cunning") && r() < 0.4)) && !busy(x.id));
      const a = want.length ? want[Math.floor(r() * want.length)] : null;
      if (a) {
        const i = order.indexOf(a.id);
        const above = order.slice(Math.max(0, i - 4), i).filter(id => id === "me" ? (bond(a.id).aff <= 2) : live(id) && GW.bonds.pair(a.id, id) <= 2);
        if (above.length) add("climb", a.id, above[Math.floor(r() * above.length)]);
      }
    }
    // grudge: bad blood between two of them, or between one of them and you
    if (count("grudge") < 2 && r() < 0.45) {
      const temper = alive.filter(x => (has(x, "cruel") || has(x, "proud") || has(x, "reckless") || has(x, "ambitious")) && !busy(x.id));
      const pairs = [];
      for (const a of temper) {
        if (bond(a.id).met && bond(a.id).aff <= -5 && (bond(a.id).fear || 0) < 5) pairs.push([a.id, "me", -bond(a.id).aff + 1]);
        for (const b of alive) if (b !== a && GW.bonds.pair(a.id, b.id) <= -6 && !st.list.some(s => !s.done && s.kind === "grudge" && s.t === b.id)) pairs.push([a.id, b.id, -GW.bonds.pair(a.id, b.id)]);
      }
      if (pairs.length) { pairs.sort((p, q) => q[2] - p[2]); const p = pairs[Math.floor(r() * Math.min(4, pairs.length))]; add("grudge", p[0], p[1]); }
    }
    // leverage: someone sly learns what someone else is hiding
    if (count("leverage") < 1 && d >= 3 && r() < 0.25) {
      const sly = alive.filter(x => (has(x, "cunning") || has(x, "cruel")) && !busy(x.id));
      const a = sly.length ? sly[Math.floor(r() * sly.length)] : null;
      if (a) {
        const ex = GW.state.hearts.exposed || {};
        const marks = alive.filter(v => v !== a && !ex[v.id] && GW.hearts.secretOf(v.id) && GW.hearts.secretOf(v.id) !== "killed" && GW.bonds.pair(a.id, v.id) <= 1);
        if (marks.length) { const v = marks[Math.floor(r() * marks.length)]; add("leverage", a.id, v.id, { secret: GW.hearts.secretOf(v.id) }); }
      }
    }
  };

  // ---------- A death, and what it starts ----------
  api.onDeath = function (c) {
    const st = S(), V = by(c.victim);
    st.dread = Math.min(10, st.dread + (st.dread >= 5 ? 4 : 3));
    // someone who loved them starts asking questions
    if (!st.list.some(s => s.kind === "questions" && s.x === c.id)) {
      const close = GW.blood.alive().filter(x => x.id !== c.by && (V.relations || []).some(r => r.id === x.id && (r.kind === "friend" || r.kind === "sweetheart" || r.kind === "kin")));
      const keen = GW.blood.alive().filter(x => x.id !== c.by && x.house === V.house && (has(x, "watchful") || has(x, "honest") || has(x, "bookish") || has(x, "proud")));
      const pool = close.length ? close : keen;
      if (pool.length) {
        pool.sort((p, q) => (has(q, "watchful") ? 2 : 0) + (has(q, "honest") ? 1 : 0) - (has(p, "watchful") ? 2 : 0) - (has(p, "honest") ? 1 : 0));
        add("questions", pool[0].id, null, { x: c.id, v: c.victim, clues: 0, at: now() + DAY / 2 });
      }
    }
    // a student who killed, and someone saw
    if (c.by !== "me" && c.npcWitness != null && live(c.npcWitness) && live(c.by)) add("silence", c.by, c.npcWitness, { x: c.id, v: c.victim, at: now() + 120 });
    // the one asking questions about you is dead: they'd told someone
    for (const s of api.active()) if (s.kind === "questions" && s.a === c.victim && s.suspect === "me") {
      const cc = GW.blood.caseOf(s.x);
      if (cc) GW.blood.named(cc.id, "me", null, 30, L().named.dead);
      end(s, "silenced");
    }
    // anything the dead had going ends with them
    for (const s of api.active()) if (s.a === c.victim || s.t === c.victim) end(s, "death");
  };
  api.onVerdict = function (c, how, who) {
    const st = S();
    if (how === "open" || how === "unsolved") st.dread = Math.min(10, st.dread + 1);
    if (how === "hanged") {
      st.dread = Math.max(0, st.dread - 2);
      const V = by(c.victim), K = by(who);
      if (V && K && V.house !== K.house) feud(V.house, K.house, c.victim);
    }
    if (how === "believed") {
      const V = by(c.victim);
      if (V && V.house !== GW.cast.PLAYER_HOUSE) feud(V.house, GW.cast.PLAYER_HOUSE, c.victim);
    }
    for (const s of api.active()) if (s.kind === "questions" && s.x === c.id && how === "hanged") end(s, "answered");
  };
  function feud(h, k, victim) {
    if (h === k || api.active().some(s => s.kind === "feud" && ((s.H === h && s.K === k) || (s.H === k && s.K === h)))) return;
    const mem = GW.blood.alive().filter(x => x.house === h);
    if (!mem.length) return;
    mem.sort((p, q) => (has(q, "proud") || has(q, "ambitious") ? 1 : 0) - (has(p, "proud") || has(p, "ambitious") ? 1 : 0));
    add("feud", mem[0].id, null, { H: h, K: k, v: victim, at: now() + 60 });
  }

  // ---------- At each bell ----------
  api.onBell = function (blk, notes) {
    const st = S();
    // the Academy answers its fear
    const lv = st.dread >= 8 ? 3 : st.dread >= 5 ? 2 : st.dread >= 2 ? 1 : 0;
    if (blk === B().dawn && lv !== st.level) {
      if (lv > st.level) notes.push(L().decree[lv]);
      else if (lv < st.level && st.level >= 2) notes.push(L().decreeEase);
      st.level = lv;
    }
    if (blk === B().dawn && lv >= 3 && GW.state.day - (st.searched || 0) >= 2) {
      const recent = GW.state.blood.cases.some(c => c.found && GW.state.day - c.foundDay <= 2);
      if (recent) { st.searched = GW.state.day; const r = GW.blood.search(); if (r !== GW.lines.schemes.searchNothing || !st.searchedQuiet) notes.push(r); st.searchedQuiet = r === GW.lines.schemes.searchNothing; }
    }
    for (const s of st.list) {
      if (s.done) continue;
      if (!live(s.a) || (s.t != null && !live(s.t))) { end(s, "death"); continue; }
      if (s.ask && s.ask.until < now()) { const k = KINDS[s.kind]; s.ask = null; if (k.missed) k.missed(s); }
      if (now() < s.at) continue;
      const k = KINDS[s.kind], step = k.steps[s.stage];
      if (!step) { end(s); continue; }
      const r = step(s, blk);
      if (r === false) end(s);
      else if (r && r.hold != null) s.at = now() + r.hold;
      else { s.stage++; s.at = now() + (r || 0); }
    }
    // anyone who wants a word with you and hasn't found you: they come looking
    if (blk !== B().curfew) for (const s of api.active()) {
      if (!s.ask || s.ask.queued || s.ask.until - now() > (s.ask.urgent ? 9999 : 300)) continue;
      if (!live(s.ask.who) || !bond(s.ask.who).met) continue;
      s.ask.queued = true;
      GW.director.queue("scheme", { sid: s.id }, now() + 10, 180);
    }
    if (st.list.length > 60) st.list = st.list.filter(s => !s.done || GW.state.day - (s.log.length ? s.log[s.log.length - 1].day : 0) < 6);
  };
  api.level = () => S().level || 0;
  api.dread = () => S().dread;

  // something said in front of you, if you're there to hear it
  function sceneOr(s, ids, play, fallback) {
    if (block() !== B().curfew && ids.every(hereNow) && GW.mode() === "play") { GW.director.queue("scheme", { sid: s.id, scene: play }, now() + 5, 90); return true; }
    if (fallback) fallback();
    return false;
  }

  // (a death among them is rarer than a wish for one: never two nights running, and seldom in a week)
  const mayKill = (gap, who) => GW.state.day - (GW.state.blood.lastNpcKill || -99) >= (gap || 4)
    && !(who != null && GW.state.blood.cases.some(c => c.by === who && GW.state.day - c.day < 8));

  // ---------- The kinds ----------
  const KINDS = {};

  // the ambitious pull someone down: a story, then their work spoiled
  KINDS.climb = {
    steps: [
      (s) => {           // a story put about
        merit(s.t, -1);
        if (s.t === "me") {
          news(F(L().climb.rumourMe, s), []); know(s);
          const heard = GW.blood.alive().filter(x => bond(x.id).met && x.id !== s.a).sort(() => Math.random() - 0.5).slice(0, 3);
          for (const x of heard) { bond(x.id).aff = clamp(bond(x.id).aff - 1); GW.bonds.note(x.id, "Heard a story about you going round."); }
        } else news(F(L().climb.rumour, s), [s.t]);
        log(s, "a story about " + (s.t === "me" ? "you" : by(s.t).first));
        return DAY * 0.8;
      },
      (s) => {           // looking for help
        const b = bond(s.a);
        if (s.t !== "me" && b.met && b.aff >= 2 && bond(s.t).aff <= 3) s.ask = { who: s.a, what: "recruit", until: now() + DAY };
        return s.ask ? DAY : DAY / 2;
      },
      (s) => {           // the work spoiled
        const caught = Math.random() < (s.warned ? 0.75 : s.helped ? 0.1 : 0.25);
        const ok = s.helped || Math.random() < 0.75;
        if (caught) {
          merit(s.a, -6); pairShift(s.a, s.t, -3);
          news(F(L().climb.caught, s), [s.a]); know(s, true);
          if (s.helped && Math.random() < 0.5) { GW.state.merit -= 4; GW.ui.toast("−4 merit", F(L().climb.caughtYou, s)); }
          return false;
        }
        if (!ok) { log(s, "lost their nerve"); return false; }
        merit(s.t, -4); merit(s.a, 2);
        if (s.t === "me") { GW.ui.toast("−4 merit", F(L().climb.struckMe, s)); news(F(L().climb.struckMeNews, s), []); know(s); }
        else news(F(L().climb.struck, s), [s.t]);
        if (s.helped && s.t !== "me" && Math.random() < 0.3) { bond(s.t).aff = clamp(bond(s.t).aff - 5); GW.bonds.remember(s.t, "You helped spoil {his} work."); }
        return DAY;
      },
      (s) => {           // word gets out, or doesn't
        if (Math.random() < 0.5) { news(F(s.t === "me" ? L().climb.outedMe : L().climb.outed, s), [s.a]); know(s, s.t === "me" || !!s.known); }
        if (s.t !== "me") pairShift(s.a, s.t, -2);
        return false;
      },
    ],
    bark: (s, id) => id === s.a ? F(L().climb.barkA, s) : null,
    thread: (s) => s.t === "me"
      ? (s.knownBy ? F(L().climb.threadMeKnown, s) : F(L().climb.threadMe, s))
      : (s.knownBy ? F(L().climb.threadKnown, s) : F(L().climb.thread, s)),
    ask(s, io) {
      io.they(F(L().climb.ask, s), () => io.offer([
        { label: F("Help {a:him}", s), fn: () => io.you(F(L().climb.yes, s), () => { s.helped = true; know(s, true); bond(s.a).aff = clamp(bond(s.a).aff + 2); GW.bonds.remember(s.a, "Helped {him} against " + by(s.t).first + "."); io.they(F(L().climb.thanks, s), io.end); }) },
        { label: F("Warn {t}", s), fn: () => io.you(F(L().climb.no, s), () => { s.warned = true; know(s, true); bond(s.a).aff = clamp(bond(s.a).aff - 1); bond(s.t).aff = clamp(bond(s.t).aff + 2); bond(s.t).trust = clamp((bond(s.t).trust || 0) + 1); GW.bonds.remember(s.t, "Warned {him} " + by(s.a).first + " meant to spoil {his} work."); io.they(F(L().climb.sour, s), io.end); }) },
        { label: "Stay out of it", small: true, fn: () => { know(s, true); io.they(F(L().climb.shrug, s), io.end); } },
      ]));
    },
  };

  // a slight that grows: humiliation, a beating, and for the cruel, a killing
  KINDS.grudge = {
    steps: [
      (s) => {           // made a fool of in front of people
        pairShift(s.a, s.t, -1);
        if (s.t === "me") {
          if (!sceneOr(s, [s.a], "slightMe")) { news(F(L().grudge.talkMe, s), [s.a]); know(s, true); }
        } else if (!sceneOr(s, [s.a, s.t], "slight")) news(F(L().grudge.slight, s), [s.a, s.t]);
        return DAY * 0.7;
      },
      (s) => {           // looking for help, or for the right night
        if (s.t !== "me" && bond(s.a).met && bond(s.a).aff >= 2 && bond(s.t).aff <= -2) s.ask = { who: s.a, what: "recruit", until: now() + DAY * 0.7 };
        else if (s.t !== "me" && bond(s.t).met && bond(s.t).aff >= 4 && Math.random() < 0.5) { know(s, true); GW.bonds.note(s.t, "Afraid of " + by(s.a).first + "."); news(F(L().grudge.fear, s), [s.t]); }
        return DAY * 0.6;
      },
      (s, blk) => {      // in the dark
        if (blk !== B().curfew && blk !== B().evening) return { hold: 120 };
        if (s.t === "me") {
          if (GW.blood.alive().some(x => x.id === s.a)) { s.ambush = true; GW.director.queue("scheme", { sid: s.id, scene: "beatMe" }, now() + 30, 300); }
          return DAY;
        }
        if (s.warned) { news(F(L().grudge.missed, s), [s.a]); pairShift(s.a, s.t, -1); if (Math.random() < 0.5) { bond(s.a).aff = clamp(bond(s.a).aff - 3); GW.bonds.remember(s.a, "You warned " + by(s.t).first + " off."); } return DAY; }
        merit(s.t, -2); pairShift(s.a, s.t, -2);
        by(s.t).hurt = GW.state.day + 2;
        news(F(s.helped ? L().grudge.beatenWith : L().grudge.beaten, s), [s.a, s.t]);
        if (s.helped) { bond(s.t).aff = clamp(bond(s.t).aff - 6); bond(s.t).fear = Math.min(10, (bond(s.t).fear || 0) + 3); GW.bonds.remember(s.t, "Held {him} down while " + by(s.a).first + " beat {him}."); bond(s.a).aff = clamp(bond(s.a).aff + 3); }
        return DAY;
      },
      (s) => {           // let it go, or finish it
        const P = s.t === "me" ? bond(s.a).aff : GW.bonds.pair(s.a, s.t);
        const kill = (has(by(s.a), "cruel") && P <= -7) || (has(by(s.a), "reckless") && P <= -9);
        if (!kill) { if (s.t !== "me") pairShift(s.a, s.t, 2); news(F(L().grudge.cooled, s), [s.a]); return false; }
        if (s.t === "me") { GW.blood.intend(s.a); log(s, "means to kill you"); return false; }
        s.murder = true; log(s, "means to kill " + by(s.t).first);
        return 30;
      },
      (s, blk) => {      // that night
        if (blk !== B().dawn) return { hold: 90 };
        if (s.warned || s.guard === GW.state.day - 1) { news(F(L().grudge.foiled, s), [s.a]); return false; }
        if (!mayKill(4, s.a)) { s.n++; return s.n > 3 ? false : { hold: DAY }; }
        if (Math.random() < 0.45) { news(F(L().grudge.foiled, s), [s.a]); return false; }
        GW.blood.npcKill(s.a, s.t, { witness: Math.random() < 0.3 });
        return false;
      },
    ],
    bark: (s, id) => id === s.a ? F(s.t === "me" ? L().grudge.barkMe : L().grudge.barkA, s) : id === s.t && s.stage >= 2 ? F(L().grudge.barkT, s) : null,
    thread: (s) => s.t === "me" ? F(L().grudge.threadMe, s) : s.murder ? F(L().grudge.threadMurder, s) : F(L().grudge.thread, s),
    ask(s, io) {
      io.they(F(L().grudge.ask, s), () => io.offer([
        { label: "Go with " + F("{a:him}", s), fn: () => io.you(F(L().grudge.yes, s), () => { s.helped = true; know(s, true); bond(s.a).aff = clamp(bond(s.a).aff + 1); io.they(F(L().grudge.thanks, s), io.end); }) },
        { label: F("Warn {t}", s), fn: () => io.you(F(L().grudge.no, s), () => { s.warned = true; know(s, true); bond(s.t).aff = clamp(bond(s.t).aff + 2); bond(s.t).trust = clamp((bond(s.t).trust || 0) + 2); GW.bonds.remember(s.t, "Warned {him} " + by(s.a).first + " was coming for {him}."); io.they(F(L().grudge.sour, s), io.end); }) },
        { label: "Not my business", small: true, fn: () => { know(s, true); io.they(F(L().grudge.shrug, s), io.end); } },
      ]));
    },
    // played in front of you
    scene: {
      slight(s, io) { io.narrate(F(L().grudge.slightScene, s), () => io.offer([
        { label: F("Step in for {t}", s), fn: () => { const c = GW.talk.kit.check("nerve", by(s.a).skills.nerve); if (c.ok) { bond(s.t).aff = clamp(bond(s.t).aff + 3); bond(s.a).aff = clamp(bond(s.a).aff - 2); GW.bonds.remember(s.t, "Stood up for {him} against " + by(s.a).first + "."); } else bond(s.a).aff = clamp(bond(s.a).aff - 1); io.narrate(F(c.ok ? L().grudge.steppedIn : L().grudge.steppedFail, s) + "  (" + c.text + ")", io.end); } },
        { label: "Laugh along", fn: () => { bond(s.a).aff = clamp(bond(s.a).aff + 1); bond(s.t).aff = clamp(bond(s.t).aff - 2); GW.bonds.remember(s.t, "Laughed when " + by(s.a).first + " made a fool of {him}."); io.narrate(F(L().grudge.laughed, s), io.end); } },
        { label: "Look away", small: true, fn: () => io.narrate(F(L().grudge.lookedAway, s), io.end) },
      ])); },
      slightMe(s, io) { io.they(F(L().grudge.slightMeSay, s), () => io.offer([
        { label: "Laugh it off (Grace)", fn: () => { const c = GW.talk.kit.check("grace", by(s.a).skills.grace); io.narrate(F(c.ok ? L().grudge.offOk : L().grudge.offBad, s) + "  (" + c.text + ")", io.end); if (!c.ok) GW.state.merit -= 1; } },
        { label: "Stare {a:him} down (Nerve)", fn: () => { const c = GW.talk.kit.check("nerve", by(s.a).skills.nerve); if (c.ok) { bond(s.a).fear = Math.min(10, (bond(s.a).fear || 0) + 3); s.stage = 3; } io.narrate(F(c.ok ? L().grudge.stareOk : L().grudge.stareBad, s) + "  (" + c.text + ")", io.end); } },
        { label: "Walk away", small: true, fn: () => io.narrate(F(L().grudge.walked, s), io.end) },
      ].map(o => Object.assign(o, { label: F(o.label, s) })))); },
      // they come for you in the dark
      beatMe(s, io) {
        const two = GW.blood.alive().find(x => x.id !== s.a && GW.bonds.pair(s.a, x.id) >= 5 && (has(x, "cruel") || has(x, "reckless")));
        io.they(F(two ? L().grudge.jumpTwo : L().grudge.jump, s, { x: two && two.id }), () => io.offer([
          { label: "Fight (Blade)", fn: () => { const c = GW.talk.kit.check("blade", by(s.a).skills.blade + (two ? 10 : 0)); if (c.ok) { bond(s.a).fear = Math.min(10, (bond(s.a).fear || 0) + 4); news(F(L().grudge.beatBackNews, s), [s.a]); } else { GW.state.merit -= 2; GW.state.hurt = GW.state.day + 1; } io.narrate(F(c.ok ? L().grudge.beatBack : L().grudge.beatYou, s) + "  (" + c.text + ")" + (c.ok ? "" : "  −2 merit."), io.end); } },
          { label: "Run (Nerve)", fn: () => { const c = GW.talk.kit.check("nerve", by(s.a).skills.nerve - 5); if (!c.ok) GW.state.merit -= 2; io.narrate(F(c.ok ? L().grudge.ranOk : L().grudge.beatYou, s) + "  (" + c.text + ")", io.end); } },
          { label: "Talk {a:him} down (Grace)", fn: () => { const c = GW.talk.kit.check("grace", by(s.a).skills.grace + 8); if (c.ok) { bond(s.a).aff = clamp(bond(s.a).aff + 3); s.stage = 99; } else GW.state.merit -= 2; io.narrate(F(c.ok ? L().grudge.talkedDown : L().grudge.beatYou, s) + "  (" + c.text + ")", io.end); } },
        ].map(o => Object.assign(o, { label: F(o.label, s) }))));
      },
    },
  };

  // someone knows a secret, and makes the owner pay for it
  KINDS.leverage = {
    steps: [
      () => DAY * 0.6,       // finding it out
      (s) => {               // bleeding them
        merit(s.t, -2); merit(s.a, 2); s.n++;
        if (s.n === 1) news(F(L().leverage.pale, s), [s.t]);
        if (s.n === 1 && bond(s.t).met && (bond(s.t).aff >= 3 || (bond(s.t).trust || 0) >= 3)) s.ask = { who: s.t, what: "plead", until: now() + DAY * 1.5 };
        return s.n < 3 ? { hold: DAY } : 0;
      },
      (s) => {               // they break
        const T = by(s.t);
        if ((has(T, "reckless") || has(T, "cruel") || has(T, "proud")) && GW.bonds.pair(s.a, s.t) <= -4 && mayKill(5, s.t) && Math.random() < 0.35) { GW.blood.npcKill(s.t, s.a, {}); return false; }
        const sec = GW.lines.hearts.secrets[s.secret];
        news(sec && sec.expose ? GW.hearts.fill(sec.expose, T) : F(L().leverage.out, s), [s.t]);
        merit(s.t, -4); pairShift(s.a, s.t, -4);
        return false;
      },
    ],
    bark: (s, id) => id === s.t && s.stage >= 1 ? F(L().leverage.barkT, s) : id === s.a ? F(L().leverage.barkA, s) : null,
    thread: (s) => s.knownBy ? F(L().leverage.threadKnown, s) : F(L().leverage.thread, s),
    ask(s, io) {
      know(s, true);
      const opts = [
        { label: F("Face {a} for {t:him} (Nerve)", s), fn: () => { const c = GW.talk.kit.check("nerve", by(s.a).skills.nerve + 4); io.you(F(L().leverage.confront, s), () => {
          if (c.ok) { bond(s.a).fear = Math.min(10, (bond(s.a).fear || 0) + 4); bond(s.a).aff = clamp(bond(s.a).aff - 3); bond(s.t).aff = clamp(bond(s.t).aff + 3); bond(s.t).trust = clamp((bond(s.t).trust || 0) + 2); GW.bonds.remember(s.t, "Faced down " + by(s.a).first + " for {him}."); end(s, "stopped"); news(F(L().leverage.stoppedNews, s), [s.a]); }
          else { bond(s.a).aff = clamp(bond(s.a).aff - 3); GW.bonds.remember(s.a, "Tried to frighten {him} off " + by(s.t).first + "."); }
          io.narrate(F(c.ok ? L().leverage.cowed : L().leverage.laughed, s) + "  (" + c.text + ")", io.end);
        }); } },
        { label: F("“Leave {a} to me.”", s), fn: () => io.you(F(L().leverage.leave, s), () => {
          (GW.state.blood.plots || (GW.state.blood.plots = [])).push({ with: s.t, target: s.a, day: GW.state.day });
          bond(s.t).aff = clamp(bond(s.t).aff + 2); bond(s.t).trust = clamp((bond(s.t).trust || 0) + 2);
          GW.bonds.remember(s.t, "You said you'd deal with " + by(s.a).first + ".");
          io.they(F(L().leverage.leaveSay, s), () => { GW.ui.hint(F("{a} will walk with you if you mention {t}. And {t} will swear you were together.", s), 6); io.end(); });
        }) },
        { label: "“I can't help you.”", small: true, fn: () => { bond(s.t).aff = clamp(bond(s.t).aff - 1); io.they(F(L().leverage.alone, s), io.end); } },
      ];
      io.they(F(L().leverage.plead, s), () => io.offer(opts));
    },
  };

  // after a death: someone who loved them asks who was where
  KINDS.questions = {
    steps: [
      (s) => {               // asking round, a day at a time
        const c = GW.blood.caseOf(s.x);
        if (!c || (c.closed && c.verdict !== "open" && c.verdict !== null && c.verdict !== "acquitted")) return false;
        const killer = c.by, A = by(s.a);
        const sharp = (has(A, "watchful") ? 0.15 : 0) + (has(A, "bookish") ? 0.08 : 0) + (has(A, "honest") ? 0.05 : 0);
        const hot = killer === "me" ? GW.blood.score(c, "me") / 140 : 0.25;
        if (Math.random() < 0.2 + sharp + hot) s.clues++;
        s.n++;
        // they want a word with you
        if (s.n === 1 && bond(s.a).met && !s.asked) { s.ask = { who: s.a, what: "question", until: now() + DAY }; s.asked = true; }
        if (s.clues >= 3 || s.n >= 5) return 0;
        return { hold: DAY * 0.8 };
      },
      (s) => {               // they've made up their mind
        const c = GW.blood.caseOf(s.x);
        if (!c) return false;
        let who;
        if (s.steer != null && live(s.steer) && Math.random() < 0.65) who = s.steer;
        else if (s.clues >= 3 && live(c.by)) who = c.by;
        else { const top = GW.blood.suspects(c, 2).filter(x => x.st.id !== s.a)[0]; who = top ? top.st.id : null; if (!who && GW.blood.score(c, "me") > 20) who = "me"; }
        if (who == null) { news(F(L().questions.nothing, s), [s.a]); return false; }
        s.suspect = who;
        if (who === "me" && !s.confronted && bond(s.a).met) { s.confronted = true; s.ask = { who: s.a, what: "confront", until: now() + DAY * 0.7, urgent: true }; return { hold: DAY * 0.7 }; }
        GW.blood.named(c.id, who, s.a, s.clues >= 3 ? 40 : 25);
        news(F(who === "me" ? L().questions.toldMe : L().questions.told, s, { x: who === "me" ? null : who }), [s.a].concat(who === "me" ? [] : [who]));
        if (who === "me") know(s, true);
        return false;
      },
    ],
    bark: (s, id) => id === s.a ? F(L().questions.bark, s) : null,
    thread: (s) => s.suspect === "me" ? F(L().questions.threadMe, s) : F(L().questions.thread, s),
    ask(s, io, what) {
      know(s, true);
      const c = GW.blood.caseOf(s.x), A = by(s.a), mine = c && c.by === "me";
      if (what === "confront") return io.they(F(L().questions.confront, s), () => io.offer([
        { label: "Talk your way out (Grace)", fn: () => { const ch = GW.talk.kit.check("grace", A.skills.guile + 6 + s.clues * 3); if (ch.ok) { s.clues = Math.max(0, s.clues - 2); s.suspect = null; s.stage = 0; s.at = now() + DAY; s.n = Math.max(s.n, 3); } else GW.blood.named(c.id, "me", s.a, 40); io.they(F(ch.ok ? L().questions.doubt : L().questions.sure, s) + "  (" + ch.text + ")", io.end); } },
        { label: F("Frighten {a:him} off (Nerve)", s), fn: () => { const ch = GW.talk.kit.check("nerve", A.skills.nerve + 6); if (ch.ok) { bond(s.a).fear = Math.min(10, (bond(s.a).fear || 0) + 5); end(s, "frightened"); } else GW.blood.named(c.id, "me", s.a, 45); io.they(F(ch.ok ? L().questions.scared : L().questions.defiant, s) + "  (" + ch.text + ")", io.end); } },
        { label: "Say nothing", small: true, fn: () => { GW.blood.named(c.id, "me", s.a, 40); io.they(F(L().questions.sure, s), io.end); } },
      ]));
      io.they(F(L().questions.ask, s), () => {
        const opts = [
          { label: "“In bed, like everyone.” (Guile)", fn: () => { const ch = GW.talk.kit.check("guile", A.skills.guile + (has(A, "watchful") ? 6 : 0)); if (!ch.ok && mine) s.clues++; io.they(F(ch.ok ? L().questions.fine : L().questions.hmm, s) + "  (" + ch.text + ")", io.end); } },
          { label: F("Offer to help {a:him}", s), fn: () => {
            bond(s.a).aff = clamp(bond(s.a).aff + 2); bond(s.a).trust = clamp((bond(s.a).trust || 0) + 1);
            io.they(F(L().questions.helpYes, s), () => {
              const sus = GW.blood.alive().filter(x => x.id !== s.a && x.id !== c.victim && bond(x.id).met).sort(() => Math.random() - 0.5).slice(0, 3);
              io.offer(sus.map(x => ({ label: "Point at " + x.first, fn: () => { s.steer = x.id; GW.bonds.remember(s.a, "You told {him} to look at " + x.first + "."); io.you(F(L().questions.steer, s, { x: x.id }), io.end); } }))
                .concat([{ label: mine ? "Tell the truth" : "“I don't know any more than you.”", small: !mine, fn: () => mine ? truth() : io.they(F(L().questions.thanks, s), io.end) }]));
            });
          } },
          { label: "“It's none of your business.”", small: true, fn: () => { if (mine) s.clues++; bond(s.a).aff = clamp(bond(s.a).aff - 1); io.they(F(L().questions.cold, s), io.end); } },
        ];
        io.offer(opts);
      });
      function truth() {
        const b = bond(s.a), close = b.aff + (b.trust || 0) - 6;
        if (close >= 8) { end(s, "told"); b.complicit = s.x; GW.bonds.remember(s.a, "You told {him} the truth about " + by(c.victim).first + ". {He} kept it."); io.they(F(L().questions.keeps, s), io.end); }
        else { GW.blood.named(c.id, "me", s.a, 60); end(s, "told"); b.aff = clamp(b.aff - 8); io.they(F(L().questions.horror, s), io.end); }
      }
    },
  };

  // a killer goes after whoever saw
  KINDS.silence = {
    steps: [
      (s) => {
        if (bond(s.t).met && bond(s.t).aff >= 2) s.ask = { who: s.t, what: "plead", until: now() + DAY, urgent: true };
        news(F(L().silence.shaken, s), [s.t]);
        return DAY * 0.5;
      },
      (s, blk) => {
        if (blk !== B().dawn) return { hold: 90 };
        if (s.guard === GW.state.day - 1 || s.guard === GW.state.day) { news(F(L().silence.foiled, s), [s.a]); s.n++; return s.n >= 2 ? false : { hold: DAY * 0.8 }; }
        if (mayKill(2) && Math.random() < 0.4) { GW.blood.npcKill(s.a, s.t, {}); return false; }
        s.n++;
        return s.n >= 3 ? false : { hold: DAY * 0.8 };
      },
    ],
    bark: (s, id) => id === s.t ? F(L().silence.barkT, s) : null,
    thread: (s) => F(L().silence.thread, s),
    ask(s, io) {
      know(s, true);
      const c = GW.blood.caseOf(s.x);
      io.they(F(L().silence.plead, s), () => io.offer([
        { label: "Take it to the proctors together", fn: () => { if (c) GW.blood.named(c.id, s.a, s.t, 55); bond(s.t).aff = clamp(bond(s.t).aff + 3); bond(s.t).trust = clamp((bond(s.t).trust || 0) + 3); end(s, "told"); io.they(F(L().silence.told, s), io.end); } },
        { label: F("Keep {t:him} safe tonight", s), fn: () => { s.guard = GW.state.day; bond(s.t).aff = clamp(bond(s.t).aff + 2); io.they(F(L().silence.guarded, s), io.end); } },
        { label: F("Use it: let {a} know you know", s), fn: () => { bond(s.a).fear = Math.min(10, (bond(s.a).fear || 0) + 4); GW.bonds.note(s.a, "Killed " + by(s.v).first + ". You know it."); GW.state.hearts.levers[s.a] = GW.state.day; io.narrate(F(L().silence.lever, s), io.end); } },
        { label: "“I didn't hear this.”", small: true, fn: () => { bond(s.t).aff = clamp(bond(s.t).aff - 2); io.they(F(L().silence.alone, s), io.end); } },
      ]));
    },
  };

  // one house against another
  KINDS.feud = {
    steps: [
      (s) => {
        news(F(L().feud.start, s, { H: hn(s.H), K: hn(s.K) }), [s.a]);
        if (GW.cast.PLAYER_HOUSE === s.K) { for (const x of members(s.H)) if (bond(x.id).met) bond(x.id).aff = clamp(bond(x.id).aff - 1); know(s, true); }
        if (GW.cast.PLAYER_HOUSE === s.H || (bond(s.a).met && bond(s.a).aff >= 3)) s.ask = { who: s.a, what: "side", until: now() + DAY * 1.5 };
        return DAY * 0.5;
      },
      (s) => {
        for (const x of members(s.H)) for (const y of members(s.K)) pairShift(x.id, y.id, -1);
        s.n++;
        if (Math.random() < 0.45) {
          const a = rnd(members(s.H)), b = rnd(members(s.K));
          if (a && b) { news(F(L().feud.brawl, s, { x: b.id, H: hn(s.H), K: hn(s.K) }).replace(/\{y\}/g, a.first), [a.id, b.id]); b.hurt = GW.state.day + 1; }
        }
        if (s.n >= 3) {
          const peace = GW.blood.alive().find(x => (x.house === s.H || x.house === s.K) && (has(x, "pious") || has(x, "kind")));
          news(peace ? F(L().feud.truce, s, { x: peace.id, H: hn(s.H), K: hn(s.K) }) : F(L().feud.fade, s, { H: hn(s.H), K: hn(s.K) }), []);
          return false;
        }
        return { hold: DAY };
      },
    ],
    bark: (s, id) => by(id) && by(id).house === s.H ? F(L().feud.bark, s, { H: hn(s.H), K: hn(s.K) }) : null,
    thread: (s) => F(L().feud.thread, s, { H: hn(s.H), K: hn(s.K) }),
    ask(s, io) {
      know(s, true);
      const mine = GW.cast.PLAYER_HOUSE === s.H;
      io.they(F(mine ? L().feud.askKin : L().feud.askFriend, s, { H: hn(s.H), K: hn(s.K) }), () => io.offer([
        { label: "Stand with them", fn: () => { for (const x of members(s.H)) if (bond(x.id).met) bond(x.id).aff = clamp(bond(x.id).aff + 1); for (const x of members(s.K)) if (bond(x.id).met) bond(x.id).aff = clamp(bond(x.id).aff - 2); GW.bonds.remember(s.a, "Stood with {his} house against the " + hn(s.K) + "s."); io.they(F(L().feud.yes, s), io.end); } },
        { label: "“Leave me out of it.”", small: true, fn: () => { bond(s.a).aff = clamp(bond(s.a).aff - (mine ? 3 : 1)); GW.bonds.remember(s.a, "Wouldn't stand with {his} house."); io.they(F(L().feud.no, s), io.end); } },
      ]));
    },
  };
  const members = (h) => GW.blood.alive().filter(x => x.house === h);
  const hn = (h) => (GW.cast.HOUSE[h] || { name: "other" }).name;

  // ---------- Showing it ----------
  // a word overheard as you pass someone with something on their mind
  api.bark = function (a) {
    if (Math.random() > 0.45) return null;
    for (const s of api.active()) {
      const k = KINDS[s.kind];
      if (!k.bark || (s.a !== a.id && s.t !== a.id && !(s.kind === "feud" && (a.st.house === s.H)))) continue;
      const line = k.bark(s, a.id);
      if (line) { know(s, s.a === a.id && s.kind !== "feud"); return line; }
    }
    if (S().level >= 1 && Math.random() < 0.35) return rnd(L().fearBark[Math.min(3, S().level)]);
    return null;
  };
  // they want a word with you (for talk.wants)
  api.wants = function (id) {
    return api.active().some(s => s.ask && s.ask.who === id && !s.ask.asked && s.ask.until > now());
  };
  // what you know of: for the journal
  api.threads = function () {
    return api.active().concat(S().list.filter(s => s.done && s.known && GW.state.day - (s.log[s.log.length - 1] || { day: 0 }).day <= 1))
      .filter(s => s.known).map(s => ({ text: KINDS[s.kind].thread(s), done: !!s.done, about: s.t === "me" || s.suspect === "me" }));
  };

  // ---------- Playing a scene ----------
  // io: they(text, next) the one in front of you speaks; you(text, next); narrate(text, next);
  // offer(opts); end()
  function ioTalk(a) {
    const k = GW.talk.kit;
    return { they: (t, n) => k.speak(a, t, n), you: (t, n) => k.speak(null, t, n), narrate: (t, n) => k.speak(null, t, n), offer: (o) => k.choose(o), end: () => k.back(a)() };
  }
  function ioScene(st) {
    const K = GW.director.kit, T = GW.talk;
    return { they: (t, n) => T.say(st ? K.speaker(st) : null, t, n), you: (t, n) => T.say(null, t, n), narrate: (t, n) => T.say(null, t, n), offer: (o) => T.offer(o), end: () => K.done() };
  }
  // they walked up to you (talk.js openers.scheme)
  api.approach = function (a) {
    const s = api.active().find(s => s.ask && s.ask.who === a.id && !s.ask.asked);
    if (!s) return GW.talk.kit.menu(a);
    s.ask.asked = true;
    bond(a.id).approached = GW.state.day;
    KINDS[s.kind].ask(s, ioTalk(a), s.ask.what);
  };
  // the director plays it: they come to find you, or it happens in front of you
  api.play = function (x) {
    const s = api.byId(x.sid);
    if (!s || s.done) return;
    const K = GW.director.kit;
    if (x.scene) {
      const k = KINDS[s.kind], sc = k.scene && k.scene[x.scene];
      if (!sc) return;
      know(s, true);
      const who = [s.a, s.t].filter(id => id !== "me" && id != null && live(id)).map(by);
      return K.face(who, () => sc(s, ioScene(by(s.a))));
    }
    if (!s.ask || s.ask.asked || !live(s.ask.who)) return;
    s.ask.asked = true;
    bond(s.ask.who).approached = GW.state.day;
    const st = by(s.ask.who);
    K.face(st, () => KINDS[s.kind].ask(s, ioScene(st), s.ask.what));
  };
  api.ok = (x) => { const s = api.byId(x.sid); return !!s && !s.done && (x.scene ? true : !!(s.ask && !s.ask.asked)); };

  // the director plays these (queued above, never drawn from the deck)
  GW.director.extend("scheme", { w: 0, cool: 0, when: () => null, ok: (x) => api.ok(x), play: (x) => api.play(x) });

  // ---------- For the simulator ----------
  api.debug = () => ({ dread: S().dread, level: S().level, active: api.active().map(s => s.kind + "#" + s.id + " " + (s.a === "me" ? "you" : by(s.a).first) + "→" + (s.t === "me" ? "you" : s.t != null ? by(s.t).first : s.H) + " st" + s.stage), log: S().log.slice(-40) });
  return api;
})();
