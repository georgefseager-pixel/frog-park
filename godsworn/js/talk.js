// ============================================================
// talk.js — talking to students, and what they think of you
// ============================================================
// Walk up to a student and press Talk. The camera comes round over your
// shoulder, they speak, and you choose what to say.
//
// The first time, you introduce yourself, and how you do it matters: each
// personality likes some manners and hates others (GW.lines.prefs). After
// that you can ask about them (which tells you what they're like), about
// the others (gossip: who is friends with whom, who hates whom), about the
// Academy, or just pass the time. Each of those works once a day per person.
//
// What they think of you is their Affinity, from −10 (they would see you
// dead) to +10 (they would hide a body for you). It lives in
// GW.state.bonds[id] = { met, aff, trust, fear, attr, known: [traits], notes: [..], mem: [..], day, asked: {..} }
// and the journal reads it from there (bonds.js explains the rest).
//
// Once you've met, you can also be friendly (pass the time, flatter, confide,
// give a gift), be cruel (mock, threaten), flirt, or ask a favour. Each works
// once a day per person, and how it lands depends on who they are. Cruelty
// and kindness done in front of others gets talked about.
//
// Students also come up to you: to taunt you, to ask you over, to court you,
// or to make peace if they're afraid of you (start(a, opener)).

GW.talk = (function () {
  const api = { active: null };
  const STYLES = ["courteous", "charming", "blunt", "cold"];
  let el = {}, line = null, choices = null, onTap = null, r = Math.random, scene = false, sceneEnd = null, sceneWith = null, autoing = false;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), want = new THREE.Vector3();
  const tmp = new THREE.Vector3(); let camFor = null, camSide = 1;

  api.init = function () {
    for (const id of ["talk", "talk-portrait", "talk-name", "talk-house", "talk-text", "talk-choices", "talk-next"]) el[id] = document.getElementById(id);
    el.talk.addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => {
      if (e.target.closest && e.target.closest("button")) return;
      e.preventDefault(); api.tap();
    });
  };

  // ---------- Bonds ----------
  api.bond = function (id) {
    const all = GW.state.bonds;
    if (!all[id]) {
      const st = GW.cast.byId[id];
      let aff = GW.cast.feeling(st.house, GW.cast.PLAYER_HOUSE);      // how their house feels about yours
      if (GW.year.boon("grace")) aff += 1;                               // Aune's favour
      if (GW.state.me && GW.state.me.god && st.god === GW.state.me.god) aff += 1;   // the same god
      if (st.house === GW.cast.PLAYER_HOUSE && st.traits.indexOf("ambitious") >= 0) aff -= 1;   // you're in their way
      all[id] = { met: false, aff, trust: 0, fear: 0, attr: 0, known: [], notes: [], mem: [], heard: [], day: 0, asked: {} };
    }
    const b = all[id];
    if (b.trust === undefined) { b.trust = 0; b.fear = 0; b.attr = 0; b.mem = []; b.heard = []; }   // from before Phase 4
    return b;
  };
  function learn(id, trait) {
    const b = api.bond(id);
    if (b.known.indexOf(trait) < 0) { b.known.push(trait); return true; }
    return false;
  }
  function note(id, text) {
    const b = api.bond(id);
    if (b.notes.indexOf(text) < 0) b.notes.push(text);
  }
  function shift(a, delta, more, check) {
    const b = api.bond(a.id);
    more = more || {};
    b.aff = GW.clamp(b.aff + (delta || 0), -10, 10);
    const parts = [];
    if (check) parts.push(check);
    if (delta) parts.push((delta > 0 ? "+" : "−") + Math.abs(delta) + " · " + GW.lines.affinityWord(b.aff));
    if (more.trust) { b.trust = GW.clamp(b.trust + more.trust, -10, 10); parts.push((more.trust > 0 ? "Trusts you more" : "Trusts you less")); }
    if (more.fear) { b.fear = GW.clamp(b.fear + more.fear, 0, 10); parts.push(more.fear > 0 ? "Afraid of you" : "Less afraid"); }
    if (more.attr) { b.attr = GW.clamp(b.attr + more.attr, 0, 10); parts.push(more.attr > 0 ? "Drawn to you" : "Cooler towards you"); }
    if (!parts.length) return;
    if ((delta || 0) > 0 || (!delta && (more.attr > 0 || more.trust > 0))) GW.fx.play(more.attr > 0 ? "heart" : "coin");
    else if ((delta || 0) < 0) GW.fx.play("hit");
    if (more.attr > 0) GW.fx.pop("♥", "heart");
    const set = (delta || 0) > 0 || (!delta && (more.attr > 0 || more.trust > 0)) ? GW.lines.feel.up : GW.lines.feel.down;
    GW.ui.toast(fill(set[Math.abs(delta || 0) >= 2 ? 1 : 0], a.st), parts.join(" · "));
  }
  // your skill against theirs: a fair chance either way, better the more you outclass them
  function check(skill, theirs, name) {
    const mine = GW.state.skills[skill];
    const ok = r() < GW.clamp(0.5 + (mine - theirs) / 30, 0.12, 0.92);
    return { ok, text: GW.school.SKILL_NAMES[skill] + " " + mine + " vs " + Math.round(theirs) + (ok ? ": it lands" : ": it doesn't"), name };
  }
  // asked today?
  function done(b, what) {
    const day = GW.clock.wakingDay();         // (what you've asked them today runs until the dawn bell)
    if (b.day !== day) { b.day = day; b.asked = {}; }
    return !!b.asked[what];
  }

  // ---------- Text ----------
  function fill(text, st, o) {
    const h = GW.cast.house(st);
    let s = text.replace(/\{first\}/g, st.first).replace(/\{full\}/g, st.full).replace(/\{house\}/g, h.name);
    if (o) {
      const p = GW.cast.pronoun(o), cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
      s = s.replace(/\{o\}/g, o.full).replace(/\{ofirst\}/g, o.first).replace(/\{ohouse\}/g, GW.cast.house(o).name)
        .replace(/(^|[.!?…—]\s+|“)\{they\}/g, (m, pre) => pre + cap(p.they)).replace(/\{they\}/g, p.they)
        .replace(/\{them\}/g, p.them).replace(/\{their\}/g, p.their);
      if (p.they === "they") s = s.replace(/(They|they)'s/g, "$1're").replace(/(They|they) (snores|drowned|drops|gave|told|tells|jumps|has|prays|climbed|knows|made|laughs|sits|can't|won't)/g,
        (m, t, v) => t + " " + ({ snores: "snore", drops: "drop", tells: "tell", jumps: "jump", has: "have", prays: "pray", knows: "know", laughs: "laugh", sits: "sit" }[v] || v));
      s = GW.say.gender(s, o, "o");
    }
    return GW.say.gender(s, st);
  }

  // Your own cousins don't call you "Halloran", and nobody mocks their own house
  api.voice = function (text, st) {
    const HN = GW.year.houseName(), name = new RegExp("(\\b(?:a|A|an|An|the|The) )?" + HN + "(?=[.,!?…—])", "g");
    if (st.house === "aurel" && HN !== "Aurel") text = text.replace("How very Aurel of you.", "How very like " + (/^[AEIOU]/.test(HN) ? "an " : "a ") + HN + ".");
    // your lover and those sworn to you call you by your name
    const tie = GW.hearts && GW.state.hearts && GW.hearts.tie(st.id);
    const form = GW.say.address(st);
    if (GW.year.first() && (tie === "lover" || tie === "pact" || form === GW.year.first())) text = text.replace(name, (m, pre) => pre ? m : GW.year.first());
    if (st.house !== GW.cast.PLAYER_HOUSE) return text;
    const K = GW.lines.kin;
    if (K[text]) return K[text];
    // (but not their own surname: "Wystan Halloran" stays a name). Each cousin has a word for you
    const Form = form.charAt(0).toUpperCase() + form.slice(1);
    return text.replace(name, (m, pre, at, all) => pre || /([A-Z][a-z]+|young) $/.test(all.slice(Math.max(0, at - 16), at)) ? m : "\u0001")
      .replace(/(^|[.!?…]\s+|“)\u0001/g, (m, pre) => pre + Form).replace(/\u0001/g, form).replace(/\b([Ll]ittle) little\b/g, "$1");     // (“little Halloran” is “little cousin” already)
  };

  // ---------- The panel ----------
  // speak: show a line from them (who = actor) or you (who = null), then call next on a tap
  function speak(who, text, next) {
    // (lines never run on by themselves now; this only catches a line queued from inside another)
    if (autoing && line) {
      autoing = false;
      line.auto = false;
      onTap = () => speak(who, text, next);
      return;
    }
    const named = who && who.title;     // someone who isn't in front of you: the Provost, a tribunal
    el["talk-name"].textContent = who ? (named ? who.title : who.st.full) : "You";
    const gst = who && (who.st || (who.id != null && GW.cast.byId[who.id]));
    if (gst) el["talk-name"].appendChild(GW.cast.markEl(gst.gender));
    el["talk-name"].style.color = who ? (named ? who.css || "" : GW.cast.house(who.st).css) : "";
    el["talk-house"].textContent = who && named ? who.sub || "" : "";      // (a student's surname is their house)
    // a drawn portrait for those who have one (roster.js), framed in the corner of the panel: whoever is
    // speaking (someone cutting in included); while you speak, the one you're talking to, dimmed
    portrait(gst || (!scene && api.active && api.active.st), !who);
    el["talk-text"].classList.toggle("you", !who);
    GW.who.refresh();             // how they feel may have moved since the last line
    if (who) GW.who.speak(who.st ? who.st.id : who.id, !scene); else GW.who.speak(null);
    text = GW.say.strip(text);          // (a line's «conditions» never show, whoever picked it)
    if (who && who.st) {
      text = api.voice(GW.say.sub(text, who.st), who.st);
      if (api.active === who && !scene) text = GW.say.flavour(text, who.st);
    }
    text = GW.say.unbrace(text, gst || (api.active && api.active.st));     // he or she, never a stray {he}
    // lines run on by themselves into choices, but not into a goodbye (or anything said at an
    // inquest, or in a scene), which waits for a tap
    // every line waits for a tap, choices included: nothing moves on until you've read it
    line = { text, shown: 0, who, auto: false, wait: 0.35 };
    el["talk-text"].textContent = "";
    clearChoices();
    onTap = next;
  }
  let builtAt = 0;
  function portrait(pst, dim) {
    const art = pst && pst.portrait;
    el["talk-portrait"].classList.toggle("hidden", !art);
    el["talk-portrait"].classList.toggle("dim", !!art && dim);
    if (art) GW.roster.frame(el["talk-portrait"], pst);
  }
  function choose(options) {
    clearChoices();
    // your turn: the choices are put to the one you're talking to, so theirs is the face in the corner
    if (!scene && api.active && api.active.st) portrait(api.active.st, false);
    choices = options; builtAt = performance.now();
    for (const o of options) {
      const b = document.createElement("button");
      b.textContent = GW.say.unbrace(o.label, api.active && api.active.st);
      if (o.small) b.className = "leave";
      b.addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => {
        e.preventDefault(); e.stopPropagation();
        if (!choices || performance.now() - builtAt < 300) return;      // a double tap doesn't choose from the next menu
        clearChoices(); GW.ui.buzz(10); GW.fx.play(o.small ? "tap" : "choose"); o.fn();
      });
      el["talk-choices"].appendChild(b);
    }
    onTap = null;
  }
  function clearChoices() { choices = null; el["talk-choices"].innerHTML = ""; }
  api.tap = function () {
    if (!line) return;
    if (line.shown < line.text.length) { line.shown = line.text.length; el["talk-text"].textContent = line.text; return; }
    if (onTap) { const f = onTap; onTap = null; GW.fx.play("page"); f(); }
  };

  // ---------- Conversations ----------
  api.start = function (a, opener) {
    api.active = a;
    GW.people.talking = a;
    r = GW.rng((GW.cast.seed + a.id * 101 + GW.state.day * 7 + Math.floor(GW.state.minutes)) >>> 0);
    gather(a, opener);
    GW.who.set([a.id].concat(party.map(p => p.id)), party.length ? pickCard : null);
    GW.who.focus(a.id);
    GW.ui.show("talk", true);
    sharp(a);
    camPos.copy(GW.camera.position);
    const look = GW.camera.getWorldDirection(want).multiplyScalar(4).add(GW.camera.position);
    camLook.copy(look);

    const b = api.bond(a.id);
    done(b, "");
    if (b.sawOutDay !== GW.state.day && GW.say.ctx(a).out) b.sawOutDay = GW.state.day;      // you know they were out; they know you were
    if (opener) {
      const go = () => (openers[opener] || GW.hearts.openers[opener] || GW.prologue.openers[opener])(a);
      // they didn't come alone
      const W = GW.lines.say.with[opener];
      if (W && party.length && party[0].with === a) return speak(party[0], r.pick(W), go);
      return go();
    }
    // they found out who went to the proctors
    if (b.informFound && !b.informSaid) {
      b.informSaid = true;
      return speak(a, r.pick(GW.lines.say.inform.hello), () => { shift(a, -6, { trust: -10 }); GW.bonds.note(a.id, GW.lines.say.inform.noteFound); GW.bonds.remember(a.id, "Found out you informed on {him}."); if (GW.hearts.pact(a.id)) GW.hearts.endPact(a.id); end(); });
    }
    if (!b.met) return meet(a);
    if (b.aff <= -8 && b.fear < 5) return speak(a, r.pick(GW.lines.refuse), end);
    if (!options(a).length) return speak(a, r.pick(GW.lines.tired), end);
    const band = b.aff <= -6 ? "hate" : b.aff <= -2 ? "cold" : b.aff <= 2 ? "plain" : b.aff <= 6 ? "warm" : "close";
    speak(a, b.fear >= 5 ? r.pick(GW.lines.helloAfraid) : GW.say.hello(a, band, r), () => grief(a, () => warn(a, () => remark(a, () => where(a, () => chime(a, () => party.some(x => !api.bond(x.id).met) ? meet(a) : menu(a)))))));
  };
  // a sharper face for close up (and the plain one back afterwards)
  // (the last few are kept, so talking to the same people again costs nothing)
  const hiFaces = new Map();
  function hiFace(a) {
    let hi = hiFaces.get(a.id);
    if (hi) { hiFaces.delete(a.id); hiFaces.set(a.id, hi); return hi; }
    hi = makeCharacterFaceTexture(a.st.look, 1024);
    hiFaces.set(a.id, hi);
    if (hiFaces.size > 6) { const [k, old] = hiFaces.entries().next().value; hiFaces.delete(k); old.dispose(); }
    return hi;
  }
  function sharp(a) {
    const fm = a.model.userData.faceMat;
    if (a.loFace || a.model.userData.fixed) return;
    const hi = hiFace(a);
    a.loFace = fm.map; fm.map = hi; fm.emissiveMap = hi; fm.needsUpdate = true;
  }
  function soft(a) {
    if (!a || !a.model || !a.loFace) return;
    const fm = a.model.userData.faceMat;
    fm.map = a.loFace; fm.emissiveMap = a.loFace; fm.needsUpdate = true; a.loFace = null;
  }

  // ---------- Company ----------
  // whoever is standing with them (or came over with them) is part of the conversation:
  // they put a word in, they hear what you say, and you can turn to them
  let party = [];
  function gather(a, opener) {
    party = [];
    if (opener !== "ambush") {
      const p = GW.player.pos, near = [];
      for (const x of GW.people.actors) {
        if (x === a || !x.model || x.hidden > 0 || x.leaving || x.staged || x.panic || (x.approach && x.with !== a) || x.st.dead) continue;
        const d = Math.min(Math.hypot(x.pos.x - a.pos.x, x.pos.z - a.pos.z), Math.hypot(x.pos.x - p.x, x.pos.z - p.z) + 0.4);
        if (x.with === a ? d < 5 : d < 2.9 && x.state !== "walk") near.push({ x, d });
      }
      near.sort((m, n) => m.d - n.d);
      party = near.slice(0, 2).map(n => n.x);
    }
    for (const x of party) { x.approach = null; }
    GW.people.party = party;
  }
  api.party = () => party;
  const tiesTo = (p, st) => { const rel = p.st.relations.find(x => x.id === st.id); return rel ? rel.kind : p.st.house === st.house ? "house" : null; };
  // where you are, and when: they notice
  function where(a, next) {
    const s = GW.say.context(a, r);
    if (!s) return next();
    speak(a, s, next);
  }
  function chime(a, next) {
    const b = api.bond(a.id);
    if (!party.length || b.chimed === GW.state.day * 100 + party[0].id % 100) return next();
    b.chimed = GW.state.day * 100 + party[0].id % 100;
    speak(party[0], GW.say.chime(party[0], r), next);
  }
  // someone standing by has something to say about what you just did
  function aside(a, what, band, next) {
    if (!party.length) return next();
    const st = a.st;
    let said = false;
    const step = (i) => {
      if (i >= party.length) return next();
      const p = party[i], tie = tiesTo(p, st), pb = api.bond(p.id), cruel = p.st.traits.indexOf("cruel") >= 0, timid = p.st.traits.indexOf("timid") >= 0;
      let key = null, d = 0, more = null;
      if (what === "flatter") key = band === "bad" ? "flatterBad" : "flatterGood";
      else if (what === "mock") {
        if (band === "laugh" || tie === "rival" || (cruel && tie !== "friend" && tie !== "sweetheart")) { key = "mockLaugh"; d = tie === "rival" ? 1 : 0; }
        else if (tie) { key = "mockAngry"; d = -1; }
      } else if (what === "threaten") {
        if ((tie === "friend" || tie === "sweetheart" || tie === "house") && !timid) { key = "threatAngry"; d = -2; }
        else { key = "threatScared"; more = { fear: 1 }; }
      } else if (what === "flirt") key = "flirt";
      else if (what === "confide") key = "confide";
      else if (what === "story") { key = "story." + band; d = band === "good" ? 1 : 0; }
      const fx = () => { if (d || more) { if (pb.met) shift(p, d, more); else { pb.aff = GW.clamp(pb.aff + d, -10, 10); if (more && more.fear) pb.fear = GW.clamp((pb.fear || 0) + more.fear, 0, 10); } } step(i + 1); };
      if (!key) return step(i + 1);
      if (said) return fx();          // one of them speaks; the rest only take it in
      said = true;
      speak(p, GW.say.aside(key, p, st, r), fx);
    };
    step(0);
  }
  // turn to someone else in the group (a tap on their card): no second round of hellos,
  // they only look up
  function turnTo(p) {
    const old = api.active;
    if (!p || p === old) return;
    soft(old); old.talkGesture = 0;
    party = party.filter(x => x !== p).concat([old]);
    api.active = p; GW.people.talking = p; GW.people.party = party;
    sharp(p);
    GW.who.focus(p.id);
    const b = api.bond(p.id);
    done(b, "");
    if (!b.met) return meet(p);
    if (b.aff <= -8 && b.fear < 5) return speak(p, r.pick(GW.lines.refuse), () => { const o = party[party.length - 1]; turnTo(o); });
    const T = GW.lines.say.group.turn;
    speak(p, r.pick(b.fear >= 5 ? T.afraid : b.aff <= -3 ? T.cold : b.aff >= 4 ? T.warm : T.plain), () => menu(p));
  }
  // a tap on a card at the top of the screen, while you're choosing what to say
  function pickCard(id) {
    if (scene || !choices || !api.active) return;
    const p = party.find(x => x.id === id);
    if (!p) return;
    clearChoices(); GW.ui.buzz(10); GW.fx.play("tap");
    turnTo(p);
  }
  // ---------- Said to the whole company ----------
  function everyone(a) {
    const b = api.bond(a.id), out = [];
    if (!party.length) return out;
    if (!done(b, "story")) out.push({ label: "Tell them a story", fn: () => story(a) });
    if (!done(b, "jest")) out.push({ label: "Make them laugh", fn: () => jest(a) });
    if (!done(b, "talk")) out.push({ label: "Ask what the talk is", fn: () => theTalk(a) });
    if (!done(b, "toast") && GW.say.ctx(a).meal) out.push({ label: "Raise a cup to the table", fn: () => toastAll(a) });
    return out;
  }
  const all = (a) => [a].concat(party);
  const markAll = (a, what) => { for (const x of all(a)) mark(x, what); };
  // each of them takes it their own way; one or two say so
  function round(a, lines, each, next) {
    let said = 0;
    const step = (i) => {
      const l = all(a);
      if (i >= l.length) return next();
      const x = l[i], got = each(x);
      const fx = () => { if (got.d || got.more) { if (api.bond(x.id).met) shift(x, got.d || 0, got.more || null); else api.bond(x.id).aff = GW.clamp(api.bond(x.id).aff + (got.d || 0), -10, 10); } step(i + 1); };
      if (said >= 2 || !got.key) return fx();
      said++;
      speak(x, r.pick(lines[got.key]), fx);
    };
    step(0);
  }
  function jest(a) {
    markAll(a, "jest");
    const G = GW.lines.say.group, c = check("grace", 11 + party.length, "make them laugh");
    speak(null, r.pick(G.jest), () => {
      GW.ui.toast(c.ok ? "They laugh" : "Nobody laughs", c.text);
      round(a, G.jestTake, (x) => {
        const t = x.st.traits, dour = t.indexOf("proud") >= 0 || t.indexOf("pious") >= 0 || t.indexOf("brooding") >= 0, easy = t.indexOf("cheerful") >= 0 || t.indexOf("kind") >= 0 || t.indexOf("charming") >= 0;
        if (c.ok) return dour && r() < 0.5 ? { key: "dour", d: 0 } : { key: "good", d: 1 };
        return easy ? { key: "kind", d: 0 } : { key: "bad", d: dour ? -1 : 0 };
      }, back(a));
    });
  }
  function theTalk(a) {
    markAll(a, "talk");
    const G = GW.lines.say.group;
    speak(null, r.pick(G.askTalk), () => speak(a, GW.say.small(a, r), () => {
      const p = party[0];
      // the next one answers it (warmly or not, by how they get on), rather than changing the subject
      const rel = p.st.relations && p.st.relations.find(q => q.id === a.st.id);
      const k = rel && (rel.kind === "friend" || rel.kind === "sweetheart") ? "warm" : rel && (rel.kind === "rival" || rel.kind === "enemy") ? "cold" : "plain";
      speak(p, r.pick(G.talkBack[k]).replace(/\{o\}/g, a.st.first), () => {
        for (const x of all(a)) if (api.bond(x.id).met && api.bond(x.id).aff < 3 && api.bond(x.id).aff > -4) api.bond(x.id).trust = GW.clamp((api.bond(x.id).trust || 0) + 1, -10, 10);
        back(a)();
      });
    }));
  }
  function toastAll(a) {
    markAll(a, "toast");
    const G = GW.lines.say.group;
    speak(null, r.pick(G.toast), () => round(a, G.toastTake, (x) => {
      const xb = api.bond(x.id);
      return xb.aff <= -3 ? { key: "cold", d: 0 } : { key: "warm", d: xb.aff < 5 ? 1 : 0 };
    }, back(a)));
  }
  function story(a) {
    mark(a, "story");
    markAll(a, "story");
    const c = check("grace", 12, "tell a story");
    speak(null, GW.say.gender(r.pick(GW.lines.say.story), party.length ? "x" : a.st), () => {      // {him}: them, if there's company
      const band = c.ok ? "good" : "bad";
      if (c.ok) shift(a, 1, null, c.text); else GW.ui.toast("It falls flat", c.text);
      aside(a, "story", band, back(a));
    });
  }
  // a friend of theirs is dead: they'll say so, and maybe to your face
  function grief(a, next) {
    const b = api.bond(a.id), st = a.st;
    b.grieved = b.grieved || [];
    const lost = st.relations.find(x => (x.kind === "friend" || x.kind === "sweetheart") && GW.blood.isDead(x.id) && GW.cast.byId[x.id].dead.found && !GW.blood.sentHome(GW.cast.byId[x.id].dead) && b.grieved.indexOf(x.id) < 0);
    if (!lost) return next();
    b.grieved.push(lost.id);
    const o = GW.cast.byId[lost.id], rec = o.dead;
    const blame = rec && rec.caseId && GW.blood.caseOf(rec.caseId) && GW.blood.score(GW.blood.caseOf(rec.caseId), "me") >= 40;
    if (blame) { b.aff = GW.clamp(b.aff - 3, -10, 10); b.trust = GW.clamp((b.trust || 0) - 2, -10, 10); }
    speak(a, fill(r.pick(GW.lines.blood.grief[blame ? "blame" : rec.how === "hanged" ? "hanged" : "plain"]), st, o), next);
  }
  // someone means you harm, and this one heard about it
  function warn(a, next) {
    const w = GW.blood.warning(a);
    if (!w) return next();
    speak(a, w, () => { GW.ui.toast("A warning", "Written in your journal"); next(); });
  }
  // something they've heard about you, said the first time you talk after
  function remark(a, next) {
    const b = api.bond(a.id), R = b.remark;
    b.remark = null;
    const deed = R && GW.bonds.deed(R.id);
    const H = deed && GW.lines.heard[deed.kind];
    let set = H && (R.close && !R.up && H.close ? H.close : H[R.up ? "up" : "down"]);
    if (set && deed.kind === "secret") set = [set[(deed.which || 0) % set.length]];
    if (!set || deed.t == null) return next();
    speak(a, fill(r.pick(set), a.st, GW.cast.byId[deed.t]), next);
  }

  // first meeting; came: they walked up to you and introduced themselves
  // Meeting: one introduction does for everyone here you don't know. They each give a name,
  // you say who you are once, and each of them makes up their own mind about how you said it.
  function meet(a, came) {
    const st = a.st, b = api.bond(a.id), G = GW.lines.say.group;
    const others = party.filter(x => !api.bond(x.id).met);
    const fresh = (b.met ? [] : [a]).concat(others);
    const names = (l) => l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l[l.length - 1] : l[0];
    const greet = (came && GW.lines.introduce[st.traits[0]]) || GW.lines.greet[st.traits[0]];
    a.introduced = true;
    const intros = (i, next) => {
      if (i >= others.length) return next();
      const x = others[i];
      x.introduced = true;
      speak(x, r.pick(G.intro[x.st.traits[0]] || G.intro.plain), () => intros(i + 1, next));
    };
    const react = (style, i) => {
      if (i >= fresh.length) { GW.save(); return menu(a); }
      const x = fresh[i], xs = x.st, xb = api.bond(x.id), P = GW.lines.prefs;
      const score = P[xs.traits[0]][style] + 0.6 * P[xs.traits[1]][style] + (r() - 0.5);
      const band = score >= 1.2 ? "good" : score <= -0.9 ? "bad" : "ok";
      xb.met = true; xb.metDay = GW.state.day;
      const fx = () => { shift(x, band === "good" ? (score >= 2.4 ? 3 : 2) : band === "bad" ? -2 : score > 0.4 ? 1 : 0); react(style, i + 1); };
      if (i > 0 && band === "ok") return fx();          // the rest only speak if it struck them
      speak(x, fill(band === "ok" ? r.pick(GW.lines.react.ok) : r.pick(GW.lines.react[band][xs.traits[0]]), xs), fx);
    };
    const pick = () => choose(STYLES.slice().sort(() => r() - 0.5).map(style => ({
      label: GW.lines.intro[style].label,
      fn: () => speak(null, GW.say.mine("intro." + style, a), () => react(style, 0)),
    })));
    if (b.met) return speak(a, r.pick(G.host).replace("{names}", names(others.map(x => x.st.first))), () => intros(0, pick));
    const own = GW.voices && st.roster && GW.voices[st.roster];
    speak(a, GW.say.kinMeet(st) || (own && own.meet ? GW.say.sub(own.meet, st) : fill(api.voice(GW.say.nth(greet, st.selfLine, st), st), st)), () => intros(0, pick));
  }

  // ---------- What you can do ----------
  function groups(a) {
    const b = api.bond(a.id), st = a.st, items = GW.state.items;
    const ask = [], kind = [], cruel = [];
    if (!done(b, "self")) ask.push({ label: "About {him}", fn: () => askSelf(a) });
    if (!done(b, "others")) ask.push({ label: "About the others", fn: () => askOthers(a) });
    if (!done(b, "academy")) ask.push({ label: "About the Academy", fn: () => askAcademy(a) });
    const M = GW.say.matterOption(a);
    if (M) ask.push({ label: M.label, fn: () => askMatter(a) });
    if (!done(b, "small")) kind.push({ label: "Make small talk", fn: () => passTime(a) });
    if (!done(b, "flatter")) kind.push({ label: "Flatter {him}", fn: () => flatter(a) });
    if (!done(b, "confide")) kind.push({ label: "Confide in {him}", fn: () => confide(a) });
    if (!done(b, "gift")) for (const g in GW.lines.gifts) if (items[g] > 0) kind.push({ label: "Give " + GW.lines.gifts[g].name, fn: () => gift(a, g) });
    if (!done(b, "gift") && items.cake > 0 && GW.state.blood.poison > 0) kind.push({ label: "Give a honey cake (laced)", fn: () => gift(a, "cake", true) });
    if (!GW.state.picks && b.aff >= 1 && !b.picksAsked) ask.push({ label: "About getting through a locked door", fn: () => askPicks(a) });
    if (!done(b, "key") && !GW.day.hasKey(a.id) && GW.state.skills.guile >= 15 && b.met) cruel.push({ label: "Lift {his} room key", fn: () => liftKey(a) });
    if (!done(b, "mock")) cruel.push({ label: "Mock {him}", fn: () => mock(a) });
    if (!done(b, "threaten")) cruel.push({ label: "Threaten {him}", fn: () => threaten(a) });
    if (!done(b, "duel") && GW.blood.canDuel(st)) cruel.push({ label: "Challenge to a duel", fn: () => challenge(a) });
    if (GW.state.blood.knife === "carried") cruel.push({ label: "Draw your knife", fn: () => knife(a) });
    const flirtOk = !done(b, "flirt") && b.aff >= 0;
    // a favour: friends and the frightened say yes; anyone you're on good terms with can be asked
    const how = GW.bonds.willing(st, b), cooling = !!(b.favourDay && GW.state.day - b.favourDay < 3) && how !== "lover" && how !== "pact" && how !== "lever";
    const favours = (how || b.aff >= 2) && !done(b, "favour") ? GW.bonds.favoursFrom(st) : [];
    const H = GW.hearts.options(a);
    kind.push(...H.kind); cruel.push(...H.cruel);
    // they told the proctors about you, and the inquest hasn't sat yet: up front, where you'll see it
    const top = H.top.slice();
    if (GW.blood.recantable(a.id)) {
      const R = GW.lines.blood.recant;
      top.unshift({ label: R.plead, fn: () => recant(a, "plead") });
      top.splice(1, 0, { label: R.threaten, fn: () => recant(a, "threaten") });
    }
    // out after the bell, the pair of you
    const cx = GW.say.ctx(a);
    if (cx.out && !done(b, "curfew")) {
      top.push({ label: "“We never saw each other.”", fn: () => curfewPact(a) });
      cruel.push({ label: "Threaten to report {him}", fn: () => curfewThreat(a) });
    }
    // they should be in a lesson
    if (cx.truant && !done(b, "truant")) {
      const name = GW.school.SUBJECT[cx.truant].name;
      ask.push({ label: "“Shouldn't you be in " + name + "?”", fn: () => truantAsk(a, cx) });
      kind.push({ label: "Promise you never saw {him}", fn: () => truantPact(a, cx) });
      cruel.push({ label: "Threaten to report {him} for skipping", fn: () => truantThreat(a, cx) });
    }
    // what a friend is good for
    const use = [];
    if (a.follow) {
      top.unshift({ label: "“That's all. Go on back.”", fn: () => sendBack(a) });
      if (cx.alone && !done(b, "press")) ask.push({ label: "Ask what {he}'s keeping from you", fn: () => press(a) });
    } else if (b.aff >= 1 && !done(b, "walk") && !a.seated && !GW.seat.current && !party.length) kind.push({ label: "Ask {him} to walk with you", fn: () => walk(a) });
    // the closest of friends, alone with you: someone this year would be better without
    {
      if (cx.alone && !done(b, "plot") && ((b.aff >= 7 && (b.trust || 0) >= 4) || b.complicit != null) && !(GW.state.blood.plots || []).some(p => p.with === a.id)) cruel.push({ label: "Talk about getting rid of someone", fn: () => plotWith(a) });
    }
    // they were promised to you: your friend has done the talking
    const pl = (GW.state.blood.plots || []).find(p => p.target === a.id && !GW.blood.isDead(p.with) && GW.state.day - p.day <= 4);
    if (pl && !a.follow && !party.length && !done(b, "lure")) top.unshift({ label: "“" + GW.cast.byId[pl.with].first + " said you'd walk with me.”", fn: () => {
      mark(a, "lure");
      speak(a, r.pick(GW.lines.blood.plot.come), () => { end(); GW.people.follow(a, 90); a.lured = { day: GW.state.day, seen: GW.blood.watchers([a.id]).students.slice(0, 6) }; GW.ui.hint(GW.say.gender(a.st.first + " comes with you. Lead {him} somewhere quiet.", a.st), 4); });
    } });
    // clear them out of here (to have the place to yourself)
    const wh = GW.school.where(a.st, GW.state.day, cx.blk);
    if (!a.follow && !done(b, "shoo") && (wh.act === "free" || wh.place !== cx.place)) {
      if (b.aff >= 3) kind.push({ label: "Ask {him} to leave you be for a while", fn: () => shoo(a, true) });
      cruel.push({ label: "Tell {him} to clear off (Nerve)", fn: () => shoo(a, false) });
    }
    const why = informWhy(a);
    if (why && !b.informed) cruel.push({ label: "Inform on {him} to the proctors", fn: () => inform(a, why) });
    const turn = [];
    return { ask, kind, cruel, flirtOk, favours, how: cooling ? null : how, cooling, top, use, turn };
  }
  // ---------- Plotting a death ----------
  function plotWith(a) {
    const st = a.st, b = api.bond(a.id), X = GW.lines.blood.plot, has = (t) => st.traits.indexOf(t) >= 0;
    mark(a, "plot");
    // who either of you would be glad to see gone
    const them = GW.cast.students.filter(o => !o.dead && o.id !== a.id && (GW.bonds.pair(a.id, o.id) <= -3 || (st.relations || []).some(x => x.id === o.id && x.kind === "rival") || (GW.state.bonds[o.id] && GW.state.bonds[o.id].met && GW.state.bonds[o.id].aff <= -4)));
    them.sort((p, q) => GW.bonds.pair(a.id, p.id) - GW.bonds.pair(a.id, q.id));
    speak(null, r.pick(X.open), () => {
      if (!them.length) return speak(a, r.pick(X.noOne), back(a));
      choose(them.slice(0, 3).map(o => ({ label: o.full, fn: () => {
        const f = (t) => GW.hearts.fill(t, st, o);
        speak(null, f(r.pick(X.name)), () => {
          const hate = GW.bonds.pair(a.id, o.id);
          const dark = has("cruel") || has("cunning") || has("reckless") || has("ambitious") || b.complicit != null;
          const yes = (dark && hate <= -2) || hate <= -6 || (b.complicit != null && b.aff >= 5);
          if (!yes) {
            shift(a, -4, { trust: -4 });
            GW.bonds.remember(a.id, "You asked {him} to help you kill " + o.first + ".");
            GW.bonds.note(a.id, "Knows you want " + o.first + " dead.");
            return speak(a, f(r.pick(has("pious") || has("kind") ? X.horror : X.no)), end);
          }
          (GW.state.blood.plots || (GW.state.blood.plots = [])).push({ with: a.id, target: o.id, day: GW.state.day });
          shift(a, 1, { trust: 2 });
          GW.bonds.remember(a.id, "You and {he} agreed " + o.first + " has to go.");
          speak(a, f(r.pick(X.yes)), () => speak(a, f(X.plan), () => { GW.ui.hint(f("Talk to {ofirst}: {o:he}'ll walk with you. And " + st.first + " will swear you were together."), 6); end(); }));
        });
      } })).concat([{ label: "“Forget I said anything.”", small: true, fn: () => speak(a, r.pick(X.forget), back(a)) }]));
    });
  }
  // ---------- Clearing someone out ----------
  function shoo(a, nicely) {
    const st = a.st, b = api.bond(a.id), X = GW.lines.say.shoo;
    mark(a, "shoo");
    const go = (line, after) => speak(a, r.pick(line), () => { after(); end(); GW.people.shoo(a, nicely ? 90 : 150); if (party.length) GW.ui.hint(st.first + " goes.", 2); });
    if (nicely) return speak(null, r.pick(X.ask), () => go(X.askYes, () => { if (b.aff < 6) shift(a, 0); }));
    // a hard stare and a harder word; fear helps, and so does your standing over them
    const has = (t) => st.traits.indexOf(t) >= 0;
    const c = check("nerve", st.skills.nerve + (has("proud") || has("reckless") ? 5 : 0) - (b.fear || 0) * 2 - (has("timid") ? 6 : 0));
    speak(null, r.pick(X.tell), () => {
      if (c.ok) return go(X.goes, () => { shift(a, -2, { fear: 2 }); GW.bonds.remember(a.id, "You ran {him} off like a dog."); GW.ui.hint(c.text, 2.5); });
      shift(a, -2);
      GW.bonds.remember(a.id, "You tried to run {him} off. {He} stayed.");
      speak(a, r.pick(X.stays), () => { GW.ui.hint(c.text, 2.5); back(a)(); });
    });
  }
  // ---------- Skipping lessons ----------
  const tfill = (t, cx) => t.replace(/\{lesson\}/g, GW.school.SUBJECT[cx.truant].name).replace("{d}", GW.state.day);
  function truantAsk(a, cx) {
    const X = GW.lines.say.truant, w = GW.school.where(a.st, GW.state.day, cx.blk);
    mark(a, "truantAsk");
    api.bond(a.id).asked.truantAsk = true;
    GW.bonds.note(a.id, tfill(X.note, cx));
    speak(null, tfill(X.ask, cx), () => speak(a, tfill(r.pick(cx.skipping && r() < 0.6 ? X.answer.back : w.loathes ? X.answer.loathe : X.answer.plain), cx), () => {
      if (w.loathes) GW.bonds.note(a.id, "Can't stand " + GW.school.SUBJECT[cx.truant].name + ". Skips it when {he} can.");
      back(a)();
    }));
  }
  function truantPact(a, cx) {
    const X = GW.lines.say.truant;
    mark(a, "truant");
    speak(null, X.promise, () => speak(a, r.pick(X.thanks), () => {
      shift(a, 1, { trust: 1 });
      GW.bonds.remember(a.id, "You kept quiet when {he} skipped " + GW.school.SUBJECT[cx.truant].name + ".");
      back(a)();
    }));
  }
  function truantThreat(a, cx) {
    const X = GW.lines.say.truant, st = a.st, b = api.bond(a.id);
    mark(a, "truant");
    const c = check("nerve", st.skills.nerve - b.fear * 2 + (cx.skipping ? 6 : 0), "threaten");
    speak(null, tfill(X.threat, cx), () => speak(a, r.pick(c.ok ? X.cowed : cx.skipping ? X.defyBack : X.defy), () => {
      if (c.ok) shift(a, -2, { fear: 2, trust: -2 }, c.text); else shift(a, -2, { trust: -1 }, c.text);
      GW.bonds.record("threaten", a.id);
      GW.bonds.remember(a.id, c.ok ? "Skipping a lesson. You held it over {him}." : "You threatened to report {him} for skipping. {He} shrugged.");
      back(a)();
    }));
  }

  // ---------- Keys and picks ----------
  function askPicks(a) {
    const st = a.st, b = api.bond(a.id), P = GW.lines.say.door.picks;
    b.picksAsked = true;
    const sly = st.traits.indexOf("cunning") >= 0 || st.traits.indexOf("reckless") >= 0 || st.traits.indexOf("watchful") >= 0 || st.traits.indexOf("cruel") >= 0;
    speak(null, GW.say.mine("picks", a), () => {
      if (sly && b.aff >= 3 && b.trust >= 1) { GW.state.picks = true; GW.state.picksKnown = true; return speak(a, r.pick(P.give), () => { GW.ui.toast("Lock picks", "Locked doors can be tried, with enough Guile"); back(a)(); }); }
      if (sly) return speak(a, r.pick(P.teach), back(a));
      speak(a, r.pick(P.no), () => { if (st.traits.indexOf("honest") >= 0 || st.traits.indexOf("pious") >= 0) shift(a, 0, { trust: -1 }); back(a)(); });
    });
  }
  function liftKey(a) {
    const st = a.st, K = GW.lines.say.door.key;
    mark(a, "key");
    const c = check("guile", st.skills.guile + (st.traits.indexOf("watchful") >= 0 ? 4 : 0) + party.length * 3 - (a.follow ? 3 : 0), "lift the key");
    if (c.ok) {
      GW.day.giveKey(a.id, 2);
      return speak(null, GW.say.sub(K.ok, st), () => { GW.ui.toast(GW.say.sub(K.toast, st), GW.say.sub(K.toastSub, st)); back(a)(); });
    }
    speak(a, r.pick(K.fail), () => {
      shift(a, -4, { trust: -5 }, c.text);
      GW.bonds.record("thief", a.id);
      GW.bonds.remember(a.id, K.note);
      end();
    });
  }

  // ---------- Out after the bell ----------
  function curfewPact(a) {
    const st = a.st, b = api.bond(a.id), C = GW.lines.say.curfewPact;
    mark(a, "curfew");
    const strict = (st.traits.indexOf("honest") >= 0 || st.traits.indexOf("pious") >= 0) && b.aff < 4;
    speak(null, C.ask, () => speak(a, r.pick(strict ? C.no : C.yes), () => {
      if (strict) GW.bonds.note(a.id, "Saw you out after curfew. Wouldn't promise to keep quiet.");
      else { shift(a, 0, { trust: 1 }); GW.bonds.remember(a.id, "Out after curfew together. You kept each other's secret."); }
      back(a)();
    }));
  }
  function curfewThreat(a) {
    const st = a.st, b = api.bond(a.id), C = GW.lines.say.curfewPact;
    mark(a, "curfew");
    const c = check("nerve", st.skills.nerve - b.fear * 2, "threaten");
    speak(null, C.threat, () => speak(a, r.pick(c.ok ? C.cowed : C.defy), () => {
      if (c.ok) shift(a, -2, { fear: 3, trust: -2 }, c.text); else shift(a, -2, { trust: -1 }, c.text);
      GW.bonds.record("threaten", a.id);
      GW.bonds.remember(a.id, c.ok ? "Out after curfew. You held it over {him}." : "Out after curfew. You threatened to report {him}; {he} laughed.");
      back(a)();
    }));
  }

  // ---------- What a friend is good for ----------
  // Walk with me: they follow you, wherever you choose to go, until the next bell or until you
  // send them back. What it's for is your affair: a quiet word, a kiss, a favour, or the other thing.
  // A near-stranger won't; and after the bell only someone who trusts you a great deal will.
  function willWalk(a, night) {
    const b = api.bond(a.id), tie = GW.hearts.tie(a.id), trust = b.trust || 0, late = night || GW.say.ctx(a).curfew;
    if (tie === "lover" || tie === "pact") return "close";
    if (b.fear >= 6 && b.aff > -6) return "afraid";
    // when people are dying, nobody walks off alone with someone they don't trust
    if (GW.schemes.level() >= 2 && trust < 4 && b.aff < 7) return null;
    if (late) {
      // out after the bell is a risk for them too: a friend will, and the reckless need less persuading
      const bold = a.st.traits.indexOf("reckless") >= 0 || a.st.traits.indexOf("cunning") >= 0;
      return (b.aff >= 4 && trust >= 2) || (bold && b.aff >= 2) ? "friend" : null;
    }
    if (b.aff >= 7 && trust >= 2) return "close";
    if ((b.aff >= 4 && trust >= 2) || (b.aff >= 3 && trust >= 4)) return "friend";
    return null;
  }
  api.willWalk = (a, late) => willWalk(a, late);
  function walk(a) {
    const st = a.st, W = GW.lines.say.walk, how = willWalk(a);
    mark(a, "walk");
    if (!how) return speak(null, r.pick(W.ask), () => speak(a, r.pick(api.bond(a.id).aff >= 2 ? W.notYet : W.no), back(a)));
    const seen = GW.blood.watchers([a.id]).students;
    speak(null, r.pick(W.ask), () => speak(a, r.pick(W.yes[how]), () => {
      end();
      GW.people.follow(a, how === "close" ? 150 : 75);
      a.lured = { day: GW.state.day, seen: seen.slice(0, 6) };
      GW.people.following.seen = seen.slice(0, 6);
      GW.bonds.note(a.id, W.note);
      GW.ui.hint(GW.say.gender(st.first + " is walking with you. Lead the way.\nTalk to {him} to send {him} back.", st), 5);
    }));
  }
  function sendBack(a) {
    speak(null, GW.lines.say.walk.dismiss, () => speak(a, r.pick(GW.lines.say.walk.bye), () => {
      // a walk together counts for something
      const b = api.bond(a.id);
      if (b.walkedDay !== GW.state.day) { b.walkedDay = GW.state.day; shift(a, 1, { trust: 1 }); GW.bonds.remember(a.id, "Walked with you a while."); }
      GW.people.release(a); a.lured = null; end();
    }));
  }
  // alone with you, and asked straight out: what are they not telling you?
  function press(a) {
    const st = a.st, b = api.bond(a.id), W = GW.lines.say.walk;
    mark(a, "press");
    if (GW.hearts.ownSecret(a, () => menu(a))) return;
    if (GW.say.openUp(a)) return askMatter(a);
    const rival = st.relations.find(x => x.kind === "rival" && !GW.blood.isDead(x.id));
    // (they only warn you of a plot against you if there is one: otherwise it's their own quarrel)
    const plot = rival && GW.state.blood.intent && GW.state.blood.intent.id === rival.id && GW.state.day >= GW.state.blood.intent.from;
    if (rival && b.aff >= 2) return speak(a, fill(W.tell[plot ? 0 : 2], st, GW.cast.byId[rival.id]), () => { shift(a, 0, { trust: 1 }); menu(a); });
    speak(a, W.tell[1], () => { shift(a, 0, { trust: 1 }); menu(a); });
  }
  function informWhy(a) {
    const b = api.bond(a.id), kn = GW.hearts.known(a.id);
    if (!b.met) return null;
    if (b.sawOutDay && GW.state.day - b.sawOutDay <= 1) return "curfew";
    if (b.sawTruant && GW.state.day - b.sawTruant <= 1) return "truant";
    if (b.aff < 2) return null;
    if (kn && !kn.exposed && kn.how === "confided") return "secret";
    if (GW.say.knowsMatter(a.id)) return "matter";
    if ((b.trust || 0) >= 4) return "trust";
    return null;
  }
  // a word to the proctors, behind a closed door
  function inform(a, why) {
    const st = a.st, b = api.bond(a.id), I = GW.lines.say.inform;
    const friends = b.aff >= 3 || st.relations.some(x => x.id === "me");
    b.informed = GW.state.day;
    const chance = GW.clamp((why === "curfew" || why === "truant" ? 0.55 : 0.35) - GW.state.skills.guile * 0.008 + (st.traits.indexOf("watchful") >= 0 || st.traits.indexOf("cunning") >= 0 ? 0.15 : 0), 0.08, 0.85);
    const found = Math.random() < chance;
    speak(null, I.ask, () => speak(null, fill(I.done.replace("{why}", I.why[why]), st) + " " + fill(found ? I.found : I.safe, st), () => {
      GW.state.merit += 5;
      GW.state.merits[st.id] = (GW.state.merits[st.id] || 0) - 8;
      GW.school.redraw && GW.school.redraw();
      GW.fx.play("coin");
      GW.ui.toast("+5 merit", GW.say.gender(st.first + " is marked down 8" + (found ? ". {He}'ll know it was you." : ""), st));
      GW.state.social.news.push({ day: GW.state.day, text: fill(found ? (friends ? I.newsFoundFriend : I.newsFound) : I.news, st), ids: [st.id] });
      // (a report to the proctors for merit: not the same as giving someone up to hang)
      if (found) { b.informFound = GW.state.day; GW.bonds.record("reported", a.id); } else GW.bonds.note(a.id, I.note);
      GW.bonds.remember(a.id, "You informed on {him} to the proctors.");
      GW.save();
      // (they don't know yet, either way: they'll hear by supper, or never)
      menu(a);
    }));
  }
  function askMatter(a) {
    const res = GW.say.askMatter(a);
    speak(a, res.text, () => {
      if (res.ok) {
        shift(a, res.last ? 1 : 0, { trust: res.last ? 2 : 1 });
        GW.bonds.note(a.id, (res.last ? "Told you all of it: " : "Told you about ") + res.tag + ".");
        GW.bonds.remember(a.id, "Told you about " + res.tag + ".");
      }
      back(a)();
    });
  }
  function recant(a, how) {
    const R = GW.lines.blood.recant;
    speak(null, GW.say.mine(how === "plead" ? "recant.plea" : "recant.threat", a), () => {
      const res = GW.blood.recant(a.id, how);
      if (!res) return menu(a);
      speak(a, res.say, () => {
        GW.ui.toast(res.ok ? a.st.first + " will take it back" : a.st.first + " won't take it back", (how === "plead" ? "Grace" : "Blade and Nerve") + ": " + res.odds + "% chance" + (!res.ok && how === "threaten" ? GW.say.gender(". {He}'ll tell the proctors you threatened {him}.", a.st) : ""));
        GW.save(); menu(a);
      });
    });
  }
  function options(a) {
    const g = groups(a);
    return [].concat(g.ask, g.kind, g.cruel, g.flirtOk ? [1] : [], g.favours, g.top, g.use);
  }
  function sub(a, list) {
    choose(list.concat([{ label: "Back", small: true, fn: () => menu(a) }]));
  }
  function menu(a) {
    const g = groups(a);
    const opts = [];
    if (g.ask.length) opts.push({ label: "Ask…", fn: () => sub(a, g.ask) });
    if (g.kind.length) opts.push({ label: "Be friendly…", fn: () => sub(a, g.kind) });
    if (g.cruel.length) opts.push({ label: "Be cruel…", fn: () => sub(a, g.cruel) });
    if (g.flirtOk) opts.push({ label: "Flirt", fn: () => flirt(a) });
    if (g.favours.length) opts.push({ label: "Ask a favour…", fn: () => sub(a, g.favours.map(k => ({ label: GW.bonds.FAVOURS[k].label, fn: () => g.how ? favour(a, k, g.how) : refused(a, k, g.cooling) }))) });
    opts.push(...g.use);
    opts.push(...g.top);
    const ev = everyone(a);
    if (ev.length) opts.push({ label: party.length > 1 ? "To all of them…" : "To them both…", fn: () => sub(a, ev) });
    opts.push({ label: "Take your leave", small: true, fn: () => speak(a, GW.say.bye(a, r), end) });
    choose(opts);
  }
  const pref = (st, act) => { const A = GW.lines.acts; return A[st.traits[0]][act] + 0.6 * A[st.traits[1]][act]; };
  const mark = (a, what) => { api.bond(a.id).asked[what] = true; };
  const back = (a) => () => { GW.save(); menu(a); };

  function flatter(a) {
    const st = a.st, b = api.bond(a.id);
    mark(a, "flatter");
    const recent = b.mem.some(m => (m.text === "You flattered {him}." || m.text === "You flattered them.") && GW.state.day - m.day < 3);
    const c = check("grace", st.skills.guile, "flatter");
    // (something true about them lands better than something you'd say to anyone)
    const mine = GW.say.you("flatter", a, r);
    const score = pref(st, "flatter") + (c.ok ? 1 : -1) + (recent ? -2 : 0) + (mine.apt ? 0.75 : 0);
    const band = score >= 2 ? "good" : score <= -1 ? "bad" : "ok";
    speak(null, mine.text, () => speak(a, GW.say.take("flatter", band, a, r, mine.apt), () => {
      shift(a, band === "good" ? 2 : band === "bad" ? -1 : score >= 0.5 ? 1 : 0, band === "bad" ? { trust: -1 } : null, c.text);
      GW.bonds.remember(a.id, "You flattered {him}.");
      aside(a, "flatter", band, back(a));
    }));
  }
  function confide(a) {
    const st = a.st, b = api.bond(a.id);
    mark(a, "confide");
    const i = (b.confided = (b.confided || 0) + 1) - 1;
    const p = pref(st, "confide");
    const sly = (st.traits.indexOf("cunning") >= 0 || st.traits.indexOf("cruel") >= 0 || b.aff < 0) && st.traits.indexOf("honest") < 0;
    const band = sly && p < 1.5 ? "bad" : p >= 1.5 || (p >= 0.5 && b.aff >= 2) ? "good" : "ok";
    const C = st.house === GW.cast.PLAYER_HOUSE && GW.lines.you.confideKin ? GW.lines.you.confideKin : GW.lines.you.confide;     // family already know the house is broke
    speak(null, C[i % C.length], () => speak(a, GW.say.take("confide", band, a, r), () => {
      shift(a, band === "good" ? 1 : 0, { trust: band === "good" ? 2 : band === "ok" ? 1 : 0 });
      GW.bonds.remember(a.id, "You confided in {him}.");
      // a secret told to the wrong person gets out (and so does one told in company)
      const loose = party.some(p => (p.st.traits.indexOf("cunning") >= 0 || p.st.traits.indexOf("cruel") >= 0 || api.bond(p.id).aff < 0) && p.st.traits.indexOf("honest") < 0);
      GW.bonds.secret(a.id, (sly && r() < 0.6) || (loose && r() < 0.7), i % GW.lines.you.confide.length);
      aside(a, "confide", band, back(a));
    }));
  }
  function gift(a, g, laced) {
    const st = a.st, G = GW.lines.gifts[g], b = api.bond(a.id);
    mark(a, "gift");
    // nobody eats what an enemy hands them
    if (laced && b.aff <= -3) return speak(null, GW.say.mine("gift." + g, a), () => speak(a, r.pick(GW.lines.blood.refuseFood), back(a)));
    GW.state.items[g]--;
    if (laced) GW.blood.poisonCake(a.id);
    const like = (G.likes[st.traits[0]] || 0) + 0.6 * (G.likes[st.traits[1]] || 0);
    const d = GW.clamp(Math.round(1 + like), -1, 3);
    // (“you remembered!” only if you'd learnt what they like)
    GW.say.flags.knew = st.traits.some(t => b.known.indexOf(t) >= 0 && (G.likes[t] || 0) > 0);
    const took = r.pick(GW.lines.take.gift[d >= 2 ? "good" : d >= 1 ? "ok" : "bad"], st);
    GW.say.flags.knew = false;
    speak(null, GW.say.mine("gift." + g, a), () => speak(a, took, () => {
      shift(a, d, d > 0 ? { trust: 1 } : null);
      GW.bonds.remember(a.id, "You gave {him} " + G.name + ".");
      GW.bonds.record("gift", a.id).deed.what = g;
      back(a)();
    }));
  }
  function mock(a) {
    const st = a.st, b = api.bond(a.id);
    mark(a, "mock");
    const p = pref(st, "mock");
    const c = check("guile", st.skills.grace, "mock");
    const hot = st.traits.indexOf("proud") >= 0 || st.traits.indexOf("cruel") >= 0 || st.house === "morrow";
    const band = p >= 0.8 && b.aff >= 3 ? "laugh" : hot ? "fury" : "hurt";
    // (a true thing cuts deeper, and so does an audience)
    const mine = GW.say.you("mock", a, r);
    speak(null, mine.text, () => speak(a, GW.say.take("mock", band, a, r, mine.apt), () => {
      if (band === "laugh") shift(a, 1, null, c.text);
      else shift(a, Math.max(-5, -2 + Math.min(0, Math.round(p * 0.6)) - (band === "fury" ? 1 : 0) - (mine.apt ? 1 : 0) - (party.length ? 1 : 0)), { fear: c.ok && st.traits.indexOf("timid") >= 0 ? 2 : c.ok ? 1 : 0, trust: -1 }, c.text);
      GW.bonds.remember(a.id, band === "laugh" ? "You traded insults. {He} enjoyed it." : party.length ? "You mocked {him} in front of " + party[0].st.first + "." : "You mocked {him}.");
      if (band !== "laugh") GW.bonds.record("mock", a.id);
      aside(a, "mock", band, back(a));
    }));
  }
  function threaten(a) {
    const st = a.st, b = api.bond(a.id);
    mark(a, "threaten");
    // (it's worse with nobody about, and worse again after the bell; friends at their shoulder stiffen them)
    const cx = GW.say.ctx(a), backed = party.some(p => { const t = tiesTo(p, st); return t === "friend" || t === "sweetheart" || t === "house"; });
    const c = check("nerve", st.skills.nerve - b.fear * 2 - (cx.alone ? 4 : 0) - (cx.out ? 3 : 0) + (backed ? 5 : 0), "threaten");
    speak(null, GW.say.you("threaten", a, r).text, () => speak(a, GW.say.take("threaten", c.ok ? "cowed" : "defy", a, r), () => {
      if (c.ok) shift(a, -2, { fear: 3 + (st.traits.indexOf("timid") >= 0 ? 2 : 0) + (cx.alone ? 1 : 0), trust: -2 }, c.text);
      else shift(a, -3, { trust: -2 }, c.text);
      GW.bonds.remember(a.id, c.ok ? "You threatened {him}. It worked." : "You threatened {him}. {He} laughed.");
      GW.bonds.record("threaten", a.id);
      aside(a, "threaten", c.ok ? "cowed" : "defy", back(a));
    }));
  }
  function flirt(a) {
    const st = a.st, b = api.bond(a.id);
    mark(a, "flirt");
    const taken = st.relations.some(x => x.kind === "sweetheart" && !GW.blood.isDead(x.id));
    const c = check("grace", 12, "flirt");
    // (not in front of people, if they're shy or proud; and the pious don't care for it in a crowd)
    const shy = party.length && (st.traits.indexOf("timid") >= 0 || st.traits.indexOf("proud") >= 0 || st.traits.indexOf("pious") >= 0);
    const score = pref(st, "flirt") + (c.ok ? 1 : -1) + (b.aff >= 4 ? 1 : 0) + (shy ? -1 : 0) + (!party.length && GW.say.ctx(a).night ? 0.5 : 0);
    const band = taken ? "spoken" : !GW.bonds.taste(st) ? "none" : score >= 1.5 ? "good" : score <= -1 ? "bad" : "ok";
    speak(null, GW.say.you("flirt", a, r).text, () => speak(a, r.pick(GW.lines.take.flirt[band]), () => {
      if (band === "good") shift(a, 1, { attr: 2 }, c.text);
      else if (band === "ok") shift(a, 0, { attr: 1 }, c.text);
      else if (band === "bad") shift(a, -1, null, c.text);
      if (band === "spoken" && b.aff >= 3) GW.bonds.note(a.id, "Has a secret sweetheart. Wouldn't say who.");
      GW.bonds.remember(a.id, band === "good" || band === "ok" ? "You flirted. {He} didn't mind." : "You flirted. It went nowhere.");
      GW.bonds.record("flirt", a.id);
      aside(a, "flirt", band, back(a));
    }));
  }
  function favour(a, kind, how) {
    const st = a.st;
    mark(a, "favour");
    speak(null, GW.lines.favour.ask[kind], () => speak(a, r.pick(how === "fear" ? GW.lines.favour.yesFear : GW.lines.favour.yes), () => {
      GW.bonds.grant(kind, st, how);
      GW.ui.toast(st.first + " agreed", GW.bonds.FAVOURS[kind].label.replace(/me/g, "you").replace(/I'm/g, "you're").replace(/^./, c => c.toLowerCase()));
      GW.bonds.remember(a.id, "Agreed to a favour for you.");
      back(a)();
    }));
  }

  // ---------- Blood ----------
  function challenge(a) {
    const st = a.st, b = api.bond(a.id), has = (t) => st.traits.indexOf(t) >= 0;
    mark(a, "duel");
    const yes = has("proud") || has("reckless") || has("cruel") || has("ambitious") || (!has("timid") && (st.skills.blade >= GW.state.skills.blade || r() < 0.5));
    speak(null, r.pick(GW.lines.blood.challenge), () => {
      if (!yes) {
        b.fear = GW.clamp((b.fear || 0) + 1, 0, 10); b.aff = GW.clamp(b.aff - 1, -10, 10);
        GW.bonds.remember(a.id, "Wouldn't face you in the ring.");
        return speak(a, r.pick(GW.lines.blood.duelNo), back(a));
      }
      speak(a, r.pick(GW.lines.blood.duelYes), () => { end(); GW.blood.duel(a, false); });
    });
  }
  function knife(a) {
    const w = GW.blood.watchers([a.id]);
    const seen = w.staff ? GW.lines.blood.watchStaff : w.students.length ? GW.lines.blood.watchSome.replace("{n}", w.students.length === 1 ? "Someone" : w.students.length + " people") : GW.lines.blood.watchNone;
    speak(null, GW.say.mine("knife", a) + " " + seen, () => choose([
      { label: "Stab {him}", fn: () => { end(); GW.blood.attack(a, { betray: !!a.follow }); } },
      { label: "Put it away. Not here.", small: true, fn: () => menu(a) },
    ]));
  }

  function refused(a, kind, cooling) {
    mark(a, "favour");
    speak(null, GW.lines.favour.ask[kind], () => speak(a, r.pick(cooling ? GW.lines.favour.later : GW.lines.favour.no), () => {
      if (!cooling) GW.bonds.remember(a.id, "Wouldn't do you a favour.");
      back(a)();
    }));
  }

  // ---------- When they come to you ----------
  const openers = {
    // something they're caught up in (schemes.js)
    scheme(a) { GW.schemes.approach(a); },
    // after an inquest that let you go: they have questions, and the truth is an option
    doubt(a) {
      const st = a.st, b = api.bond(a.id), X = GW.lines.blood.doubt, d = GW.blood.doubts(a);
      b.approached = GW.state.day;
      if (!d) return menu(a);
      (b.doubted || (b.doubted = {}))[d.c.id] = true;
      const V = GW.cast.byId[d.c.victim], f = (t) => fill(t.replace(/\{v\}/g, V.first), st);
      const has = (t) => st.traits.indexOf(t) >= 0;
      speak(a, f(r.pick(X[d.why])), () => choose([
        { label: "Tell {him} the truth", fn: () => speak(null, f(X.truth), () => {
          // who could hold it: someone already in it with you, or someone very close, or with a dark streak of their own
          const close = b.aff + (b.trust || 0) + (d.why === "alibi" ? 4 : 0) + (has("cruel") || has("cunning") || has("reckless") ? 3 : 0) - (has("pious") || has("kind") ? 3 : 0) - (d.why === "friend" ? 8 : 0);
          if (close >= 12 || (close >= 8 && r() < 0.5)) return speak(a, f(r.pick(X.bound)), () => {
            shift(a, 2, { trust: 3 });
            b.complicit = d.c.id;
            GW.bonds.remember(a.id, "You told {him} you killed " + V.first + ". {He} kept it.");
            back(a)();
          });
          shift(a, -6, { trust: -6, fear: 3 });
          GW.bonds.remember(a.id, "You told {him} you killed " + V.first + ".");
          speak(a, f(r.pick(X.sick)), () => {
            end();
            // (a liar for you risks their own neck by talking; a grieving friend doesn't care)
            if (r() < (d.why === "alibi" ? 0.35 : 0.8)) setTimeout(() => { GW.ui.toast(f(X.tells), ""); GW.blood.reopen(d.c.id, a.id); }, 400);
          });
        }) },
        { label: "Lie to {him} (Guile)", fn: () => speak(null, f(X.lie), () => {
          const c = check("guile", st.skills.guile + (d.why === "alibi" ? 8 : 0) + (has("watchful") ? 4 : 0));
          if (c.ok) return speak(a, f(r.pick(X.lieOk)), () => { shift(a, 0, { trust: -1 }); GW.ui.hint(c.text, 2.5); back(a)(); });
          shift(a, -3, { trust: -3 });
          GW.bonds.remember(a.id, "Lied to {his} face about " + V.first + ".");
          GW.bonds.note(a.id, "Thinks you killed " + V.first + ".");
          speak(a, f(r.pick(X.lieBad)), () => { GW.ui.hint(c.text, 2.5); end(); });
        }) },
        { label: "“You don't want to know.”", small: true, fn: () => speak(null, X.refuse, () => {
          shift(a, -1, { trust: -2, fear: 1 });
          speak(a, f(r.pick(X.refused[d.why])), end);
        }) },
      ]));
    },
    introduce(a) { if (api.bond(a.id).met) return api.start(a); meet(a, true); },
    // they came over with nothing much: to talk
    chat(a) {
      const b = api.bond(a.id), C = GW.lines.say.come;
      b.approached = GW.state.day;
      speak(a, r.pick(C.chat), () => {
        const h = GW.say.hint(a, r);
        if (h) return speak(a, h, () => { shift(a, 0, { trust: 1 }); menu(a); });
        shift(a, 1); passTime(a);
      });
    },
    // the day's news, from someone who likes telling it
    news(a) {
      const b = api.bond(a.id), C = GW.lines.say.come;
      b.approached = GW.state.day;
      const seen = GW.state.said.newsTold || (GW.state.said.newsTold = []);
      const item = GW.bonds.news(8).find(n => seen.indexOf(n.day + n.text) < 0 && (n.ids || []).indexOf(a.id) < 0);
      if (!item) return speak(a, r.pick(C.noNews), () => menu(a));
      seen.push(item.day + item.text); if (seen.length > 30) seen.shift();
      speak(a, r.pick(C.news), () => speak(a, item.text, () => { if (b.aff < 4) shift(a, 1); menu(a); }));
    },
    // you're near the top of the board, and they've noticed
    envy(a) {
      const b = api.bond(a.id), C = GW.lines.say.come, rk = GW.school.myRank();
      b.approached = GW.state.day;
      speak(a, r.pick(C.envy).replace("{rank}", ["", "First", "Second", "Third"][rk] || "High"), () => choose([
        { label: C.envyModest, fn: () => speak(a, r.pick(C.envyTake.modest), () => { shift(a, 1); menu(a); }) },
        { label: C.envyGloat, fn: () => speak(a, r.pick(C.envyTake.gloat), () => { shift(a, -1, { fear: 1 }); GW.bonds.remember(a.id, "You gloated about the board."); menu(a); }) },
      ]));
    },
    // some small thing they want of you
    request(a) {
      const st = a.st, b = api.bond(a.id), Q = GW.lines.say.come.requests;
      b.approached = GW.state.day;
      const rival = st.relations.find(x => x.kind === "rival" && !GW.blood.isDead(x.id));
      const kinds = (GW.say.held(null, st) ? ["notes"] : []).concat(["watch"], GW.state.items.cake > 0 ? ["food"] : [], rival ? ["side"] : []);
      const kind = kinds[Math.floor(r() * kinds.length)], R = Q[kind], o = rival && GW.cast.byId[rival.id];
      const f = (t) => kind === "side" ? fill(t, st, o) : t;
      speak(a, f(r.pick(R.ask)), () => choose([
        { label: kind === "food" ? "Give {him} a honey cake" : kind === "watch" ? "Keep watch (10 min)" : kind === "side" ? "Take {his} side against " + o.first : "Lend {him} your notes", fn: () => speak(null, R.yes, () => {
          const thanks = () => speak(a, f(r.pick(R.thanks)), () => { shift(a, 2, { trust: 1 }); GW.bonds.remember(a.id, "Asked you for a small thing. You did it."); menu(a); });
          if (kind === "food") GW.state.items.cake--;
          if (kind === "side") { const ob = api.bond(o.id); ob.aff = GW.clamp(ob.aff - 1, -10, 10); GW.bonds.remember(o.id, "You took " + st.first + "'s side against {him}."); }
          if (kind === "watch") {
            GW.day.skipTo((GW.state.minutes + 10) % 1440);
            if (r() < 0.15) return speak(null, R.caught, () => { GW.state.merit -= 2; GW.ui.toast("−2 merit", "Loitering"); thanks(); });
          }
          thanks();
        }) },
        { label: Q.no, small: true, fn: () => speak(a, r.pick(Q.refused), () => { shift(a, -1); GW.bonds.remember(a.id, "Asked you for a small thing. You said no."); menu(a); }) },
      ]));
    },
    challenge(a) {
      const b = api.bond(a.id);
      b.approached = GW.state.day;
      speak(a, r.pick(GW.lines.blood.challenged), () => choose([
        { label: "Accept the duel", fn: () => speak(null, GW.say.mine("duel.accept", a), () => { end(); GW.blood.duel(a, true); }) },
        { label: "Refuse the duel", small: true, fn: () => speak(null, GW.say.mine("duel.refuse", a), () => {
          GW.blood.duelDeclined(a.st);
          GW.bonds.record("humbled", a.id);
          GW.bonds.remember(a.id, "Challenged you. You wouldn't fight.");
          speak(a, r.pick(GW.lines.answerTake.walk), end);
        }) },
      ]));
    },
    ambush(a) {
      const st = a.st, A = GW.lines.blood.ambush;
      speak(a, r.pick(A.open), () => choose([
        { label: "Fight back", fn: () => { end(); fightBack(a); } },
        { label: "Run for it", fn: () => {
          const away = r() < 0.35 + GW.state.skills.nerve / 200;
          speak(null, away ? A.ranAway : A.caught, () => { end(); if (!away) fightBack(a); else if (GW.state.blood.intent) GW.state.blood.intent.from = GW.state.day + 1; });
        } },
      ]));
      void st;
    },
    taunt(a) {
      const st = a.st, b = api.bond(a.id);
      b.approached = GW.state.day;
      a.introduced = true;
      if (!b.met) { b.met = true; b.metDay = GW.state.day; }
      speak(a, r.pick(GW.lines.opener.taunt), () => {
        const A = GW.lines.answer, T = GW.lines.answerTake;
        const outcome = (win, kind, more, text) => {
          GW.bonds.remember(a.id, "Taunted you in front of everyone." + (win ? " You had the better of it." : ""));
          if (win) shift(a, more.aff || 0, more, text);
          else GW.ui.toast(st.first + " had the better of you", text || "");
          GW.bonds.record(win ? "stoodUp" : "humbled", a.id);
          speak(a, r.pick(T[kind + (win ? "Win" : "Lose")] || T.walk), end);
        };
        choose([
          { label: A.laugh.label, fn: () => speak(null, GW.say.mine("answer.laugh", a), () => { const c = check("grace", st.skills.guile); outcome(c.ok, "laugh", {}, c.text); }) },
          { label: A.wit.label, fn: () => speak(null, GW.say.mine("answer.wit", a), () => { const c = check("guile", st.skills.grace); outcome(c.ok, "wit", { aff: -1, fear: 1 }, c.text); }) },
          { label: A.menace.label, fn: () => speak(null, GW.say.mine("answer.menace", a), () => { const c = check("nerve", st.skills.nerve); outcome(c.ok, "menace", { fear: 3 }, c.text); }) },
          { label: A.walk.label, small: true, fn: () => speak(null, GW.say.mine("answer.walk", a), () => {
            GW.bonds.remember(a.id, "Taunted you. You walked away.");
            GW.bonds.record("humbled", a.id);
            speak(a, r.pick(T.walk), end);
          }) },
        ]);
      });
    },
    invite(a) {
      const b = api.bond(a.id);
      b.approached = GW.state.day;
      speak(a, r.pick(GW.lines.opener.invite), () => {
        const roll = r();
        if (roll < 0.4 && GW.state.items.cake < 3) {
          GW.state.items.cake = Math.min(3, GW.state.items.cake + 1);
          speak(a, GW.lines.invited[0], () => { shift(a, 1); GW.ui.toast("A honey cake", "For giving, or not"); menu(a); });
        } else if (roll < 0.75) speak(a, GW.lines.invited[1], () => { shift(a, 1); askOthers(a); });
        else speak(a, GW.lines.invited[2], () => { shift(a, 1); menu(a); });
      });
    },
    court(a) {
      const b = api.bond(a.id);
      b.approached = GW.state.day;
      speak(a, r.pick(GW.lines.opener.court), () => choose([
        { label: "“Gladly.”", fn: () => speak(null, "“Gladly.”", () => { shift(a, 1, { attr: 1 }); GW.bonds.remember(a.id, "Sought you out. You were glad of it."); menu(a); }) },
        { label: "“Not tonight.”", fn: () => speak(null, "“Not tonight.”", () => speak(a, "Oh. Of course. Another time.", () => { shift(a, 0, { attr: -1 }); menu(a); })) },
      ]));
    },
    appease(a) {
      const b = api.bond(a.id);
      b.approached = GW.state.day;
      const L = GW.lines.opener.appease, gives = GW.state.items.cake < 3 && r() < 0.5;
      speak(a, gives ? L[0] : L[1 + Math.floor(r() * (L.length - 1))], () => {
        if (gives) { GW.state.items.cake++; GW.ui.toast("A honey cake", "A peace offering"); }
        GW.bonds.remember(a.id, "Came to make peace with you.");
        menu(a);
      });
    },
  };
  // someone came for you: the struggle, then what you do with them
  function fightBack(a) {
    const st = a.st, me = GW.state.skills, A = GW.lines.blood.ambush;
    GW.setMode("lesson"); GW.ui.show("hud", false); GW.ui.setAct(null);
    GW.games.start("struggle", {
      defend: true, mine: (me.blade + me.nerve) / 2, theirs: (st.skills.blade + st.skills.nerve) / 2 + 6,
      title: "In the dark", sub: st.full, st, how: A.how,
      onDone: (score) => {
        GW.ui.show("hud", true);
        if (score >= 0.5) {
          GW.setMode("talk"); GW.ui.show("hud", false);
          api.active = a; GW.people.talking = a; GW.who.set([a.id]); GW.ui.show("talk", true);
          speak(null, A.won.replace(/\{h\}/g, st.first), () => choose([
            { label: "Let {him} run", fn: () => speak(null, GW.blood.ambushed(a, true, false), end) },
            { label: "Finish {him} off", fn: () => speak(null, GW.blood.ambushed(a, true, true), end) },
          ]));
        } else {
          const t = GW.blood.ambushed(a, false);
          if (GW.state.blood.wounds >= 2) return GW.blood.end("killed", null, st);
          GW.setMode("card");
          GW.ui.openCard("", A.lost.map(x => x.replace(/\{h\}/g, st.first)), { onEnd: () => GW.blood.infirmary() });
          void t;
        }
      },
    });
  }

  api.wants = function (a) {        // would this student come up to you, and why?
    const b = api.bond(a.id), st = a.st, has = (t) => st.traits.indexOf(t) >= 0;
    if (GW.blood.hunting(a)) return "ambush";
    if (GW.schemes.wants(a.id)) return "scheme";
    if (b.approached !== GW.state.day && GW.blood.doubts(a)) return "doubt";
    const hw = GW.hearts.wants(a);
    if (hw) return hw;
    if (b.approached === GW.state.day || b.day === GW.clock.wakingDay() && Object.keys(b.asked).length) return null;
    if (b.met && b.fear >= 6) return "appease";
    if (b.met && b.attr >= 5 && b.aff >= 2) return "court";
    if (b.met && b.aff >= 6) return "invite";
    if (b.met && b.aff <= -5 && (b.fear || 0) < 3 && (has("proud") || has("reckless") || has("ambitious") || has("cruel")) && GW.blood.canDuel(st) && GW.clock.blockIndex(GW.state.minutes) !== GW.school.B.curfew) return "challenge";
    if (b.aff <= -4 || ((has("cruel") || has("proud")) && b.aff <= 0) || (st.house === GW.cast.PLAYER_HOUSE && has("ambitious") && b.aff <= 1)) return b.fear >= 4 ? null : "taunt";
    // a stranger: in the first fortnight the outgoing come and say who they are (the shy, now and then);
    // later, the odd one still does
    if (!b.met) {
      const outgoing = has("cheerful") || has("charming") || has("kind") || has("reckless") || has("ambitious") || has("cunning") || has("proud") || has("pious");
      if (GW.state.day <= 14 ? outgoing || (st.id * 7 + GW.state.day) % 3 === 0 : (st.id * 7 + GW.state.day) % 4 === 0) return "introduce";
      return null;
    }
    // the ones who know you: the ambitious come to needle whoever's near the top of the board; friends
    // come over to talk, or to ask for some small thing; the talkative bring the day's news
    const mix = (st.id * 13 + GW.state.day * 7) % 6;
    if (has("ambitious") && b.aff <= 3 && b.aff >= -3 && mix < 3 && GW.state.day >= 3) { const rk = GW.school.myRank(); if (rk && rk <= 3) return "envy"; }
    if (b.aff >= 1) return mix === 0 || mix === 3 ? "request" : mix === 5 && b.aff < 3 ? null : mix === 1 ? "news" : "chat";
    if (b.aff >= -1 && (has("cheerful") || has("cunning") || has("watchful") || has("charming")) && mix < 2) return "news";
    return null;
  };

  // would they come and sit by you, with nothing in particular to say?
  api.mightJoin = function (a) {
    const b = api.bond(a.id), st = a.st, has = (t) => st.traits.indexOf(t) >= 0;
    if (b.approached === GW.state.day || (b.day === GW.clock.wakingDay() && Object.keys(b.asked).length) || (b.fear || 0) >= 5) return false;
    if (!b.met) return has("cheerful") || has("charming") || has("kind") || has("reckless") || (has("ambitious") && st.house !== GW.cast.PLAYER_HOUSE);
    return b.aff >= 1 && options(a).length > 0;
  };

  function askSelf(a) {
    const st = a.st, b = api.bond(a.id);
    b.asked.self = true;
    const next = st.traits.find(t => b.known.indexOf(t) < 0);
    // the timid and the watchful don't open up to strangers
    if (next && b.aff < 2 && (st.traits[0] === "timid" || st.traits[0] === "watchful" || st.traits[0] === "brooding") && b.known.length >= 1) {
      return speak(a, r.pick(GW.lines.selfDone), () => menu(a));
    }
    if (!next) { if (GW.hearts.ownSecret(a, () => menu(a))) return; return speak(a, r.pick(GW.lines.selfDone), () => menu(a)); }
    speak(a, GW.say.nth(GW.lines.self[next], st.selfLine, st), () => {
      learn(a.id, next);
      GW.ui.toast("You learn " + st.first + " is " + next + ".", "Written in your journal");
      const likes = ["proud", "charming", "cheerful", "kind", "reckless"].indexOf(st.traits[0]) >= 0;
      if (likes) shift(a, 1);
      GW.save();
      menu(a);
    });
  }

  function askOthers(a) {
    const st = a.st, b = api.bond(a.id);
    b.asked.others = true;
    if (b.aff <= -3) return speak(a, r.pick(GW.lines.gossip.none), () => menu(a));
    if (GW.hearts.gossipSecret(a, () => menu(a))) return;
    const G = GW.lines.gossip;
    // what can they tell you? their friends and rivals first, then other people's business
    const told = b.told || (b.told = []);
    const options = [];
    for (const rel of st.relations) {
      if (told.indexOf(rel.id) >= 0 || GW.blood.isDead(rel.id)) continue;
      if (rel.kind === "sweetheart" && b.aff < 4) continue;
      if (rel.kind === "rival" && b.aff < 0) continue;
      options.push({ kind: rel.kind, o: GW.cast.byId[rel.id] });
    }
    if (!options.length || r() < 0.3) {
      const others = GW.cast.students.filter(o => o.id !== st.id && !o.dead && told.indexOf("t" + o.id) < 0);
      const o = r.pick(others);
      const houseOk = o && o.house !== st.house && o.house !== GW.cast.PLAYER_HOUSE;
      if (o) options.unshift({ kind: r() < 0.7 || !houseOk ? "trait" : "house", o });
    }
    const pick = options[0];
    if (!pick) return speak(a, r.pick(G.none), () => menu(a));
    const o = pick.o;
    told.push(pick.kind === "trait" || pick.kind === "house" ? "t" + o.id : o.id);
    let text, learnt;
    if (pick.kind === "trait") {
      const t = o.traits[0];
      text = r.pick([].concat(G.trait[t]), st); learnt = () => { learn(o.id, t); note(o.id, st.first + " says " + o.first + " is " + t + "."); };
    } else if (pick.kind === "house") {
      text = r.pick(G.house); learnt = () => note(o.id, st.first + " warned you about the " + GW.cast.house(o).name + "s.");
    } else {
      text = r.pick(G[pick.kind]);
      learnt = () => {
        const what = pick.kind === "friend" ? "friends" : pick.kind === "rival" ? "rivals" : "secretly in love";
        note(a.id, (pick.kind === "sweetheart" ? "Secretly in love with " : pick.kind === "friend" ? "Friends with " : "Rivals with ") + o.full + ".");
        note(o.id, (pick.kind === "sweetheart" ? "Secretly in love with " : pick.kind === "friend" ? "Friends with " : "Rivals with ") + st.full + ".");
        if (what === "secretly in love") GW.ui.toast("A secret.", "Written in your journal");
      };
    }
    speak(a, fill(text, st, o), () => {
      learnt();
      if (!GW.ui.toastOn()) GW.ui.toast("Noted: " + o.full, "Written in your journal");
      GW.save();
      menu(a);
    });
  }

  function askAcademy(a) {
    const b = api.bond(a.id);
    b.asked.academy = true;
    const heard = GW.state.rumours;
    const all = GW.lines.rumours;
    let k = a.st.rumour % all.length, tries = 0;
    while (heard.indexOf(k) >= 0 && tries++ < all.length) k = (k + 1) % all.length;
    if (heard.indexOf(k) < 0) heard.push(k);
    speak(a, all[k], () => { GW.save(); menu(a); });
  }

  function passTime(a) {
    const st = a.st, b = api.bond(a.id);
    b.asked.small = true;
    speak(a, GW.say.small(a, r), () => {
      choose(STYLES.map(style => { const label = GW.say.replyLabel(style, r); return {
        label,
        fn: () => {
          const P = GW.lines.prefs;
          const score = P[st.traits[0]][style] + 0.6 * P[st.traits[1]][style] + (r() - 0.5) * 1.2;
          const band = score >= 1.1 ? "good" : score <= -0.8 ? "bad" : "ok";
          // what you say: the words on the button, if it had words on it, else a line in that manner
          speak(null, /^[“"]/.test(label) ? label : GW.say.sub(r.pick(GW.lines.smallSay[style]), st), () => speak(a, r.pick(GW.lines.smallReact[style][band]), () => {
            shift(a, band === "good" ? 1 : band === "bad" ? -1 : 0);
            GW.save();
            menu(a);
          }));
        },
      }; }));
    });
  }

  function end() {
    const a = api.active;
    soft(a);
    if (a) a.talkGesture = 0;
    for (const p of party) { p.talkGesture = 0; p.with = null; p.wait = Math.max(p.wait || 0, 1.5); }
    party = []; GW.people.party = party;
    api.active = null; GW.people.talking = null; GW.who.clear(); camFor = null;
    line = null; onTap = null; clearChoices();
    GW.ui.show("talk", false);
    // hand the camera back from where it is now, so it doesn't jump
    const p = GW.player.pos, c = GW.camera.position;
    GW.cam.yaw = Math.atan2(c.x - p.x, c.z - p.z);
    GW.cam.dist = GW.clamp(Math.hypot(c.x - p.x, c.z - p.z) + 1.5, 2.2, 7);
    GW.cam.pitch = 0.2;
    if (GW.seat.current) { GW.cam.snap(); GW.cam.dist = 4.2; GW.cam.pitch = 0.3; }      // still sat: back over your shoulder
    GW.save();
    if (api.onEnd) api.onEnd();
  }
  api.end = end;

  // ---------- Scenes: a conversation with no one in front of you (an inquest, a trial) ----------
  api.scene = function (o) {
    GW.setMode("talk"); GW.ui.setAct(null); GW.ui.show("hud", false); GW.people.clearBubbles();
    api.active = null; scene = true; sceneEnd = o && o.onEnd;
    // someone there in front of you (an event staged in the world): the camera frames them
    sceneWith = o && o.with && o.with.model ? o.with : null;
    if (o && o.plate && !sceneWith && GW.plates) GW.plates.show(o.plate);     // a painting, unless it's staged in front of you
    if (sceneWith) {
      camPos.copy(GW.camera.position);
      camLook.copy(GW.camera.getWorldDirection(want).multiplyScalar(4).add(GW.camera.position));
    }
    GW.who.set(o && o.cast ? o.cast : sceneWith && sceneWith.id != null ? [sceneWith.id] : []);
    GW.ui.show("talk", true);
  };
  api.say = (who, text, next) => speak(who, text, next);       // who: { title, sub, css } or null for you
  api.offer = (options) => choose(options);
  api.inScene = () => scene;
  api.closeScene = function () {
    if (sceneWith) {
      const p = GW.player.pos, c = GW.camera.position;
      GW.cam.yaw = Math.atan2(c.x - p.x, c.z - p.z); GW.cam.pitch = 0.2;
      GW.cam.dist = GW.clamp(Math.hypot(c.x - p.x, c.z - p.z) + 1.5, 2.2, 7);
      sceneWith.talkGesture = 0;
    }
    scene = false; sceneWith = null; line = null; onTap = null; clearChoices(); GW.who.clear();
    if (GW.plates) GW.plates.hide();
    GW.ui.show("talk", false);
    GW.setMode("play"); GW.ui.show("hud", true); GW.input.clear();
    const f = sceneEnd; sceneEnd = null;
    if (f) f();
  };

  // ---------- Each frame while talking ----------
  api.update = function (dt, camera) {
    const a = api.active || sceneWith;
    if (!a && !scene) return;
    if (line && line.shown < line.text.length) {
      const was = Math.floor(line.shown);
      line.shown = Math.min(line.text.length, line.shown + dt * 70);
      el["talk-text"].textContent = line.text.slice(0, Math.floor(line.shown));
      // a murmur in their voice as the words come (yours are thought, not said)
      if (line.who) for (let i = was; i < Math.floor(line.shown); i++) GW.music.voice(line.who.st || null, line.text[i]);
    }
    const typing = line && line.shown < line.text.length;
    if (line && !typing && line.auto && onTap) {
      line.wait -= dt;
      if (line.wait <= 0) { const f = onTap; onTap = null; autoing = true; try { f(); } finally { autoing = false; } }
    }
    el["talk-next"].style.visibility = !typing && onTap ? "visible" : "hidden";
    if (!a) { GW.cam.update(dt, camera); return; }        // a scene with no one in front of you: over your shoulder
    a.talkGesture = typing && line.who && (line.who === a || scene) ? 1 : 0;
    for (const p of party) p.talkGesture = typing && line.who === p ? 1 : 0;

    // step back to a speaking distance if you're nose to nose (the camera can't see past you)
    if (!GW.player.held && !a.seated) {
      const p = GW.player.pos, ex = p.x - a.pos.x, ez = p.z - a.pos.z, ed = Math.hypot(ex, ez);
      if (ed < 1.15 && ed > 1e-3) { const k = (1.15 - ed) * GW.ease(5, dt); p.x += ex / ed * k; p.z += ez / ed * k; GW.world.resolve(p, GW.player.radius); }
    }
    // the camera: over your shoulder, their face in the upper part of the screen
    const p = GW.player.pos, q = a.pos;
    let dx = q.x - p.x, dz = q.z - p.z;
    const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const h = 1.56 * (a.model.scale.y || 1) - (a.seated ? 0.46 : 0), sat = GW.player.held && GW.player.held.seatY ? 0.42 : 0;
    const tall = camera.aspect < 1;
    // (dz, -dx) points to your left as you face them: stand back and to that side
    const back = tall ? 2.3 : 1.7, side = tall ? 0.95 : 0.8;
    const cb = GW.world.cameraBounds;
    const place = (sd, bk) => {
      tmp.set(p.x - dx * bk + dz * side * sd, 0, p.z - dz * bk - dx * side * sd);
      const ox = tmp.x, oz = tmp.z;
      if (cb) { tmp.x = GW.clamp(tmp.x, cb.minX + 0.2, cb.maxX - 0.2); tmp.z = GW.clamp(tmp.z, cb.minZ + 0.2, cb.maxZ - 0.2); }
      GW.world.resolve(tmp, 0.4);
      return Math.hypot(tmp.x - ox, tmp.z - oz);
    };
    // whichever shoulder has room behind it (and stay on that side unless it's plainly worse)
    if (camFor !== a) { camFor = a; camSide = 1; if (place(1, back) > 0.3 && place(-1, back) < place(1, back) - 0.15) camSide = -1; }
    let off = place(camSide, back);
    if (off > 0.45) { const other = place(-camSide, back); if (other < off - 0.3) { camSide = -camSide; off = other; } else off = place(camSide, back); }
    if (off > 0.6) off = place(camSide, Math.max(0.9, back - off));      // backed against a wall: come in closer
    want.set(tmp.x, p.y + 1.66 - sat, tmp.z);
    const S = GW.seat.current;
    if (S && a.seated) {
      // sat side by side: look back at the two of you from across the board (or from in front of the bench)
      let fx = S.fx - S.x, fz = S.fz - S.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
      if (S.rise === "front") want.set(p.x * 0.4 + q.x * 0.6 + fx * 2.3, p.y + 1.5, p.z * 0.4 + q.z * 0.6 + fz * 2.3);
      // at a table (candles and plates in the way): from behind the bench, over your far shoulder
      else want.set(p.x - fx * 1.0 - dx * 1.15, p.y + 1.55, p.z - fz * 1.0 - dz * 1.15);
    }
    camPos.lerp(want, GW.ease(4, dt));
    // upright phone: aim a little to your side of their face, so they stand clear of
    // your shoulder. Sideways: aim past them, so they stand on the left, clear of the panel
    const aim = (tall ? -0.32 : 0.62) * camSide;   // along screen-right, (−dz, dx)
    if (S && a.seated) want.set(q.x * 0.75 + p.x * 0.25, q.y + h - (tall ? 0.5 : 0.2), q.z * 0.75 + p.z * 0.25);
    else want.set(q.x - dz * aim, q.y + h - (tall ? 0.5 : 0.2), q.z + dx * aim);
    camLook.lerp(want, GW.ease(5, dt));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  };
  // for hearts.js and director.js, which add to what you can say
  api.kit = { speak, choose, shift, check, menu, back, end, mark, done, fill, note, learn, rng: () => r };
  return api;
})();
