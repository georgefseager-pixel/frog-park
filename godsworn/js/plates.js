// plates.js — painted plates behind the big moments (a trial, a death, the dawn board, a duel).
//
// Made for a phone held upright: the paintings are tall (2:3), their subject in the middle band,
// the bottom third dark for the card or the talk box to sit on, the top strip clear for the
// faces above. On a phone a plate fills the screen; on a wide screen it stands as a tall panel
// in the middle, its own blurred, darkened copy filling either side. It comes with a card or a
// scene and goes with it.
GW.plates = (function () {
  const api = {};
  const KEYS = ["arrival", "dawn", "feast", "provost", "funeral", "brawl", "letter", "betrayed", "inquest",
    "trial", "duel", "death", "infirmary", "caught", "cull", "graduation", "hanged"];
  const url = (k) => "art/plates/" + k + ".webp";
  let el = null, bg = null, img = null, cur = null;
  function ensure() {
    if (el) return;
    el = document.createElement("div"); el.id = "plate";
    bg = document.createElement("div"); bg.className = "pbg";
    img = document.createElement("div"); img.className = "pimg";
    el.appendChild(bg); el.appendChild(img);
    const fade = document.getElementById("fade");
    document.body.insertBefore(el, fade || null);
  }
  api.has = (k) => KEYS.indexOf(k) >= 0;
  api.show = function (k) {
    if (!api.has(k)) return;
    ensure();
    if (cur !== k) { const u = "url(" + url(k) + ")"; bg.style.backgroundImage = u; img.style.backgroundImage = u; }
    cur = k;
    el.classList.remove("on"); void el.offsetWidth;           // start the fade again, even for the same plate
    el.classList.add("on");
  };
  api.hide = function () { if (el && cur) el.classList.remove("on"); cur = null; };
  api.showing = () => cur;
  // warm them into the cache a while after load, one at a time, so a moment's picture is there when it comes
  setTimeout(function warm() {
    let i = 0;
    const next = () => { if (i >= KEYS.length) return; const im = new Image(); im.onload = im.onerror = () => setTimeout(next, 400); im.src = url(KEYS[i++]); };
    next();
  }, 12000);
  return api;
})();
