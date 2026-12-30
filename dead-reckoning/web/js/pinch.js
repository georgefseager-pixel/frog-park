// Two fingers always zoom the game and never the page, wherever they land. `pick` is given what's under each finger and says what they're zooming
export function pinch(pick) {
  let on = null, d0 = 1; const firm = { passive: false, capture: true }, no = e => e.cancelable && e.preventDefault();
  const at = t => { const [a, b] = t; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, m: [(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2] }; }, stop = () => { on?.end?.(); on = null; };
  for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, no, firm);                 // iPhones have their own idea of a pinch
  document.addEventListener('touchstart', e => { stop(); if (e.touches.length !== 2) return; const { d, m } = at(e.touches); d0 = d; on = pick([...e.touches].map(t => t.target), m); }, firm);
  document.addEventListener('touchmove', e => { if (e.touches.length < 2) return; no(e); if (on) { const { d, m } = at(e.touches); on.move(d / d0, m, e); } }, firm);
  for (const t of ['touchend', 'touchcancel']) document.addEventListener(t, e => { if (e.touches.length < 2) stop(); }, firm);
}
// Zooms the map for fingers it can't feel itself, because one of them is on something else
export function zoomer(map, m0) {
  const z0 = map.getZoom(), spot = map.unproject(m0); let next = null; map.stop(); map.dragPan.disable();
  const draw = () => { if (!next) return; const [k, m, e] = next; next = null; map.jumpTo({ zoom: Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), z0 + Math.log2(k))) }, { originalEvent: e }); const p = map.project(spot), c = map.project(map.getCenter()); map.jumpTo({ center: map.unproject([c.x + p.x - m[0], c.y + p.y - m[1]]) }, { originalEvent: e }); };
  return { move(k, m, e) { if (!next) requestAnimationFrame(draw); next = [k, m, e]; }, end() { draw(); map.dragPan.enable(); } };
}
