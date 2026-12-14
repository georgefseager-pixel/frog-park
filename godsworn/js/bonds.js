// ============================================================
// bonds.js — who likes whom, what they've heard, and what they'll do for you
// ============================================================
// Between you and each student (GW.state.bonds[id], made in talk.js):
//   aff    Affinity, −10..10: what they think of you
//   trust  −10..10: whether they'd tell you things, or keep their word
//   fear   0..10: whether they'd cross you (fades a little each night)
//   attr   0..10: whether they're drawn to you
//   mem    the last few things you did to them, and they to you
//   heard  the deeds of yours they've heard about
//
// Between the students themselves (GW.state.social): a value for every pair
// that has had anything to do with each other, −10..10. Every day they spend
// together in lessons, at meals and in the evenings pushes it up or down,
// depending on how their temperaments sit together. Past a point they
// become friends (and keep together, so cliques grow and split) or rivals.
// What's changed is told round at breakfast: the news.
//
// Deeds: anything you do in front of people (a cruel word, a gift, a
// threat, how you answer a taunt) is seen by whoever is close, and they tell
// their friends, a bell or two at a time. Each person who hears of it thinks
// a little better or worse of you, depending on who it was done to and what
// they're like.
//
// Favours: a friend (or someone afraid of you) will vouch for you if you're
// caught after curfew, answer your name at roll call, or keep watch for
// proctors tonight. Whether they actually do is another matter.

GW.bonds = (function () {
  const api = {};
  const S = () => GW.state.social;
  const key = (a, b) => a < b ? a + ":" + b : b + ":" + a;
  const has = (st, t) => st.traits.indexOf(t) >= 0;

  // ---------- How temperaments sit together ----------
  const PAIR = {
    "cruel|kind": -2, "cruel|timid": -2, "proud|proud": -1.5, "ambitious|ambitious": -1.5, "honest|cunning": -1.5,
    "cheerful|brooding": -1, "reckless|timid": -1, "pious|reckless": -1, "proud|honest": -1, "cruel|honest": -1,
    "proud|reckless": -0.5, "cunning|watchful": -0.5, "charming|brooding": -0.5,
    "kind|timid": 1, "bookish|bookish": 1.5, "kind|kind": 1, "cheerful|cheerful": 1, "cruel|cruel": 1, "reckless|reckless": 1,
    "pious|pious": 1.5, "honest|kind": 1, "bookish|brooding": 1, "charming|cheerful": 1, "cheerful|reckless": 1,
    "cunning|cunning": 0.5, "ambitious|cunning": 0.5, "pious|kind": 1, "bookish|watchful": 1, "charming|proud": 0.5,
  };
  const pairOf = (t1, t2) => PAIR[t1 + "|" + t2] !== undefined ? PAIR[t1 + "|" + t2] : PAIR[t2 + "|" + t1] || 0;
  api.compat = function (a, b) {
    let s = 0;
    a.traits.forEach((t1, i) => b.traits.forEach((t2, j) => { s += pairOf(t1, t2) * (i ? 0.6 : 1) * (j ? 0.6 : 1); }));
    if (a.house === b.house) s += has(a, "ambitious") || has(b, "ambitious") ? -0.5 : 0.6;   // heirs-in-contention
    return s;
  };

  // ---------- The students' web ----------
  api.pair = function (a, b) {
    const k = key(a, b), P = S().pairs;
    if (P[k] === undefined) P[k] = Math.round(api.compat(GW.cast.byId[a], GW.cast.byId[b]) * 1.5);
    return P[k];
  };
  api.rel = (a, b) => S().rel[key(a, b)] || null;
  api.breakUp = function (a, b) { if (api.rel(a, b) === "sweetheart") { setRel(a, b, null); S().pairs[key(a, b)] = Math.min(api.pair(a, b), 0); } };
  function setRel(a, b, kind) {
    const k = key(a, b);
    if (kind) S().rel[k] = kind; else delete S().rel[k];
    for (const [x, y] of [[a, b], [b, a]]) {
      const st = GW.cast.byId[x];
      st.relations = st.relations.filter(r => r.id !== y);
      if (kind) st.relations.push({ id: y, kind });
    }
  }
  function regroup() {
    GW.cast.groups = S().groups;
    GW.cast.groupOf = {};
    S().groups.forEach((g, i) => { for (const id of g) GW.cast.groupOf[id] = i; });
  }
  // after the cast is dealt: start the web from it, or put back the one saved
  api.init = function () {
    const st = GW.state;
    if (!st.social || !st.social.groups) {
      st.social = { pairs: {}, rel: {}, groups: GW.cast.groups.map(g => g.slice()), news: [], deeds: [], favours: {}, nextDeed: 1, simDay: 0 };
      for (const s of GW.cast.students) for (const r of s.relations) {
        if (s.id > r.id) continue;
        st.social.rel[key(s.id, r.id)] = r.kind;
        st.social.pairs[key(s.id, r.id)] = r.kind === "friend" ? 6 : r.kind === "rival" ? -6 : 7;
      }
    } else {
      for (const s of GW.cast.students) s.relations = [];
      for (const k in st.social.rel) {
        const [a, b] = k.split(":").map(Number);
        GW.cast.byId[a].relations.push({ id: b, kind: st.social.rel[k] });
        GW.cast.byId[b].relations.push({ id: a, kind: st.social.rel[k] });
      }
    }
    regroup();
  };

  // ---------- A day among themselves ----------
  // Who spent time with whom, and how it went. Run for each day as it's settled.
  const SOCIAL_BLOCKS = [0, 1, 2, 3, 4, 5];
  api.simulateDay = function (d) {
    const s = S(), cast = GW.cast, r = GW.rng((cast.seed ^ (d * 2654435761)) >>> 0);
    const before = {};
    const touch = (a, b) => { const k = key(a, b); if (before[k] === undefined) before[k] = api.pair(a, b); };
    for (const blk of SOCIAL_BLOCKS) {
      const at = {};
      for (const st of cast.students) {
        const w = GW.school.where(st, d, blk);
        if (w.place === "room" || w.place === "gone") continue;
        (at[w.place] = at[w.place] || []).push(st);
      }
      for (const place in at) {
        const here = at[place];
        if (here.length < 2) continue;
        for (const a of here) {
          // a word or two with someone: a friend more often than not
          const friends = here.filter(b => b !== a && api.rel(a.id, b.id) === "friend");
          const kin = here.filter(b => b !== a && b.house === a.house);
          const roll = r();
          const b = friends.length && roll < 0.45 ? r.pick(friends) : kin.length && roll < 0.57 ? r.pick(kin) : r.pick(here.filter(x => x !== a));
          if (!b) continue;
          touch(a.id, b.id);
          const rel = api.rel(a.id, b.id);
          let delta = api.compat(a, b) * 0.45 + (r() - 0.5) * 1.8 + (rel === "friend" || rel === "sweetheart" ? 0.3 : rel === "rival" ? -0.3 : 0);
          s.pairs[key(a.id, b.id)] = GW.clamp(api.pair(a.id, b.id) + delta, -10, 10);
        }
      }
    }
    // a scene at supper: someone with a temper goes for a rival in public
    const news = [];
    const bullies = cast.students.filter(st => !st.dead && (has(st, "cruel") || has(st, "proud") || has(st, "reckless")) && st.relations.some(x => x.kind === "rival" && !GW.cast.byId[x.id].dead));
    const lately = s.news.slice(-8).map(n => (n.ids || []).join(":"));
    const fresh = bullies.filter(a => !lately.some(k => k.split(":")[0] == a.id));
    if (fresh.length && r() < 0.7) {
      const a = r.pick(fresh), b = cast.byId[r.pick(a.relations.filter(x => x.kind === "rival" && !GW.cast.byId[x.id].dead)).id];
      touch(a.id, b.id);
      s.pairs[key(a.id, b.id)] = GW.clamp(api.pair(a.id, b.id) - 2, -10, 10);
      news.push({ w: 1, text: r.pick(GW.lines.news.scene).replace("{a}", a.full).replace("{b}", b.full), ids: [a.id, b.id] });
    }
    // what changed between them
    for (const k in before) {
      const [a, b] = k.split(":").map(Number), v = s.pairs[k], rel = s.rel[k];
      const A = cast.byId[a], Bs = cast.byId[b];
      const say = (set, w) => news.push({ w, text: r.pick(GW.lines.news[set]).replace("{a}", A.full).replace("{b}", Bs.full), ids: [a, b] });
      if (!rel && v >= 6) { setRel(a, b, "friend"); join(a, b); say("friends", 2); }
      else if (rel === "friend" && v <= 1) { setRel(a, b, v <= -6 ? "rival" : null); part(a, b); say("fallOut", 3); renote(a, b, "Friends with ", "Fell out with "); }
      else if (!rel && v <= -6) { setRel(a, b, "rival"); say("rivals", 2); }
      else if (rel === "rival" && v >= -1) { setRel(a, b, null); say("truce", 1); renote(a, b, "Rivals with ", "Made peace with "); }
      else if (rel === "sweetheart" && v <= 1) { setRel(a, b, null); say("lovers", 2); renote(a, b, "Secretly in love with ", "Was in love with "); }
    }
    news.sort((p, q) => q.w - p.w);
    for (const n of news.slice(0, 4)) s.news.push({ day: d + 1, text: n.text, ids: n.ids });
    if (s.news.length > 40) s.news.splice(0, s.news.length - 40);
    s.simDay = d;
    // and between you and them: fear fades
    for (const id in GW.state.bonds) { const bd = GW.state.bonds[id]; if (bd.fear > 0) bd.fear = Math.max(0, bd.fear - 1); }
    // new sweethearts: two who've grown very close, and could be drawn to each other at all
    for (const k in before) {
      const [a, b] = k.split(":").map(Number), A = cast.byId[a], Bs = cast.byId[b];
      if (s.rel[k] !== "friend" || s.pairs[k] < 8 || A.dead || Bs.dead || !api.taste(A) || !api.taste(Bs)) continue;
      const living = (x) => x.kind === "sweetheart" && !GW.blood.isDead(x.id);
      if (A.relations.some(living) || Bs.relations.some(living) || r() > 0.2) continue;
      if (GW.hearts && (GW.hearts.lover() === a || GW.hearts.lover() === b)) continue;
      setRel(a, b, "sweetheart");
      s.news.push({ day: d + 1, text: r.pick(GW.lines.news.couple).replace("{a}", A.full).replace("{b}", Bs.full), ids: [a, b] });
    }
    if (GW.hearts) GW.hearts.simulate(d);
    GW.blood.simulate(d);
    if (GW.schemes) GW.schemes.simulate(d);
    regroup();
  };
  // what you'd written about the two of them is out of date now
  function renote(a, b, was, now) {
    for (const [x, y] of [[a, b], [b, a]]) {
      const bd = GW.state.bonds[x];
      if (!bd || !bd.notes) continue;
      const old = was + GW.cast.byId[y].full + ".", i = bd.notes.indexOf(old);
      if (i >= 0) bd.notes[i] = now + GW.cast.byId[y].full + ".";
    }
  }
  // friends keep together: a new friendship pulls two small groups into one
  function join(a, b) {
    const g = S().groups, ga = g.find(x => x.indexOf(a) >= 0), gb = g.find(x => x.indexOf(b) >= 0);
    if (!ga || !gb || ga === gb || ga.length + gb.length > 4) return;
    ga.push(...gb); g.splice(g.indexOf(gb), 1);
  }
  // ...and a falling-out sends one of them off on their own
  function part(a, b) {
    const g = S().groups, ga = g.find(x => x.indexOf(a) >= 0);
    if (!ga || ga.indexOf(b) < 0) return;
    const ties = (id) => ga.filter(o => o !== id && api.rel(id, o) === "friend").length;
    const leaver = ties(a) < ties(b) ? a : b;
    ga.splice(ga.indexOf(leaver), 1);
    g.push([leaver]);
  }

  // ---------- Your deeds, and who hears of them ----------
  // record something you did. target: a student id (or null). Whoever is near sees it.
  api.record = function (kind, target) {
    const s = S(), deed = { id: s.nextDeed++, day: GW.state.day, kind, t: target, known: target != null ? [target] : [] };
    const seen = [];
    for (const a of GW.people.actors) {
      if (a.id === target || a.hidden > 0 || !a.model || a.leaving) continue;
      if (Math.hypot(a.pos.x - GW.player.pos.x, a.pos.z - GW.player.pos.z) < 10) { deed.known.push(a.id); seen.push(a.id); }
    }
    if (seen.length) deed.saw = seen.slice();       // who was actually there
    s.deeds.push(deed);
    if (s.deeds.length > 80) s.deeds.splice(0, s.deeds.length - 80);
    for (const id of seen) api.hear(id, deed, true);
    return { deed, seen };
  };
  // something you told someone in private. leak: they'll pass it on
  api.secret = function (id, leak, which) {
    const s = S(), deed = { id: s.nextDeed++, day: GW.state.day, kind: "secret", t: id, known: [id], leak: !!leak, which: which || 0 };
    s.deeds.push(deed);
    return deed;
  };
  // h hears of a deed of yours: how does it change what they think?
  api.hear = function (h, deed, saw) {
    const b = GW.talk.bond(h);
    b.heard = b.heard || [];
    if (b.heard.indexOf(deed.id) >= 0) return 0;
    b.heard.push(deed.id);
    if (b.heard.length > 30) b.heard.shift();
    if (deed.known.indexOf(h) < 0) deed.known.push(h);
    const st = GW.cast.byId[h], rel = deed.t != null ? api.rel(h, deed.t) : null;
    const close = rel === "friend" || rel === "sweetheart", foe = rel === "rival";
    let d = 0, fear = 0, trust = 0;
    switch (deed.kind) {
      case "mock": d = close ? -2 : foe ? 1 : has(st, "kind") || has(st, "honest") || has(st, "timid") ? -1 : has(st, "cruel") || has(st, "reckless") ? 1 : 0; break;
      case "threaten": d = close ? -2 : foe ? 1 : has(st, "kind") || has(st, "honest") ? -1 : has(st, "cruel") ? 1 : 0; fear = has(st, "timid") || close ? 1 : 0; trust = close ? -1 : 0; break;
      case "gift": d = close ? 1 : foe ? -1 : has(st, "kind") ? 1 : 0; break;
      case "flirt": d = rel === "sweetheart" ? -3 : 0; break;
      case "secret": d = has(st, "ambitious") || has(st, "cruel") || has(st, "cunning") ? -1 : 0; break;
      case "stoodUp": d = foe ? 2 : close ? -1 : has(st, "cruel") || has(st, "proud") || has(st, "reckless") ? 1 : has(st, "kind") ? 0 : 1; break;
      case "humbled": d = has(st, "cruel") || has(st, "proud") || has(st, "ambitious") ? -1 : 0; break;
      case "favour": d = close ? 1 : 0; break;
      case "lovers": d = close ? 0 : has(st, "cheerful") || has(st, "kind") ? 1 : has(st, "cruel") ? -1 : 0; break;
      case "duelWon": d = close ? -1 : foe ? 2 : has(st, "proud") || has(st, "reckless") || has(st, "ambitious") ? 1 : 0; fear = has(st, "timid") ? 1 : 0; break;
      case "duelLost": d = close ? 0 : has(st, "cruel") || has(st, "proud") ? -1 : has(st, "kind") ? 1 : 0; break;
      case "accused": d = close ? -3 : foe ? 1 : has(st, "honest") ? -1 : 0; trust = close ? -2 : 0; break;
      case "exposed": d = close ? -3 : foe ? 1 : has(st, "kind") || has(st, "honest") ? -1 : has(st, "cruel") || has(st, "cunning") ? 1 : 0; trust = close ? -2 : -1; break;
      case "betrayed": d = close ? -3 : has(st, "cunning") || has(st, "cruel") ? 0 : -1; trust = -2; break;
      case "informed": d = close ? -4 : has(st, "honest") || has(st, "pious") ? 1 : has(st, "cunning") ? -1 : 0; trust = close ? -2 : 0; break;
      // (a report for merit, rather than a confession handed to the proctors)
      case "reported": d = close ? -3 : has(st, "honest") || has(st, "pious") ? 1 : has(st, "cunning") ? -1 : 0; trust = close ? -2 : 0; break;
      case "thief": d = close ? -2 : foe ? 1 : has(st, "honest") || has(st, "pious") || has(st, "proud") ? -1 : 0; trust = close || has(st, "watchful") ? -2 : -1; break;
      // (the school believes you killed someone, whatever the tribunal said)
      case "killer": d = close ? -6 : foe ? 2 : has(st, "cruel") || has(st, "reckless") ? 1 : has(st, "kind") || has(st, "honest") || has(st, "pious") ? -2 : -1; fear = has(st, "timid") ? 3 : has(st, "cruel") || has(st, "reckless") ? 1 : 2; trust = close ? -5 : -1; break;
      case "rescued": d = close ? 3 : foe ? -2 : has(st, "kind") || has(st, "honest") ? 1 : 0; break;
    }
    if (d || fear || trust) {
      b.aff = GW.clamp(b.aff + d, -10, 10);
      b.fear = GW.clamp((b.fear || 0) + fear, 0, 10);
      b.trust = GW.clamp((b.trust || 0) + trust, -10, 10);
      const H = GW.lines.heard[deed.kind];
      if (h !== deed.t && H && H[d > 0 ? "up" : "down"]) b.remark = { id: deed.id, up: d > 0, close };   // they'll mention it
    }
    if (deed.kind === "flirt" && rel === "sweetheart" && b.met) api.note(h, GW.lines.noteJealous.replace("{o}", GW.cast.byId[deed.t].full));
    if (GW.hearts) GW.hearts.heard(h, deed);
    return d;
  };
  // at every bell, word gets round: each who knows may tell a friend
  api.spread = function () {
    const s = S(), day = GW.state.day;
    const tongue = (st) => (has(st, "cunning") || has(st, "charming") || has(st, "cheerful") ? 1.4 : 1) * (has(st, "timid") || has(st, "watchful") || has(st, "brooding") ? 0.5 : 1);
    let told = 0;
    for (const deed of s.deeds) {
      if (day - deed.day > 4) continue;
      for (const k of deed.known.slice()) {
        const st = GW.cast.byId[k];
        if (!st || st.dead) continue;
        // a secret is only passed on if the one you told would sell you
        if (deed.kind === "secret" && !deed.leak) break;
        for (const r of st.relations) {
          if (r.kind === "rival" || deed.known.indexOf(r.id) >= 0 || GW.blood.isDead(r.id)) continue;
          if (Math.random() < 0.3 * tongue(st)) {
            api.hear(r.id, deed, false); told++;
            if (deed.kind === "secret" && k === deed.t && !deed.out) {
              deed.out = true;
              api.note(k, GW.lines.noteLeaked);
              const L = GW.lines.newsLeak;
              S().news.push({ day: GW.state.day + 1, text: L[(deed.which || 0) % L.length], ids: [k] });
            }
          }
        }
      }
    }
    return told;
  };
  // the deeds someone has heard of, most recent first
  api.deed = (id) => S().deeds.find(d => d.id === id);
  api.note = function (id, text) {
    const b = GW.talk.bond(id);
    if (b.notes.indexOf(text) < 0) b.notes.push(text);
    if (b.notes.length > 8) b.notes.shift();
  };
  // remember what passed between you
  api.remember = function (id, text) {
    const b = GW.talk.bond(id);
    b.mem = b.mem || [];
    b.mem.push({ day: GW.state.day, text });
    if (b.mem.length > 6) b.mem.shift();
  };

  // ---------- Who could be drawn to you at all ----------
  api.taste = (st) => GW.rng((GW.cast.seed ^ (st.id * 7919 + 1013)) >>> 0)() < 0.62;

  // ---------- Favours ----------
  api.FAVOURS = {
    vouch: { label: "Vouch for me if I'm caught", days: 3 },
    cover: { label: "Answer for me at roll call", days: 1 },
    watch: { label: "Keep watch for me tonight", days: 0 },
  };
  api.willing = function (st, b) {
    if (!b.met) return null;
    const tie = GW.hearts && GW.hearts.tie(st.id);         // your lover, someone sworn to you, someone under your thumb
    if (tie) return tie;
    if (b.aff >= 5 && (b.trust || 0) >= 2) return "friend";
    if ((b.fear || 0) >= 6) return "fear";
    return null;
  };
  // which favours they could do now
  api.favoursFrom = function (st) {
    const out = [], m = GW.state.minutes;
    if (!api.favour("vouch")) out.push("vouch");
    if (!api.favour("cover") && st.section === "A") out.push("cover");
    if (!api.favour("watch") && m >= 5 * 60 && m < 22 * 60) out.push("watch");
    return out;
  };
  // they've said yes: will they actually do it? Decided now, found out later
  api.grant = function (kind, st, how) {
    const b = GW.talk.bond(st.id);
    let p = (b.trust || 0) >= 4 ? 0.96 : b.aff >= 7 ? 0.88 : how === "fear" ? 0.6 : 0.78;
    if (how === "lover") p = GW.state.hearts.jealous >= 2 ? 0.6 : 0.95;
    else if (how === "pact") p = 0.92;
    else if (how === "lever") p = 0.8;
    if (has(st, "cunning")) p -= 0.15;
    if (has(st, "honest") || has(st, "kind")) p += 0.08;
    const fail = Math.random() > p;
    const day = GW.state.day;
    S().favours[kind] = { id: st.id, day, until: day + (api.FAVOURS[kind].days || 0), fail };
    b.favourDay = day;
  };
  // is a favour standing? (and drop the ones that have run out)
  api.favour = function (kind) {
    const f = S().favours[kind];
    if (!f) return null;
    const who = GW.cast.byId[f.id];
    if (!who || who.dead) { delete S().favours[kind]; return null; }      // nobody vouches from the Tally Stone
    const d = GW.state.day, m = GW.state.minutes;
    if (kind === "watch") {
      const blk = GW.clock.blockIndex(m);
      const tonight = d === f.day || (d === f.day + 1 && (blk === GW.school.B.curfew || blk === GW.school.B.dawn));
      if (!tonight) { delete S().favours[kind]; return null; }
      return f;
    }
    if (d > f.until) { delete S().favours[kind]; return null; }
    return f;
  };
  api.drop = function (kind) { delete S().favours[kind]; };
  // use it up: returns { st, kept } or null
  api.call = function (kind) {
    const f = api.favour(kind);
    if (!f) return null;
    delete S().favours[kind];
    const st = GW.cast.byId[f.id], kept = !f.fail;
    if (kept) {
      api.remember(f.id, GW.lines.memFavour[kind]); GW.talk.bond(f.id).trust = GW.clamp((GW.talk.bond(f.id).trust || 0) + 1, -10, 10);
      const s = S();
      s.deeds.push({ id: s.nextDeed++, day: GW.state.day, kind: "favour", t: f.id, known: [f.id] });
    }
    else { api.remember(f.id, GW.lines.memLetDown[kind]); api.note(f.id, GW.lines.noteLetDown.replace("{day}", GW.state.day)); }
    return { st, kept };
  };
  // the friend out in the quad tonight on your behalf (if they meant it)
  api.watcher = function (day, block) {
    const f = S().favours.watch;
    if (!f || f.fail || block !== GW.school.B.curfew) return null;
    return day === f.day || (day === f.day + 1 && GW.state.minutes < 5 * 60) ? f.id : null;
  };

  // ---------- What the year says about you ----------
  api.reputation = function () {
    const count = { cruel: 0, kind: 0, bold: 0, meek: 0 };
    for (const d of S().deeds) {
      const n = d.known.length;
      if (d.kind === "mock" || d.kind === "threaten") count.cruel += n;
      if (d.kind === "gift") count.kind += n;
      if (d.kind === "stoodUp") count.bold += n;
      if (d.kind === "humbled") count.meek += n;
    }
    let liked = 0, hated = 0, feared = 0, drawn = 0;
    for (const id in GW.state.bonds) {
      const b = GW.state.bonds[id];
      if (b.aff >= 5) liked++; if (b.aff <= -4) hated++; if ((b.fear || 0) >= 4) feared++; if ((b.attr || 0) >= 5) drawn++;
    }
    const words = [];
    if (count.cruel >= 8) words.push("cruel"); else if (count.cruel >= 3) words.push("sharp-tongued");
    if (count.kind >= 6) words.push("generous");
    if (count.bold >= 6) words.push("not to be pushed"); else if (count.meek > count.bold + 3) words.push("easily pushed");
    if (feared >= 3) words.push("dangerous");
    if (liked >= 5) words.push("well liked"); else if (hated >= 5) words.push("widely disliked");
    if (drawn >= 2) words.push("much admired");
    return { words, liked, hated, feared, drawn };
  };
  api.news = (n) => S().news.slice(-(n || 8)).reverse();
  return api;
})();
