// Screen-edge arrows for civilians and police who are close but off the screen, so nobody
// spots you (or runs off to raise the alarm) without you knowing where they are.
// Cream = hasn't noticed, yellow ? = suspicious, red ! = has seen you. Police arrows have a blue rim.
const Arrows = (() => {
  let T, A, layer, pool = [];
  const DOWN = ['grabbed', 'stunned', 'body', 'carried', 'stored', 'stashed', 'gone'];

  function create(tuning) { T = tuning; A = T.arrows; layer = document.getElementById('arrows'); }

  function get(i) {
    while (pool.length <= i) {
      const el = document.createElement('div'); el.className = 'arrow';
      el.innerHTML = '<i></i><b></b>';
      layer.appendChild(el); pool.push(el);
    }
    return pool[i];
  }

  function show(i, pos, mode, police) {
    const range = mode === 'van' ? Infinity : mode === 'alert' ? A.alertRange : mode === 'suspicious' ? A.suspiciousRange : A.calmRange;
    const dx = pos.x - Player.position.x, dz = pos.z - Player.position.z, d = Math.hypot(dx, dz);
    if (d > range || d < 0.01) return i;
    const w = window.innerWidth, h = window.innerHeight, s = GameCamera.toScreen(pos.x, 1, pos.z);
    if (!s.behind && s.x > 0 && s.x < w && s.y > 0 && s.y < h) return i;      // on screen: no arrow
    // which way is it, as seen by the camera? right of the camera = right on screen, ahead = up
    const m = A.edgeMarginPixels, o = { x: w / 2, y: h / 2 };
    const yaw = GameCamera.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const ux = (-fz * dx + fx * dz) / d, uz = -(fx * dx + fz * dz) / d;
    const tx = ux > 0 ? (w - m - o.x) / ux : ux < 0 ? (m - o.x) / ux : Infinity;
    const tz = uz > 0 ? (h - A.bottomMarginPixels - o.y) / uz : uz < 0 ? (m + 50 - o.y) / uz : Infinity;
    const t = Math.max(0, Math.min(tx, tz));
    const el = get(i);
    el.hidden = false;
    el.className = 'arrow ' + mode + (police ? ' police' : '');
    el.style.left = (o.x + ux * t) + 'px'; el.style.top = (o.y + uz * t) + 'px';
    el.style.opacity = mode === 'van' ? 0.9 : mode === 'calm' ? 0.35 + 0.4 * (1 - d / range) : 1;
    el.firstChild.style.transform = 'rotate(' + Math.atan2(uz, ux) + 'rad)';
    el.lastChild.textContent = mode === 'van' ? 'V' : mode === 'alert' ? '!' : mode === 'suspicious' ? '?' : '';
    return i + 1;
  }

  function update() {
    let i = 0;
    if (A.enabled && !Night.over) {
      // the way back to the van, once you've wandered off
      const v = World.block.van;
      if (Math.hypot(v.x - Player.position.x, v.z - Player.position.z) > A.vanBeyond) i = show(i, v, 'van', false);
      for (const c of Civilians.all) {
        if (DOWN.includes(c.state)) continue;
        const mode = c.state === 'alerted' ? 'alert' : (c.awareness >= T.perception.suspiciousAt || (!c.friendly && ['suspicious', 'look', 'investigate', 'checkout'].includes(c.state))) ? 'suspicious' : 'calm';
        i = show(i, c.group.position, mode, false);
      }
      for (const c of Police.all) {
        const mode = c.state === 'chase' ? 'alert' : (c.awareness >= T.perception.suspiciousAt || ['suspicious', 'investigate', 'lookaround'].includes(c.state)) ? 'suspicious' : 'calm';
        i = show(i, c.group.position, mode, true);
      }
    }
    for (; i < pool.length; i++) pool[i].hidden = true;
  }

  return { create, update };
})();
