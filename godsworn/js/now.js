// now.js — the day at a glance. Tap the clock: what you should be doing and
// where, what's hanging over you and what to do about it, who's looking for
// you, the day's bells, and what's coming. Everything here is read from the
// rest of the game; nothing is decided here.
GW.now = (function () {
  const api = { open: false, onClose: null };
  const $ = (id) => document.getElementById(id);
  let box = null, body = null;

  function mk(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const hm = (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(Math.floor(m % 60)).padStart(2, "0");
  // "in 40 minutes", "in 2 hours"
  function inTime(mins) {
    mins = Math.max(0, Math.round(mins));
    if (mins < 5) return "any moment";
    if (mins < 60) return "in " + (Math.round(mins / 5) * 5) + " minutes";
    const h = Math.round(mins / 30) / 2;
    return "in " + (h === 1 ? "an hour" : h + " hours");
  }
  const ago = (d) => d === GW.state.day ? "today" : d === GW.state.day + 1 ? "tomorrow" : "in " + (d - GW.state.day) + " days";
  const placeName = (p) => (GW.school.PLACE_NAMES[p] || p);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function make() {
    box = mk("div", "screen hidden scroll"); box.id = "now";
    const panel = mk("div", "npanel");
    const head = mk("div", "nhead");
    head.appendChild(mk("div", "nday"));
    head.appendChild(mk("div", "ntime"));
    const x = mk("button", "round"); x.id = "btn-now-close"; x.setAttribute("aria-label", "Close"); x.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
    x.addEventListener("click", (e) => { e.stopPropagation(); api.close(); });
    head.appendChild(x);
    panel.appendChild(head);
    body = mk("div", "nbody");
    panel.appendChild(body);
    const foot = mk("div", "nfoot", "Tap the clock at any time to see this. Time stands still while you read.");
    panel.appendChild(foot);
    box.appendChild(panel);
    // a tap on the dark around the panel closes it too
    box.addEventListener("click", (e) => { if (e.target === box) api.close(); });
    document.body.appendChild(box);
  }

  function section(title, cls) {
    const s = mk("section", "nsec " + (cls || ""));
    s.appendChild(mk("h3", null, title));
    body.appendChild(s);
    return s;
  }
  // one line: a bold heading, a quieter "what to do"
  function item(sec, main, sub, tone, glyph) {
    const r = mk("div", "nitem " + (tone || ""));
    r.appendChild(mk("span", "nglyph", glyph || "•"));
    const t = mk("div", "ntext");
    t.appendChild(mk("b", null, main));
    if (sub) t.appendChild(mk("i", null, sub));
    r.appendChild(t);
    sec.appendChild(r);
    return r;
  }

  // ---------- what you should be doing ----------
  function nowPart() {
    const S = GW.school, t = S.task(), m = GW.state.minutes, blk = GW.clock.blockIndex(m);
    const sec = section("Now", "nnow");
    let sub = "";
    if (t.lesson) {
      const since = m - GW.BELLS[blk].at;
      sub = since > S.LATE ? "You're late: go now, and you can still sit it (the doors shut " + inTime(S.SHUT - since) + ")."
        : "Follow the ▼ marker to " + placeName(t.place) + ", then tap to take your place. On time until " + hm(GW.BELLS[blk].at + S.LATE) + ".";
    } else if (t.place === "room") sub = GW.world.current.id === "room" ? "You're in your room. Sleep in your bed to end the day." : "The proctors walk the quad after curfew. Follow the ▼ marker to your room, and sleep to end the day.";
    else if (/trial/i.test(t.text)) sub = "The whole year is gathering in the quad. Follow the ▼ marker.";
    else if (/hall is serving/i.test(t.text)) sub = "Eat in the Great Hall if you like: sit at a table and others may join you.";
    else if (/own/i.test(t.text)) sub = "Walk, talk, study in the library, practise in the yard, or sit a while to let time pass.";
    item(sec, t.text.replace(/^Next: /, "Next: "), sub, t.urgent ? "urgent" : "", t.urgent ? "!" : "◆");
    // the next bell
    const next = GW.BELLS[(blk + 1) % GW.BELLS.length];
    let until = next.at - m; if (until < 0) until += 1440;
    sec.appendChild(mk("div", "nbell", "The " + next.name.toLowerCase() + " bell " + inTime(until) + " · " + next.note));
  }

  // ---------- what's hanging over you ----------
  function dangers() {
    const out = [], bl = GW.state.blood, W = GW.lines.blood.status;
    if (bl) {
      const by = (id) => GW.cast.byId[id];
      if (bl.bloody) out.push([W.blood, "Anyone who sees you will remember it. Wash at the stand in your room before you're seen.", "bad"]);
      if (bl.knifeBloody && bl.knife === "carried") out.push([W.knife, "If a proctor stops you, they'll find it. Wash it, put it in your trunk, or slip it under someone else's door.", "bad"]);
      // an inquest coming, and who's said what
      const p = (bl.pending || []).filter(q => q.kind === "inquest" && !q.live).sort((a, b) => a.at - b.at)[0];
      const told = GW.blood.toldLine();
      if (told) {
        const at = p ? p.at - (GW.state.day * 1440 + GW.state.minutes) : 0;
        const c = p && GW.blood.caseOf(p.caseId);
        const talkers1 = c ? c.witnesses.filter(w => w.reported && !w.recanted && !GW.blood.isDead(w.id)).map(w => by(w.id)) : [], talkers = talkers1.map(s => s.first);
        const ring = c && c.how === "ring" && c.accident;
        out.push([told, (p ? "The Provost sits " + inTime(at) + ". " : "") + (ring ? "If it's ruled misadventure, it's over for good. " : "") + (talkers.length ? "Find " + talkers.join(" or ") + " before then and ask " + (talkers.length === 1 ? GW.say.pro(talkers1[0]).him : "them") + " to take it back, or frighten " + (talkers.length === 1 ? GW.say.pro(talkers1[0]).him : "them") + " into it." : "Keep your story straight: where you were matters."), "bad"]);
      }
      // witnesses still making up their minds
      for (const c of bl.cases || []) {
        if (c.by !== "me" || c.closed) continue;
        for (const w of c.witnesses) {
          if (w.done || GW.blood.isDead(w.id)) continue;
          const st = by(w.id);
          out.push([st.full + " saw what you did", GW.say.pro(st).He + "'ll decide by the next bell whether to go to the proctors. A word now (or a threat) may settle it.", "bad"]);
        }
      }
      if (bl.suspicion >= 30) out.push([W.heat, "Be where you're meant to be, and keep away from the dead for a while. It cools with time.", "warn"]);
      if (bl.warned && bl.intent && !GW.blood.isDead(bl.intent.id)) {
        const h = by(bl.intent.id);
        out.push([W.hunted + ": " + h.first, "Stay where there are other people. " + GW.say.pro(h).He + "'ll only come for you alone.", "warn"]);
      }
    }
    // promises you owe
    const hs = GW.state.hearts;
    if (hs && hs.pacts) for (const id in hs.pacts) {
      const q = hs.pacts[id].ask, st = GW.cast.byId[id];
      if (!q || !st) continue;
      const t = GW.cast.byId[q.target];
      out.push([st.first + " is waiting on you", cap(GW.hearts.fill(GW.lines.hearts.askLine[q.kind], t)) + ", by day " + q.due + " (" + ago(q.due) + "). Refuse " + GW.say.pro(st).him + " twice and the oath is broken.", "warn"]);
    }
    if (hs && hs.lover != null && hs.jealous >= 2 && !GW.blood.isDead(hs.lover)) out.push([GW.cast.byId[hs.lover].first + " is jealous", "Spend some time alone with " + GW.say.pro(GW.cast.byId[hs.lover]).him + " before it sours.", "warn"]);
    return out;
  }

  // ---------- who's on your side ----------
  function favours() {
    const out = [];
    for (const k of ["vouch", "cover", "watch"]) {
      const f = GW.bonds.favour(k);
      if (!f) continue;
      const st = GW.cast.byId[f.id];
      const what = k === "vouch" ? "will vouch for you if you're caught out after curfew" + (f.until > GW.state.day ? " (until day " + f.until + ")" : " (today)")
        : k === "cover" ? "will answer your name at roll call today" : "is keeping watch for proctors tonight";
      out.push([st.first + " " + what, ""]);
    }
    return out;
  }

  // ---------- who's looking for you ----------
  const WANT = {
    scheme: ["has something they need to talk to you about", "warn"],
    jealous: ["wants a word, and isn't happy", "warn"],
    appease: ["is frightened of you and wants to make peace", ""],
    court: ["is sweet on you", "good"],
    invite: ["wants your company", "good"],
    request: ["wants to ask you for something", ""],
    challenge: ["wants to fight you", "bad"],
    taunt: ["has something nasty to say to you", "warn"],
  };
  function lookingFor() {
    const day = GW.state.day, blk = GW.clock.blockIndex(GW.state.minutes), out = [];
    let strangers = 0;
    for (const st of GW.cast.students) {
      if (st.dead) continue;
      const b = GW.talk.bond(st.id);
      if (!b.met) { strangers++; }
      let k = null;
      try { k = GW.talk.wants({ id: st.id, st }); } catch (e) { k = null; }
      if (!k || !WANT[k] || k === "jealous") continue;                 // (a jealous lover is under "hanging over you")
      if (k === "taunt" && !(b.met && b.aff <= -4)) continue;         // only a real enemy, not every sharp elbow in your house
      const w = GW.school.where(st, day, blk);
      out.push({ st, k, where: w.place === "gone" ? "" : w.place === GW.world.current.id ? "here" : placeName(w.place) });
    }
    const order = ["jealous", "challenge", "court", "invite", "request", "appease", "taunt"];
    out.sort((a, b) => (a.where === "here" ? 0 : 1) - (b.where === "here" ? 0 : 1) || order.indexOf(a.k) - order.indexOf(b.k));
    return { out: out.slice(0, 5), more: Math.max(0, out.length - 5), strangers };
  }

  // ---------- the day's bells ----------
  function today() {
    const S = GW.school, day = GW.state.day, blk = GW.clock.blockIndex(GW.state.minutes);
    const sec = section("Today's bells", "nday-list");
    const list = mk("div", "nbells");
    GW.BELLS.forEach((b, i) => {
      const l = S.myLesson(day, i), att = S.attended(day, i);
      let what = b.note, tag = "";
      if (l) { const s = S.SUBJECT[l]; what = s.name + " · " + placeName(s.place); }
      if (GW.year.isTrial(day, i)) what = "The trial · the quad";
      if (i === B().curfew) what = "Curfew · be in your room";
      if (l) tag = att === "done" ? "done" : att === "late" ? "late" : att === "covered" ? "covered" : att === "absent" ? "missed" : i === blk ? "now" : i < blk && blk !== B().curfew ? "" : "";
      else if (i === blk) tag = "now";
      const r = mk("div", "nrow" + (i === blk ? " cur" : i < blk ? " past" : "") + (l ? " lesson" : ""));
      r.appendChild(mk("span", "nat", hm(b.at)));
      r.appendChild(mk("span", "nname", b.name));
      r.appendChild(mk("span", "nwhat", what));
      if (tag) r.appendChild(mk("span", "ntag " + tag, tag));
      list.appendChild(r);
    });
    sec.appendChild(list);
  }
  const B = () => GW.school.B;

  // ---------- what's coming ----------
  function coming() {
    const day = GW.state.day, out = [], Y = GW.year;
    let trial = day; while (trial <= Y.DAYS && !Y.trialDay(trial)) trial++;
    if (trial <= Y.DAYS) {
      const n = Math.ceil(trial / Y.TERM), done = Y.trialDone(trial);
      const word = ["first", "second", "third"][n - 1] || "next";
      if (!done) out.push(["The " + word + " trial: day " + trial + " (" + ago(trial) + ")", n < 3 ? "At the afternoon bell, in the quad. At dawn after it, the bottom " + Y.CULL + " of the Standing are sent home." : "The last of the year. At dawn after it, the heirs are named."]);
    }
    const board = GW.state.board || {}, order = board.order || [], rank = order.indexOf("me") + 1;
    // (no rank to speak of until a lesson has been marked)
    if (rank && GW.state.day >= 3) {
      const n = order.length, safe = n - Y.CULL;
      out.push(["You stand " + GW.day.ordinal(rank) + " of " + n, rank > safe ? "That's in the cull. Lessons done well and on time are the surest way up." : rank > safe - 4 ? "Close to the cull line (" + GW.day.ordinal(safe) + "). Don't miss lessons." : "Comfortably clear of the cull, for now."]);
    }
    return out;
  }

  // for the clock: the worst of it, and how much more there is
  api.dangers = function () { try { return dangers(); } catch (e) { return []; } };

  api.build = function () {
    if (!box) make();
    const day = GW.state.day;
    box.querySelector(".nday").textContent = "Day " + day + " of " + GW.year.DAYS + " · " + cap(GW.year.TERMS[GW.year.term(day) - 1]);
    box.querySelector(".ntime").textContent = GW.clock.label() + " · " + ($("clock-place").textContent || "");
    body.textContent = "";
    nowPart();
    const d = dangers();
    if (d.length) { const s = section("Hanging over you", "nwarn"); for (const [a, b, tone] of d) item(s, a, b, tone, tone === "bad" ? "✦" : "!"); }
    const lf = lookingFor();
    if (lf.out.length || lf.strangers) {
      const s = section("Looking for you", "nlook");
      for (const r of lf.out) item(s, r.st.full + " " + WANT[r.k][0], r.where ? (r.where === "here" ? "Here, now." : "Likely in " + r.where + " just now.") : "", WANT[r.k][1], "☻");
      if (lf.more) s.appendChild(mk("div", "nmore", "…and " + lf.more + " more."));
      if (lf.strangers && day <= 14) s.appendChild(mk("div", "nmore", lf.strangers + " of your year you haven't met yet. Most will come and say who they are; you can also just walk up to them."));
    }
    const f = favours();
    if (f.length) { const s = section("On your side", "nside"); for (const [a, b] of f) item(s, a, b, "good", "✓"); }
    today();
    const c = coming();
    if (c.length) { const s = section("Coming", "ncoming"); for (const [a, b] of c) item(s, a, b, "", "◇"); }
  };
  api.show = function () {
    api.build();
    box.classList.remove("hidden");
    box.scrollTop = 0;
    api.open = true;
    GW.fx.play("page");
  };
  api.close = function () {
    if (!api.open) return;
    box.classList.add("hidden");
    api.open = false;
    if (api.onClose) api.onClose();
  };
  return api;
})();
