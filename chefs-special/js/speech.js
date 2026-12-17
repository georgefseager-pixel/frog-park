// Speech: words above heads in a chunky rounded font, in the speaker's colour, typed out letter by letter with a babbling voice.
const Speech = (() => {
  let T, layer, live = [];

  function create(tuning) { T = tuning; layer = document.getElementById('speech'); }

  // at: () => ({ x, y, z }) in the world (called every frame, so the bubble follows its owner)
  // owner: whoever is speaking (any object); a new line from the same speaker replaces their old one
  function say(owner, at, text, pitch, kind, colour) {
    for (const b of live) if (b.owner === owner) b.left = Math.min(b.left, 0);
    const el = document.createElement('div');
    el.className = 'bubble ' + (kind || '');
    if (colour) el.style.color = colour;
    layer.appendChild(el);
    live.push({ at, owner, el, text, shown: 0, age: 0, left: T.call.bubbleSeconds + text.length / T.call.lettersPerSecond, pitch });
  }

  function update(dt) {
    for (const b of live) {
      b.age += dt; b.left -= dt;
      const n = Math.min(b.text.length, Math.floor(b.age * T.call.lettersPerSecond));
      if (n > b.shown) {
        // a little blip for each new letter, its pitch nudged by the letter, like a toy talking
        for (let i = b.shown; i < n; i++) { const ch = b.text.charCodeAt(i); if (/[a-z]/i.test(b.text[i]) && i % 2 === 0) Effects.sound('blip', 0.12, b.pitch * (0.8 + (ch % 7) * 0.07)); }
        b.shown = n; b.el.textContent = b.text.slice(0, n);
      }
      const p = b.at(), s = GameCamera.toScreen(p.x, p.y, p.z);
      b.el.style.display = s.behind ? 'none' : '';
      b.el.style.left = s.x + 'px'; b.el.style.top = s.y + 'px';
      b.el.style.opacity = Math.max(0, Math.min(1, b.left * 4));
      if (b.left <= 0) b.el.remove();
    }
    live = live.filter(b => b.left > 0);
  }

  function reset() { for (const b of live) b.el.remove(); live = []; }

  return { create, say, update, reset };
})();
