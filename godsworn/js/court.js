// Godsworn: the court. While an inquest or a trial is sitting, the top of the screen
// shows what's at stake: the dead, in a black frame; the case laid out as cards, the ones
// against you sealed in red and the ones for you in gold; a balance from "Unseen" to
// "the rope" with you on it (and whoever else the proctors are looking at); and, at the
// end, the verdict stamped across it all.
//
//   GW.court.open(kind, c)      kind: "inquest" | "trial"
//   GW.court.evidence(list)     [{ text, w }]: w > 0 is against you, w < 0 for you
//   GW.court.weigh(c)           move the balance to where the case now stands
//   GW.court.stamp(word, tone)  tone: "guilty" | "free" | "grey"
//   GW.court.close()
"use strict";

GW.court = (function () {
  const api = { on: false };
  let box = null, gauge = null, cards = null, stampEl = null, kind = null;
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  api.init = function () { box = document.getElementById("court"); };

  api.open = function (k, c) {
    if (!box) return;
    kind = k;
    const V = GW.cast.byId[c.victim];
    box.innerHTML = "";
    box.className = "court " + k;
    const head = h("div", "chead");
    const pic = h("div", "cpic");
    pic.appendChild(h("span", "cinit", V.first.charAt(0)));
    try { if (GW.journal.portrait) { pic.style.backgroundImage = "url(" + GW.journal.portrait(V.id) + ")"; pic.classList.add("drawn"); } } catch (e) { /* the initial stays */ }
    head.appendChild(pic);
    const words = h("div", "cwords");
    words.appendChild(h("div", "ckind", k === "trial" ? "The Tribunal" : "The Inquest"));
    const nm = h("div", "cname", (k === "trial" ? "For the death of " : "Into the death of ") + V.full);
    words.appendChild(nm);
    const house = GW.cast.house(V);
    const sub = h("div", "csub", "House " + house.name + " · day " + c.day);
    words.appendChild(sub);
    head.appendChild(words);
    box.appendChild(head);
    // the balance
    gauge = h("div", "cgauge");
    const track = h("div", "ctrack");
    track.appendChild(h("i", "cfill"));
    const rope = h("div", "crope"); rope.style.left = "60%"; rope.appendChild(h("span", null, "the rope"));
    track.appendChild(rope);
    const me = h("div", "cme"); me.appendChild(h("span", null, "You")); track.appendChild(me);
    const other = h("div", "cother hidden"); other.appendChild(h("span")); track.appendChild(other);
    gauge.appendChild(h("div", "cend l", "Unseen"));
    gauge.appendChild(track);
    gauge.appendChild(h("div", "cend r", "Hanged"));
    box.appendChild(gauge);
    cards = h("div", "ccards");
    box.appendChild(cards);
    stampEl = h("div", "cstamp hidden");
    box.appendChild(stampEl);
    box.classList.remove("hidden");
    document.body.classList.add("court-on");
    api.on = true;
    api.weigh(c, true);
  };

  api.evidence = function (list) {
    if (!cards) return;
    cards.innerHTML = "";
    // everyone who says they saw it goes on one card
    const saw = [], rest = [];
    let whom = "", sawW = 0, one = "they";
    for (const e of list) {
      const m = e.w > 0 && /^(.+?) says (they|he|she) saw you kill (.+)\.$/.exec(e.text);
      if (m) { saw.push(m[1]); one = m[2]; whom = m[3]; sawW += e.w; } else if (e.w) rest.push(e);
    }
    if (saw.length) {
      const names = saw.length > 4 ? saw.slice(0, 3).join(", ") + " and " + (saw.length - 3) + " more" : saw.length > 1 ? saw.slice(0, -1).join(", ") + " and " + saw[saw.length - 1] : saw[0];
      rest.push({ text: names + (saw.length > 1 ? " say they" : " says " + one) + " saw you kill " + whom + ".", w: sawW, eyes: saw.length });
    }
    const sorted = rest.sort((a, b) => b.w - a.w);
    sorted.forEach((e, i) => {
      const card = h("div", "ccard " + (e.w > 0 ? "against" : "for"));
      card.appendChild(h("span", "cseal", e.w > 0 ? "✠" : "✦"));
      card.appendChild(h("span", "ctext", e.text));
      const wt = Math.abs(e.w);
      card.appendChild(h("span", "cweight", e.eyes > 1 ? e.eyes + " witnesses" : e.w > 0 ? (wt >= 30 ? "damning" : wt >= 15 ? "heavy" : "slight") : (wt >= 20 ? "strong" : "some help")));
      card.style.animationDelay = (0.12 + i * 0.22) + "s";
      cards.appendChild(card);
      setTimeout(() => { if (api.on) GW.fx.play(e.w > 0 ? "page" : "coin"); }, 120 + i * 220);
    });
    if (!sorted.length) cards.appendChild(h("div", "cnone", "Nothing against you. Yet."));
  };

  api.weigh = function (c, quiet) {
    if (!gauge) return;
    const B = GW.blood, mine = B.score(c, "me"), top = (B.suspects(c, 1) || [])[0];
    const fill = gauge.querySelector(".cfill"), me = gauge.querySelector(".cme"), other = gauge.querySelector(".cother");
    const pct = (v) => GW.clamp(v, 0, 100) + "%";
    fill.style.width = pct(mine);
    me.style.left = pct(mine);
    me.classList.toggle("edge", mine > 88); me.classList.toggle("start", mine < 8);
    gauge.classList.toggle("danger", mine >= 60);
    gauge.classList.toggle("warm", mine >= 30 && mine < 60);
    if (top && top.st && top.score > 0) {
      other.classList.remove("hidden");
      other.style.left = pct(top.score);
      other.classList.toggle("edge", top.score > 88); other.classList.toggle("start", top.score < 8);
      other.firstChild.textContent = top.st.first;
    } else other.classList.add("hidden");
    if (!quiet) { me.classList.remove("moved"); void me.offsetWidth; me.classList.add("moved"); }
  };

  const STAMP = { guilty: ["#b3343c", "dread"], free: ["#c9a35a", "great"], grey: ["#a89e90", null] };
  api.stamp = function (word, tone) {
    if (!stampEl) return;
    const [col, snd] = STAMP[tone] || STAMP.grey;
    stampEl.textContent = word;
    stampEl.style.color = col; stampEl.style.borderColor = col;
    stampEl.classList.remove("hidden");
    stampEl.classList.remove("hit"); void stampEl.offsetWidth; stampEl.classList.add("hit");
    setTimeout(() => { if (!api.on) return; GW.fx.play("stamp"); if (snd) GW.fx.play(snd); GW.fx.shake(tone === "guilty" ? 0.5 : 0.25); GW.ui.buzz(tone === "guilty" ? [60, 40, 120] : 30); }, 180);
  };

  api.close = function () {
    if (!box || !api.on) return;
    api.on = false;
    document.body.classList.remove("court-on");
    box.classList.add("closing");
    setTimeout(() => { if (!api.on) { box.classList.add("hidden"); box.classList.remove("closing"); box.innerHTML = ""; gauge = cards = stampEl = null; } }, 300);
  };
  return api;
})();
