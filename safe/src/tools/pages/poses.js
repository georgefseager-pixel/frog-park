// One pose at a time, big, in its own room, as a strip of moments.   ?who=rabbit:train&n=6&step=0.25&px=230   (add ,frog:rest to have others about; the first is the one looked at)
import { Stage } from '../../view/stage.js'; import { House } from '../../view/house.js'; import { buildCity } from '../../view/city.js'; import { STREET } from '../../data/street.js'; import { looks } from '../../view/heads.js'; import { models } from '../../view/models.js'; import { SETS } from '../../view/rooms.js';
const q = new URLSearchParams(location.search), s = new Stage(document.getElementById('c')); s.setLevel(STREET, buildCity(STREET)); await Promise.all([looks(), models('/models/')]);
const h = new House(s, '#ffb7cb'); h.resize(56, 78); const n = {}, occ = {}, list = q.get('who').split(',').map(p => p.split(':')); for (const [k, r] of list) { const p = h.add(k); n[r] ??= 0; occ[r] = 1; p.k = p.t = +(q.get('from') || 0); p.enter(r, Array.isArray(SETS[r].spots) ? n[r]++ : 0); if (q.get('act')) { p.force = q.get('act'); } }
const N = +(q.get('n') || 6), step = +(q.get('step') || 0.25), cols = +(q.get('cols') || N), W = Math.floor(innerWidth / cols), H = Math.floor(innerHeight / Math.ceil(N / cols)), zoom = +(q.get('px') || 230), R = s.r, c = h.cam, me = h.people.get(list[0][0]); h.draw = () => {}; R.autoClear = false; R.setScissorTest(true); R.clear();
for (let i = 0; i < N; i++) {
  for (let t = 0; t < step - 1e-6; t += 1 / 60) h.tick(1 / 60, { on: true, occ, day: 0, piece: 1 }); c.clearViewOffset(); c.aspect = W / H; const D = H / 2 / Math.tan(c.fov * Math.PI / 360) / zoom, y = me.y + 0.82, x = me.x + +(q.get('dx') || 0); c.position.set(x, y + Math.sin(0.27) * D, me.z + Math.cos(0.27) * D); c.lookAt(x, y, me.z); c.near = 1; c.far = D + 60; c.updateProjectionMatrix();
  const X = i % cols * W, Y = innerHeight - (Math.floor(i / cols) + 1) * H; R.setViewport(X, Y, W - 2, H - 2); R.setScissor(X, Y, W - 2, H - 2); House.prototype.draw.call(h);
}
document.title = 'ready';
