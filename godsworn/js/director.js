// ============================================================
// director.js — the year's events: feasts, trials, funerals, confessions
// ============================================================
// At some bells the Director draws a card: something that happens to you,
// chosen from what's true right now. A feast every sixth day; the Provost's
// trials; a funeral the day after a body is found; a confession, a love
// letter, a sworn friend asking a favour, a witness wanting their price, a
// lover telling tales, a fight in the dark. Each waits until you're free
// (not in a lesson, a conversation or a scene), and goes stale if you're
// busy too long.

GW.director = (function () {
  const api = {};
  const S = () => GW.state.director;
  const L = () => GW.lines.director;
  const by = (id) => GW.cast.byId[id];
  const alive = (id) => !!by(id) && !by(id).dead;
  const bond = (id) => GW.talk.bond(id);
  const has = (st, t) => st.traits.indexOf(t) >= 0;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v) => GW.clamp(v, -10, 10);
  const B = () => GW.school.B;
  const now = () => GW.state.day * 1440 + GW.state.minutes;
  const T = () => GW.talk;
  const met = () => GW.cast.students.filter(st => !st.dead && GW.state.bonds[st.id] && GW.state.bonds[st.id].met);
  const speaker = (st) => ({ id: st.id, title: st.full, sub: "House " + GW.cast.house(st).name, css: GW.cast.house(st).css });
  const fill = (t, st, o) => GW.hearts.fill(t, st, o);
  function news(text, ids) { GW.state.social.news.push({ day: GW.state.day, text, ids: ids || [] }); }
  // whoever was put in front of you for this, back to their evening
  let staged = [];
  function done() { T().closeScene(); for (const id of staged) GW.people.unstage(id); staged = []; GW.save(); }
  // an ending that walks you off somewhere: the scene closes, the screen fades, and the time it took passes
  const away = (mins) => () => { done(); GW.day.behindFade(() => GW.day.skipTo((GW.state.minutes + mins) % 1440)); };
  // someone comes to find you: behind a short fade they're there, a step in front of you
  const spot = new THREE.Vector3();
  // who: the one who comes to you, or [them, and whoever they speak of] (shown as cards too)
  function face(who, then) {
    const [st, ...also] = [].concat(who);
    GW.day.behindFade(() => {
      const p = GW.player.pos;
      let yaw = GW.player.yaw;
      // in front of you, or wherever there's room
      for (let k = 0; k < 8; k++) {
        spot.set(p.x + Math.sin(yaw) * 1.5, 0, p.z + Math.cos(yaw) * 1.5);
        GW.world.resolve(spot, 0.3);
        if (Math.hypot(spot.x - p.x, spot.z - p.z) > 1.2) break;
        yaw += Math.PI / 4;
      }
      GW.player.yaw = Math.atan2(spot.x - p.x, spot.z - p.z);
      GW.people.stage(st.id, spot.x, spot.z, Math.atan2(p.x - spot.x, p.z - spot.z));
      staged.push(st.id);
      GW.cam.snap();
    }, () => { T().scene({ with: GW.people.actor(st.id), cast: [st.id].concat(also.map(o => o.id)) }); then(); });
  }

  api.init = function () { GW.state.director = Object.assign({ last: {}, queue: [], funerals: [] }, GW.state.director || {}); };
  api.queue = function (kind, data, at, life) {
    const t = at || now();
    S().queue.push({ kind, data: data || {}, at: t, until: t + (life || 24 * 60) });
  };
  // for events.js
  api.kit = { face: (w, t) => face(w, t), done: () => done(), away: (m) => away(m), news: (t, ids) => news(t, ids), fill: (t, st, o) => fill(t, st, o), speaker: (st) => speaker(st), met: () => met(), alive, by, bond, pick, clamp };
  api.funeral = function (victim, caseId) { if (S()) S().funerals.push({ victim, caseId, due: GW.state.day + 1 }); };
  const cool = (kind, days) => !(S().last[kind] !== undefined && GW.state.day - S().last[kind] < days);

  // ---------- At each bell: what might happen ----------
  api.onBell = function (block) {
    const s = S(), d = GW.state.day;
    if (!s) return;
    GW.hearts.checkAsks();
    prune();
    // what the calendar brings
    if (block === B().dusk) {
      s.funerals = s.funerals.filter(f => {
        if (d < f.due) return true;
        if (d === f.due && by(f.victim) && by(f.victim).dead && !GW.blood.sentHome(by(f.victim).dead) && by(f.victim).dead.how !== "hanged") api.queue("funeral", f, now(), 150);
        return false;
      });
      if (d % 6 === 0 && s.last.feast !== d) api.queue("feast", {}, now() + 20, 150);
    }
    if (block === B().midday && d >= 3 && d % 5 === 3 && s.last.trial !== d) api.queue("trial", {}, now() + 10, 120);
    if (s.queue.length >= 2) return;
    // and what might happen anyway
    const deck = [];
    const add = (kind, w, data) => { if (w > 0 && cool(kind, COOL[kind])) deck.push({ kind, w, data }); };
    if (block === B().dawn || block === B().midday) { add("letter", admirer() ? 2 : 0); add("ask", askable() ? 2 : 0); }
    if (block === B().midday || block === B().evening) add("price", priced() ? 3 : 0);
    if (block === B().evening) {
      add("pillow", GW.hearts.lover() != null && alive(GW.hearts.lover()) ? 2 : 0);
      add("confession", confessor() ? 2 : 0);
      add("brawl", brawlers() ? 1 : 0);
    }
    // and the smaller things (events.js): each knows when and where it can happen, and to whom
    for (const k in EXTRA) { const e = EXTRA[k]; if (!cool(k, e.cool || 3)) continue; const data = e.when(block, d); if (data) deck.push({ kind: k, w: e.w || 1, data }); }
    if (!deck.length || Math.random() > 0.6) return;
    let x = Math.random() * deck.reduce((n, c) => n + c.w, 0);
    for (const c of deck) { x -= c.w; if (x <= 0) { api.queue(c.kind, c.data, now() + 15, 180); s.last[c.kind] = d; break; } }
  };
  const COOL = { letter: 4, ask: 3, price: 2, pillow: 3, confession: 3, brawl: 4 };
  // more events, added from outside: { when(block, day) → data or null, ok(data) → still true?, play(data), w, cool }
  const EXTRA = {};
  api.extend = function (kind, e) { EXTRA[kind] = e; };
  // (for tests: queue one of them now, if it can happen at this bell)
  api.test = function (kind, block) { const e = EXTRA[kind], data = e && e.when(block, GW.state.day); if (!data) return "no data"; api.queue(kind, data); return JSON.stringify(data); };

  // Some things happen in a particular place: a feast in the hall, the Provost's trial and a
  // funeral in the quad, a fight in the cloister. Nobody is fetched to them. The bell (or a
  // shout) says where, the line under the clock says so too, and they wait for you to come;
  // if you don't, they go on without you, and that has its own cost.
  const WHERE = { feast: "hall", trial: "quad", funeral: "quad", brawl: "quad" };
  const CALL = {
    feast: ["The feast bell", "Supper in the Great Hall is a feast tonight"],
    trial: ["The Provost's trial", "The year is gathering in the quad"],
    funeral: ["A funeral", "The year is gathering at the Tally Stone in the quad"],
  };
  const MISSED = {
    trial() { GW.state.merit -= 2; GW.ui.toast("−2 merit", "Absent from the Provost's trial"); },
    funeral(f) {
      const V = by(f.victim);
      if (!V) return;
      for (const x of V.relations) if ((x.kind === "friend" || x.kind === "sweetheart") && alive(x.id) && bond(x.id).met) { bond(x.id).aff = clamp(bond(x.id).aff - 1); GW.bonds.remember(x.id, "You weren't at " + V.first + "'s funeral."); }
    },
    brawl(d) {
      const x = d && d.a != null ? d : brawlers();
      if (!x || !alive(x.a) || !alive(x.b)) return;
      S().brawled.push(x.a + ":" + x.b);
      news(fill(L().brawlNews, by(x.b), by(x.a)), [x.a, x.b]);
    },
  };
  function prune() {
    const s = S(), t = now();
    s.queue = s.queue.filter(q => {
      if (q.until > t) return true;
      if (WHERE[q.kind] && MISSED[q.kind] && (q.told || q.kind === "brawl")) MISSED[q.kind](q.data);
      return false;
    });
  }
  // somewhere you're wanted: for the line under the clock
  api.calling = function () {
    const s = S();
    if (!s) return null;
    const t = now(), q = s.queue.find(q => q.told && !(q.at > t) && q.until > t && CALL[q.kind]);
    if (!q) return null;
    return { place: WHERE[q.kind], text: CALL[q.kind][0] + " · " + GW.school.PLACE_NAMES[WHERE[q.kind]] + " · now", urgent: true };
  };

  // ---------- Each frame: play one when you're free ----------
  api.update = function () {
    const s = S();
    if (!s || !s.queue.length || GW.mode() !== "play" || GW.ui.cardOpen() || GW.talk.active || GW.talk.inScene()) return;
    const bl = GW.state.blood;
    if (bl && bl.pending.some(p => !(p.at > now()))) return;      // the proctors first
    const t = now();
    prune();
    const here = GW.world.current.id;
    let q = null;
    for (const x of s.queue) {
      if (x.at > t) continue;
      if (WHERE[x.kind] && WHERE[x.kind] !== here) {
        // not here: say where it is, once, and wait
        if (!x.told && CALL[x.kind]) { x.told = true; GW.ui.toast(CALL[x.kind][0], CALL[x.kind][1]); GW.fx.play("bell", { n: 2, f: 196 }); }
        continue;
      }
      q = x; break;
    }
    if (!q) return;
    // nothing social at night but a betrayal's news
    if (GW.clock.blockIndex(GW.state.minutes) === B().curfew && q.kind !== "betrayal") return;
    s.queue.splice(s.queue.indexOf(q), 1);
    s.last[q.kind] = GW.state.day;
    if (EXTRA[q.kind]) { if (!EXTRA[q.kind].ok || EXTRA[q.kind].ok(q.data)) EXTRA[q.kind].play(q.data); return; }
    CARDS[q.kind](q.data);
  };

  // a summons somewhere, behind a fade; with gather, the year stands round in a crowd
  // facing whatever it is (a point a few steps in front of you)
  function go(place, x, z, yaw, then, gather) {
    const from = GW.world.current.id;
    GW.day.behindFade(() => {
      if (from !== place) GW.day.arrive(place, from, null);
      GW.player.place(x, z, yaw); GW.cam.snap();
      if (gather) crowd(x, z, yaw, gather);
    }, then);
  }
  function crowd(px, pz, yaw, n) {
    const fx = px + Math.sin(yaw) * 3, fz = pz + Math.cos(yaw) * 3;          // the focus: three steps in front of you
    const back = Math.atan2(px - fx, pz - fz);                              // from the focus, the way to you
    const here = GW.people.actors.filter(a => a.model && !(a.hidden > 0) && !a.staged).map(a => a.id);
    const pool = here.concat(GW.blood.alive().map(st => st.id).filter(id => here.indexOf(id) < 0));
    const spot = new THREE.Vector3();
    GW.cam.dist = Math.max(GW.cam.dist, 7); GW.cam.pitch = Math.max(GW.cam.pitch, 0.32);
    let k = 0;
    for (const id of pool) {
      if (k >= n) break;
      // two rows in an arc round the focus, across from you, so you see them over it
      const row = k < 7 ? 0 : 1, i = row ? k - 7 : k, m = row ? 6 : 7;
      const ang = back + Math.PI + (i - (m - 1) / 2) * (row ? 0.4 : 0.4);
      const R = row ? 4.4 : 3.1;
      spot.set(fx + Math.sin(ang) * R, 0, fz + Math.cos(ang) * R);
      GW.world.resolve(spot, 0.3);
      k++;
      if (Math.hypot(spot.x - px, spot.z - pz) < 0.9) continue;
      GW.people.stage(id, spot.x, spot.z, Math.atan2(fx - spot.x, fz - spot.z));
      staged.push(id);
    }
  }

  // ---------- Who could ----------
  function admirer() {
    const H = GW.state.hearts;
    return met().filter(st => { const b = bond(st.id); return (b.attr || 0) >= 4 && b.aff >= 2 && H.lover !== st.id && H.exes.indexOf(st.id) < 0 && !b.wrote && GW.bonds.taste(st); })[0] || null;
  }
  function askable() {
    const P = GW.state.hearts.pacts;
    for (const id in P) if (!P[id].ask && alive(+id) && by(id).relations.some(x => x.kind === "rival" && alive(x.id))) return +id;
    return null;
  }
  function priced() {
    const d = GW.state.day;
    return GW.blood.silentWitnesses().filter(x => !(x.w.priced >= 0 && d - x.w.priced < 3) && x.w.priced !== 999)[0] || null;
  }
  function confessor() {
    const H = GW.state.hearts;
    // one of the year's killers, who trusts you
    for (const c of GW.state.blood.cases) {
      if (typeof c.by !== "number" || !alive(c.by) || (c.closed && c.verdict !== "open") || !c.found) continue;
      const b = GW.state.bonds[c.by];
      if (b && b.met && ((b.trust || 0) >= 2 || b.aff >= 5) && !(H.known[c.by] && H.known[c.by].kind === "murder")) return { id: c.by, caseId: c.id };
    }
    // or someone who trusts you with their own secret
    const st = met().find(st => { const b = bond(st.id); return (b.trust || 0) >= 4 && b.aff >= 4 && !H.known[st.id]; });
    return st ? { id: st.id } : null;
  }
  // any of the year's bullies and one of their rivals, not the same two every time
  function brawlers() {
    const seen = S().brawled || (S().brawled = []), all = [];
    for (const a of GW.cast.students) {
      if (a.dead || !(has(a, "cruel") || has(a, "reckless"))) continue;
      for (const x of a.relations) if (x.kind === "rival" && alive(x.id)) all.push({ a: a.id, b: x.id });
    }
    if (!all.length) return null;
    const fresh = all.filter(p => seen.indexOf(p.a + ":" + p.b) < 0);
    return pick(fresh.length ? fresh : all);
  }

  // ---------- The cards ----------
  const CARDS = {
    // a feast in the Great Hall
    feast() {
      const name = L().feasts[Math.floor(GW.state.day / 6) % L().feasts.length];
      go("hall", 1.6, 2, Math.PI, () => {
        T().scene({ plate: "feast" });
        const STEWARD = { title: name, sub: "the Great Hall, at dusk", css: "#c9a35a" };
        T().say(STEWARD, L().feastOpen, () => {
          const H = GW.state.hearts;
          let fav = [H.lover].concat(Object.keys(H.pacts).map(Number)).find(id => id != null && alive(id));
          if (fav === undefined) fav = met().sort((p, q) => bond(q.id).aff - bond(p.id).aff).map(s => s.id).find(id => bond(id).aff >= 4);
          const opts = [{ label: "Toast your house", fn: () => {
            GW.state.merit += 2;
            for (const st of met()) if (st.house === GW.cast.PLAYER_HOUSE) bond(st.id).aff = clamp(bond(st.id).aff + 1);
            T().say(null, L().toastHouse, () => T().say(STEWARD, L().toastHouseAfter + "  +2 merit.", done));
          } }];
          if (fav != null) opts.push({ label: "Toast " + by(fav).first, fn: () => {
            const b = bond(fav); b.aff = clamp(b.aff + 2); b.trust = clamp((b.trust || 0) + 1);
            if (H.lover === fav) H.jealous = Math.max(0, H.jealous - 1);
            news(fill(L().toastNews, by(fav)), [fav]);
            T().say(null, fill(L().toastFriend, by(fav)), () => T().say(speaker(by(fav)), fill(pick(L().toastReply), by(fav)), done));
          } });
          if (GW.state.blood.poison > 0) opts.push({ label: "Poison someone's cup…", fn: () => {
            const marks = met().sort((p, q) => bond(p.id).aff - bond(q.id).aff).slice(0, 5);
            T().offer(marks.map(st => ({ label: st.full, fn: () => { GW.blood.poisonCup(st.id); T().say(null, fill(L().laced, st), done); } }))
              .concat([{ label: "Not tonight", small: true, fn: () => T().say(null, L().headDown, done) }]));
          } });
          opts.push({ label: "Eat, and keep your head down", small: true, fn: () => T().say(null, L().headDown, done) });
          T().offer(opts);
        });
      });
      news(name + ": " + L().feastNews);
    },
    // the Provost's trial: a test of one skill, in front of the year
    trial() {
      const k = GW.cast.SKILLS[Math.floor(GW.state.day / 5) % GW.cast.SKILLS.length], TR = L().trials[k];
      go("quad", -2, 6, Math.PI, () => {
        T().scene({ plate: "provost" });
        const PROVOST = { title: "The Provost's trial", sub: TR.name, css: "#c9a35a" };
        T().say(PROVOST, TR.open, () => T().offer([
          { label: "Step forward (" + GW.school.SKILL_NAMES[k] + ")", fn: () => {
            const c = GW.talk.kit.check(k, 16 + GW.state.day * 1.2);
            GW.state.merit += c.ok ? 6 : -3;
            GW.bonds.record(c.ok ? "stoodUp" : "humbled", null);
            T().say(PROVOST, (c.ok ? TR.win : TR.lose) + "  (" + c.text + ") " + (c.ok ? "+6 merit." : "−3 merit."), done);
          } },
          { label: "Stay in the crowd", small: true, fn: () => T().say(null, L().trialHide, done) },
        ]));
      }, 13);
    },
    // the day after a body is found
    funeral(f) {
      const V = by(f.victim), c = GW.blood.caseOf(f.caseId), mine = V.dead && V.dead.by === "me";
      const friends = V.relations.filter(x => (x.kind === "friend" || x.kind === "sweetheart") && alive(x.id)).map(x => x.id);
      go("quad", -4.2, 10.4, Math.PI * 0.85, () => {
        T().scene({ cast: [V.id], plate: "funeral" });
        const CHAPLAIN = { title: "The Chaplain", sub: "at the Tally Stone", css: "#9a8f80" };
        T().say(CHAPLAIN, fill(L().funeralOpen, V), () => T().offer([
          { label: "Speak for " + V.first + " (Grace)", fn: () => {
            const nerve = mine ? GW.talk.kit.check("nerve", 22) : { ok: true };
            if (!nerve.ok) {
              if (c) c.faltered = true;
              return T().say(null, fill(L().falter, V) + "  (" + nerve.text + ")", done);
            }
            const g = GW.talk.kit.check("grace", 18);
            if (g.ok) for (const id of friends) bond(id).aff = clamp(bond(id).aff + 2);
            T().say(null, fill(g.ok ? L().eulogy : L().eulogyFlat, V) + "  (" + g.text + ")", done);
          } },
          { label: "Stand at the back", fn: () => T().say(null, fill(L().back, V), done) },
          { label: "Leave early", small: true, fn: () => { for (const id of friends) bond(id).aff = clamp(bond(id).aff - 1); T().say(null, fill(L().leave, V), away(10)); } },
        ]));
      }, 12);
      news(fill(L().funeralNews, V), [V.id]);
    },
    // someone tells you what they did
    confession() {
      const x = confessor();
      if (!x) return;
      const st = by(x.id), H = GW.state.hearts;
      if (!x.caseId) {
        return face(st, () => T().say(speaker(st), fill(GW.lines.hearts.secrets[GW.hearts.secretOf(st.id)].own, st), () => { GW.hearts.learn(st.id, "confessed"); bond(st.id).trust = clamp((bond(st.id).trust || 0) + 1); done(); }));
      }
      const V = by(GW.blood.caseOf(x.caseId).victim);
      face([st, V], () => T().say(speaker(st), fill(pick(L().confessMurder), st, V), () => T().offer([
        { label: "Keep it to yourself", fn: () => {
          GW.hearts.learn(st.id, "confessed", "murder", { caseId: x.caseId });
          const b = bond(st.id); b.trust = clamp((b.trust || 0) + 3); b.aff = clamp(b.aff + 2);
          T().say(null, L().keepIt, done);
        } },
        { label: "Go to the proctors", fn: () => {
          GW.blood.hangFor(x.caseId, st.id);
          GW.state.merit += 4;
          GW.bonds.record("informed", st.id);
          news(fill(L().informedNews, st, V), [st.id]);
          T().say(null, fill(L().informed, st) + "  +4 merit.", away(30));
        } },
        { label: fill("Swear to keep {him} safe", st), small: true, fn: () => {
          GW.hearts.learn(st.id, "confessed", "murder", { caseId: x.caseId });
          if (Object.keys(H.pacts).length < 2) { H.pacts[st.id] = { day: GW.state.day, refused: 0, ask: null }; H.mine[st.id] = true; GW.bonds.note(st.id, GW.lines.hearts.notePact); }
          const b = bond(st.id); b.trust = clamp((b.trust || 0) + 4); b.aff = clamp(b.aff + 3);
          T().say(null, L().protect, done);
        } },
      ])));
    },
    // a letter under your door
    letter() {
      const st = admirer();
      if (!st) return;
      const b = bond(st.id);
      b.wrote = GW.state.day; b.attr = Math.min(10, (b.attr || 0) + 1);
      GW.bonds.note(st.id, L().noteLetter);
      GW.setMode("card");
      GW.ui.openCard("A letter", [fill(pick(L().letter), st), L().letterAfter], { plate: "letter", onEnd: () => { GW.setMode("play"); GW.save(); } });
    },
    // a sworn friend wants something
    ask() {
      const id = askable();
      if (id == null) return;
      const st = by(id), P = GW.state.hearts.pacts[id];
      const rival = by(pick(st.relations.filter(x => x.kind === "rival" && alive(x.id))).id);
      const kill = (has(st, "cruel") || has(st, "ambitious")) && GW.bonds.pair(st.id, rival.id) <= -7 && Math.random() < 0.5;
      const q = { kind: kill ? "kill" : "humble", target: rival.id, day: GW.state.day, due: GW.state.day + (kill ? 5 : 3) };
      face([st, rival], () => T().say(speaker(st), fill(kill ? pick(L().askKill) : pick(L().askHumble), st, rival), () => T().offer([
        { label: "“Consider it done.”", fn: () => { q.deed = GW.state.social.nextDeed; P.ask = q; T().say(null, L().askYes, done); } },
        { label: "“No.”", small: true, fn: () => {
          P.refused++; bond(id).trust = clamp((bond(id).trust || 0) - 2);
          GW.bonds.remember(id, GW.lines.hearts.memAskFailed);
          if (P.refused >= 2) GW.hearts.endPact(id);         // twice is an answer
          T().say(speaker(st), fill(pick(L().askRefused), st), done);
        } },
      ])));
    },
    // a witness who kept quiet wants paying for it
    price() {
      const x = priced();
      if (!x) return;
      const st = by(x.w.id), V = by(x.c.victim), H = GW.state.hearts;
      const opts = [
        { label: fill("Give {him} what {he} wants (−5 merit)", st), fn: () => {
          GW.state.merit -= 5; GW.state.merits[st.id] = (GW.state.merits[st.id] || 0) + 5;
          x.w.priced = GW.state.day;
          T().say(speaker(st), fill(pick(L().pricePaid), st), done);
        } },
        { label: fill("Threaten {him} (Nerve)", st), fn: () => {
          const c = GW.talk.kit.check("nerve", st.skills.nerve + 5);
          if (c.ok) { bond(st.id).fear = 9; x.w.priced = 999; return T().say(speaker(st), fill(pick(L().priceCowed), st) + "  (" + c.text + ")", done); }
          GW.blood.report(x.c.id, st.id);
          T().say(speaker(st), fill(pick(L().priceDefied), st) + "  (" + c.text + ")", done);
        } },
      ];
      if (H.known[st.id] && !H.known[st.id].exposed) opts.push({ label: fill("Remind {him} of {his} own secret", st), fn: () => {
        x.w.priced = 999; H.levers[st.id] = GW.state.day;
        T().say(null, L().priceSecret + " " + GW.hearts.tell(st.id), () => T().say(speaker(st), fill(pick(L().priceCowed), st), done));
      } });
      face([st, V], () => T().say(speaker(st), fill(pick(L().priceOpen), st, V), () => T().offer(opts)));
    },
    // your lover, telling tales
    pillow() {
      const id = GW.hearts.lover(), H = GW.state.hearts;
      if (id == null || !alive(id)) return;           // it ended (or they did) before the evening came
      const st = by(id);
      const pool = st.relations.map(x => x.id).concat(GW.cast.students.map(s => s.id)).filter(o => o !== id && alive(o) && !H.known[o]);
      if (!pool.length) return;
      const o = by(pool[0]);
      face([st, o], () => T().say(speaker(st), fill(pick(L().pillow), st, o) + " " + fill(GW.lines.hearts.secrets[GW.hearts.secretOf(o.id)].tell, o), () => { GW.hearts.learn(o.id, "lover"); done(); }));
    },
    // a fight in the dark, and what you do about it
    brawl() {
      const x = brawlers();
      if (!x) return;
      S().brawled.push(x.a + ":" + x.b);
      const A = by(x.a), Bv = by(x.b);
      // a shout from the cloister: you come round the corner and there they are, against the wall
      const from = GW.world.current.id, wz = -7;
      GW.day.behindFade(() => {
        if (from !== "quad") GW.day.arrive("quad", from, null);
        GW.player.place(-16.6, wz + 1.6, Math.atan2(-3.3, -1.6));
        const b = GW.people.stage(Bv.id, -20.35, wz, Math.PI / 2, { pose: "behind" });
        GW.people.stage(A.id, -19.72, wz + 0.05, -Math.PI / 2, { pose: "spar", gesture: 1, look: b.pos });
        b.staged.look = GW.people.actor(A.id).pos;
        staged.push(A.id, Bv.id);
        GW.cam.snap();
      }, () => { T().scene({ with: GW.people.actor(Bv.id), cast: [A.id, Bv.id] }); brawlOn(A, Bv); });
    },
  };
  function brawlOn(A, Bv) {
      T().say(null, fill(pick(L().brawlOpen), A, Bv), () => T().offer([
        { label: "Step in (Blade)", fn: () => {
          const c = GW.talk.kit.check("blade", A.skills.blade);
          const bb = bond(Bv.id), ba = bond(A.id);
          bb.aff = clamp(bb.aff + (c.ok ? 4 : 2)); bb.trust = clamp((bb.trust || 0) + 2);
          ba.aff = clamp(ba.aff - (c.ok ? 4 : 3));
          if (!bb.met) { bb.met = true; bb.metDay = GW.state.day; }
          GW.bonds.record("rescued", Bv.id);
          GW.bonds.remember(Bv.id, L().memRescued);
          GW.bonds.remember(A.id, L().memStopped);
          T().say(null, fill(c.ok ? L().brawlWon : L().brawlLost, A, Bv) + "  (" + c.text + ")", done);
        } },
        // or take a side: the stronger one's
        { label: "Join in on " + A.first + "'s side (Blade)", fn: () => {
          const c = GW.talk.kit.check("blade", Bv.skills.blade);
          const bb = bond(Bv.id), ba = bond(A.id);
          bb.aff = clamp(bb.aff - 5); bb.trust = clamp((bb.trust || 0) - 4); bb.fear = GW.clamp((bb.fear || 0) + (c.ok ? 3 : 1), 0, 10);
          ba.aff = clamp(ba.aff + 3); ba.trust = clamp((ba.trust || 0) + 2);
          if (!bb.met) { bb.met = true; bb.metDay = GW.state.day; }
          if (!ba.met) { ba.met = true; ba.metDay = GW.state.day; }
          GW.bonds.record("threaten", Bv.id);
          GW.bonds.remember(Bv.id, L().memJoined.replace("{a}", A.first).replace("{b}", Bv.first));
          GW.bonds.remember(A.id, L().memJoinedA.replace("{b}", Bv.first));
          GW.hearts.learn(A.id, "saw", "assault", { victim: Bv.id });
          news(fill(L().brawlNews, Bv, A), [A.id, Bv.id]);
          const after = () => {
            // with a knife on you, and nobody but the two of them in the dark
            if (GW.state.blood.knife !== "carried") return done();
            T().offer([
              { label: "Draw your knife on " + Bv.first, fn: () => {
                // you're in it together now: A won't be telling the proctors much
                ba.aff = Math.max(ba.aff, 8); ba.trust = Math.max(ba.trust || 0, 5);
                done();
                const v = GW.people.actor(Bv.id);
                if (v) GW.blood.attack(v, { weak: 5 });
              } },
              { label: "Leave it there", small: true, fn: done },
            ]);
          };
          T().say(null, fill(c.ok ? L().joinWon : L().joinLost, A, Bv) + "  (" + c.text + ")", after);
        } },
        { label: "Watch without being seen", fn: () => {
          GW.hearts.learn(A.id, "saw", "assault", { victim: Bv.id });
          const k = Math.min(A.id, Bv.id) + ":" + Math.max(A.id, Bv.id);
          GW.state.social.pairs[k] = GW.clamp(GW.bonds.pair(A.id, Bv.id) - 3, -10, 10);
          news(fill(L().brawlNews, Bv, A), [A.id, Bv.id]);
          T().say(null, fill(L().brawlWatched, A, Bv), done);
        } },
        { label: "Walk away", small: true, fn: () => T().say(null, L().brawlLeft, away(10)) },
      ]));
  }
  Object.assign(CARDS, {
    // someone sold you
    betrayal(d) {
      const st = by(d.id);
      GW.setMode("card");
      GW.ui.openCard("Betrayed", [fill(d.testified ? L().betrayedTestified : L().betrayedSold, st)], { plate: "betrayed", onEnd: () => { GW.setMode("play"); GW.save(); } });
    },
  });
  api.CARDS = CARDS;
  api.go = go;
  return api;
})();
