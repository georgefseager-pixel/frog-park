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
// GW.state.bonds[id] = { met, aff, known: [traits], notes: [..], day, asked: {..} }
// and the journal reads it from there.

GW.talk = (function () {
  const api = { active: null };
  // how each house feels about Halloran before you've said a word
  const HOUSE_START = { halloran: 0, ashgrave: 0, morrow: -1, thornwick: 0, corvane: 0, aurel: -1, pell: 1, rook: 0 };
  const STYLES = ["courteous", "charming", "blunt", "cold"];
  let el = {}, line = null, choices = null, onTap = null, r = Math.random;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), want = new THREE.Vector3();

  api.init = function () {
    for (const id of ["talk", "talk-name", "talk-house", "talk-text", "talk-choices", "talk-next"]) el[id] = document.getElementById(id);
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
      let aff = HOUSE_START[st.house] || 0;
      if (st.house === GW.cast.PLAYER_HOUSE && st.traits.indexOf("ambitious") >= 0) aff -= 1;   // you're in their way
      all[id] = { met: false, aff, known: [], notes: [], day: 0, asked: {} };
    }
    return all[id];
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
  function shift(a, delta) {
    if (!delta) return;
    const b = api.bond(a.id);
    b.aff = GW.clamp(b.aff + delta, -10, 10);
    const set = delta > 0 ? GW.lines.feel.up : GW.lines.feel.down;
    GW.ui.toast(fill(set[Math.abs(delta) >= 2 ? 1 : 0], a.st), (delta > 0 ? "+" : "−") + Math.abs(delta) + " · " + GW.lines.affinityWord(b.aff));
  }
  // asked today?
  function done(b, what) {
    if (b.day !== GW.state.day) { b.day = GW.state.day; b.asked = {}; }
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
      if (p.they === "they") s = s.replace(/(They|they)'s/g, "$1're").replace(/(They|they) (snores|drowned|gave|told|tells|jumps|has|prays|climbed|knows|made|laughs|sits|can't)/g,
        (m, t, v) => t + " " + ({ snores: "snore", tells: "tell", jumps: "jump", has: "have", prays: "pray", knows: "know", laughs: "laugh", sits: "sit" }[v] || v));
    }
    return s;
  }

  // ---------- The panel ----------
  // speak: show a line from them (who = actor) or you (who = null), then call next on a tap
  function speak(who, text, next) {
    const a = api.active;
    el["talk-name"].textContent = who ? (api.bond(a.id).met || who.introduced ? who.st.full : who.st.first + " " + GW.cast.house(who.st).name) : "You";
    el["talk-name"].style.color = who ? GW.cast.house(who.st).css : "";
    el["talk-house"].textContent = who ? "House " + GW.cast.house(who.st).name : "";
    el["talk-text"].classList.toggle("you", !who);
    // lines run on by themselves into what comes next, except a goodbye, which waits for a tap
    line = { text, shown: 0, who, auto: next !== end, wait: who ? 0.3 : 0.5 + text.length / 45 };
    el["talk-text"].textContent = "";
    clearChoices();
    onTap = next;
  }
  function choose(options) {
    clearChoices();
    choices = options;
    for (const o of options) {
      const b = document.createElement("button");
      b.textContent = o.label;
      if (o.small) b.className = "leave";
      b.addEventListener(window.PointerEvent ? "pointerdown" : "touchstart", e => {
        e.preventDefault(); e.stopPropagation();
        if (!choices) return;
        clearChoices(); GW.ui.buzz(10); o.fn();
      });
      el["talk-choices"].appendChild(b);
    }
    onTap = null;
  }
  function clearChoices() { choices = null; el["talk-choices"].innerHTML = ""; }
  api.tap = function () {
    if (!line) return;
    if (line.shown < line.text.length) { line.shown = line.text.length; el["talk-text"].textContent = line.text; return; }
    if (onTap) { const f = onTap; onTap = null; f(); }
  };

  // ---------- Conversations ----------
  api.start = function (a) {
    api.active = a;
    GW.people.talking = a;
    r = GW.rng((GW.cast.seed + a.id * 101 + GW.state.day * 7 + Math.floor(GW.state.minutes)) >>> 0);
    GW.ui.show("talk", true);
    // a sharper face for close up
    const fm = a.model.userData.faceMat;
    const hi = makeCharacterFaceTexture(a.st.look, 1024);
    a.loFace = fm.map; fm.map = hi; fm.emissiveMap = hi; fm.needsUpdate = true;
    camPos.copy(GW.camera.position);
    const look = GW.camera.getWorldDirection(want).multiplyScalar(4).add(GW.camera.position);
    camLook.copy(look);

    const b = api.bond(a.id);
    if (!b.met) return meet(a);
    if (b.aff <= -6) return speak(a, r.pick(GW.lines.refuse), end);
    if (["self", "others", "academy", "small"].every(k => done(b, k))) return speak(a, r.pick(GW.lines.tired), end);
    const band = b.aff <= -6 ? "hate" : b.aff <= -2 ? "cold" : b.aff <= 2 ? "plain" : b.aff <= 6 ? "warm" : "close";
    speak(a, r.pick(GW.lines.hello[band]), () => menu(a));
  };

  function meet(a) {
    const st = a.st, b = api.bond(a.id);
    const greet = GW.lines.greet[st.traits[0]];
    a.introduced = true;
    speak(a, fill(greet[st.selfLine % greet.length], st), () => {
      const opts = STYLES.slice().sort(() => r() - 0.5).map(style => ({
        label: GW.lines.intro[style].label,
        fn: () => speak(null, GW.lines.intro[style].say, () => {
          const P = GW.lines.prefs;
          const score = P[st.traits[0]][style] + 0.6 * P[st.traits[1]][style] + (r() - 0.5);
          const band = score >= 1.2 ? "good" : score <= -0.9 ? "bad" : "ok";
          const say = band === "ok" ? r.pick(GW.lines.react.ok) : r.pick(GW.lines.react[band][st.traits[0]]);
          b.met = true; b.metDay = GW.state.day;
          speak(a, fill(say, st), () => {
            shift(a, band === "good" ? (score >= 2.4 ? 3 : 2) : band === "bad" ? -2 : score > 0.4 ? 1 : 0);
            GW.save();
            menu(a);
          });
        }),
      }));
      choose(opts);
    });
  }

  function menu(a) {
    const b = api.bond(a.id);
    const opts = [];
    if (!done(b, "self")) opts.push({ label: "Ask about them", fn: () => askSelf(a) });
    if (!done(b, "others")) opts.push({ label: "Ask about the others", fn: () => askOthers(a) });
    if (!done(b, "academy")) opts.push({ label: "Ask about the Academy", fn: () => askAcademy(a) });
    if (!done(b, "small")) opts.push({ label: "Pass the time", fn: () => passTime(a) });
    opts.push({ label: "Take your leave", small: true, fn: () => speak(a, r.pick(GW.lines.bye), end) });
    choose(opts);
  }

  function askSelf(a) {
    const st = a.st, b = api.bond(a.id);
    b.asked.self = true;
    const next = st.traits.find(t => b.known.indexOf(t) < 0);
    // the timid and the watchful don't open up to strangers
    if (next && b.aff < 2 && (st.traits[0] === "timid" || st.traits[0] === "watchful" || st.traits[0] === "brooding") && b.known.length >= 1) {
      return speak(a, r.pick(GW.lines.selfDone), () => menu(a));
    }
    if (!next) return speak(a, r.pick(GW.lines.selfDone), () => menu(a));
    speak(a, GW.lines.self[next][st.selfLine % 2], () => {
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
    const G = GW.lines.gossip;
    // what can they tell you? their friends and rivals first, then other people's business
    const told = b.told || (b.told = []);
    const options = [];
    for (const rel of st.relations) {
      if (told.indexOf(rel.id) >= 0) continue;
      if (rel.kind === "sweetheart" && b.aff < 4) continue;
      if (rel.kind === "rival" && b.aff < 0) continue;
      options.push({ kind: rel.kind, o: GW.cast.byId[rel.id] });
    }
    if (!options.length || r() < 0.3) {
      const others = GW.cast.students.filter(o => o.id !== st.id && told.indexOf(o.id) < 0);
      const o = r.pick(others);
      if (o) options.unshift({ kind: r() < 0.7 ? "trait" : "house", o });
    }
    const pick = options[0];
    if (!pick) return speak(a, r.pick(G.none), () => menu(a));
    const o = pick.o;
    told.push(o.id);
    let text, learnt;
    if (pick.kind === "trait") {
      const t = o.traits[0];
      text = G.trait[t]; learnt = () => { learn(o.id, t); note(o.id, st.first + " says " + o.first + " is " + t + "."); };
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
    speak(a, r.pick(GW.lines.smalltalk), () => {
      choose(STYLES.map(style => ({
        label: GW.lines.reply[style],
        fn: () => {
          const P = GW.lines.prefs;
          const score = P[st.traits[0]][style] + 0.6 * P[st.traits[1]][style] + (r() - 0.5) * 1.2;
          const band = score >= 1.1 ? "good" : score <= -0.8 ? "bad" : "ok";
          speak(a, r.pick(GW.lines.smallReact[band]), () => {
            shift(a, band === "good" ? 1 : band === "bad" ? -1 : 0);
            GW.save();
            menu(a);
          });
        },
      })));
    });
  }

  function end() {
    const a = api.active;
    if (a && a.model && a.loFace) {
      const fm = a.model.userData.faceMat;
      fm.map.dispose(); fm.map = a.loFace; fm.emissiveMap = a.loFace; fm.needsUpdate = true; a.loFace = null;
    }
    if (a) a.talkGesture = 0;
    api.active = null; GW.people.talking = null;
    line = null; onTap = null; clearChoices();
    GW.ui.show("talk", false);
    // hand the camera back from where it is now, so it doesn't jump
    const p = GW.player.pos, c = GW.camera.position;
    GW.cam.yaw = Math.atan2(c.x - p.x, c.z - p.z);
    GW.cam.dist = GW.clamp(Math.hypot(c.x - p.x, c.z - p.z) + 1.5, 2.2, 7);
    GW.cam.pitch = 0.2;
    GW.save();
    if (api.onEnd) api.onEnd();
  }
  api.end = end;

  // ---------- Each frame while talking ----------
  api.update = function (dt, camera) {
    const a = api.active;
    if (!a) return;
    if (line && line.shown < line.text.length) {
      line.shown = Math.min(line.text.length, line.shown + dt * 70);
      el["talk-text"].textContent = line.text.slice(0, Math.floor(line.shown));
    }
    const typing = line && line.shown < line.text.length;
    if (line && !typing && line.auto && onTap) {
      line.wait -= dt;
      if (line.wait <= 0) { const f = onTap; onTap = null; f(); }
    }
    a.talkGesture = typing && line.who ? 1 : 0;
    el["talk-next"].style.visibility = !typing && onTap && !(line && line.auto) ? "visible" : "hidden";

    // the camera: over your shoulder, their face in the upper part of the screen
    const p = GW.player.pos, q = a.pos;
    let dx = q.x - p.x, dz = q.z - p.z;
    const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const h = 1.56 * (a.model.scale.y || 1);
    const tall = camera.aspect < 1;
    // (dz, -dx) points to your left as you face them: stand back and to that side
    const back = tall ? 2.3 : 1.7, side = tall ? 0.95 : 0.8;
    want.set(p.x - dx * back + dz * side, p.y + 1.66, p.z - dz * back - dx * side);
    camPos.lerp(want, GW.ease(4, dt));
    // upright phone: aim a little to your side of their face, so they stand clear of
    // your shoulder. Sideways: aim past them, so they stand on the left, clear of the panel
    const aim = tall ? -0.32 : 0.62;               // along screen-right, (−dz, dx)
    want.set(q.x - dz * aim, q.y + h - (tall ? 0.5 : 0.2), q.z + dx * aim);
    camLook.lerp(want, GW.ease(5, dt));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  };
  return api;
})();
