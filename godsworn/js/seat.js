// ============================================================
// seat.js — sitting down: at the hall tables, the library desks, the quad benches
// ============================================================
// GW.seat: find a free seat near you, sit in it, eat if it's a mealtime in the
//          hall, sit a while and let the hour go by, and stand up again (the
//          stick does that too). people.js sends someone to sit by you now and then.

GW.seat = (function () {
  const api = { current: null, waiting: false };
  let held = null, place = null, ateKey = null, eatT = 0, hinted = false;

  // every seat in this place (the same objects people.js plans with)
  const lists = new Map();
  api.list = function () {
    const P = GW.world.current;
    if (!P || !P.spots) return [];
    let out = lists.get(P);
    if (out && out.spots === P.spots) return out;
    const set = new Set();
    for (const k in P.spots) for (const s of P.spots[k]) if (s && s.seat) set.add(s);
    out = [...set]; out.spots = P.spots;
    lists.set(P, out);
    return out;
  };
  const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // someone sat in it, or on the way to it
  api.taken = function (s) {
    if (s === api.current) return true;
    for (const a of GW.people.actors) {
      if (a.goal === s || (a.plan && a.plan.spot === s && !a.leaving && !a.join) || near(a.pos, s) < 0.45) return true;
    }
    return false;
  };
  // the nearest free seat you could sit down in from where you stand
  api.near = function (pos) {
    if (api.current) return null;
    let best = null, bd = 1.05;
    for (const s of api.list()) {
      const d = near(pos, s);
      if (d < bd && !api.taken(s)) { bd = d; best = s; }
    }
    return best;
  };
  // a free seat next to yours, for someone to come and sit in
  api.beside = function () {
    const c = api.current;
    if (!c) return null;
    const fx = c.fx - c.x, fz = c.fz - c.z, fl = Math.hypot(fx, fz) || 1;
    let best = null, bs = 1e9;
    for (const s of api.list()) {
      if (s === c) continue;
      const d = near(s, c);
      if (d > 1.6 || api.taken(s)) continue;
      const sx = s.fx - s.x, sz = s.fz - s.z, same = (sx * fx + sz * fz) / ((Math.hypot(sx, sz) || 1) * fl) > 0.8;
      const score = d + (same ? 0 : 0.9);
      if (score < bs) { bs = score; best = s; }
    }
    return best;
  };

  api.sit = function (s) {
    if (!s) return;
    GW.player.hold(s.kind === "desk" ? "write" : "sit", s);
    held = GW.player.held; place = GW.world.current.id;
    api.current = s; api.waiting = false;
    GW.fx.play("sit");
    GW.people.satDown();
    if (!hinted) { hinted = true; GW.ui.hint("Sitting. Push the stick to get up.", 4); }
  };
  api.stand = function () {
    const s = api.current;
    if (!s) return;
    api.current = null; api.waiting = false; held = null; eatT = 0;
    GW.player.hold(null);
    // up and out from the table (or forward off a bench in the open)
    const fx = s.fx - s.x, fz = s.fz - s.z, fl = Math.hypot(fx, fz) || 1, k = s.rise === "front" ? 0.6 : -0.6;
    GW.player.place(s.x + fx / fl * k, s.z + fz / fl * k, GW.player.yaw);
    GW.world.resolve(GW.player.pos, GW.player.radius);
    GW.fx.play("sit");
  };

  // a meal in the hall, and you haven't had it yet
  const mealKey = () => GW.state.day + ":" + GW.clock.blockIndex(GW.state.minutes);
  api.canEat = () => !!api.current && GW.world.current.id === "hall" && api.current.kind === "seat" && GW.day.mealtime() && ateKey !== mealKey() && eatT <= 0;
  api.eat = function () {
    if (!api.canEat()) return;
    ateKey = mealKey(); eatT = 3.2;
    GW.state.meals = (GW.state.meals || 0) + 1;
    held.pose = "write";                    // forearms on the board
    GW.fx.play("eat");
    const B = GW.school.B, b = GW.clock.blockIndex(GW.state.minutes);
    const L = GW.lines.meal, r = GW.rng((GW.state.day * 31 + b) >>> 0);
    const dish = b === B.dawn ? r.pick(L.dawn) : b === B.midday ? r.pick(L.midday) : r.pick(L.dusk);
    GW.ui.toast(dish[0], dish[1]);
    // whoever is next to you passes a remark
    const next = GW.people.actors.filter(a => a.seated && a.model && !(a.hidden > 0) && near(a.pos, GW.player.pos) < 1.7);
    if (next.length) {
      const a = next[Math.floor(Math.random() * next.length)];
      setTimeout(() => { if (GW.mode() === "play") GW.people.say(a, r.pick(L.talk), 3.4); }, 1400);
    }
    // the meal takes a quarter of an hour, and the table goes on around you
    api.begin({ minutes: 15, pose: "sit", stop: "Leave the table", done: () => {}, event: GW.idle.meal(), eventAt: 4 + Math.random() * 8 });
  };
  // sit a while: the clock runs on until you do something
  let waited = 0, waitAt = 30;
  api.wait = function () { if (api.current) { api.waiting = true; waited = 0; waitAt = 18 + Math.random() * 30; lastMin = GW.state.minutes; GW.ui.hint("You sit a while and let the hour go by.\nTouch anything to stop.", 3); } };
  api.rate = () => api.work ? 22 : api.waiting ? 14 : 1;

  // ---------- Something you sit and do for a while (reading in the library) ----------
  // The clock runs on while you do it, in front of you; the stick or the button stops it early; a
  // bell ends it; and now and then something happens partway through (o.event, called once)
  //   o: { minutes, pose, stop: label, done(fraction, bell), event(resume) or null, eventAt }
  api.work = null;
  let lastMin = 0;
  api.begin = function (o) {
    if (!api.current) return false;
    api.work = Object.assign({ left: o.minutes, total: o.minutes }, o);
    api.waiting = false; lastMin = GW.state.minutes;
    if (held && o.pose) held.pose = o.pose;
    return true;
  };
  api.finish = function (bell) {
    const w = api.work;
    if (!w) return;
    api.work = null;
    if (held) held.pose = api.current && api.current.kind === "desk" ? "write" : "sit";
    w.done(1 - Math.max(0, w.left) / w.total, bell || null);
  };

  // what the two buttons say while you sit: [main, alt]
  api.labels = function (person, thing) {
    const talk = person ? (GW.talk.bond(person.id).met ? "Talk to " + person.st.first : "Talk") : null;
    const eat = api.canEat() ? "Eat" : null;
    const rest = api.waiting ? "Stop waiting" : "Sit a while";
    if (api.work) return [api.work.stop, null];
    if (talk) return [talk, eat || rest];          // (the stick gets you up)
    if (eat) return [eat, "Stand up"];
    if (thing) return [thing, "Stand up"];
    return ["Stand up", rest];
  };

  // each frame in play: lose the seat if something else moved you, finish eating
  api.update = function (dt, stick) {
    if (!api.current) return false;
    const P = GW.world.current;
    if (GW.player.held !== held || P.id !== place || near(GW.player.pos, api.current) > 0.3) {
      api.current = null; api.waiting = false; held = null; eatT = 0; api.work = null;
      return false;
    }
    if (api.work) {
      const w = api.work, now = GW.state.minutes, d = (now - lastMin + 1440) % 1440;
      lastMin = now;
      if (d < 120) w.left -= d;
      if (stick > 0.35) { api.finish(); api.stand(); return false; }
      if (w.event && w.left <= w.eventAt) { const ev = w.event; w.event = null; ev(); return true; }
      if (w.left <= 0) api.finish();
      return true;
    }
    if (eatT > 0) { eatT -= dt; if (eatT <= 0) held.pose = "sit"; }
    if (stick > 0.35) { api.stand(); return false; }
    // sat a while: sooner or later something happens in front of you
    if (api.waiting) {
      const now = GW.state.minutes, d = (now - lastMin + 1440) % 1440;
      lastMin = now;
      if (d < 120) waited += d;
      if (waited >= waitAt) {
        waited = 0; waitAt = 30 + Math.random() * 40;
        const ev = GW.idle.sit();
        if (ev) ev();
      }
    }
    return true;
  };
  api.reset = function () { api.current = null; api.waiting = false; held = null; eatT = 0; api.work = null; };
  // the nearest free seat of a kind, anywhere in the room
  api.find = function (kind, pos) {
    let best = null, bd = 1e9;
    for (const s of api.list()) { const d = near(pos, s); if ((!kind || s.kind === kind) && d < bd && !api.taken(s)) { bd = d; best = s; } }
    return best;
  };
  return api;
})();
