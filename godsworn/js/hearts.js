// ============================================================
// hearts.js — lovers, secrets and pacts
// ============================================================
// Lovers: ask someone who's drawn to you to walk out with you. A lover
// does you favours without being asked twice, swears to your whereabouts,
// tells you other people's secrets and speaks for your character. They also
// hear about every flirt, and a lover scorned knows where you sleep.
//
// Secrets: every student has one, dealt from the year's seed. Learn it from
// gossip, from them (in confidence, or in a pact), from a lover, by searching
// their room, or because they confess. Then hold it over them (they'll do
// as they're told), or say it out loud (the worst ones get them sent home).
//
// Pacts: swear an oath with a friend who trusts you, and trade secrets. A
// sworn friend asks things of you, and keeps your secrets for as long as it
// suits them. The ambitious and the cunning may sell you to the proctors.
// So may you.

GW.hearts = (function () {
  const api = {};
  const S = () => GW.state.hearts;
  const L = () => GW.lines.hearts;
  // the talk kit, but a line someone says to you has their name filled in
  const K = () => Object.assign({}, GW.talk.kit, { speak: (who, text, next) => GW.talk.kit.speak(who, who && who.st ? fill(text, who.st) : text, next) });
  const has = (st, t) => st.traits.indexOf(t) >= 0;
  const by = (id) => GW.cast.byId[id];
  const alive = (id) => !!by(id) && !by(id).dead;
  const bond = (id) => GW.talk.bond(id);
  const pick = (a, st) => GW.say.pick(a, st);      // (only lines true here and now: see GW.say.when)
  const clamp = (v) => GW.clamp(v, -10, 10);
  const day = () => GW.state.day;

  // the secrets, and how bad each is if it comes out (3: sent home)
  api.SECRETS = { debt: 1, cheat: 1, sick: 1, bastard: 2, theft: 2, faith: 2, letters: 3, killed: 3, murder: 3, assault: 2 };
  const DEAL = [["debt", 3], ["cheat", 3], ["sick", 2], ["bastard", 2], ["theft", 2], ["faith", 2], ["letters", 1], ["killed", 1]];
  api.secretOf = function (id) {
    const r = GW.rng((GW.cast.seed ^ (id * 4099 + 77)) >>> 0);
    let x = r() * DEAL.reduce((n, d) => n + d[1], 0);
    for (const [k, w] of DEAL) { x -= w; if (x <= 0) return k; }
    return "debt";
  };

  api.fresh = () => ({ known: {}, lover: null, loverDay: 0, jealous: 0, exes: [], pacts: {}, levers: {}, mine: {}, exposed: {}, betrayals: [] });
  api.init = function () { GW.state.hearts = Object.assign(api.fresh(), GW.state.hearts || {}); };

  // ---------- Words ----------
  function fill(text, st, o) {
    const p = GW.cast.pronoun(st), h = GW.cast.house(st);
    let s = text.replace(/\{first\}/g, st.first).replace(/\{full\}/g, st.full).replace(/\{house\}/g, h.name)
      .replace(/\{their\}/g, p.their).replace(/\{them\}/g, p.them).replace(/\{Their\}/g, p.their.charAt(0).toUpperCase() + p.their.slice(1));
    if (o) s = GW.say.gender(s.replace(/\{o\}/g, o.full).replace(/\{ofirst\}/g, o.first), o, "o");
    return GW.say.gender(GW.say.names(s, st), st);
  }
  api.fill = fill;
  // what you know about someone, in a sentence
  api.tell = function (id) {
    const k = S().known[id], st = by(id);
    if (!k) return "";
    const T = L().secrets[k.kind];
    return fill(T.tell, st, k.caseId ? by(GW.blood.caseOf(k.caseId).victim) : k.victim != null ? by(k.victim) : null);
  };
  api.known = (id) => S().known[id] || null;
  api.lover = () => S().lover;
  api.pact = (id) => S().pacts[id] || null;
  api.levered = (id) => !!S().levers[id];
  // learn someone's secret (their own, unless you've seen something worse)
  api.learn = function (id, how, kind, extra) {
    if (!alive(id)) return false;
    const was = S().known[id];
    kind = kind || api.secretOf(id);
    if (was && kind !== "murder" && (api.SECRETS[was.kind] >= api.SECRETS[kind] || was.exposed)) return false;
    if (was && was.kind === "murder" && kind === "murder") return false;
    S().known[id] = Object.assign({ kind, day: day(), how }, extra || {});
    GW.bonds.note(id, "Secret: " + fill(L().secrets[kind].note, by(id)));
    GW.ui.toast("A secret", fill(L().secrets[kind].note, by(id)));
    return true;
  };

  // ---------- Ties ----------
  api.tie = function (id) {
    if (S().lover === id) return "lover";
    if (S().pacts[id]) return "pact";
    if (S().levers[id]) return "lever";
    return null;
  };

  // ---------- What you can say ----------
  api.options = function (a) {
    const out = { top: [], kind: [], cruel: [] };
    if (!GW.state.hearts) return out;
    const st = a.st, b = bond(a.id), s = S(), k = K();
    if (!b.met) return out;
    if (s.lover !== st.id && (b.attr || 0) >= 6 && b.aff >= 4 && GW.bonds.taste(st) && !k.done(b, "askout") && s.exes.indexOf(st.id) < 0)
      out.top.push({ label: "Ask to court {him}", fn: () => askOut(a) });
    if (s.lover === st.id && !k.done(b, "alone")) out.top.push({ label: "Slip away together", fn: () => alone(a) });
    if (!s.pacts[st.id] && b.aff >= 5 && (b.trust || 0) >= 3 && Object.keys(s.pacts).length < 2 && !k.done(b, "pact"))
      out.top.push({ label: "Swear a pact of alliance", fn: () => swear(a) });
    const kn = s.known[st.id];
    if (kn && !kn.exposed) {
      if (!s.levers[st.id] && !kn.defied && !k.done(b, "lever")) out.cruel.push({ label: "Hint that you know {his} secret", fn: () => lever(a) });
      out.cruel.push({ label: "Confront {him} with {his} secret", fn: () => sayIt(a) });
    }
    const others = Object.keys(s.known).map(Number).filter(id => id !== st.id && alive(id) && !s.known[id].exposed);
    if (others.length && !k.done(b, "spread")) out.cruel.push({ label: "Spread someone's secret…", fn: () => k.choose(others.sort((p, q) => (s.known[q].day || 0) - (s.known[p].day || 0)).slice(0, 5).map(id => ({ label: by(id).full, fn: () => spread(a, id) })).concat([{ label: "Back", small: true, fn: () => k.menu(a) }])) });
    if (s.pacts[st.id]) out.cruel.push({ label: "Break the pact", fn: () => breakPact(a) });
    if (s.lover === st.id) out.cruel.push({ label: "Break it off", fn: () => endIt(a) });
    return out;
  };
  // would they come up to you about something?
  api.wants = function (a) {
    const b = bond(a.id);
    if (!GW.state.hearts || b.approached === GW.state.day) return null;
    if (S().lover === a.id && S().jealous >= 2) return "jealous";
    return null;
  };

  // ---------- Romance ----------
  function askOut(a) {
    const st = a.st, b = bond(a.id), k = K(), s = S();
    k.mark(a, "askout");
    k.speak(null, pick(L().ask), () => {
      const sweet = st.relations.find(x => x.kind === "sweetheart" && alive(x.id));
      if (sweet && !((b.attr || 0) >= 8 && Math.random() < 0.6)) {
        GW.bonds.note(st.id, L().noteSpoken);
        return k.speak(a, pick(L().askSpoken), k.back(a));
      }
      if ((b.trust || 0) < 1 && Math.random() < 0.5) return k.speak(a, pick(L().askNotYet), k.back(a));
      k.speak(a, pick(L().askYes), () => {
        if (sweet) {
          const ex = by(sweet.id), eb = bond(ex.id);
          GW.bonds.breakUp(st.id, ex.id);
          eb.aff = clamp(eb.aff - 5);
          if (has(ex, "cruel") || has(ex, "proud") || has(ex, "reckless")) eb.aff = Math.min(eb.aff, -7);
          GW.bonds.remember(ex.id, fill(L().memRobbed, st, ex));
          GW.bonds.note(ex.id, fill(L().noteRobbed, st));
          news(fill(L().newsLeft, st, ex), [st.id, ex.id]);
        }
        if (s.lover != null && s.lover !== st.id && alive(s.lover)) spurn(s.lover, "left");
        s.lover = st.id; s.loverDay = day(); s.jealous = 0; s.loverDeed = GW.state.social.nextDeed;
        GW.fx.play("heart"); GW.fx.flash("rgba(225,120,160,0.8)", 0.25); GW.fx.pop("♥ " + st.first, "heart");
        k.shift(a, 2, { trust: 2, attr: 1 });
        GW.bonds.remember(st.id, L().memLovers);
        GW.bonds.note(st.id, L().noteLover);
        GW.bonds.record("lovers", st.id);
        news(fill(L().newsLovers, st), [st.id]);
        k.back(a)();
      });
    });
  }
  function alone(a) {
    const k = K(), s = S();
    k.mark(a, "alone");
    // like asking them to walk with you, but you're lovers: they come, and stay with you a good while
    k.speak(null, GW.hearts.fill(pick(L().alone), a.st), () => k.speak(a, pick(L().aloneSay), () => {
      s.jealous = Math.max(0, s.jealous - 1);
      k.shift(a, 1, { trust: 1 });
      k.end();
      GW.people.follow(a, 150);
      a.lured = { day: GW.state.day, seen: [] };
      GW.ui.hint(GW.say.gender(a.st.first + " slips away with you. Lead {him} somewhere quiet.\nTalk to {him} to send {him} back.", a.st), 5);
    }));
  }
  function endIt(a) {
    const k = K();
    k.speak(null, pick(L().endIt), () => { spurn(a.id, "ended"); k.speak(a, pick(L().leaves), k.end); });
  }
  // a lover no more
  function spurn(id, why) {
    const s = S(), st = by(id), b = bond(id);
    if (s.lover === id) s.lover = null;
    s.jealous = 0;
    if (s.exes.indexOf(id) < 0) s.exes.push(id);
    b.aff = clamp(b.aff - 6); b.trust = clamp((b.trust || 0) - 4); b.attr = Math.min(b.attr || 0, 2);
    if (has(st, "cruel") || has(st, "proud") || has(st, "reckless")) b.aff = Math.min(b.aff, -8);
    GW.bonds.remember(id, L().memSpurned[why] || L().memSpurned.ended);
    GW.bonds.note(id, L().noteEx);
    news(fill(L().newsSplit, st), [id]);
    if (s.mine[id]) leakMine(id);
  }
  // they knew your secrets, and now everyone does
  function leakMine(id) {
    const s = S();
    s.mine[id] = false;
    for (const d of GW.state.social.deeds) if (d.kind === "secret" && d.t === id) d.leak = true;
    const N = GW.lines.newsLeak;
    news(fill(L().newsSoldYou, by(id)) + " " + N[Math.floor(Math.random() * N.length)], [id]);
    let n = 0;
    for (const k in GW.state.bonds) { const b = GW.state.bonds[k]; if (b.met && n++ < 12) b.trust = clamp((b.trust || 0) - 1); }
  }
  // word of what you did reaches someone: a lover hears of your flirting
  api.heard = function (h, deed) {
    const s = S();
    if (!s) return;
    if (deed.kind === "flirt" && s.lover === h && deed.t !== h && !(s.loverDeed && deed.id < s.loverDeed)) {
      s.jealous++;
      GW.bonds.note(h, L().noteJealous);
    }
    if (deed.kind === "lovers" && h !== deed.t && (bond(h).attr || 0) >= 5) {
      bond(h).aff = clamp(bond(h).aff - 1);
      GW.bonds.note(h, fill(L().noteEnvy, by(deed.t)));
    }
  };
  api.openers = {
    jealous(a) {
      const k = K(), s = S(), b = bond(a.id);
      b.approached = GW.state.day;
      const after = (ok, c, how) => {
        if (ok) { s.jealous = 0; k.shift(a, 0, { trust: how === "lie" ? 0 : -1 }, c.text); return k.speak(a, pick(L().forgiven), k.end); }
        s.jealous++; k.shift(a, -2, { trust: how === "lie" ? -3 : -1 }, c.text);
        if (s.jealous >= 4) { spurn(a.id, "jealous"); return k.speak(a, pick(L().leaves), k.end); }
        k.speak(a, pick(L().notForgiven), k.end);
      };
      k.speak(a, pick(L().jealous), () => k.choose([
        { label: "Swear it meant nothing (Grace)", fn: () => { const c = k.check("grace", 10 + s.jealous * 4); k.speak(null, L().swearNothing, () => after(c.ok, c, "swear")); } },
        { label: "Deny everything (Guile)", fn: () => { const c = k.check("guile", 12 + s.jealous * 4); k.speak(null, L().deny, () => after(c.ok, c, "lie")); } },
        { label: "Break it off", small: true, fn: () => endIt(a) },
      ]));
    },
  };

  // ---------- Pacts ----------
  function swear(a) {
    const st = a.st, b = bond(a.id), k = K(), s = S();
    k.mark(a, "pact");
    k.speak(null, L().swearAsk, () => {
      const no = (st.house === GW.cast.PLAYER_HOUSE && has(st, "ambitious")) || (has(st, "cunning") && (b.trust || 0) < 5 && Math.random() < 0.5);
      if (no) return k.speak(a, pick(L().swearNo, st), k.back(a));
      k.speak(a, pick(L().swearYes), () => k.speak(null, L().swearRite, () => {
        s.pacts[st.id] = { day: day(), refused: 0, ask: null };
        s.mine[st.id] = true;
        k.shift(a, 1, { trust: 2 });
        GW.bonds.remember(st.id, L().memPact);
        GW.bonds.note(st.id, L().notePact);
        api.learn(st.id, "pact");
        k.speak(a, fill(L().secrets[S().known[st.id].kind].own || L().secrets[api.secretOf(st.id)].own, st), k.back(a));
      }));
    });
  }
  function breakPact(a) {
    const k = K(), s = S(), b = bond(a.id);
    delete s.pacts[a.id];
    b.trust = clamp((b.trust || 0) - 5); b.aff = clamp(b.aff - 3);
    GW.bonds.remember(a.id, L().memBroken);
    GW.bonds.note(a.id, L().noteBroken);
    GW.bonds.record("betrayed", a.id);
    k.speak(null, L().breakSay, () => k.speak(a, pick(L().breakReact), k.back(a)));
  }
  // what a sworn friend asked of you: done yet?
  api.checkAsks = function () {
    const s = S();
    if (!s) return;
    for (const id in s.pacts) {
      const p = s.pacts[id], q = p.ask;
      if (!q) continue;
      const t = by(q.target), deeds = GW.state.social.deeds;
      // the target went (the cull, the Tally Stone, someone else's knife): nobody's fault, nothing owed
      if (t && t.dead && !(t.dead.by === "me")) { p.ask = null; continue; }
      const done = q.kind === "kill" ? !!(t && t.dead && t.dead.by === "me" && t.dead.day >= q.day)
        : q.kind === "expose" ? !!(s.known[q.target] && s.known[q.target].exposed)
        : deeds.some(d => d.t === q.target && d.day >= q.day && !(q.deed && d.id < q.deed) && ["mock", "threaten", "duelWon", "exposed"].indexOf(d.kind) >= 0) || !!(t && t.dead && t.dead.by === "me");
      if (done) {
        p.ask = null;
        const b = bond(+id); b.trust = clamp((b.trust || 0) + 2); b.aff = clamp(b.aff + 2);
        GW.bonds.remember(+id, L().memAskDone);
        GW.ui.toast(by(id).first + " is in your debt", L().askDoneSub);
      } else if (day() > q.due) {
        p.ask = null; p.refused++;
        const b = bond(+id); b.trust = clamp((b.trust || 0) - 3);
        GW.bonds.remember(+id, L().memAskFailed);
        if (p.refused >= 2) api.endPact(+id);
      }
    }
  };
  // an oath refused once too often
  api.endPact = function (id) {
    const s = S();
    if (!s.pacts[id]) return;
    delete s.pacts[id]; GW.bonds.note(+id, L().noteBroken); news(fill(L().newsPactOver, by(id)), [+id]);
  };
  // someone left the year (killed, culled, sent home): let go of them now, not at the next dawn
  api.prune = function () {
    const s = S();
    if (!s) return;
    if (s.lover != null && !alive(s.lover)) { s.lostLover = s.lover; s.lover = null; s.jealous = 0; }
    for (const id in s.pacts) if (!alive(+id)) delete s.pacts[id];
    for (const id in s.levers) if (!alive(+id)) delete s.levers[id];
  };

  // ---------- Secrets as leverage ----------
  function lever(a) {
    const st = a.st, b = bond(a.id), k = K(), s = S(), kn = s.known[st.id];
    k.mark(a, "lever");
    k.speak(null, fill(L().hint, st) + " " + api.tell(st.id), () => {
      const c = k.check("guile", st.skills.nerve - api.SECRETS[kn.kind] * 5);
      if (c.ok) {
        s.levers[st.id] = day();
        b.fear = GW.clamp((b.fear || 0) + 4, 0, 10); b.aff = clamp(b.aff - 3); b.trust = clamp((b.trust || 0) - 2);
        GW.bonds.remember(st.id, L().memLever);
        GW.bonds.note(st.id, L().noteLever);
        GW.ui.toast(st.first + " is under your thumb", c.text);
        return k.speak(a, pick(L().leverYes), k.back(a));
      }
      kn.defied = true;
      b.aff = clamp(b.aff - 4);
      GW.ui.toast(st.first + " calls your bluff", c.text);
      k.speak(a, pick(L().leverNo), k.back(a));
    });
  }
  function sayIt(a) {
    const st = a.st, k = K();
    k.speak(null, fill(L().sayIt, st) + " " + api.tell(st.id), () => {
      const gone = expose(st.id);
      k.speak(a, pick(L().exposedReact), gone ? k.end : k.back(a));
    });
  }
  function spread(a, id) {
    const k = K(), b = bond(a.id), o = by(id);
    k.mark(a, "spread");
    k.speak(null, L().spreadSay + " " + api.tell(id), () => {
      expose(id);
      // what the one you told makes of it, and of you: a rival's ruin is a present; a friend's is an
      // injury; gossips enjoy it; the upright think less of you; and nobody trusts a teller of secrets more
      const st = a.st, rel = st.relations.find(x => x.id === id), tie = rel ? rel.kind : st.house === o.house ? "house" : null;
      const gossip = has(st, "cunning") || has(st, "cruel") || has(st, "cheerful") || has(st, "charming"), upright = has(st, "honest") || has(st, "kind") || has(st, "pious");
      let d = 0, trust = -1;
      if (tie === "rival") { d = 2; trust = 0; }
      else if (tie === "friend" || tie === "sweetheart") { d = -3; trust = -3; }
      else if (tie === "house") { d = -2; trust = -2; }
      else if (upright) { d = -1; trust = -2; }
      else if (gossip) d = 1;
      else if (b.aff >= 2) d = 1;
      k.speak(a, fill(pick(d > 0 ? L().spreadUp : L().spreadDown), st, o), () => {
        if (d || trust) k.shift(a, d, trust ? { trust } : null);
        GW.bonds.remember(a.id, d > 0 ? "You told {him} " + o.first + "'s secret. {He} enjoyed it." : d < 0 ? "You told {him} " + o.first + "'s secret. {He} thought less of you." : "You told {him} " + o.first + "'s secret.");
        k.back(a)();
      });
    });
  }
  // it's out: what happens to them, and to you. Returns true if they're gone from the year
  function expose(id) {
    const s = S(), kn = s.known[id], st = by(id), sev = api.SECRETS[kn.kind], b = bond(id);
    kn.exposed = day(); s.exposed[id] = day();
    news(fill(L().secrets[kn.kind].expose, st, kn.caseId ? by(GW.blood.caseOf(kn.caseId).victim) : kn.victim != null ? by(kn.victim) : null), [id]);
    GW.bonds.record("exposed", id);
    b.aff = clamp(b.aff - 8); b.trust = clamp((b.trust || 0) - 8);
    if (has(st, "cruel") || has(st, "proud") || has(st, "reckless")) b.aff = -10;
    GW.bonds.remember(id, L().memExposed);
    if (s.pacts[id]) { delete s.pacts[id]; GW.bonds.record("betrayed", id); }
    if (s.lover === id) spurn(id, "exposed");
    delete s.levers[id];
    GW.state.merits[id] = (GW.state.merits[id] || 0) - (sev === 1 ? 3 : 8);
    if (kn.kind === "murder") { GW.blood.hangFor(kn.caseId, id); return true; }
    if (sev >= 3) { GW.blood.expel(id); news(fill(L().newsExpelled, st), [id]); return true; }
    return false;
  }
  api.expose = expose;
  // you heard it from them, in confidence: their own secret
  api.ownSecret = function (a, next) {
    const b = bond(a.id), st = a.st;
    if (S().known[st.id] || (b.trust || 0) < 5 || b.aff < 5 || Math.random() > 0.6) return false;
    const kind = api.secretOf(st.id);
    K().speak(a, fill(L().secrets[kind].own, st), () => { api.learn(st.id, "confided"); next(); });
    return true;
  };
  // gossip: someone else's secret, from someone who likes you (or likes to talk)
  api.gossipSecret = function (a, next) {
    const b = bond(a.id), st = a.st;
    const loose = has(st, "cunning") || has(st, "charming") || has(st, "cheerful");
    if (b.aff < 4 || !((b.trust || 0) >= 3 || loose) || Math.random() > 0.35) return false;
    const near = st.relations.map(x => x.id).filter(id => alive(id) && !S().known[id] && id !== st.id);
    const pool = near.length ? near : GW.cast.students.filter(o => !o.dead && o.id !== st.id && !S().known[o.id]).map(o => o.id);
    if (!pool.length) return false;
    const id = pick(pool), kind = api.secretOf(id);
    K().speak(a, fill(pick(L().gossipIntro), by(id)) + " " + fill(L().secrets[kind].tell, by(id)), () => { api.learn(id, "gossip"); next(); });
    return true;
  };
  // searching a room in the dormitory
  api.search = function (id) {
    const st = by(id), me = GW.state.skills.guile, w = GW.blood.watchers([]);
    const found = Math.random() < GW.clamp(0.35 + me / 100, 0.35, 0.85) && ["letters", "theft", "debt", "faith", "cheat"].indexOf(api.secretOf(id)) >= 0;
    const seen = w.staff || Math.random() < (w.students.length ? 0.5 : 0.12);
    const lines = [fill(L().searchIn, st)];
    if (found) { api.learn(id, "search"); lines.push(fill(L().secrets[api.secretOf(id)].found, st)); }
    else lines.push(fill(L().searchNothing, st));
    if (seen) {
      GW.state.merit -= 3;
      const b = bond(id); b.aff = clamp(b.aff - 3); b.trust = clamp((b.trust || 0) - 3);
      GW.bonds.remember(id, L().memSearched);
      lines.push(fill(L().searchSeen, st));
    }
    return lines;
  };

  // ---------- A day passes ----------
  api.simulate = function (d) {
    const s = S();
    if (!s) return;
    api.prune();
    if (s.lover != null && s.jealous >= 5) spurn(s.lover, "jealous");
    // betrayal: those tied to you, with a reason to turn
    const r = GW.rng((GW.cast.seed ^ (d * 977 + 31)) >>> 0);
    const ties = Object.keys(s.pacts).map(Number).concat(s.lover != null ? [s.lover] : []);
    for (const id of ties) {
      const st = by(id), b = bond(id);
      if (!st || st.dead) continue;
      let m = 0;
      if (has(st, "ambitious")) m += st.house === GW.cast.PLAYER_HOUSE ? 2 : 1;
      if (has(st, "cunning")) m += 1;
      if (s.pacts[id]) m += (s.pacts[id].refused || 0) * 1.5;
      if ((b.trust || 0) < 2) m += 1;
      if (s.lover === id && s.jealous >= 2) m += 2;
      if (harmedClose(id)) m += 3;
      if (has(st, "honest") || has(st, "kind")) m -= 1;
      if (m >= 3 && r() < 0.03 * m) betray(id);
    }
  };
  // did you kill someone they loved, and do they suspect it?
  function harmedClose(id) {
    const st = by(id);
    return st.relations.some(x => {
      const o = by(x.id);
      if (!o || !o.dead || o.dead.by !== "me" || !(x.kind === "friend" || x.kind === "sweetheart")) return false;
      const c = o.dead.caseId && GW.blood.caseOf(o.dead.caseId);
      return c && c.found && GW.blood.score(c, "me") >= 25;
    });
  }
  function betray(id) {
    const s = S(), st = by(id), b = bond(id);
    const testified = GW.blood.betrayed(id);
    if (!testified) leakMine(id);
    s.betrayals.push({ id, day: day(), testified });
    GW.fx.play("dread"); GW.fx.pulse();
    delete s.pacts[id];
    if (s.lover === id) { s.lover = null; s.jealous = 0; if (s.exes.indexOf(id) < 0) s.exes.push(id); }
    b.trust = -6;
    GW.bonds.remember(id, L().memBetrayed);
    GW.bonds.note(id, L().noteBetrayed);
    news(fill(testified ? L().newsTestified : L().newsSold, st), [id]);
    if (GW.director) GW.director.queue("betrayal", { id, testified });
  }
  api.betray = betray;

  // ---------- At the inquest and the Tribunal ----------
  // who'd swear you were with them: your lover, the sworn, those under your thumb
  api.swearers = function (c) {
    const s = S(), out = [];
    const add = (id, how) => { if (alive(id) && id !== c.victim && out.every(x => x.id !== id)) out.push({ id, how }); };
    if (s.lover != null) add(s.lover, "lover");
    for (const id in s.pacts) add(+id, "pact");
    for (const id in s.levers) add(+id, "lever");
    return out;
  };
  api.swears = function (x, c) {
    const b = bond(x.id), st = by(x.id), V = by(c.victim);
    const close = st.relations.some(r => r.id === V.id && (r.kind === "friend" || r.kind === "sweetheart"));
    if (close) return false;
    if (x.how === "lover") return S().jealous < 2 && (b.trust || 0) >= 0;
    if (x.how === "pact") return (b.trust || 0) >= 2 && !has(st, "honest");
    return Math.random() < 0.7;
  };
  // a good word at the Tribunal
  api.character = function () {
    const s = S();
    let p = 0;
    if (s.lover != null && alive(s.lover) && s.jealous < 2) p += 0.1;
    p += Object.keys(s.pacts).length * 0.04;
    return p;
  };

  // ---------- For the journal ----------
  api.tieLines = function (id) {
    const s = S(), out = [];
    if (!s) return out;
    if (s.lover === id) out.push(s.jealous >= 2 ? "Your lover · jealous" : "Your lover");
    else if (s.exes.indexOf(id) >= 0) out.push("Your former lover");
    if (s.pacts[id]) out.push(s.pacts[id].ask ? "Sworn to you · " + askLine(s.pacts[id].ask) : "Sworn to you");
    if (s.levers[id]) out.push("Under your thumb");
    if (s.betrayals.some(x => x.id === id)) out.push("Betrayed you");
    if (s.mine[id]) out.push("Knows your secrets");
    return out;
  };
  const askLine = (q) => fill(L().askLine[q.kind], by(q.target)) + " by day " + q.due;
  api.summary = function () {
    const s = S(), out = [];
    if (!s) return out;
    if (s.lover != null && alive(s.lover)) out.push(fill(s.jealous >= 2 ? L().sumJealous : L().sumLover, by(s.lover)));
    for (const id in s.pacts) {
      const p = s.pacts[id];
      out.push(fill(L().sumPact, by(id)) + (p.ask ? " " + fill(L().sumAsk, by(id)) + " " + askLine(p.ask) + "." : ""));
    }
    for (const id in s.levers) if (alive(+id)) out.push(fill(L().sumLever, by(id)));
    const n = Object.keys(s.known).filter(id => alive(+id) && !s.known[id].exposed).length;
    if (n) out.push(L().sumSecrets.replace("{n}", n).replace("{s}", n === 1 ? "" : "s"));
    return out;
  };

  function news(text, ids) { GW.state.social.news.push({ day: day(), text, ids: ids || [] }); }
  return api;
})();
